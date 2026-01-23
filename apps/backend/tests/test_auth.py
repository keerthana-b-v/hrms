
import pytest
import json
from unittest.mock import patch, MagicMock

def test_login_success(client):
    """Test successful login with valid credentials (mocked)"""
    # 1. Mock the DB query to return a user
    with patch("auth.Session") as mock_session_cls:
        mock_session = mock_session_cls.return_value
        
        # Create a mock user
        mock_user = MagicMock()
        mock_user.id = 1
        mock_user.email = "test@example.com"
        mock_user.password_hash = "$2b$12$somehashedpassword..." # Mock hash
        mock_user.full_name = "Test User"
        mock_user.role = "employee"
        mock_user.department_id = 1
        mock_user.job_title = "Developer"
        # Since the same mock is returned for Department query, set name
        mock_user.name = "Engineering" 

        mock_session.query.return_value.filter_by.return_value.first.return_value = mock_user
        
        # Mock bcrypt to say password matches
        with patch("auth.bcrypt.checkpw", return_value=True):
            response = client.post("/auth/login", json={
                "email": "test@example.com",
                "password": "correct_password"
            })

            assert response.status_code == 200
            data = response.json
            assert data["success"] is True
            assert "token" in data
            assert data["user"]["email"] == "test@example.com"

def test_login_failure_wrong_password(client):
    """Test login fails with incorrect password"""
    with patch("auth.Session") as mock_session_cls:
        mock_session = mock_session_cls.return_value
        
        mock_user = MagicMock()
        mock_user.email = "test@example.com"
        mock_user.password_hash = "hashed_pw" 

        mock_session.query.return_value.filter_by.return_value.first.return_value = mock_user

        # Mock bcrypt to say password DOES NOT match
        with patch("auth.bcrypt.checkpw", return_value=False):
            response = client.post("/auth/login", json={
                "email": "test@example.com",
                "password": "wrong_password"
            })
            
            assert response.status_code == 401
            assert response.json["success"] is False

def test_request_otp(client):
    """Test requesting an OTP sends an email"""
    with patch("auth.Session") as mock_session:
        # Mock user exists
        mock_session.return_value.query.return_value.filter_by.return_value.first.return_value = MagicMock()
        
        with patch("auth.send_otp_email") as mock_send:
            response = client.post("/auth/request-otp", json={
                "email": "test@example.com"
            })
            
            assert response.status_code == 200
            assert response.json["success"] is True
            mock_send.assert_called_once()
