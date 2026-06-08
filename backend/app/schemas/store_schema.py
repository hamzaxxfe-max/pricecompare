from pydantic import BaseModel, ConfigDict
from datetime import datetime


class StoreCreate(BaseModel):
    name: str
    url: str = ""
    logo_url: str = ""


class StoreOut(BaseModel):
    id: int
    name: str
    url: str
    logo_url: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
