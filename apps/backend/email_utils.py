import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from config import Config
import random
import string

def generate_otp():
    """Generate a 6-digit OTP"""
    return ''.join(random.choices(string.digits, k=6))

def send_otp_email(recipient_email, otp_code):
    """Send OTP code to user's email"""
    try:
        sender_email = Config.GMAIL_USER
        sender_password = Config.GMAIL_PASSWORD
        
        subject = "Your HR System OTP Code"
        body = f"""
        <html>
            <body>
                <h2>HR Management System</h2>
                <p>Your OTP code is: <strong>{otp_code}</strong></p>
                <p>This code will expire in 10 minutes.</p>
                <p>If you didn't request this, please ignore this email.</p>
            </body>
        </html>
        """
        
        message = MIMEMultipart("alternative")
        message["Subject"] = subject
        message["From"] = sender_email
        message["To"] = recipient_email
        
        message.attach(MIMEText(body, "html"))
        
        with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
            server.login(sender_email, sender_password)
            server.sendmail(sender_email, recipient_email, message.as_string())
        
        return True
    except Exception as e:
        print(f"Error sending email: {str(e)}")
        return False

def send_test_email(recipient_email):
    """Send test email for debugging"""
    try:
        sender_email = Config.GMAIL_USER
        sender_password = Config.GMAIL_PASSWORD
        
        subject = "Test Email from HR System"
        body = "This is a test email."
        
        message = MIMEMultipart("alternative")
        message["Subject"] = subject
        message["From"] = sender_email
        message["To"] = recipient_email
        
        message.attach(MIMEText(body, "html"))
        
        with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
            server.login(sender_email, sender_password)
            server.sendmail(sender_email, recipient_email, message.as_string())
        
        return True
    except Exception as e:
        print(f"Error sending test email: {str(e)}")
        return False
