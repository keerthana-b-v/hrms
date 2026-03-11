# from flask import Flask, jsonify, request
# from flask_cors import CORS
# from config import Config
# from db_config import init_db, Session
# from auth import auth_bp
# from user import user_bp
# from dashboard import dashboard_bp
# from employee_registration import employee_bp
# from attendance import attendance_bp
# from models import Department, User, JobTitle

# app = Flask(__name__)
# app.config.from_object(Config)

# # Allow all origins during development
# CORS(app, resources={r"/*": {"origins": "*"}}, supports_credentials=True)

# # Initialize DB
# init_db()

# # Register blueprints
# app.register_blueprint(auth_bp)
# app.register_blueprint(user_bp)
# app.register_blueprint(dashboard_bp)
# app.register_blueprint(attendance_bp)
# app.register_blueprint(employee_bp, url_prefix="/api/employee")


# @app.route("/departments", methods=["GET"])
# def get_departments():
#     session = Session()
#     try:
#         departments = session.query(Department).all()
#         return jsonify(
#             {
#                 "success": True,
#                 "departments": [{"id": d.id, "name": d.name} for d in departments],
#             }
#         ), 200
#     except Exception as e:
#         return jsonify({"success": False, "message": str(e)}), 500
#     finally:
#         session.close()


# @app.route("/api/job_titles", methods=["GET"])
# def get_job_titles():
#     """
#     Returns all job titles. Optional query param:
#       department_id: integer
#     """
#     session = Session()
#     try:
#         department_id = request.args.get("department_id", type=int)
#         query = session.query(JobTitle)

#         if department_id:
#             query = query.filter(JobTitle.department_id == department_id)

#         job_titles = query.order_by(JobTitle.name.asc()).all()

#         return jsonify(
#             [
#                 {
#                     "id": jt.id,
#                     "name": jt.name,
#                     "department_id": jt.department_id,
#                 }
#                 for jt in job_titles
#             ]
#         ), 200
#     except Exception as e:
#         return jsonify({"success": False, "message": str(e)}), 500
#     finally:
#         session.close()


# @app.route("/health", methods=["GET"])
# def health_check():
#     return jsonify({"status": "healthy"}), 200

# @app.route('/api/quick-setup', methods=['POST'])
# def quick_setup():
#     data = request.json  # {full_name, email (personal), department, job_title, temp_password}
    
#     session = Session()
#     try:
#         # 1. Generate corporate email
#         username = data['full_name'].lower().replace(' ', '.')
#         corporate_email = f"{username}@yourcompany.com"
        
#         # 2. Create user account
#         temp_pass = data.get('temp_password', generate_temp_password())
#         user = User(
#             full_name=data['full_name'],
#             email=corporate_email,  # Store CORPORATE email in DB
#             password_hash=hash_password(temp_pass),
#             department_id=get_dept_id(data['department']),
#             job_title=data['job_title'],
#             role='employee',
#             onboarding_status='pending'
#         )
#         session.add(user)
#         session.commit()
        
#         # 3. Send INVITE to PERSONAL email
#         send_email(
#             to=data['email'],  # PERSONAL EMAIL
#             subject="Welcome to CompanyName - Complete Onboarding",
#             html=f"""
#             <h2>Hi {data['full_name']}</h2>
#             <p>Your account is ready!</p>
#             <p><strong>Corporate Email:</strong> {corporate_email}</p>
#             <p><strong>Temp Password:</strong> {temp_pass}</p>
#             <p><a href="https://yourapp.com/login">Login & Complete Onboarding →</a></p>
#             """
#         )
        
#         return jsonify({'success': True, 'corporate_email': corporate_email})
#     finally:
#         session.close()

# # TEST ENDPOINT - Add to app.py FIRST
# @app.route('/api/test-email', methods=['GET'])
# def test_email():
#     try:
#         msg = Message(
#             subject="🧪 TEST EMAIL - Flask Mail Working!",
#             recipients=["sanjanav651@gmail.com"],  # YOUR EMAIL
#             body="If you see this = Flask-Mail WORKS!"
#         )
#         mail.send(msg)
#         return jsonify({"success": True, "message": "Test email sent!"})
#     except Exception as e:
#         return jsonify({"error": str(e)}), 500



# if __name__ == "__main__":
#     app.run(
#         debug=Config.FLASK_ENV == "development",
#         host="0.0.0.0",
#         port=5000,
#     )

from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_mail import Mail, Message
from config import Config
from db_config import init_db, Session
from auth import auth_bp
from user import user_bp, token_required
from dashboard import dashboard_bp
from employee_registration import employee_bp
from attendance import attendance_bp
from onboarding import onboarding_bp # New
from leave import leave_bp # New
from admin import admin_bp # New
from models import Department, User, JobTitle, EmployeeProfile, EmployeeDocument, Notification, Role, Holiday # Added Holiday
import secrets # Added secrets
import re # Added re
import bcrypt # Ensure bcrypt is imported
from datetime import datetime, timezone, date
from sqlalchemy import func

# ...

app = Flask(__name__)
app.config.from_object(Config)

@app.route("/api/managers", methods=["GET"])
def get_managers():
    session = Session()
    try:
        # Fetch users with role 'manager' (case insensitive)
        managers = session.query(User).join(User.roles).filter(func.lower(Role.name) == 'manager').all()
        return jsonify({
            "success": True,
            "managers": [{"id": m.id, "name": m.full_name, "email": m.email} for m in managers]
        }), 200
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500
    finally:
        session.close()

# 🔥 FLASK-MAIL CONFIG - CRITICAL!
app.config.update({
    'MAIL_SERVER': 'smtp.gmail.com',
    'MAIL_PORT': 587,
    'MAIL_USE_TLS': True,
    'MAIL_USERNAME': 'keerthanabv89@gmail.com',  # ← CHANGE YOUR GMAIL
    'MAIL_PASSWORD': 'cusp ctuy tpwk ktym',  # ← GMAIL APP PASSWORD (16 chars)
    'MAIL_DEFAULT_SENDER': 'keerthanabv89@gmail.com',
})

# 🔥 INITIALIZE MAIL - THIS WAS MISSING!
mail = Mail(app)

# Allow all origins during development
CORS(app, resources={r"/*": {"origins": "*"}}, supports_credentials=True)

# Initialize DB
init_db()

# Register blueprints
app.register_blueprint(auth_bp)
app.register_blueprint(user_bp)
app.register_blueprint(dashboard_bp)
app.register_blueprint(attendance_bp)
app.register_blueprint(employee_bp, url_prefix="/api/employee")
app.register_blueprint(onboarding_bp) # New
app.register_blueprint(leave_bp) # New
app.register_blueprint(admin_bp) # New

@app.route("/departments", methods=["GET"])
def get_departments():
    session = Session()
    try:
        departments = session.query(Department).all()
        return jsonify({
            "success": True,
            "departments": [{"id": d.id, "name": d.name} for d in departments],
        }), 200
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500
    finally:
        session.close()

@app.route("/api/job_titles", methods=["GET"])
def get_job_titles():
    session = Session()
    try:
        department_id = request.args.get("department_id", type=int)
        query = session.query(JobTitle)

        if department_id:
            query = query.filter(JobTitle.department_id == department_id)

        job_titles = query.order_by(JobTitle.name.asc()).all()

        return jsonify([
            {
                "id": jt.id,
                "name": jt.name,
                "department_id": jt.department_id,
            }
            for jt in job_titles
        ]), 200
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500
    finally:
        session.close()

@app.route("/health", methods=["GET"])
def health_check():
    return jsonify({"status": "healthy"}), 200

# 🔥 HELPER FUNCTIONS
def generate_temp_password():
    return secrets.token_urlsafe(8)

def get_dept_id(dept_name):
    session = Session()
    try:
        dept = session.query(Department).filter(Department.name == dept_name).first()
        return dept.id if dept else None
    finally:
        session.close()

def hash_password(password):
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def send_email(to_email, subject, html):
    """Send email using Flask-Mail"""
    try:
        msg = Message(
            subject=subject,
            recipients=[to_email],
            html=html
        )
        mail.send(msg)
        print(f"✅ Email sent to: {to_email}")
        return True
    except Exception as e:
        print(f"❌ Email failed: {str(e)}")
        return False

# 🔥 FIXED QUICK SETUP - USES PERSONAL EMAIL DIRECTLY
@app.route('/api/quick-setup', methods=['POST'])
def quick_setup():
    data = request.json
    print("📨 QUICK SETUP DATA:", data)
    
    session = Session()
    try:
        # 1. Use PERSONAL EMAIL directly (no corporate generation)
        personal_email = data.get('personal_email', '').strip().lower()
        if not personal_email:
             return jsonify({'success': False, 'message': 'Personal Email is required'}), 400
             
        # Use provided password or generate new one if empty
        temp_pass = data.get('temp_password')
        if not temp_pass: 
            temp_pass = generate_temp_password()
        
        # 2. Check if user already exists
        existing_user = session.query(User).filter(User.email == personal_email).first()
        if existing_user:
            return jsonify({'success': False, 'message': 'User already exists!'}), 400
        
        # Resolve IDs
        dept_id = get_dept_id(data['department'])
        
        job_title_name = data.get('job_title')
        job_title_obj = session.query(JobTitle).filter_by(name=job_title_name, department_id=dept_id).first()
        job_title_id = job_title_obj.id if job_title_obj else None

        # 3. Create user with PERSONAL EMAIL
        user = User(
            full_name=data['full_name'],
            email=personal_email,  # ← USE PERSONAL EMAIL DIRECTLY
            password_hash=hash_password(temp_pass),
            job_title_id=job_title_id, # FIX: Pass ID, not string name
            department_id=dept_id,
            # role='employee', # REMOVED - not a column
            onboarding_status='pending'  # Add this column to User model
        )
        
        # Assign Role
        requested_role = data.get('role', 'employee')
        role_obj = session.query(Role).filter_by(name=requested_role).first()
        if not role_obj:
            role_obj = Role(name=requested_role)
            session.add(role_obj)
        user.roles.append(role_obj)

        session.add(user)
        session.flush() # Get user.id

        # 3b. Create Initial Profile with CTC
        profile = EmployeeProfile(
            user_id=user.id,
            ctc=data.get('ctc', 0),
            joining_date=date.today(), # Set DOJ to today by default for quick setup
            profile_status='pending'
        )
        session.add(profile)
        session.commit()
        
        print(f"✅ User created: {personal_email} (ID: {user.id}) with CTC: {data.get('ctc')}")
        
        # 4. Send INVITE to SAME EMAIL (personal)
        email_sent = send_email(
            to_email=personal_email,
            subject="🎉 Welcome! Complete Your Onboarding",
            html=f"""
            <div style="font-family: -apple-system, BlinkMacSystemFont, sans-serif; max-width: 600px;">
                <h2 style="color: #111827;">Hi {data['full_name']}! 👋</h2>
                <p>Your account is ready at CompanyName!</p>
                
                <div style="background: #f0f9ff; padding: 20px; border-radius: 12px; border-left: 4px solid #006c8b; margin: 20px 0;">
                    <h3 style="margin: 0 0 10px 0; color: #006c8b;">Login Credentials</h3>
                    <p><strong>Email:</strong> {personal_email}</p>
                    <p><strong>Temporary Password:</strong> <code style="background: #f3f4f6; padding: 4px 8px; border-radius: 6px; font-family: monospace;">{temp_pass}</code></p>
                    <a href="http://localhost:3000/login" style="display: inline-block; background: #006c8b; color: white; padding: 12px 24px; text-decoration: none; border-radius: 10px; font-weight: 600; margin-top: 12px;">Login & Start Onboarding →</a>
                </div>
                
                <p><em>After login, you'll complete onboarding (5 mins) and set your permanent password.</em></p>
                <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
                <p style="color: #6b7280; font-size: 14px;">Best regards,<br>HR Team</p>
            </div>
            """
        )
        
        if email_sent:
            return jsonify({
                'success': True, 
                'message': 'Employee created & invite sent!',
                'email': personal_email,
                'user_id': user.id
            })
        else:
            return jsonify({'success': False, 'message': 'User created but email failed!'}), 400
            
    except Exception as e:
        session.rollback()
        print(f"❌ QUICK SETUP ERROR: {str(e)}")
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()

# 🔥 TEST EMAIL ENDPOINT
@app.route('/api/test-email', methods=['GET'])
def test_email():
    try:
        msg = Message(
            subject="🧪 TEST - Flask Mail Working!",
            recipients=["sanjanav651@gmail.com"],
            html="<h2>✅ Flask-Mail is CONFIGURED CORRECTLY!</h2><p>Setup working perfectly!</p>"
        )
        mail.send(msg)
        return jsonify({"success": True, "message": "Test email sent to sanjanav651@gmail.com!"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# 🔥 NOTIFICATION ENDPOINTS

@app.route('/api/notifications', methods=['GET'])
@token_required
def get_notifications(current_user):
    session = Session()
    try:
        user_id = current_user['user_id']
        user = session.query(User).get(user_id)
        
        notifications = []
        
        # 1. Fetch real notifications from DB
        db_notifs = session.query(Notification).filter_by(user_id=user_id, is_read=False).order_by(Notification.created_at.desc()).all()
        for n in db_notifs:
            notifications.append({
                'id': n.id,
                'message': n.message,
                'type': n.type,
                'link': n.link,
                'created_at': n.created_at.isoformat(),
                'is_read': n.is_read
            })
        
        # 2. Virtual Notification based on onboarding_status (for employees)
        if user.role.lower() not in ['hr', 'admin', 'hr_intern']:
             if user.onboarding_status in ['pending', 'rejected', 'returned']:
                msg = "Welcome! Please click here to complete your onboarding details."
                type_ = "onboarding"
                if user.onboarding_status in ['rejected', 'returned']:
                    msg = "Action Required: Please update your onboarding details."
                    type_ = "alert"

                notifications.append({
                    'id': 999999, # Virtual ID
                    'message': msg,
                    'type': type_,
                    'link': "/onboarding",
                    'created_at': datetime.now(timezone.utc).isoformat()
                })
        
        # 3. Virtual Notifications for HR (Pending Reviews)
        if user.role.lower() in ['hr', 'admin', 'hr_intern']:
            pending_reviews = session.query(EmployeeProfile).filter_by(profile_status='submitted').all()
            for p in pending_reviews:
                # Get applicant name
                applicant = session.query(User).get(p.user_id)
                name = applicant.full_name if applicant else "Unknown"
                
                notifications.append({
                    'id': 900000 + p.id, # Virtual ID
                    'message': f"Review Required: Onboarding submission from {name}",
                    'type': "info",
                    'link': f"/hr/review/{p.user_id}",
                    'created_at': p.updated_at.isoformat() if p.updated_at else datetime.now(timezone.utc).isoformat()
                })

        return jsonify({
            'success': True,
            'notifications': notifications
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()

@app.route('/api/notifications/<int:notif_id>/read', methods=['POST'])
@token_required
def mark_notification_read(current_user, notif_id):
    session = Session()
    try:
        notif = session.query(Notification).get(notif_id)
        if notif and notif.user_id == current_user['user_id']:
            notif.is_read = True
            session.commit()
            return jsonify({'success': True}), 200
        return jsonify({'success': False, 'message': 'Notification not found'}), 404
    except Exception as e:
        session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()

@app.route('/api/holidays', methods=['GET'])
@token_required
def get_public_holidays(current_user):
    """Public endpoint for all employees to view the holiday calendar"""
    session = Session()
    try:
        holidays = session.query(Holiday).order_by(Holiday.date.asc()).all()
        return jsonify({
            'success': True,
            'holidays': [{
                'date': h.date.isoformat(),
                'name': h.name,
                'type': h.holiday_type,
                'description': h.description
            } for h in holidays]
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()

if __name__ == "__main__":
    app.run(
        debug=Config.FLASK_ENV == "development",
        host="0.0.0.0",
        port=5000,
    )
