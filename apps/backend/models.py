from db_config import Base
from sqlalchemy import (
    Column, Integer, String, DateTime, Boolean,
    ForeignKey, Date, Time, Text
)
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
import bcrypt

# Base is already imported from db_config



class Department(Base):
    __tablename__ = 'departments'

    id = Column(Integer, primary_key=True)
    name = Column(String(100), nullable=False, unique=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class JobTitle(Base):
    __tablename__ = 'job_titles'

    id = Column(Integer, primary_key=True)
    name = Column(String(100), nullable=False)
    department_id = Column(Integer, ForeignKey('departments.id'), nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


from sqlalchemy import Table

# Association Table for User Roles
user_roles = Table('user_roles', Base.metadata,
    Column('user_id', Integer, ForeignKey('users.id')),
    Column('role_id', Integer, ForeignKey('roles.id'))
)

class Role(Base):
    __tablename__ = 'roles'
    
    id = Column(Integer, primary_key=True)
    name = Column(String(50), nullable=False, unique=True) # admin, hr, employee
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class User(Base):
    __tablename__ = 'users'

    id = Column(Integer, primary_key=True)
    full_name = Column(String(255))
    email = Column(String(120), nullable=False, unique=True)
    password_hash = Column(String(255), nullable=False)
    job_title_id = Column(Integer, ForeignKey('job_titles.id'), nullable=True)
    job_title = relationship("JobTitle", backref="job_title_users")
    
    # role = Column(String(50), nullable=False) # REMOVE
    roles = relationship('Role', secondary=user_roles, backref='role_users')
    
    department_id = Column(Integer, ForeignKey('departments.id'), nullable=True)
    department = relationship("Department", backref="department_users")
    is_verified = Column(Boolean, default=False)
    last_otp = Column(String(6), nullable=True)
    otp_created_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    onboarding_status = Column(String(20), default='pending')  
    personal_email = Column(String(255))   
    
    # New Hierarchy & Permission fields
    access_level = Column(Integer, default=1) # 1: View, 2: Manager, 3: Full Admin/HR
    manager_id = Column(Integer, ForeignKey('users.id'), nullable=True)
    
    # Relationship for hierarchy (self-referential)
    manager = relationship("User", remote_side=[id], backref="subordinates")

    def set_password(self, password):
        self.password_hash = bcrypt.hashpw(
            password.encode('utf-8'),
            bcrypt.gensalt()
        ).decode('utf-8')

    def check_password(self, password):
        return bcrypt.checkpw(
            password.encode('utf-8'),
            self.password_hash.encode('utf-8')
        )
    
    @property
    def role(self):
        """Temporary backward compatibility: return highest priority role name"""
        if not self.roles:
            return "employee"
        
        role_names = [r.name for r in self.roles]
        if "admin" in role_names: return "admin"
        if "hr" in role_names: return "hr"
        if "hr_intern" in role_names: return "hr_intern"
        if "manager" in role_names: return "manager"
        return "employee"
                      

class OTPCode(Base):
    __tablename__ = 'otp_codes'

    id = Column(Integer, primary_key=True)
    email = Column(String(120), nullable=False)
    otp_code = Column(String(6), nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    is_used = Column(Boolean, default=False)


class Attendance(Base):
    __tablename__ = "attendance"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    date = Column(Date, nullable=False)
    status = Column(String(20), nullable=False, default="Present")
    check_in = Column(Time)
    check_out = Column(Time)

    user = relationship("User", backref="attendance_records")


class Notification(Base):
    __tablename__ = 'notifications'

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    message = Column(String(255), nullable=False)
    type = Column(String(50), default='info')  # e.g., 'onboarding', 'alert'
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    link = Column(String(255), nullable=True)  # URL to redirect to

    user = relationship("User", backref="notifications")


class EmployeeProfile(Base):
    __tablename__ = 'employee_profiles'

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False, unique=True)
    
    # Personal Info
    dob = Column(Date)
    gender = Column(String(20))
    marital_status = Column(String(20))
    mobile = Column(String(15))
    current_address = Column(String(500))
    permanent_address = Column(String(500))
    
    # Employment Details (Additional to User fields)
    joining_date = Column(Date)
    work_location = Column(String(100))
    
    # Compensation (Basic placeholder)
    ctc = Column(Integer)
    
    # Emergency Contact
    emergency_contact_name = Column(String(100))
    emergency_contact_relation = Column(String(50))
    emergency_contact_phone = Column(String(15))
    
    # Status
    profile_status = Column(String(50), default='draft') # draft, submitted, approved, rejected
    hr_comments = Column(String(500))
    onboarding_data = Column(Text) # JSON blob for full form data
    
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", backref="profile")


class EmployeeDocument(Base):
    __tablename__ = 'employee_documents'

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    document_type = Column(String(50)) # aadhaar, pan, bank, photo, offer_letter
    file_url = Column(String(500)) # Keep for reference or legacy
    file_data = Column(Text) # Base64 encoded file
    status = Column(String(20), default='pending') # pending, verified, rejected
    uploaded_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    
    user = relationship("User", backref="documents")



class LeaveRequest(Base):
    __tablename__ = 'leave_requests'

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    leave_type = Column(String(50), nullable=False) # e.g., 'Sick', 'Casual', 'Vacation'
    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=False)
    reason = Column(String(500))
    status = Column(String(20), default='pending') # pending, approved, rejected
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    
    user = relationship("User", backref="leave_requests_list")  # Changed backref name to avoid conflict if any


class Holiday(Base):
    __tablename__ = 'holidays'

    id = Column(Integer, primary_key=True)
    name = Column(String(200), nullable=False)
    date = Column(Date, nullable=False, unique=True)
    holiday_type = Column(String(50), default='Fixed') # Fixed or Optional
    description = Column(String(500))
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

