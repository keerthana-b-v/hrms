from flask import Blueprint, request, jsonify, Response
from datetime import datetime, date, time, timedelta
from calendar import weekday
from sqlalchemy import or_, func, and_
import csv
import pandas as pd
from io import StringIO, BytesIO

from db_config import Session
from models import Attendance, User, Department, EmployeeProfile, Role, JobTitle
from user import token_required

attendance_bp = Blueprint("attendance", __name__, url_prefix="/api/attendance")

# -------- Helpers --------

LATE_TIME = time(9, 30)   # 09:30
WORK_END_TIME = time(18, 0)

ALLOWED_EXTENSIONS = {'xlsx', 'xls', 'csv'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def parse_excel_time(val):
    """
    Tries to parse time from various excel formats:
    - datetime object
    - string "HH:MM"
    - string "HH:MM:SS"
    """
    if pd.isna(val) or val == "":
        return None
    
    # If it's already a datetime/time object
    if isinstance(val, (datetime, time)):
        if isinstance(val, datetime):
            return val.time()
        return val
        
    # If string
    s = str(val).strip()
    try:
        # Try simplified format
        return datetime.strptime(s, "%H:%M").time()
    except ValueError:
        try:
           return datetime.strptime(s, "%H:%M:%S").time()
        except ValueError:
           return None

@attendance_bp.route("/hr/import", methods=["POST"])
@token_required
def import_attendance(current_user):
    # Check permission (HR or Admin or HR Intern)
    if 'hr' not in current_user['roles'] and 'admin' not in current_user['roles'] and 'hr_intern' not in current_user['roles']:
         return jsonify({"message": "Unauthorized"}), 403

    if 'file' not in request.files:
        return jsonify({"message": "No file part"}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({"message": "No selected file"}), 400
        
    if not allowed_file(file.filename):
        return jsonify({"message": "Invalid file type. Use .csv or .xlsx"}), 400

    session = Session()
    try:
        # Read file
        if file.filename.endswith('.csv'):
            df = pd.read_csv(file)
        else:
            df = pd.read_excel(file)
            
        # Validate columns
        # Expected: Email, Date, Check In, Check Out, Status
        required_cols = ['Email', 'Date', 'Check In', 'Check Out', 'Status']
        if not all(col in df.columns for col in required_cols):
             missing = [c for c in required_cols if c not in df.columns]
             return jsonify({"message": f"Missing columns: {', '.join(missing)}"}), 400

        results = {
            "success": 0,
            "failed": 0,
            "errors": []
        }
        
        # Pre-fetch users mapping {email: user_id}
        users_map = {u.email: u.id for u in session.query(User.email, User.id).all()}

        new_records = []
        
        for index, row in df.iterrows():
            email = str(row['Email']).strip()
            date_val = row['Date']
            check_in_val = row['Check In']
            check_out_val = row['Check Out']
            status_val = str(row['Status']).strip()
            
            # 1. Validate User
            user_id = users_map.get(email)
            if not user_id:
                results["failed"] += 1
                results["errors"].append(f"Row {index+2}: User '{email}' not found")
                continue
                
            # 2. Validate Date
            try:
                if isinstance(date_val, datetime):
                    att_date = date_val.date()
                else:
                    att_date = pd.to_datetime(date_val).date()
            except Exception:
                results["failed"] += 1
                results["errors"].append(f"Row {index+2}: Invalid date format")
                continue
                
            # 3. Check if record exists
            existing = session.query(Attendance).filter_by(user_id=user_id, date=att_date).first()
            if existing:
                # Update existing? Or Skip? Let's Skip for safety, or Update if user wants overwrite?
                # For now, let's log as 'skipped/failed' to avoid overwriting live data accidentally
                results["failed"] += 1
                results["errors"].append(f"Row {index+2}: Record already exists for {email} on {att_date}")
                continue
                
            # 4. Parse Times
            c_in = parse_excel_time(check_in_val)
            c_out = parse_excel_time(check_out_val)
            
            record = Attendance(
                user_id=user_id,
                date=att_date,
                status=status_val,
                check_in=c_in,
                check_out=c_out
            )
            new_records.append(record)
            results["success"] += 1
            
        if new_records:
            session.bulk_save_objects(new_records)
            session.commit()
            
        return jsonify({
            "message": "Import completed",
            "summary": results
        }), 200

    except Exception as e:
        session.rollback()
        return jsonify({"message": f"Server Error: {str(e)}"}), 500
    finally:
        session.close()


def parse_iso_date(value):
    if not value:
        return date.today()
    try:
        return datetime.fromisoformat(value).date()
    except Exception:
        return date.today()


def is_today(d: date) -> bool:
    return d == date.today()


def is_working_day(d: date) -> bool:
    # Monday..Saturday
    return weekday(d.year, d.month, d.day) in (0, 1, 2, 3, 4, 5)


def format_time_12h(t: time | None) -> str | None:
    if not t:
        return None
    return t.strftime("%I:%M %p").lower()


def compute_total_hours(check_in: time | None, check_out: time | None) -> str | None:
    if not check_in or not check_out:
        return None
    dt_in = datetime.combine(date.today(), check_in)
    dt_out = datetime.combine(date.today(), check_out)
    if dt_out <= dt_in:
        return None
    diff = dt_out - dt_in
    total_minutes = diff.seconds // 60
    h = total_minutes // 60
    m = total_minutes % 60
    return f"{h:02d}:{m:02d}"


def parse_hhmm_to_time(value: str | None) -> time | None:
    if not value:
        return None
    try:
        parts = value.split(":")
        if len(parts) != 2:
        	return None
        return time(int(parts[0]), int(parts[1]))
    except Exception:
        return None


def row_to_dict(att, user_name, user_job_title, user_role, dept_name):
    total_hours = getattr(att, "total_hours", None)
    if not total_hours:
        total_hours = compute_total_hours(att.check_in, att.check_out)
    return {
        "id": att.id,
        "employee_id": att.user_id,
        "employee_name": user_name,
        "department": dept_name,
        "job_title": user_job_title,
        "role": user_role,
        "date": att.date.isoformat() if att.date else None,
        "check_in": format_time_12h(att.check_in),
        "check_out": format_time_12h(att.check_out),
        "total_hours": total_hours,
        "status": att.status,
    }


def _get_joining_date(session, user_id):
    profile = session.query(EmployeeProfile).filter_by(user_id=user_id).first()
    if profile and profile.joining_date:
        return profile.joining_date
    
    # Fallback to User created_at if joining_date is missing
    user = session.query(User).get(user_id)
    if user and user.created_at:
        return user.created_at.date()
        
    return None


def _ensure_single_user_absences(session, user_id, start_date, end_date):
    """
    Backfills 'Absent' records for a single user in a date range (up to yesterday).
    Respects user.joining_date.
    """
    if not start_date or not end_date:
        return

    # Check joining date
    joining_date = _get_joining_date(session, user_id)
    real_start = start_date
    if joining_date and joining_date > real_start:
        real_start = joining_date
    
    # Only backfill up to yesterday
    limit = date.today() - timedelta(days=1)
    real_end = min(end_date, limit)
    
    if real_start > real_end:
        return

    # Check dates day by day
    check_dates = []
    curr = real_start
    while curr <= real_end:
        if is_working_day(curr):
            check_dates.append(curr)
        curr += timedelta(days=1)

    if not check_dates:
        return

    # Existing
    existing_records = (
        session.query(Attendance.date)
        .filter(Attendance.user_id == user_id, Attendance.date.in_(check_dates))
        .all()
    )
    existing_dates = {r[0] for r in existing_records}

    new_records = []
    for d in check_dates:
        if d not in existing_dates:
            new_records.append(
                Attendance(
                    user_id=user_id,
                    date=d,
                    status="Absent",
                    check_in=None,
                    check_out=None
                )
            )

    if new_records:
        try:
            session.bulk_save_objects(new_records)
            session.commit()
        except Exception as e:
            session.rollback()
            print(f"Single user backfill error: {e}")


# -------- Employee endpoints (/me) --------


@attendance_bp.route("/me", methods=["GET"])
@token_required
def get_my_attendance_for_date(current_user):
    session = Session()
    try:
        user_id = current_user["user_id"]
        att_date = parse_iso_date(request.args.get("date"))

        record = (
            session.query(Attendance)
            .filter(Attendance.user_id == user_id, Attendance.date == att_date)
            .first()
        )

        if not record:
            return jsonify(
                {
                    "status": "-",
                    "check_in": None,
                    "check_out": None,
                    "total_hours": None,
                }
            ), 200

        total_hours = getattr(record, "total_hours", None)
        if not total_hours:
            total_hours = compute_total_hours(record.check_in, record.check_out)

        return jsonify(
            {
                "status": record.status,
                "check_in": format_time_12h(record.check_in),
                "check_out": format_time_12h(record.check_out),
                "total_hours": total_hours,
            }
        ), 200
    except Exception as e:
        print("ERROR /api/attendance/me:", repr(e))
        return jsonify({"message": "Internal server error"}), 500
    finally:
        session.close()


@attendance_bp.route("/me/history", methods=["GET"])
@token_required
def get_my_attendance_history(current_user):
    session = Session()
    try:
        user_id = current_user["user_id"]
        limit = request.args.get("limit", 7, type=int)
        
        start_str = request.args.get("start_date")
        end_str = request.args.get("end_date")
        
        today = date.today()
        
        if start_str:
            start_date = parse_iso_date(start_str)
            end_date = parse_iso_date(end_str) if end_str else today
            # Ensure backfill including range
            _ensure_single_user_absences(session, user_id, start_date, end_date)
            
            records = (
                session.query(Attendance)
                .filter(Attendance.user_id == user_id, Attendance.date >= start_date, Attendance.date <= end_date)
                .order_by(Attendance.date.desc())
                .all()
            )
        else:
            # Ensure absences for last 30 days are filled so history looks correct if inactive
            backfill_start = today - timedelta(days=30)
            _ensure_single_user_absences(session, user_id, backfill_start, today)

            records = (
                session.query(Attendance)
                .filter(Attendance.user_id == user_id)
                .order_by(Attendance.date.desc())
                .limit(limit)
                .all()
            )

        data = []
        for r in records:
            total_hours = getattr(r, "total_hours", None)
            if not total_hours:
                total_hours = compute_total_hours(r.check_in, r.check_out)
            data.append(
                {
                    "date": r.date.isoformat() if r.date else None,
                    "status": r.status,
                    "check_in": format_time_12h(r.check_in),
                    "check_out": format_time_12h(r.check_out),
                    "total_hours": total_hours,
                }
            )
        return jsonify(data), 200
    except Exception as e:
        print("ERROR /api/attendance/me/history:", repr(e))
        return jsonify({"message": "Internal server error"}), 500
    finally:
        session.close()


@attendance_bp.route("/me/month-summary", methods=["GET"])
@token_required
def get_my_month_summary(current_user):
    session = Session()
    try:
        user_id = current_user["user_id"]
        today = date.today()
        month_start = date(today.year, today.month, 1)
        if today.month == 12:
            month_end = date(today.year + 1, 1, 1)
        else:
            month_end = date(today.year, today.month + 1, 1)

        # -----------------------------------------------------------
        # Backfill Absent records for this user for this month
        # -----------------------------------------------------------
        fill_limit = date.today() - timedelta(days=1)
        fill_end = min(month_end, fill_limit)
        
        if month_start <= fill_end:
            _ensure_single_user_absences(session, user_id, month_start, fill_end)
        # -----------------------------------------------------------

        records = (
            session.query(Attendance)
            .filter(
                Attendance.user_id == user_id,
                Attendance.date >= month_start,
                Attendance.date < month_end,
            )
            .all()
        )

        present = late = absent = 0
        
        for r in records:
            if not r.date:
                continue
            status = (r.status or "").lower()
            
            if status == "present":
                present += 1
            elif status == "late":
                late += 1
            elif status in ("on_leave", "on leave", "leave", "absent"):
                absent += 1
        
        return jsonify({"present": present, "late": late, "absent": absent}), 200
    except Exception as e:
        print("ERROR /api/attendance/me/month-summary:", repr(e))
        return jsonify({"message": "Internal server error"}), 500
    finally:
        session.close()


@attendance_bp.route("/me/check-in", methods=["POST"])
@token_required
def check_in_me(current_user):
    session = Session()
    try:
        user_id = current_user["user_id"]
        body = request.get_json() or {}
        att_date = parse_iso_date(body.get("date"))

        if not is_today(att_date):
            return jsonify({"message": "Check-in allowed only for today"}), 400
        if not is_working_day(att_date):
            return jsonify(
                {"message": "Check-in allowed only on working days"}
            ), 400

        now = datetime.now()
        now_time = time(now.hour, now.minute)
        status = "Present" if now_time <= LATE_TIME else "Late"

        record = (
            session.query(Attendance)
            .filter(Attendance.user_id == user_id, Attendance.date == att_date)
            .first()
        )

        if not record:
            record = Attendance(
                user_id=user_id,
                date=att_date,
                status=status,
                check_in=now_time,
            )
            session.add(record)
        else:
            if record.check_in:
                return jsonify({"message": "Already checked in"}), 400
            record.check_in = now_time
            record.status = status

        session.commit()
        return jsonify({"message": "checked_in", "status": status}), 200
    except Exception as e:
        session.rollback()
        print("ERROR /api/attendance/me/check-in:", repr(e))
        # Return exact error for debugging purposes as requested during testing phase
        return jsonify({"message": f"Internal server error: {str(e)}"}), 500
    finally:
        session.close()


@attendance_bp.route("/me/check-out", methods=["POST"])
@token_required
def check_out_me(current_user):
    session = Session()
    try:
        user_id = current_user["user_id"]
        body = request.get_json() or {}
        att_date = parse_iso_date(body.get("date"))

        if not is_today(att_date):
            return jsonify({"message": "Check-out allowed only for today"}), 400
        if not is_working_day(att_date):
            return jsonify(
                {"message": "Check-out allowed only on working days"}
            ), 400

        now = datetime.now()
        now_time = time(now.hour, now.minute)

        record = (
            session.query(Attendance)
            .filter(Attendance.user_id == user_id, Attendance.date == att_date)
            .first()
        )

        if not record or not record.check_in:
            return jsonify(
                {"message": "Check-in required before check-out"}
            ), 400

        record.check_out = now_time
        total_hours = compute_total_hours(record.check_in, record.check_out)
        if hasattr(record, "total_hours"):
            record.total_hours = total_hours

        session.commit()
        return jsonify(
            {"message": "checked_out", "total_hours": total_hours}
        ), 200
    except Exception as e:
        session.rollback()
        print("ERROR /api/attendance/me/check-out:", repr(e))
        return jsonify({"message": "Internal server error"}), 500
    finally:
        session.close()


# -------- HR status dropdown --------


@attendance_bp.route("/hr/statuses", methods=["GET"])
@token_required
def hr_get_statuses(current_user):
    session = Session()
    try:
        rows = (
            session.query(Attendance.status)
            .distinct()
            .order_by(Attendance.status.asc())
            .all()
        )
        statuses = [row[0] for row in rows if row[0]]
        statuses = [s for s in statuses if s.lower() != "on leave"]
        return jsonify(statuses), 200
    except Exception as e:
        print("ERROR /api/attendance/hr/statuses:", repr(e))
        return jsonify({"message": "Internal server error"}), 500
    finally:
        session.close()

# -------- HR list view --------

def _build_hr_query(session, params):
    search = (params.get("search") or "").strip()
    department_filter = (params.get("department") or "").strip()
    role_filter = (params.get("role") or "").strip()
    status = (params.get("status") or "").strip()
    from_dt = params.get("from_dt")
    to_dt = params.get("to_dt")

    query = session.query(
        Attendance,
        User.full_name.label("user_name"),
        JobTitle.name.label("user_job_title"),
        Department.name.label("dept_name"),
    ).join(User, Attendance.user_id == User.id)\
     .outerjoin(JobTitle, User.job_title_id == JobTitle.id)\
     .outerjoin(Department, User.department_id == Department.id)\
     .outerjoin(EmployeeProfile, User.id == EmployeeProfile.user_id)

    # Filter out attendance before joining date
    # Valid if date >= joining_date OR joining_date is null
    query = query.filter(
        or_(
            EmployeeProfile.joining_date == None,
            Attendance.date >= EmployeeProfile.joining_date
        )
    )

    if from_dt:
        query = query.filter(Attendance.date >= from_dt)
    if to_dt:
        query = query.filter(Attendance.date <= to_dt)

    if search:
        like = f"%{search.lower()}%"
        query = query.filter(
            or_(
                func.lower(User.full_name).like(like),
                func.cast(User.id, func.TEXT).like(like),
            )
        )

    if department_filter:
        like = f"%{department_filter.lower()}%"
        query = query.filter(func.lower(Department.name).like(like))

    if role_filter:
        like = f"%{role_filter.lower()}%"
        query = query.filter(func.lower(JobTitle.name).like(like))

    if status:
        like = f"%{status.lower()}%"
        query = query.filter(func.lower(Attendance.status).like(like))

    return query


def _parse_date_range(from_date_raw, to_date_raw):
    today = date.today()
    if not from_date_raw and not to_date_raw:
        return today, today
    fd = None
    td = None
    if from_date_raw:
        try:
            fd = datetime.fromisoformat(from_date_raw).date()
        except Exception:
            fd = None
    if to_date_raw:
        try:
            td = datetime.fromisoformat(to_date_raw).date()
        except Exception:
            td = None
    return fd, td


@attendance_bp.route("/hr", methods=["GET"])
@token_required
def hr_get_attendance(current_user):
    session = Session()
    try:
        search = request.args.get("search")
        department = request.args.get("department")
        role = request.args.get("role")
        status = request.args.get("status")
        from_date_raw = request.args.get("from_date")
        to_date_raw = request.args.get("to_date")
        page = int(request.args.get("page", 1))
        per_page = int(request.args.get("per_page", 20))

        from_dt, to_dt = _parse_date_range(from_date_raw, to_date_raw)

        # ------------------------------------------------------------------
        # Backfill "Absent" records for past working days if missing
        # ------------------------------------------------------------------
        if from_dt and to_dt:
            # Only backfill up to yesterday
            today_date = date.today()
            fill_end = min(to_dt, today_date - timedelta(days=1))
            
            if from_dt <= fill_end:
                # 1. Get all active users with joining date
                users_info = session.query(User.id, EmployeeProfile.joining_date).outerjoin(EmployeeProfile, User.id == EmployeeProfile.user_id).all()
                # users_info is list of (id, joining_date|None)

                # Pre-fetch existing records for optimization
                existing_records = (
                    session.query(Attendance.user_id, Attendance.date)
                    .filter(Attendance.date >= from_dt, Attendance.date <= fill_end)
                    .all()
                )
                existing_set = set(existing_records) # (user_id, date)

                new_records = []
                
                # Iterate all days in range
                curr = from_dt
                while curr <= fill_end:
                    if is_working_day(curr):
                        for (uid, j_date) in users_info:
                            # Skip if date is before joining date
                            if j_date and curr < j_date:
                                continue
                            
                            if (uid, curr) not in existing_set:
                                new_records.append(
                                    Attendance(
                                        user_id=uid,
                                        date=curr,
                                        status="Absent",
                                        check_in=None,
                                        check_out=None
                                    )
                                )
                    curr += timedelta(days=1)
                
                if new_records:
                    try:
                        session.bulk_save_objects(new_records)
                        session.commit()
                    except Exception as e:
                        session.rollback()
                        print(f"Backfill error: {e}")

        # Query for the Table (includes all filters)
        base_query = _build_hr_query(
            session,
            {
                "search": search,
                "department": department,
                "role": role,
                "status": status,
                "from_dt": from_dt,
                "to_dt": to_dt,
            },
        )

        # Query for the Stats Cards (ignores status filter to show breakdown)
        stats_query = _build_hr_query(
            session,
            {
                "search": search,
                "department": department,
                "role": role,
                "status": None,  # Ignore status for stats
                "from_dt": from_dt,
                "to_dt": to_dt,
            },
        )

        total_rows_table = base_query.count()
        
        # Calculate breakdown from stats_query
        total_stats = stats_query.count()
        present_stats = stats_query.filter(func.lower(Attendance.status) == "present").count()
        absent_stats = stats_query.filter(func.lower(Attendance.status).in_(["absent", "leave", "on leave"])).count()
        late_stats = stats_query.filter(func.lower(Attendance.status) == "late").count()

        if per_page <= 0:
            per_page = 20
        if page <= 0:
            page = 1

        rows = (
            base_query.order_by(Attendance.date.desc())
            .offset((page - 1) * per_page)
            .limit(per_page)
            .all()
        )

        stats = {
            "total": total_stats,
            "present": present_stats,
            "absent": absent_stats,
            "late": late_stats,
        }

        data = {
            "records": [
                row_to_dict(att, user_name, user_job_title, None, dept_name)
                for (att, user_name, user_job_title, dept_name) in rows
            ],
            "stats": stats,
            "pagination": {
                "page": page,
                "per_page": per_page,
                "total_pages": (total_rows_table + per_page - 1) // per_page
                if total_rows_table
                else 1,
            },
        }
        return jsonify(data), 200
    except Exception as e:
        print("ERROR /api/attendance/hr:", repr(e))
        return jsonify({"message": "Internal server error"}), 500
    finally:
        session.close()


# -------- HR export --------

@attendance_bp.route("/hr/export", methods=["GET"])
@token_required
def hr_export_attendance(current_user):
    session = Session()
    try:
        search = request.args.get("search")
        department = request.args.get("department")
        role = request.args.get("role")
        status = request.args.get("status")
        from_date_raw = request.args.get("from_date")
        to_date_raw = request.args.get("to_date")

        from_dt, to_dt = _parse_date_range(from_date_raw, to_date_raw)

        query = _build_hr_query(
            session,
            {
                "search": search,
                "department": department,
                "role": role,
                "status": status,
                "from_dt": from_dt,
                "to_dt": to_dt,
            },
        )

        rows = query.order_by(Attendance.date.desc()).all()

        output = StringIO()
        writer = csv.writer(output)
        writer.writerow(
            [
                "Employee ID",
                "Employee Name",
                "Department",
                "Job Title",
                "Role",
                "Date",
                "Check In",
                "Check Out",
                "Total Hours",
                "Status",
            ]
        )

        for att, user_name, user_job_title, user_role, dept_name in rows:
            total_hours = getattr(att, "total_hours", None)
            if not total_hours:
                total_hours = compute_total_hours(att.check_in, att.check_out)
            writer.writerow(
                [
                    att.user_id,
                    user_name or "",
                    dept_name or "",
                    user_job_title or "",
                    user_role or "",
                    att.date.isoformat() if att.date else "",
                    format_time_12h(att.check_in) or "",
                    format_time_12h(att.check_out) or "",
                    total_hours or "",
                    att.status or "",
                ]
            )

        csv_data = output.getvalue()
        output.close()

        filename = f"attendance_export_{date.today().isoformat()}.csv"
        return Response(
            csv_data,
            mimetype="text/csv",
            headers={"Content-Disposition": f"attachment; filename={filename}"},
        )
    except Exception as e:
        print("ERROR /api/attendance/hr/export:", repr(e))
        return jsonify({"message": "Internal server error"}), 500
    finally:
        session.close()


# -------- HR employee stats (popup) --------

@attendance_bp.route("/hr/employee/<int:user_id>/stats", methods=["GET"])
@token_required
def hr_employee_stats(current_user, user_id):
    session = Session()
    try:
        today = date.today()

        # current week Mon..Sun
        start_of_week = today - timedelta(days=today.weekday())
        end_of_week = start_of_week + timedelta(days=6)

        # current month
        month_start = date(today.year, today.month, 1)
        if today.month == 12:
            month_end = date(today.year + 1, 1, 1) - timedelta(days=1)
        else:
            month_end = date(today.year, today.month + 1, 1) - timedelta(days=1)

        week_records = (
            session.query(Attendance)
            .filter(
                Attendance.user_id == user_id,
                Attendance.date >= start_of_week,
                Attendance.date <= end_of_week,
            )
            .all()
        )

        month_records = (
            session.query(Attendance)
            .filter(
                Attendance.user_id == user_id,
                Attendance.date >= month_start,
                Attendance.date <= month_end,
            )
            .all()
        )

        # Fetch joining date
        joining_date = _get_joining_date(session, user_id)

        # Helper to calculate stats day-by-day
        def calculate_period_stats(start_dt, end_dt, records_list):
            # Map date -> list of records (should be one per day, but safe to list)
            rec_map = {}
            for r in records_list:
                if r.date:
                    rec_map[r.date] = r
            
            present_count = 0
            absent_count = 0
            total_minutes = 0
            breakdown = []
            
            # Iterate from start_dt to end_dt
            curr = start_dt
            loop_end = end_dt
            
            while curr <= loop_end:
                # If date is before joining date, skip strictly
                if joining_date and curr < joining_date:
                    curr += timedelta(days=1)
                    continue

                is_future = (curr > today)
                is_working = is_working_day(curr)
                
                record = rec_map.get(curr)
                day_status = "-"
                day_hours = None
                
                if record:
                    # Record exists
                    st = (record.status or "").lower()
                    day_status = record.status
                    
                    # Count status
                    if st in ("present", "late"):
                        present_count += 1
                        # Add hours
                        t_str = getattr(record, "total_hours", None)
                        if not t_str:
                            t_str = compute_total_hours(record.check_in, record.check_out)
                        
                        day_hours = t_str
                        if t_str:
                            try:
                                h, m_part = t_str.split(":")
                                total_minutes += int(h) * 60 + int(m_part)
                            except:
                                pass
                                
                    elif st in ("absent", "leave", "on leave", "on_leave"):
                        absent_count += 1
                else:
                    # No record found
                    if not is_future and is_working:
                        # Implicit absent
                        absent_count += 1
                        day_status = "Absent"
                    elif is_future:
                        day_status = "Upcoming"
                    elif not is_working:
                        day_status = "Weekend"
                
                breakdown.append({
                    "date": curr.isoformat(),
                    "status": day_status,
                    "hours": day_hours
                })
                
                curr += timedelta(days=1)
                
            hours_str = f"{total_minutes // 60:02d}:{total_minutes % 60:02d}"
            return present_count, absent_count, hours_str, breakdown

        # Calculate Weekly
        w_present, w_absent, w_hours, w_breakdown = calculate_period_stats(start_of_week, end_of_week, week_records)
        
        # Calculate Monthly
        m_present, m_absent, m_hours, m_breakdown = calculate_period_stats(month_start, month_end, month_records)

        # Monthly Attendance Percentage
        # (Total Present / Total Working Days in that period) * 100
        working_days_count = 0
        cursor = month_start
        limit_date = min(month_end, today)
        while cursor <= limit_date:
            if is_working_day(cursor):
                working_days_count += 1
            cursor += timedelta(days=1)
            
        attendance_pct = 0.0
        if working_days_count > 0:
            attendance_pct = (m_present / working_days_count) * 100.0

        return jsonify(
            {
                "weekly": {
                    "start_date": start_of_week.isoformat(),
                    "end_date": end_of_week.isoformat(),
                    "present": w_present,
                    "absent": w_absent,
                    "hours": w_hours,
                    "breakdown": w_breakdown
                },
                "monthly": {
                    "start_date": month_start.isoformat(),
                    "end_date": month_end.isoformat(),
                    "present": m_present,
                    "absent": m_absent,
                    "hours": m_hours,
                    "attendance_percentage": round(attendance_pct, 1),
                    "breakdown": m_breakdown
                },
            }
        ), 200
    except Exception as e:
        print("ERROR /api/attendance/hr/employee/stats:", repr(e))
        return jsonify({"message": "Internal server error"}), 500
    finally:
        session.close()


# -------- HR edit attendance (check-in/out) --------

@attendance_bp.route("/hr/<int:attendance_id>", methods=["PATCH"])
@token_required
def hr_update_attendance(current_user, attendance_id):
    session = Session()
    try:
        body = request.get_json() or {}
        check_in_str = body.get("check_in")
        check_out_str = body.get("check_out")

        record = (
            session.query(Attendance)
            .filter(Attendance.id == attendance_id)
            .first()
        )
        if not record:
            return jsonify({"message": "Attendance record not found"}), 404

        if check_in_str is not None:
            new_ci = parse_hhmm_to_time(check_in_str)
            if not new_ci:
                return jsonify({"message": "Invalid check_in format"}), 400
            record.check_in = new_ci

        if check_out_str is not None:
            new_co = parse_hhmm_to_time(check_out_str)
            if not new_co:
                return jsonify({"message": "Invalid check_out format"}), 400
            record.check_out = new_co

        total_hours = compute_total_hours(record.check_in, record.check_out)
        if hasattr(record, "total_hours"):
            record.total_hours = total_hours

        session.commit()

        return jsonify(
            {
                "message": "updated",
                "check_in": format_time_12h(record.check_in),
                "check_out": format_time_12h(record.check_out),
                "total_hours": total_hours,
            }
        ), 200
    except Exception as e:
        session.rollback()
        print("ERROR /api/attendance/hr/<id> PATCH:", repr(e))
        return jsonify({"message": "Internal server error"}), 500
    finally:
        session.close()
