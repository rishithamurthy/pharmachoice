from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from database import get_db
import models, schemas
from auth import require_admin

router = APIRouter()

def calc_discounted_price(original: float, discount: float) -> float:
    return round(original - (original * discount / 100), 2)

@router.get("/", response_model=List[schemas.DrugResponse])
def get_drugs(
    category_id: Optional[int] = Query(None),
    name: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(models.Drug)
    if category_id:
        query = query.filter(models.Drug.category_id == category_id)
    if name:
        query = query.filter(models.Drug.name.ilike(f"%{name}%"))
    return query.all()

@router.get("/low-stock", response_model=List[schemas.DrugResponse])
def get_low_stock(
    db: Session = Depends(get_db),
    _: models.User = Depends(require_admin)
):
    return db.query(models.Drug).filter(models.Drug.stock < 10).all()

@router.get("/{drug_id}", response_model=schemas.DrugResponse)
def get_drug(drug_id: int, db: Session = Depends(get_db)):
    drug = db.query(models.Drug).filter(models.Drug.id == drug_id).first()
    if not drug:
        raise HTTPException(status_code=404, detail="Drug not found")
    return drug

@router.post("/", response_model=schemas.DrugResponse, status_code=201)
def create_drug(
    data: schemas.DrugCreate,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_admin)
):
    existing = db.query(models.Drug).filter(models.Drug.name == data.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Drug with this name already exists")

    category = db.query(models.Category).filter(models.Category.id == data.category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")

    discounted = calc_discounted_price(data.original_price, data.discount_percent)
    drug = models.Drug(
        **data.dict(),
        discounted_price=discounted
    )
    db.add(drug)
    db.commit()
    db.refresh(drug)
    return drug

@router.put("/{drug_id}", response_model=schemas.DrugResponse)
def update_drug(
    drug_id: int,
    data: schemas.DrugUpdate,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_admin)
):
    drug = db.query(models.Drug).filter(models.Drug.id == drug_id).first()
    if not drug:
        raise HTTPException(status_code=404, detail="Drug not found")

    if data.name and data.name != drug.name:
        dup = db.query(models.Drug).filter(models.Drug.name == data.name).first()
        if dup:
            raise HTTPException(status_code=400, detail="Drug name already used")

    for field, value in data.dict(exclude_unset=True).items():
        setattr(drug, field, value)

    # Recalculate discounted price
    drug.discounted_price = calc_discounted_price(drug.original_price, drug.discount_percent)
    db.commit()
    db.refresh(drug)
    return drug

@router.delete("/{drug_id}", status_code=204)
def delete_drug(
    drug_id: int,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_admin)
):
    drug = db.query(models.Drug).filter(models.Drug.id == drug_id).first()
    if not drug:
        raise HTTPException(status_code=404, detail="Drug not found")
    db.delete(drug)
    db.commit()
