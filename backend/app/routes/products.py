from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func as sa_func, desc
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from app.db import get_db
from app.models.product import Product
from app.models.listing import Listing
from app.models.store import Store
from app.models.price_history import PriceHistory
from app.schemas.product_schema import (
    ProductCreate, ProductOut, ProductDetail,
    ListingCreate, ListingOut, PriceHistoryPoint,
)

router = APIRouter(prefix="/api", tags=["products"])


@router.get("/products", response_model=list[ProductOut])
async def list_products(
    q: str = Query("", max_length=200),
    category: str = Query("", max_length=100),
    sort: str = Query("name", pattern="^(name|price|newest)$"),
    db: AsyncSession = Depends(get_db),
):
    query = select(Product)

    if q:
        query = query.where(Product.name.ilike(f"%{q}%"))
    if category:
        query = query.where(Product.category == category)

    if sort == "newest":
        query = query.order_by(desc(Product.created_at))
    else:
        query = query.order_by(Product.name)

    result = await db.execute(query)
    products = result.scalars().all()

    out = []
    for p in products:
        listing_result = await db.execute(
            select(sa_func.min(Listing.price), sa_func.count(Listing.id.distinct()))
            .where(Listing.product_id == p.id)
        )
        row = listing_result.one()
        min_price = row[0]
        store_count = row[1] if row[1] else 0

        store_ids_result = await db.execute(
            select(Listing.store_id).where(Listing.product_id == p.id).distinct()
        )
        actual_store_count = len(store_ids_result.scalars().all())

        out.append(ProductOut(
            id=p.id, name=p.name, description=p.description or "",
            category=p.category or "", image_url=p.image_url or "",
            created_at=p.created_at, min_price=min_price, store_count=actual_store_count,
        ))

    if sort == "price":
        out.sort(key=lambda x: (x.min_price is None, x.min_price or 0))

    return out


@router.get("/products/categories", response_model=list[str])
async def list_categories(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Product.category).distinct().where(Product.category != ""))
    return sorted(result.scalars().all())


@router.get("/products/{product_id}", response_model=ProductDetail)
async def get_product(product_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Product).where(Product.id == product_id))
    product = result.scalar_one_or_none()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    listing_result = await db.execute(
        select(Listing).where(Listing.product_id == product_id)
    )
    listings = listing_result.scalars().all()

    listing_outs = []
    for lst in listings:
        store_result = await db.execute(select(Store).where(Store.id == lst.store_id))
        store = store_result.scalar_one_or_none()
        listing_outs.append(ListingOut(
            id=lst.id, product_id=lst.product_id, store_id=lst.store_id,
            store_name=store.name if store else "Unknown",
            price=lst.price, url=lst.url or "",
            created_at=lst.created_at,
        ))

    price_history_result = await db.execute(
        select(PriceHistory).where(PriceHistory.listing_id.in_([l.id for l in listings]))
        .order_by(PriceHistory.recorded_at)
        if listings else select(PriceHistory).where(PriceHistory.listing_id == -1)
    )
    history_points = price_history_result.scalars().all() if listings else []
    price_history_out = [
        PriceHistoryPoint(price=h.price, recorded_at=h.recorded_at)
        for h in history_points
    ]

    store_ids = set(l.store_id for l in listings)

    return ProductDetail(
        id=product.id, name=product.name, description=product.description or "",
        category=product.category or "", image_url=product.image_url or "",
        created_at=product.created_at,
        min_price=min((l.price for l in listings), default=None),
        store_count=len(store_ids),
        listings=listing_outs, price_history=price_history_out,
    )


@router.post("/products", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
async def create_product(req: ProductCreate, db: AsyncSession = Depends(get_db)):
    product = Product(
        name=req.name, description=req.description,
        category=req.category, image_url=req.image_url,
    )
    db.add(product)
    await db.commit()
    await db.refresh(product)
    return ProductOut(
        id=product.id, name=product.name, description=product.description or "",
        category=product.category or "", image_url=product.image_url or "",
        created_at=product.created_at, min_price=None, store_count=0,
    )


@router.post("/products/{product_id}/listings", response_model=ListingOut, status_code=status.HTTP_201_CREATED)
async def add_listing(product_id: int, req: ListingCreate, db: AsyncSession = Depends(get_db)):
    product_result = await db.execute(select(Product).where(Product.id == product_id))
    if not product_result.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    store_result = await db.execute(select(Store).where(Store.id == req.store_id))
    store = store_result.scalar_one_or_none()
    if not store:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Store not found")

    listing = Listing(product_id=product_id, store_id=req.store_id, price=req.price, url=req.url)
    db.add(listing)
    await db.flush()

    history = PriceHistory(listing_id=listing.id, price=req.price)
    db.add(history)
    await db.commit()
    await db.refresh(listing)

    return ListingOut(
        id=listing.id, product_id=listing.product_id, store_id=listing.store_id,
        store_name=store.name, price=listing.price, url=listing.url or "",
        created_at=listing.created_at,
    )
