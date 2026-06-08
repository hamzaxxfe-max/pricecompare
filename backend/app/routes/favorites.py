from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, func as sa_func
from sqlalchemy.ext.asyncio import AsyncSession

from app.db import get_db
from app.models.user import User
from app.models.product import Product
from app.models.favorite import Favorite
from app.models.listing import Listing
from app.routes.auth import get_current_user
from app.schemas.product_schema import ProductOut

router = APIRouter(prefix="/api", tags=["favorites"])


@router.post("/favorites/{product_id}", status_code=status.HTTP_201_CREATED)
async def add_favorite(product_id: int, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    product_result = await db.execute(select(Product).where(Product.id == product_id))
    if not product_result.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    existing = await db.execute(
        select(Favorite).where(Favorite.user_id == user.id, Favorite.product_id == product_id)
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Already favorited")
    fav = Favorite(user_id=user.id, product_id=product_id)
    db.add(fav)
    await db.commit()
    return {"message": "Favorited"}


@router.delete("/favorites/{product_id}")
async def remove_favorite(product_id: int, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Favorite).where(Favorite.user_id == user.id, Favorite.product_id == product_id)
    )
    fav = result.scalar_one_or_none()
    if not fav:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Favorite not found")
    await db.delete(fav)
    await db.commit()
    return {"message": "Unfavorited"}


@router.get("/favorites", response_model=list[ProductOut])
async def list_favorites(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Product).join(Favorite).where(Favorite.user_id == user.id)
        .order_by(Favorite.created_at.desc())
    )
    products = result.scalars().all()

    out = []
    for p in products:
        min_price_result = await db.execute(
            select(sa_func.min(Listing.price)).where(Listing.product_id == p.id)
        )
        min_price = min_price_result.scalar()
        store_ids_result = await db.execute(
            select(Listing.store_id).where(Listing.product_id == p.id).distinct()
        )
        out.append(ProductOut(
            id=p.id, name=p.name, description=p.description or "",
            category=p.category or "", image_url=p.image_url or "",
            created_at=p.created_at, min_price=min_price, store_count=len(store_ids_result.scalars().all()),
        ))
    return out
