import pytest


@pytest.mark.asyncio
async def test_add_favorite(client):
    await client.post("/api/register", json={
        "username": "favuser", "email": "fav@test.com", "password": "pass",
    })
    login = await client.post("/api/login", json={"username": "favuser", "password": "pass"})
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    await client.post("/api/products", json={"name": "Fav Product", "category": "Test"})
    resp = await client.post("/api/favorites/1", headers=headers)
    assert resp.status_code == 201


@pytest.mark.asyncio
async def test_add_favorite_duplicate(client):
    await client.post("/api/register", json={
        "username": "dup", "email": "dup@test.com", "password": "pass",
    })
    login = await client.post("/api/login", json={"username": "dup", "password": "pass"})
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    await client.post("/api/products", json={"name": "Dup Product", "category": "Test"})
    await client.post("/api/favorites/1", headers=headers)
    resp = await client.post("/api/favorites/1", headers=headers)
    assert resp.status_code == 400


@pytest.mark.asyncio
async def test_remove_favorite(client):
    await client.post("/api/register", json={
        "username": "remuser", "email": "rem@test.com", "password": "pass",
    })
    login = await client.post("/api/login", json={"username": "remuser", "password": "pass"})
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    await client.post("/api/products", json={"name": "Rem Product", "category": "Test"})
    await client.post("/api/favorites/1", headers=headers)
    resp = await client.delete("/api/favorites/1", headers=headers)
    assert resp.status_code == 200


@pytest.mark.asyncio
async def test_remove_nonexistent_favorite(client):
    await client.post("/api/register", json={
        "username": "none", "email": "none@test.com", "password": "pass",
    })
    login = await client.post("/api/login", json={"username": "none", "password": "pass"})
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    resp = await client.delete("/api/favorites/1", headers=headers)
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_list_favorites(client):
    await client.post("/api/register", json={
        "username": "listfav", "email": "list@test.com", "password": "pass",
    })
    login = await client.post("/api/login", json={"username": "listfav", "password": "pass"})
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    await client.post("/api/products", json={"name": "Fav1", "category": "Test"})
    await client.post("/api/products", json={"name": "Fav2", "category": "Test"})
    await client.post("/api/favorites/1", headers=headers)
    await client.post("/api/favorites/2", headers=headers)

    resp = await client.get("/api/favorites", headers=headers)
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) == 2


@pytest.mark.asyncio
async def test_favorites_requires_auth(client):
    resp = await client.get("/api/favorites")
    assert resp.status_code == 403


@pytest.mark.asyncio
async def test_favorite_nonexistent_product(client):
    await client.post("/api/register", json={
        "username": "badfav", "email": "badfav@test.com", "password": "pass",
    })
    login = await client.post("/api/login", json={"username": "badfav", "password": "pass"})
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    resp = await client.post("/api/favorites/9999", headers=headers)
    assert resp.status_code == 404
