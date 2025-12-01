#!/bin/bash

# 🚀 Quick Start Script for English AI Chat App

echo "📦 Installing backend dependencies..."
cd backend-english-ai
npm install
cd ..

echo "📦 Installing frontend dependencies..."
cd frontend-english
npm install
cd ..

echo ""
echo "✅ Dependencies installed successfully!"
echo ""
echo "📝 Next steps:"
echo "1. Copy .env files:"
echo "   - backend-english-ai/.env.example -> backend-english-ai/.env"
echo "   - frontend-english/.env.example -> frontend-english/.env"
echo ""
echo "2. Update your API keys in .env files"
echo ""
echo "3. Start the development servers:"
echo "   Terminal 1: cd backend-english-ai && npm run start:dev"
echo "   Terminal 2: cd frontend-english && npm run dev"
echo ""
echo "🚀 Or use Docker:"
echo "   docker-compose up --build"
echo ""
echo "🌐 Access the app at: http://localhost:5173"
