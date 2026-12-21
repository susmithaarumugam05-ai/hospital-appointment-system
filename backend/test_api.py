from app import app
from utils.security import create_token

client = app.test_client()


def auth_header(role):
    token = create_token({"id": 1, "role": role})
    return {"Authorization": f"Bearer {token}"}


def test_register_rejects_bad_input():
    res = client.post("/api/auth/register",
                      json={"name": "", "email": "abc", "password": "123"})
    assert res.status_code == 400


def test_doctors_list_needs_login():
    assert client.get("/api/doctors").status_code == 401


def test_fake_token_is_rejected():
    res = client.get("/api/appointments",
                     headers={"Authorization": "Bearer fake"})
    assert res.status_code == 401


def test_patient_cannot_add_doctor():
    res = client.post("/api/doctors", headers=auth_header("patient"), json={})
    assert res.status_code == 403


def test_patient_cannot_delete_doctor():
    res = client.delete("/api/doctors/1", headers=auth_header("patient"))
    assert res.status_code == 403


def test_doctor_cannot_book_appointment():
    res = client.post("/api/appointments", headers=auth_header("doctor"), json={})
    assert res.status_code == 403