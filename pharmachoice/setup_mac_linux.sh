#!/bin/bash
echo "============================================"
echo "  PharmaChoice - Setup Script (Mac/Linux)"
echo "============================================"

echo ""
echo "[1/5] Setting up Python virtual environment..."
cd backend
python3 -m venv venv
source venv/bin/activate

echo "[2/5] Installing Python dependencies..."
pip install -r requirements.txt

echo "[3/5] Seeding database..."
python seed.py

echo "[4/5] Installing Node.js dependencies..."
cd ../frontend
npm install

echo ""
echo "[5/5] Setup complete!"
echo ""
echo "============================================"
echo "  HOW TO RUN:"
echo "============================================"
echo ""
echo "Terminal 1 (Backend):"
echo "  cd backend && source venv/bin/activate"
echo "  uvicorn main:app --reload --port 8000"
echo ""
echo "Terminal 2 (Frontend):"
echo "  cd frontend && npm start"
echo ""
echo "Then open: http://localhost:3000"
echo "Admin: admin@pharmachoice.com / Admin@1234"
echo "============================================"
