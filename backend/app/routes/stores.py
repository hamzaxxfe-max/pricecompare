from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db import get_db
from app.models.store import Store
from app.schemas.store_schema import StoreCreate, StoreOut

router = APIRouter(prefix="/api", tags=["stores"])


@router.get("/stores", response_model=list[StoreOut])
async def list_stores(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Store).order_by(Store.name))
    return result.scalars().all()


@router.post("/stores", response_model=StoreOut, status_code=status.HTTP_201_CREATED)
async def create_store(req: StoreCreate, db: AsyncSession = Depends(get_db)):
    existing = await db.execute(select(Store).where(Store.name == req.name))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Store already exists")
    store = Store(name=req.name, url=req.url, logo_url=req.logo_url)
    db.add(store)
    await db.commit()
    await db.refresh(store)
    return store
