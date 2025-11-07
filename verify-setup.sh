#!/bin/bash

echo "🔍 Verifying Audio Mind Project Setup..."
echo ""

# Check Node.js
echo "✓ Checking Node.js..."
node --version || echo "❌ Node.js not found"

# Check Python
echo "✓ Checking Python..."
python3 --version || echo "❌ Python3 not found"

# Check npm
echo "✓ Checking npm..."
npm --version || echo "❌ npm not found"

echo ""
echo "📁 Checking Project Structure..."

# Check frontend
if [ -d "frontend" ]; then
    echo "✓ Frontend directory exists"
    if [ -f "frontend/package.json" ]; then
        echo "  ✓ Frontend package.json exists"
    fi
    if [ -d "frontend/node_modules" ]; then
        echo "  ✓ Frontend dependencies installed"
    fi
    if [ -f "frontend/tailwind.config.js" ]; then
        echo "  ✓ TailwindCSS configured"
    fi
else
    echo "❌ Frontend directory missing"
fi

# Check backend
if [ -d "backend" ]; then
    echo "✓ Backend directory exists"
    if [ -f "backend/package.json" ]; then
        echo "  ✓ Backend package.json exists"
    fi
    if [ -d "backend/node_modules" ]; then
        echo "  ✓ Backend dependencies installed"
    fi
    if [ -f "backend/server.js" ]; then
        echo "  ✓ Server file exists"
    fi
    if [ -f "backend/scripts/transcribe.py" ]; then
        echo "  ✓ Python transcription script exists"
    fi
    if [ -f "backend/scripts/requirements.txt" ]; then
        echo "  ✓ Python requirements file exists"
    fi
else
    echo "❌ Backend directory missing"
fi

echo ""
echo "📝 Checking Configuration Files..."

if [ -f "frontend/.env" ]; then
    echo "✓ Frontend .env exists"
else
    echo "⚠️  Frontend .env missing (copy from .env.example)"
fi

if [ -f "backend/.env" ]; then
    echo "✓ Backend .env exists"
else
    echo "⚠️  Backend .env missing (copy from .env.example)"
fi

echo ""
echo "🎉 Setup verification complete!"
echo ""
echo "Next steps:"
echo "1. Install Python dependencies: cd backend && pip3 install -r scripts/requirements.txt"
echo "2. Start backend: cd backend && npm start"
echo "3. Start frontend: cd frontend && npm run dev"
