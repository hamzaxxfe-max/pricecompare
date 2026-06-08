import pytest


@pytest.mark.asyncio
async def test_register(client):
    resp = await client.post("/api/register", json={
        "username": "testuser", "email": "test@example.com", "password": "pass123",
    })
    assert resp.status_code == 200
    data = resp.json()
    assert data["username"] == "testuser"
    assert "access_token" in data


@pytest.mark.asyncio
async def test_register_duplicate(client):
    await client.post("/api/register", json={
        "username": "dupuser", "email": "dup@example.com", "password": "pass123",
    })
    resp = await client.post("/api/register", json={
        "username": "dupuser", "email": "dup@example.com", "password": "pass123",
    })
    assert resp.status_code == 400


@pytest.mark.asyncio
async def test_login(client):
    await client.post("/api/register", json={
        "username": "loginuser", "email": "login@example.com", "password": "pass123",
    })
    resp = await client.post("/api/login", json={
        "username": "loginuser", "password": "pass123",
    })
    assert resp.status_code == 200
    data = resp.json()
    assert data["username"] == "loginuser"
    assert "access_token" in data


@pytest.mark.asyncio
async def test_login_wrong_password(client):
    await client.post("/api/register", json={
        "username": "badpw", "email": "bad@example.com", "password": "correct",
    })
    resp = await client.post("/api/login", json={
        "username": "badpw", "password": "wrong",
    })
    assert resp.status_code == 401


@pytest.mark.asyncio
async def test_login_nonexistent(client):
    resp = await client.post("/api/login", json={
        "username": "nonexistent", "password": "anything",
    })
    assert resp.status_code == 401
