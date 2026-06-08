import pytest


@pytest.mark.asyncio
async def test_create_store(client):
    resp = await client.post("/api/stores", json={
        "name": "Amazon", "url": "https://amazon.com",
    })
    assert resp.status_code == 201
    data = resp.json()
    assert data["name"] == "Amazon"


@pytest.mark.asyncio
async def test_create_duplicate_store(client):
    await client.post("/api/stores", json={"name": "BestBuy"})
    resp = await client.post("/api/stores", json={"name": "BestBuy"})
    assert resp.status_code == 400


@pytest.mark.asyncio
async def test_list_stores(client):
    await client.post("/api/stores", json={"name": "Store1"})
    await client.post("/api/stores", json={"name": "Store2"})
    resp = await client.get("/api/stores")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) >= 2
