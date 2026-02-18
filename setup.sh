#!/bin/bash

# BillMate Development Setup Script
# Run this after cloning the repository

set -e

echo "🚀 Setting up BillMate..."

# Check prerequisites
command -v node >/dev/null 2>&1 || { echo "❌ Node.js is required but not installed. Aborting." >&2; exit 1; }
command -v psql >/dev/null 2>&1 || { echo "❌ PostgreSQL is required but not installed. Aborting." >&2; exit 1; }

echo "✅ Prerequisites check passed"

# Setup backend
echo "📦 Installing backend dependencies..."
cd backend
npm install

if [ ! -f .env ]; then
    echo "📝 Creating backend .env file..."
    cp .env.example .env
    echo "⚠️  Please edit backend/.env with your credentials"
fi

cd ..

# Setup frontend
echo "📦 Installing frontend dependencies..."
cd frontend
npm install

if [ ! -f .env ]; then
    echo "📝 Creating frontend .env file..."
    cp .env.example .env
    echo "⚠️  Please edit frontend/.env with your API URL"
fi

cd ..

echo ""
echo "✨ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit backend/.env with your database URL and API keys"
echo "2. Edit frontend/.env with your backend URL"
echo "3. Create database: createdb invoiceai"
echo "4. Initialize database: cd backend && npm run init-db"
echo "5. Start backend: cd backend && npm run dev"
echo "6. Start frontend: cd frontend && npm run dev"
echo ""
echo "📚 See QUICKSTART.md for detailed instructions"
