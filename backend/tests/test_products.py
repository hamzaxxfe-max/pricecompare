import pytest


@pytest.mark.asyncio
async def test_create_product(client):
    resp = await client.post("/api/products", json={
        "name": "iPhone 15", "description": "Latest iPhone", "category": "Electronics",
    })
    assert resp.status_code == 201
    data = resp.json()
    assert data["name"] == "iPhone 15"
    assert data["category"] == "Electronics"
    assert data["store_count"] == 0


@pytest.mark.asyncio
async def test_list_products(client):
    await client.post("/api/products", json={"name": "Galaxy S24", "category": "Electronics"})
    await client.post("/api/products", json={"name": "MacBook Pro", "category": "Electronics"})
    resp = await client.get("/api/products")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) >= 2


@pytest.mark.asyncio
async def test_search_products(client):
    await client.post("/api/products", json={"name": "Sony Headphones", "category": "Audio"})
    await client.post("/api/products", json={"name": "Bose Speakers", "category": "Audio"})
    resp = await client.get("/api/products?q=sony")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) == 1
    assert data[0]["name"] == "Sony Headphones"


@pytest.mark.asyncio
async def test_filter_by_category(client):
    await client.post("/api/products", json={"name": "iPad", "category": "Electronics"})
    await client.post("/api/products", json={"name": "Chair", "category": "Furniture"})
    resp = await client.get("/api/products?category=Furniture")
    assert resp.status_code == 200
    data = resp.json()
    assert all(p["category"] == "Furniture" for p in data)


@pytest.mark.asyncio
async def test_get_product_detail(client):
    create_resp = await client.post("/api/products", json={
        "name": "Test Product", "description": "Test desc", "category": "Test",
    })
    pid = create_resp.json()["id"]

    await client.post("/api/stores", json={"name": "Store A"})
    await client.post("/api/stores", json={"name": "Store B"})

    await client.post(f"/api/products/{pid}/listings", json={"store_id": 1, "price": 99.99})
    await client.post(f"/api/products/{pid}/listings", json={"store_id": 2, "price": 89.99})

    resp = await client.get(f"/api/products/{pid}")
    assert resp.status_code == 200
    data = resp.json()
    assert data["name"] == "Test Product"
    assert data["min_price"] == 89.99
    assert data["store_count"] == 2
    assert len(data["listings"]) == 2


@pytest.mark.asyncio
async def test_add_listing_saves_price_history(client):
    await client.post("/api/products", json={"name": "History Product", "category": "Test"})
    await client.post("/api/stores", json={"name": "History Store"})

    await client.post("/api/products/1/listings", json={"store_id": 1, "price": 100.0})

    resp = await client.get("/api/products/1")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data["price_history"]) == 1
    assert data["price_history"][0]["price"] == 100.0


@pytest.mark.asyncio
async def test_categories_endpoint(client):
    await client.post("/api/products", json={"name": "A", "category": "Audio"})
    await client.post("/api/products", json={"name": "B", "category": "Video"})
    resp = await client.get("/api/products/categories")
    assert resp.status_code == 200
    cats = resp.json()
    assert "Audio" in cats
    assert "Video" in cats


@pytest.mark.asyncio
async def test_sort_by_price(client):
    await client.post("/api/products", json={"name": "Cheap", "category": "Test"})
    await client.post("/api/products", json={"name": "Expensive", "category": "Test"})
    await client.post("/api/stores", json={"name": "Sort Store"})

    await client.post("/api/products/1/listings", json={"store_id": 1, "price": 50.0})
    await client.post("/api/products/2/listings", json={"store_id": 1, "price": 200.0})

    resp = await client.get("/api/products?sort=price")
    assert resp.status_code == 200
    data = resp.json()
    names = [p["name"] for p in data]
    assert names.index("Cheap") < names.index("Expensive")


@pytest.mark.asyncio
async def test_product_not_found(client):
    resp = await client.get("/api/products/9999")
    assert resp.status_code == 404
