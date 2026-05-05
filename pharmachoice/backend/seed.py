"""
Run this script once to seed the database with initial data:
  python seed.py
"""
from database import SessionLocal, engine, Base
import models
from auth import hash_password

Base.metadata.create_all(bind=engine)
db = SessionLocal()

# ─── Admin User ──────────────────────────────────────────────────
admin = db.query(models.User).filter(models.User.email == "admin@pharmachoice.com").first()
if not admin:
    admin = models.User(
        name="PharmaChoice Admin",
        email="admin@pharmachoice.com",
        phone="9876543210",
        pin_code="560001",
        address="123 MG Road, Bengaluru, Karnataka",
        hashed_password=hash_password("Admin@1234"),
        role=models.UserRole.admin
    )
    db.add(admin)
    print("✅ Admin created: admin@pharmachoice.com / Admin@1234")

# ─── Categories ──────────────────────────────────────────────────
categories_data = [
    {"name": "Cold & Flu", "description": "Medicines for cold, cough and flu symptoms"},
    {"name": "Fever", "description": "Antipyretics and fever relief medications"},
    {"name": "Antibiotics", "description": "Prescription antibiotics for bacterial infections"},
    {"name": "Vitamins & Supplements", "description": "Daily vitamins and health supplements"},
    {"name": "Pain Relief", "description": "Analgesics and pain management drugs"},
    {"name": "Diabetes", "description": "Insulin and diabetes management medications"},
    {"name": "Blood Pressure", "description": "Antihypertensives and cardiovascular drugs"},
    {"name": "Gastric", "description": "Antacids and digestive health medications"},
]

cats = {}
for c in categories_data:
    existing = db.query(models.Category).filter(models.Category.name == c["name"]).first()
    if not existing:
        cat = models.Category(**c)
        db.add(cat)
        db.flush()
        cats[c["name"]] = cat
        print(f"✅ Category: {c['name']}")
    else:
        cats[c["name"]] = existing

db.commit()

# Reload
for name in cats:
    cats[name] = db.query(models.Category).filter(models.Category.name == name).first()

# ─── Drugs ───────────────────────────────────────────────────────
drugs_data = [
    {"name": "Crocin Cold & Flu", "category": "Cold & Flu", "original_price": 85.0, "discount_percent": 10, "stock": 150, "manufacturer": "GSK"},
    {"name": "Vicks Action 500", "category": "Cold & Flu", "original_price": 65.0, "discount_percent": 5, "stock": 8, "manufacturer": "P&G"},
    {"name": "D-Cold Total", "category": "Cold & Flu", "original_price": 72.0, "discount_percent": 12, "stock": 200, "manufacturer": "Pfizer"},
    {"name": "Calpol 500mg", "category": "Fever", "original_price": 30.0, "discount_percent": 0, "stock": 5, "manufacturer": "GSK"},
    {"name": "Dolo 650", "category": "Fever", "original_price": 28.0, "discount_percent": 0, "stock": 300, "manufacturer": "Micro Labs"},
    {"name": "Fepanil 500", "category": "Fever", "original_price": 25.0, "discount_percent": 8, "stock": 180, "manufacturer": "Cipla"},
    {"name": "Amoxicillin 500mg", "category": "Antibiotics", "original_price": 120.0, "discount_percent": 5, "stock": 7, "manufacturer": "Sun Pharma"},
    {"name": "Azithromycin 500mg", "category": "Antibiotics", "original_price": 145.0, "discount_percent": 10, "stock": 80, "manufacturer": "Cipla"},
    {"name": "Cefixime 200mg", "category": "Antibiotics", "original_price": 160.0, "discount_percent": 15, "stock": 60, "manufacturer": "Lupin"},
    {"name": "Vitamin C 500mg", "category": "Vitamins & Supplements", "original_price": 199.0, "discount_percent": 20, "stock": 250, "manufacturer": "HealthKart"},
    {"name": "Vitamin D3 1000IU", "category": "Vitamins & Supplements", "original_price": 350.0, "discount_percent": 25, "stock": 4, "manufacturer": "Abbott"},
    {"name": "Omega-3 Fish Oil", "category": "Vitamins & Supplements", "original_price": 450.0, "discount_percent": 15, "stock": 120, "manufacturer": "Himalaya"},
    {"name": "Ibuprofen 400mg", "category": "Pain Relief", "original_price": 35.0, "discount_percent": 0, "stock": 200, "manufacturer": "Sun Pharma"},
    {"name": "Combiflam Tablets", "category": "Pain Relief", "original_price": 52.0, "discount_percent": 10, "stock": 9, "manufacturer": "Sanofi"},
    {"name": "Diclofenac 50mg", "category": "Pain Relief", "original_price": 45.0, "discount_percent": 5, "stock": 140, "manufacturer": "Cipla"},
    {"name": "Metformin 500mg", "category": "Diabetes", "original_price": 55.0, "discount_percent": 0, "stock": 180, "manufacturer": "USV"},
    {"name": "Glimepiride 1mg", "category": "Diabetes", "original_price": 75.0, "discount_percent": 10, "stock": 3, "manufacturer": "Sanofi"},
    {"name": "Amlodipine 5mg", "category": "Blood Pressure", "original_price": 65.0, "discount_percent": 5, "stock": 160, "manufacturer": "Pfizer"},
    {"name": "Telmisartan 40mg", "category": "Blood Pressure", "original_price": 90.0, "discount_percent": 12, "stock": 120, "manufacturer": "Lupin"},
    {"name": "Pantoprazole 40mg", "category": "Gastric", "original_price": 80.0, "discount_percent": 10, "stock": 200, "manufacturer": "Cipla"},
    {"name": "Omeprazole 20mg", "category": "Gastric", "original_price": 60.0, "discount_percent": 8, "stock": 175, "manufacturer": "Sun Pharma"},
]

for d in drugs_data:
    existing = db.query(models.Drug).filter(models.Drug.name == d["name"]).first()
    if not existing:
        cat = cats.get(d["category"])
        if not cat:
            continue
        discounted = round(d["original_price"] - (d["original_price"] * d["discount_percent"] / 100), 2)
        drug = models.Drug(
            name=d["name"],
            category_id=cat.id,
            original_price=d["original_price"],
            discount_percent=d["discount_percent"],
            discounted_price=discounted,
            stock=d["stock"],
            manufacturer=d["manufacturer"]
        )
        db.add(drug)
        print(f"✅ Drug: {d['name']}")

db.commit()
print("\n🎉 Seeding complete!")
print("Admin login: admin@pharmachoice.com / Admin@1234")
db.close()
