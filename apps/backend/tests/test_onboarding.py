
import pytest
import jwt
from datetime import datetime, timedelta, timezone
from config import Config
from unittest.mock import patch, MagicMock

@pytest.fixture
def mock_onboarding_data():
    return {
        "personalInfo": {"dob": "1990-01-01", "gender": "Male", "mobile": "9876543210"},
        "employmentDetails": {"doj": "2023-01-01", "designation": "Developer"},
        "emergencyContact": {"primaryName": "Mom", "primaryRelationship": "Mother", "primaryContact": "1112223333"}
    }

@pytest.fixture
def auth_header():
    """Generate a valid JWT token for testing"""
    token = jwt.encode({
        'user_id': 1,
        'full_name': 'Test User',
        'email': 'test@example.com',
        'role': 'employee',
        'department_id': 1,
        'exp': datetime.now(timezone.utc) + timedelta(hours=1)
    }, Config.SECRET_KEY, algorithm='HS256')
    return {'Authorization': f'Bearer {token}'}

def test_onboarding_submit_success(client, mock_onboarding_data, auth_header):
    """Test successful onboarding submission"""
    with patch("onboarding.Session") as mock_session_cls:
        mock_session = mock_session_cls.return_value
        
        # Mock Profile query (return None so it creates new)
        mock_session.query.return_value.filter_by.return_value.first.return_value = None
        
        # Mock User query (for job title update)
        mock_user = MagicMock()
        mock_session.query.return_value.get.return_value = mock_user

        response = client.post("/api/onboarding/submit", json=mock_onboarding_data, headers=auth_header)
             
        assert response.status_code == 200
        assert response.json["success"] is True

def test_get_progress_success(client, auth_header):
    """Test fetching progress returns data"""
    with patch("onboarding.Session") as mock_session_cls:
        mock_session = mock_session_cls.return_value
        
        # Mock profile existing
        mock_profile = MagicMock()
        mock_profile.profile_status = 'draft'
        mock_profile.onboarding_data = '{"personalInfo": {"firstName": "Test"}}'
        mock_profile.dob = None 
        mock_profile.hr_comments = None # Fix serialization error
        
        # Mock specific query chain: first() for profile
        mock_session.query.return_value.filter_by.return_value.first.return_value = mock_profile
        
        # Mock User object for DOJ fallback
        mock_user = MagicMock()
        mock_user.created_at = None
        mock_session.query.return_value.get.return_value = mock_user

        response = client.get("/api/onboarding/progress", headers=auth_header)
        
        assert response.status_code == 200
        assert response.json["success"] is True

