def test_health(client):
    """Test the health check endpoint returns 200 OK"""
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json["status"] == "healthy"

def test_departments(client):
    """Test fetching departments"""
    response = client.get("/departments")
    assert response.status_code == 200
    assert "departments" in response.json
