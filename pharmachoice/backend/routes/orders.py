from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
import models, schemas
from auth import require_admin, get_current_user

router = APIRouter()

@router.post("/", response_model=schemas.OrderResponse, status_code=201)
def create_order(
    data: schemas.OrderCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    if current_user.role != models.UserRole.customer:
        raise HTTPException(status_code=403, detail="Only customers can place orders")

    # Validate all items and stock
    order_items = []
    total = 0.0

    for item in data.items:
        drug = db.query(models.Drug).filter(models.Drug.id == item.drug_id).first()
        if not drug:
            raise HTTPException(status_code=404, detail=f"Drug ID {item.drug_id} not found")
        if drug.stock < item.quantity:
            raise HTTPException(
                status_code=400,
                detail=f"Insufficient stock for '{drug.name}'. Available: {drug.stock}"
            )
        subtotal = round(drug.discounted_price * item.quantity, 2)
        total += subtotal
        order_items.append((drug, item.quantity, drug.discounted_price, subtotal))

    # Create order
    order = models.Order(
        user_id=current_user.id,
        total_amount=round(total, 2),
        shipping_address=data.shipping_address,
        status=models.OrderStatus.pending
    )
    db.add(order)
    db.flush()  # get order.id

    # Create items and deduct stock
    for drug, qty, price, subtotal in order_items:
        oi = models.OrderItem(
            order_id=order.id,
            drug_id=drug.id,
            quantity=qty,
            unit_price=price,
            subtotal=subtotal
        )
        db.add(oi)
        drug.stock -= qty

    db.commit()
    db.refresh(order)
    return order

@router.get("/my-orders", response_model=List[schemas.OrderResponse])
def get_my_orders(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    return db.query(models.Order).filter(models.Order.user_id == current_user.id).all()

@router.get("/", response_model=List[schemas.OrderResponse])
def get_all_orders(
    db: Session = Depends(get_db),
    _: models.User = Depends(require_admin)
):
    return db.query(models.Order).order_by(models.Order.created_at.desc()).all()

@router.patch("/{order_id}/status", response_model=schemas.OrderResponse)
def update_order_status(
    order_id: int,
    data: schemas.OrderStatusUpdate,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_admin)
):
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    # Validate status progression
    valid_transitions = {
        models.OrderStatus.pending: [models.OrderStatus.shipped],
        models.OrderStatus.shipped: [models.OrderStatus.delivered],
        models.OrderStatus.delivered: []
    }
    if data.status not in valid_transitions[order.status]:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot transition from {order.status} to {data.status}"
        )

    order.status = data.status
    db.commit()
    db.refresh(order)
    return order
