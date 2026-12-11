"""Homepage banners: public list, admin upload / edit / delete."""
import uuid

from fastapi import APIRouter, Depends, File, Form, HTTPException, Response, UploadFile
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app import storage
from app.db import get_db
from app.deps import require_admin
from app.models import Banner

public_router = APIRouter(tags=["banners"])
admin_router = APIRouter(
    prefix="/admin/banners",
    tags=["admin: banners"],
    dependencies=[Depends(require_admin)],
)


def _url(key: str | None) -> str | None:
    return storage.public_url(key) if key else None


def _out(b: Banner) -> dict:
    return {
        "id": str(b.id),
        "image_url": _url(b.image_key),
        "mobile_image_url": _url(b.mobile_image_key),
        "alt": b.alt,
        "link_url": b.link_url,
        "sort_order": b.sort_order,
        "is_active": b.is_active,
    }


def _clean_link(link: str | None) -> str | None:
    link = (link or "").strip()
    if not link:
        return None
    if not link.startswith(("/", "http://", "https://")):
        raise HTTPException(422, "Link must start with /, http:// or https://")
    return link


async def _upload(file: UploadFile) -> str:
    data, ctype = await storage.read_and_validate(file)
    key = storage.make_key("banners", ctype)
    await storage.put(key, data, ctype)
    return key


async def _remove(*keys: str | None) -> None:
    """Best effort: a failed delete only leaves an unused file in R2."""
    for key in keys:
        if key:
            try:
                await storage.delete(key)
            except HTTPException:
                pass


async def _get(db: AsyncSession, banner_id: uuid.UUID) -> Banner:
    banner = await db.get(Banner, banner_id)
    if not banner:
        raise HTTPException(404, "Banner not found")
    return banner


def _has(f: UploadFile | None) -> bool:
    return bool(f and f.filename)


# ── public ───────────────────────────────────────────────

@public_router.get("/banners")
async def public_list(db: AsyncSession = Depends(get_db)):
    rows = await db.scalars(
        select(Banner).where(Banner.is_active.is_(True)).order_by(Banner.sort_order, Banner.created_at)
    )
    return [_out(b) for b in rows]


# ── admin ────────────────────────────────────────────────

@admin_router.get("")
async def admin_list(db: AsyncSession = Depends(get_db)):
    rows = await db.scalars(select(Banner).order_by(Banner.sort_order, Banner.created_at))
    return [_out(b) for b in rows]


@admin_router.post("", status_code=201)
async def create(
    file: UploadFile = File(...),
    mobile_file: UploadFile | None = File(None),
    alt: str = Form(""),
    link_url: str | None = Form(None),
    sort_order: int = Form(0),
    is_active: bool = Form(True),
    db: AsyncSession = Depends(get_db),
):
    link = _clean_link(link_url)
    image_key = await _upload(file)
    mobile_key = None
    try:
        if _has(mobile_file):
            mobile_key = await _upload(mobile_file)
        banner = Banner(
            image_key=image_key,
            mobile_image_key=mobile_key,
            alt=alt.strip(),
            link_url=link,
            sort_order=sort_order,
            is_active=is_active,
        )
        db.add(banner)
        await db.commit()
    except Exception:
        await db.rollback()
        await _remove(image_key, mobile_key)
        raise
    await db.refresh(banner)
    return _out(banner)


@admin_router.put("/{banner_id}")
async def update(
    banner_id: uuid.UUID,
    file: UploadFile | None = File(None),
    mobile_file: UploadFile | None = File(None),
    alt: str | None = Form(None),
    link_url: str | None = Form(None),
    sort_order: int | None = Form(None),
    is_active: bool | None = Form(None),
    db: AsyncSession = Depends(get_db),
):
    banner = await _get(db, banner_id)
    old_keys: list[str | None] = []

    if _has(file):
        old_keys.append(banner.image_key)
        banner.image_key = await _upload(file)
    if _has(mobile_file):
        old_keys.append(banner.mobile_image_key)
        banner.mobile_image_key = await _upload(mobile_file)
    if alt is not None:
        banner.alt = alt.strip()
    if link_url is not None:
        banner.link_url = _clean_link(link_url)
    if sort_order is not None:
        banner.sort_order = sort_order
    if is_active is not None:
        banner.is_active = is_active

    await db.commit()
    await db.refresh(banner)
    await _remove(*old_keys)  # replaced images are removed from R2
    return _out(banner)


@admin_router.delete("/{banner_id}", status_code=204)
async def delete(banner_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    banner = await _get(db, banner_id)
    keys = [banner.image_key, banner.mobile_image_key]
    await db.delete(banner)
    await db.commit()
    await _remove(*keys)
    return Response(status_code=204)