from fastapi import APIRouter
from pydantic import BaseModel, EmailStr, Field

router = APIRouter(prefix="/contact", tags=["contact"])


class ContactIn(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    phone: str | None = Field(default=None, max_length=20)
    topic: str = Field(max_length=40)
    message: str = Field(min_length=10, max_length=2000)


@router.post("", status_code=201)
async def create_message(data: ContactIn):
    # TODO: save to the database and/or email it to your support inbox
    return {"ok": True}

    