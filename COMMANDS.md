# 🚀 Quick Command Reference

## Installation & Setup

### Backend Setup
```bash
cd backend

# Install new dependencies
npm install i18next i18next-fs-backend

# Run database migration (adds EU compliance columns)
npm run migrate

# Start development server
npm run dev
```

### Frontend Setup
```bash
cd frontend

# Install i18n dependencies
npm install react-i18next i18next i18next-browser-languagedetector

# Start development server
npm run dev
```

---

## Database Commands

### Run Initial Schema
```bash
cd backend
npm run init-db
```

### Run Migrations
```bash
cd backend
npm run migrate
```

### Verify Migration
```bash
psql $DATABASE_URL -c "\d users"
psql $DATABASE_URL -c "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'users' AND column_name IN ('language', 'is_kleinunternehmer', 'vat_number');"
```

### Rollback (if needed)
```bash
psql $DATABASE_URL -c "ALTER TABLE users DROP COLUMN IF EXISTS language;"
# See backend/src/config/migrations/001_eu_compliance.sql for full rollback
```

---

## File Replacement Commands

### Backup Original Files
```bash
cd backend/src

# Backup controllers
cp controllers/invoiceController.js controllers/invoiceController.backup.js

# Backup services
cp services/pdfService.js services/pdfService.backup.js
cp services/openaiService.js services/openaiService.backup.js
```

### Replace with New Versions
```bash
cd backend/src

# Replace invoice controller
cp controllers/invoiceController.v2.js controllers/invoiceController.js

# Replace PDF service
cp services/pdfService.v2.js services/pdfService.js

# Replace OpenAI service
cp services/openaiService.v2.js services/openaiService.js
```

### Restore Backups (if needed)
```bash
cd backend/src

# Restore controllers
cp controllers/invoiceController.backup.js controllers/invoiceController.js

# Restore services
cp services/pdfService.backup.js services/pdfService.js
cp services/openaiService.backup.js services/openaiService.js
```

---

## Testing Commands

### Test Database Migration
```bash
# Should return 2 rows (language, is_kleinunternehmer)
psql $DATABASE_URL -c "SELECT column_name FROM information_schema.columns WHERE table_name = 'users' AND column_name IN ('language', 'is_kleinunternehmer');"
```

### Test VAT Calculator
```bash
cd backend
node -e "
import vatCalculator from './src/utils/vatCalculator.js';
const user = { country: 'DE', is_kleinunternehmer: true };
const client = { country: 'DE' };
const vatType = vatCalculator.determineVatType(user, client);
console.log('VAT Type:', vatType);
"
```

### Test Invoice Creation
```bash
# Use curl or Postman to test API
curl -X POST http://localhost:5000/api/invoices \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "client_id": 1,
    "items": [
      {"description": "Test Service", "quantity": 1, "unit_price": 100}
    ]
  }'
```

### Check Invoice Sequence
```bash
psql $DATABASE_URL -c "SELECT * FROM invoice_sequences;"
```

---

## Development Commands

### Run Backend in Dev Mode
```bash
cd backend
npm run dev
# Server starts on http://localhost:5000
```

### Run Frontend in Dev Mode
```bash
cd frontend
npm run dev
# App opens on http://localhost:5173
```

### Build Frontend for Production
```bash
cd frontend
npm run build
npm run preview
```

### Check Logs
```bash
# Backend logs (if using pm2)
pm2 logs invoiceai-backend

# Frontend build output
cd frontend && npm run build
```

---

## Git Commands (Recommended)

### Create Feature Branch
```bash
git checkout -b feature/eu-compliance
git add .
git commit -m "Add German/EU compliance and multi-language support"
```

### View Changes
```bash
git status
git diff backend/src/config/migrations/
git log --oneline --graph
```

### Stash Changes (if needed)
```bash
git stash
git stash pop
```

---

## NPM Scripts Reference

### Backend (package.json)
```json
{
  "scripts": {
    "start": "node src/server.js",          // Production
    "dev": "nodemon src/server.js",         // Development with auto-reload
    "init-db": "node src/config/initDb.js", // Initialize database schema
    "migrate": "node src/config/runMigrations.js" // Run migrations
  }
}
```

### Frontend (package.json)
```json
{
  "scripts": {
    "dev": "vite",                          // Development server
    "build": "vite build",                  // Production build
    "preview": "vite preview"               // Preview production build
  }
}
```

---

## Troubleshooting Commands

### Check Node/NPM Version
```bash
node --version  # Should be 18+
npm --version   # Should be 9+
```

### Clear Node Modules and Reinstall
```bash
# Backend
cd backend
rm -rf node_modules package-lock.json
npm install

# Frontend
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### Check Database Connection
```bash
psql $DATABASE_URL -c "SELECT version();"
```

### Check Environment Variables
```bash
cd backend
cat .env | grep -v "SECRET"  # Don't expose secrets!
```

### Find Process on Port
```bash
# If port 5000 is busy
lsof -ti:5000
kill -9 $(lsof -ti:5000)

# If port 5173 is busy
lsof -ti:5173
kill -9 $(lsof -ti:5173)
```

### Test API Endpoints
```bash
# Health check
curl http://localhost:5000/api/health

# Get user info (requires token)
curl http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## PostgreSQL Commands

### Connect to Database
```bash
psql $DATABASE_URL
```

### Useful Queries
```sql
-- List all tables
\dt

-- Describe table structure
\d users
\d invoices

-- Check migration status
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'users';

-- Count invoices
SELECT COUNT(*) FROM invoices;

-- View recent invoices
SELECT invoice_number, status, gross_amount 
FROM invoices 
ORDER BY created_at DESC 
LIMIT 10;

-- Check invoice sequences
SELECT user_id, year, last_sequence 
FROM invoice_sequences;

-- Exit psql
\q
```

---

## IDE/Editor Commands (VS Code)

### Search for Text
```bash
# Find all instances of "module.exports"
grep -r "module.exports" backend/src/

# Find all TODO comments
grep -r "TODO" .
```

### Format Code
```bash
# If using Prettier
npx prettier --write "backend/src/**/*.js"
npx prettier --write "frontend/src/**/*.{js,jsx}"
```

### ESLint Check
```bash
# Backend
cd backend
npx eslint src/

# Frontend
cd frontend
npx eslint src/
```

---

## Deployment Commands

### Render (Backend + Database)
```bash
# Git push triggers auto-deploy
git push origin main

# Or use Render CLI
render deploy
```

### Vercel (Frontend)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd frontend
vercel --prod
```

### Manual Server Deploy
```bash
# SSH to server
ssh user@your-server.com

# Pull latest code
cd /var/www/invoiceai
git pull origin main

# Restart services
pm2 restart invoiceai-backend
```

---

## Backup Commands

### Backup Database
```bash
# Full backup
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql

# Schema only
pg_dump --schema-only $DATABASE_URL > schema_backup.sql

# Data only
pg_dump --data-only $DATABASE_URL > data_backup.sql
```

### Restore Database
```bash
psql $DATABASE_URL < backup_20240218.sql
```

### Backup Code
```bash
# Create archive
tar -czf invoiceai_backup_$(date +%Y%m%d).tar.gz \
  --exclude='node_modules' \
  --exclude='.git' \
  backend/ frontend/

# Extract archive
tar -xzf invoiceai_backup_20240218.tar.gz
```

---

## Quick Fixes

### "Module not found" Error
```bash
cd backend && npm install
cd frontend && npm install
```

### "Port already in use"
```bash
kill -9 $(lsof -ti:5000)  # Backend
kill -9 $(lsof -ti:5173)  # Frontend
```

### "Database connection failed"
```bash
# Check .env file
cat backend/.env | grep DATABASE_URL

# Test connection
psql $DATABASE_URL -c "SELECT 1;"
```

### "Migration failed"
```bash
# Check if init-db was run first
npm run init-db

# Then run migration
npm run migrate
```

### "Frontend won't build"
```bash
cd frontend
rm -rf node_modules package-lock.json dist
npm install
npm run build
```

---

## One-Line Commands (Copy-Paste Ready)

```bash
# Full setup from scratch
cd backend && npm install && npm run init-db && npm run migrate && npm run dev

# Quick test
cd backend && npm run migrate && npm run dev

# Frontend fresh install
cd frontend && rm -rf node_modules && npm install && npm run dev

# Check everything is working
curl http://localhost:5000/api/health && curl http://localhost:5173/

# Backup everything
pg_dump $DATABASE_URL > db_backup.sql && tar -czf code_backup.tar.gz backend/ frontend/
```

---

**Pro Tips:**
- Always backup before migration: `npm run init-db` then `npm run migrate`
- Use `npm run dev` for development (auto-reload)
- Test on staging before production
- Keep backups of working code
- Use `.env.example` for sharing config (without secrets)

---

**Quick Links:**
- [Implementation Guide](IMPLEMENTATION_GUIDE.md)
- [Refactor Summary](REFACTOR_SUMMARY.md)
- [VAT Calculator](backend/src/utils/vatCalculator.js)
- [Migration SQL](backend/src/config/migrations/001_eu_compliance.sql)
