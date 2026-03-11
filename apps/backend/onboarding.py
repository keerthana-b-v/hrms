from flask import Blueprint, request, jsonify, send_from_directory
from db_config import Session
from models import User, EmployeeProfile, EmployeeDocument, Notification, Department, JobTitle
from user import token_required
from datetime import datetime, timezone
import os
import uuid
from sqlalchemy import func

onboarding_bp = Blueprint("onboarding", __name__, url_prefix="/api/onboarding")

UPLOAD_FOLDER = os.path.join(os.getcwd(), 'uploads')
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

def parse_date(date_str):
    if not date_str: return None
    try:
        return datetime.strptime(date_str, "%Y-%m-%d").date()
    except:
        return None

@onboarding_bp.route("/submit", methods=["POST"])
@token_required
def submit_onboarding(current_user):
    session = Session()
    try:
        user_id = current_user['user_id']
        data = request.json
        
        # 1. Update or Create EmployeeProfile
        profile = session.query(EmployeeProfile).filter_by(user_id=user_id).first()
        if not profile:
            profile = EmployeeProfile(user_id=user_id)
            session.add(profile)
        
        # Helper to safely get nested data
        # Structure matches OnboardingForm.jsx state: 
        # { personalInfo: {}, employmentDetails: {}, compensationPayroll: {}, documents: {}, emergencyContact: {} }
        
        pi = data.get('personalInfo', {})
        ed = data.get('employmentDetails', {})
        ec = data.get('emergencyContact', {})
        
        # Update Profile Fields
        profile.dob = parse_date(pi.get('dob'))
        profile.gender = pi.get('gender')
        profile.marital_status = pi.get('maritalStatus')
        profile.mobile = pi.get('mobile')
        profile.current_address = pi.get('currentAddress')
        profile.permanent_address = pi.get('permanentAddress')
        
        # Employment Details - Map 'doj' to joining_date
        profile.joining_date = parse_date(ed.get('doj')) 
        profile.work_location = ed.get('workMode')

        # Update User Job Title from Designation if provided
        if ed.get('designation'):
            user_obj = session.query(User).get(user_id)
            if user_obj:
                jt = session.query(JobTitle).filter_by(name=ed.get('designation')).first()
                if jt:
                    user_obj.job_title = jt
        
        if ed.get('reportingManager'):
            user_obj = session.query(User).get(user_id)
            if user_obj:
                manager = session.query(User).filter_by(full_name=ed.get('reportingManager')).first()
                if manager:
                    user_obj.manager_id = manager.id

        profile.emergency_contact_name = ec.get('primaryName') or ec.get('name')
        profile.emergency_contact_relation = ec.get('primaryRelationship') or ec.get('relationship')
        profile.emergency_contact_phone = ec.get('primaryContact') or ec.get('phone')
        
        # Save full data blob for HR review
        import json
        profile.onboarding_data = json.dumps(data)
        
        profile.profile_status = 'submitted'
        profile.updated_at = datetime.now(timezone.utc)
        
        # 2. Update User Main Status
        user = session.query(User).get(user_id)
        if user:
            user.onboarding_status = 'submitted' # Wait for HR approval
        
        session.commit()
        
        # 3. Create Notification for HR
        # Join with Role to find HR/Admins since User.role is a property
        from models import Role
        hr_users = session.query(User).join(User.roles).filter(func.lower(Role.name).in_(['hr', 'admin', 'hr_intern'])).all()
        for hr in hr_users:
            notif = Notification(
                user_id=hr.id,
                message=f"New onboarding submission from {current_user.get('full_name', 'Employee')}",
                type='onboarding',
                link=f"/hr/review/{user_id}"
            )
            session.add(notif)
        
        session.commit()
        
        return jsonify({"success": True, "employee_id": f"EMP-{user_id:03d}"}), 200

    except Exception as e:
        session.rollback()
        return jsonify({"success": False, "message": str(e)}), 500
    finally:
        session.close()

import traceback
import sys

# ...

@onboarding_bp.route("/progress", methods=["GET"])
@token_required
def get_progress(current_user):
    session = Session()
    try:
        user_id = current_user['user_id']
        profile = session.query(EmployeeProfile).filter_by(user_id=user_id).first()
        user_obj = session.query(User).get(user_id)
        
        data = {}
        import json
        if profile and profile.onboarding_data:
            try:
                data = json.loads(profile.onboarding_data)
            except:
                data = {}
        
        # Initialize default sections if missing
        if 'personalInfo' not in data: data['personalInfo'] = {}
        if 'employmentDetails' not in data: data['employmentDetails'] = {}
        
        # FORCE SYNC & LOCK from User Record (Quick Setup data)
        if user_obj:
            # 1. Full Name
            data['personalInfo']['fullName'] = user_obj.full_name
            data['personalInfo']['email'] = user_obj.email
            
            # 2. Employment Details
            if user_obj.department:
                data['employmentDetails']['department'] = user_obj.department.name
            
            if user_obj.job_title:
                data['employmentDetails']['designation'] = user_obj.job_title.name
            
            # 3. Reporting Manager (from Org Chart/User Record)
            if user_obj.manager:
                data['employmentDetails']['reportingManager'] = user_obj.manager.full_name
            
            if user_obj.created_at:
                data['employmentDetails']['doj'] = user_obj.created_at.date().isoformat()
            
            # 4. Compensation (CTC)
            if profile:
                data['compensationPayroll']['ctc'] = profile.ctc
            
            # 5. SYNC REAL DOCUMENTS from EmployeeDocument table
            from models import EmployeeDocument
            real_docs = session.query(EmployeeDocument).filter_by(user_id=user_id).all()
            if real_docs:
                if 'documents' not in data: data['documents'] = {}
                for d in real_docs:
                    # Sync DB status and filename back to JSON progress
                    data['documents'][d.document_type] = {
                        "name": d.document_type,
                        "filename": d.file_url.split('/')[-1] if d.file_url else "file",
                        "status": d.status,
                        "document_id": d.id
                    }

            # Mark these as locked in the data structure
            # Employee cannot change info pre-filled by Admin/HR
            data['lockedFields'] = ['fullName', 'email', 'department', 'designation', 'reportingManager', 'doj', 'ctc']

        return jsonify({
            "success": True, 
            "data": data,
            "profile_status": profile.profile_status if profile else 'draft',
            "hr_comments": profile.hr_comments if profile else None,
            "ctc": profile.ctc if profile else 0
        }), 200
    except Exception as e:
        print("ERROR in /progress:", file=sys.stderr)
        traceback.print_exc()
        return jsonify({"success": False, "message": str(e)}), 500
    finally:
        session.close()

@onboarding_bp.route("/upload", methods=["POST"])
@token_required
def upload_file(current_user):
    # ... check request.files ...
    try:
        if 'file' not in request.files:
             return jsonify({"success": False, "message": "No file part"}), 400
        
        file = request.files['file']
        doc_type = request.form.get('type', 'document')
        
        if file.filename == '':
            return jsonify({"success": False, "message": "No selected file"}), 400
            
        if file:
            # Read file content for Base64
            file_content = file.read()
            import base64
            b64_data = base64.b64encode(file_content).decode('utf-8')
            
            # Generate filename for reference/URL
            filename = f"{current_user['user_id']}_{uuid.uuid4().hex[:8]}_{file.filename}"
            # Optional: Save to disk as backup (or remove this if pure DB storage preferred)
            # filepath = os.path.join(UPLOAD_FOLDER, filename)
            # with open(filepath, 'wb') as f:
            #     f.write(file_content)

            # Database Upsert
            session = Session()
            try:
                existing_doc = session.query(EmployeeDocument).filter_by(
                    user_id=current_user['user_id'], 
                    document_type=doc_type
                ).first()
                
                if existing_doc:
                    # Update existing
                    existing_doc.file_data = b64_data
                    existing_doc.file_url = f"/api/onboarding/files/{filename}"
                    existing_doc.uploaded_at = datetime.now(timezone.utc)
                    existing_doc.status = 'pending'
                    doc = existing_doc
                else:
                    # Create new
                    doc = EmployeeDocument(
                        user_id=current_user['user_id'],
                        document_type=doc_type,
                        file_url=f"/api/onboarding/files/{filename}",
                        file_data=b64_data,
                        status='pending'
                    )
                    session.add(doc)
                
                session.commit()
                
                return jsonify({
                    "success": True, 
                    "url": doc.file_url,
                    "document_id": doc.id,
                    "filename": filename # Return filename for frontend links
                }), 200
            except Exception as e:
                session.rollback()
                raise e # Re-raise to outer except
            finally:
                session.close()
    except Exception as e:
        print("ERROR in /upload:", file=sys.stderr)
        traceback.print_exc()
        return jsonify({"success": False, "message": str(e)}), 500

@onboarding_bp.route("/files/<path:filename>")
def get_file(filename):
    # Try serving from DB first
    session = Session()
    try:
        # Construct the partial URL match or search
        # Note: We stored "/api/onboarding/files/<filename>"
        # So we search for where file_url ends with filename
        doc = session.query(EmployeeDocument).filter(EmployeeDocument.file_url.like(f"%{filename}")).first()
        
        if doc and doc.file_data:
            import base64
            import io
            from flask import send_file
            
            file_data = base64.b64decode(doc.file_data)
            return send_file(
                io.BytesIO(file_data),
                as_attachment=False,
                download_name=filename,
                mimetype='application/pdf' if filename.endswith('.pdf') else 'image/jpeg' 
            )
    except Exception as e:
        print(f"DB File Serve Error: {e}")
    finally:
        session.close()

    # Fallback to disk
    return send_from_directory(UPLOAD_FOLDER, filename)

# --- HR ENDPOINTS ---

@onboarding_bp.route("/hr/pending", methods=["GET"])
@token_required
def get_pending_onboarding(current_user):
    # if current_user['role'] not in ['Admin', 'HR']:
    #     return jsonify({'message': 'Unauthorized'}), 403
    
    session = Session()
    try:
        # Fetch users with profile where onboarding_status is submitted or pending
        # We can also join with EmployeeProfile
        
        # Logic: Get users who have started onboarding (profile exists)
        # or users who are just 'pending' from quick-setup.
        
        # 1. Users with submitted profiles
        profiles = session.query(EmployeeProfile).filter(
            EmployeeProfile.profile_status.in_(['submitted', 'rejected'])
        ).all()
        
        pending_list = []
        docs_pending_count = 0
        
        import json
        for p in profiles:
            u = session.query(User).get(p.user_id)
            if u:
                # Calculate Progress
                steps_completed = 0
                total_steps = 5
                if p.onboarding_data:
                    try:
                        data_blob = json.loads(p.onboarding_data)
                        if data_blob.get('personalInfo', {}).get('fullName'): steps_completed += 1
                        if data_blob.get('employmentDetails', {}).get('joiningDate'): steps_completed += 1
                        if data_blob.get('compensationPayroll', {}).get('accountNumber'): steps_completed += 1
                        # Docs check
                        docs_count = session.query(EmployeeDocument).filter_by(user_id=u.id).count()
                        if docs_count >= 1: steps_completed += 1 # At least 1 doc
                        
                        if data_blob.get('emergencyContact', {}).get('name'): steps_completed += 1
                    except:
                        pass
                
                # Docs Pending Logic (simplified)
                docs_count = session.query(EmployeeDocument).filter_by(user_id=u.id).count()
                if docs_count < 3: # Assuming 3 mandatory docs
                    docs_pending_count += 1

                pending_list.append({
                    "id": u.id,
                    "employee_id": f"EMP-{u.id:03d}",
                    "name": u.full_name or "Unknown",
                    "email": u.email,
                    "department": "IT", 
                    "status": p.profile_status,
                    "status_label": "HR Review" if p.profile_status == 'submitted' else "Action Required",
                    "progress": f"{steps_completed}/{total_steps}",
                    "submitted_at": p.updated_at.isoformat() if p.updated_at else None
                })
        
        stats = {
            "total_pending": len(pending_list),
            "docs_pending": docs_pending_count,
            "training_incomplete": 0, # Placeholder
            "ready_for_approval": len([x for x in pending_list if x['status'] == 'submitted'])
        }
        
        return jsonify({"success": True, "data": pending_list, "stats": stats}), 200
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500
    finally:
        session.close()

@onboarding_bp.route("/hr/review/<int:user_id>", methods=["GET"])
@token_required
def get_employee_review_data(current_user, user_id):
    # HR only
    session = Session()
    try:
        profile = session.query(EmployeeProfile).filter_by(user_id=user_id).first()
        docs = session.query(EmployeeDocument).filter_by(user_id=user_id).all()
        user = session.query(User).get(user_id)
        
        if not profile:
            return jsonify({"success": False, "message": "Profile not found"}), 404
            
        import json
        if profile.onboarding_data:
            data = json.loads(profile.onboarding_data)
        else:
            data = {}

        # Ensure all sections exist and are synced with DB
        if "personalInfo" not in data: data["personalInfo"] = {}
        if "emergencyContact" not in data: data["emergencyContact"] = {}
        if "employmentDetails" not in data: data["employmentDetails"] = {}
        if "compensationPayroll" not in data: data["compensationPayroll"] = {}

        # Sync with DB values if they exist
        data["personalInfo"].update({
            "fullName": user.full_name,
            "dob": profile.dob.isoformat() if profile.dob else data["personalInfo"].get("dob"),
            "gender": profile.gender or data["personalInfo"].get("gender"),
            "maritalStatus": profile.marital_status or data["personalInfo"].get("maritalStatus"),
            "mobile": profile.mobile or data["personalInfo"].get("mobile"),
            "email": user.email,
            "currentAddress": profile.current_address or data["personalInfo"].get("currentAddress"),
            "permanentAddress": profile.permanent_address or data["personalInfo"].get("permanentAddress"),
        })

        data["emergencyContact"].update({
            "name": profile.emergency_contact_name or data["emergencyContact"].get("name"),
            "relationship": profile.emergency_contact_relation or data["emergencyContact"].get("relationship"),
            "phone": profile.emergency_contact_phone or data["emergencyContact"].get("phone"),
            # Add aliases for OnboardingReview component
            "primaryName": profile.emergency_contact_name or data["emergencyContact"].get("primaryName"),
            "primaryRelationship": profile.emergency_contact_relation or data["emergencyContact"].get("primaryRelationship"),
            "primaryContact": profile.emergency_contact_phone or data["emergencyContact"].get("primaryContact")
        })

        data["employmentDetails"].update({
            "designation": user.job_title.name if user.job_title else None,
            "department": user.department.name if user.department else None,
            "doj": profile.joining_date.isoformat() if profile.joining_date else data["employmentDetails"].get("doj"),
            "workMode": profile.work_location or data["employmentDetails"].get("workMode"),
            "reportingManager": user.manager.full_name if user.manager else "N/A"
        })

        docs_list = {}
        for d in docs:
             docs_list[d.document_type] = {
                 "name": d.document_type,
                 "filename": d.file_url.split('/')[-1] if d.file_url else "",
                 "status": d.status
             }
        
        data["documents"] = docs_list

        prev_rejected = []
        if profile.hr_comments:
            try:
                import json
                c = json.loads(profile.hr_comments)
                prev_rejected = c.get('sections', [])
            except: pass

        return jsonify({"success": True, "data": data, "previous_rejections": prev_rejected }), 200
    finally:
        session.close()

@onboarding_bp.route("/hr/action", methods=["POST"])
@token_required
def hr_action(current_user):
    # HR only (HR Interns/Level 1 have limited access)
    if current_user.get('access_level', 1) < 2:
        return jsonify({'success': False, 'message': 'Limited Access: Only Level 2 (Managers) or Level 3 (Admins) can perform this action'}), 403

    session = Session()
    try:
        data = request.json
        user_id = data.get('user_id')
        action = data.get('action') # 'approve_all', 'reject', 'request_changes'
        comments = data.get('comments', '')
        
        profile = session.query(EmployeeProfile).filter_by(user_id=user_id).first()
        user = session.query(User).get(user_id)
        
        if not profile or not user:
            return jsonify({"success": False, "message": "Not found"}), 404
            
        # 0. Clear existing HR notifications for this candidate (for all HRs)
        session.query(Notification).filter(
            Notification.link == f"/hr/review/{user_id}",
            Notification.is_read == False
        ).update({"is_read": True}, synchronize_session=False)

        if action == 'approve_all':
            profile.profile_status = 'approved'
            user.onboarding_status = 'completed'
            
            # Save/Override Negotiated CTC
            if 'ctc' in data:
                try:
                    profile.ctc = int(data['ctc'])
                except: pass

            # Also approve all docs
            session.query(EmployeeDocument).filter_by(user_id=user_id).update({"status": "verified"})
            
            # Notify Employee
            session.add(Notification(
                user_id=user_id,
                message="Congratulations! Your onboarding has been approved.",
                type="success",
                link="/emp/dashboard"
            ))
            
        elif action == 'reject':
            profile.profile_status = 'rejected'
            
            # Serialize comments + sections
            rejected_sections = data.get('rejected_sections', [])
            import json
            try:
                # Store as JSON for structured locking
                profile.hr_comments = json.dumps({
                    "text": comments,
                    "sections": rejected_sections
                })
            except:
                profile.hr_comments = comments

            user.onboarding_status = 'rejected'
            
            # Notify Employee
            session.add(Notification(
                user_id=user_id,
                message=f"Action Required: Onboarding returned. HR Comments: {comments}",
                type="alert",
                link="/onboarding"
            ))
            
        elif action == 'request_changes':
            # Optional: If you implement specific file re-requests
            profile.profile_status = 'changes_requested'
            
            rejected_sections = data.get('rejected_sections', [])
            import json
            try:
                profile.hr_comments = json.dumps({
                    "text": comments,
                    "sections": rejected_sections
                })
            except:
                profile.hr_comments = comments
                
            user.onboarding_status = 'returned'
            
            session.add(Notification(
                user_id=user_id,
                message=f"Onboarding Update: Please address the following: {comments}",
                type="warning",
                link="/onboarding"
            ))
            
        session.commit()
        return jsonify({"success": True}), 200
    except Exception as e:
        session.rollback()
        return jsonify({"success": False, "message": str(e)}), 500
    finally:
        session.close()
