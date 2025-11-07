#!/bin/bash

echo "🔍 Audio Mind - Complete Setup Verification"
echo "==========================================="
echo ""

# Check MongoDB
echo "1️⃣  MongoDB Status:"
if brew services list | grep -q "mongodb-community.*started"; then
    echo "   ✅ MongoDB is running"
else
    echo "   ❌ MongoDB is not running"
    echo "   Run: brew services start mongodb-community"
fi
echo ""

# Check Backend
echo "2️⃣  Backend Server (Port 3000):"
if lsof -ti:3000 > /dev/null 2>&1; then
    echo "   ✅ Backend is running"
    if curl -s http://localhost:3000/health | grep -q "ok"; then
        echo "   ✅ Health check passed"
    fi
else
    echo "   ❌ Backend is not running"
    echo "   Run: cd backend && npm start"
fi
echo ""

# Check Frontend
echo "3️⃣  Frontend Server (Port 5173):"
if lsof -ti:5173 > /dev/null 2>&1; then
    echo "   ✅ Frontend is running"
else
    echo "   ❌ Frontend is not running"
    echo "   Run: cd frontend && npm run dev"
fi
echo ""

# Check Python & Whisper
echo "4️⃣  Python & OpenAI Whisper:"
if command -v python3 &> /dev/null; then
    PYTHON_VERSION=$(python3 --version)
    echo "   ✅ Python installed: $PYTHON_VERSION"
    
    if python3 -c "import whisper" 2>/dev/null; then
        echo "   ✅ OpenAI Whisper installed"
    else
        echo "   ❌ OpenAI Whisper not installed"
        echo "   Run: pip3 install openai-whisper"
    fi
else
    echo "   ❌ Python3 not found"
fi
echo ""

# Check Node modules
echo "5️⃣  Dependencies:"
if [ -d "backend/node_modules" ]; then
    echo "   ✅ Backend dependencies installed"
else
    echo "   ❌ Backend dependencies missing"
    echo "   Run: cd backend && npm install"
fi

if [ -d "frontend/node_modules" ]; then
    echo "   ✅ Frontend dependencies installed"
else
    echo "   ❌ Frontend dependencies missing"
    echo "   Run: cd frontend && npm install"
fi
echo ""

echo "==========================================="
echo "📋 Quick Start Commands:"
echo ""
echo "Start Backend:  cd backend && npm start"
echo "Start Frontend: cd frontend && npm run dev"
echo "View App:       http://localhost:5173"
echo ""
