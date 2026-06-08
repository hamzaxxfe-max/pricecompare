from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional


class ProductCreate(BaseModel):
    name: str
    description: str = ""
    category: str = ""
    image_url: str = ""


class ProductOut(BaseModel):
    id: int
    name: str
    description: str
    category: str
    image_url: str
    created_at: datetime
    min_price: Optional[float] = None
    store_count: int = 0

    model_config = ConfigDict(from_attributes=True)


class ListingCreate(BaseModel):
    store_id: int
    price: float
    url: str = ""


class ListingOut(BaseModel):
    id: int
    product_id: int
    store_id: int
    store_name: str = ""
    price: float
    url: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class PriceHistoryPoint(BaseModel):
    price: float
    recorded_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ProductDetail(ProductOut):
    listings: list[ListingOut] = []
    price_history: list[PriceHistoryPoint] = []
