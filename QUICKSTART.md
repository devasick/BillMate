# 🚀 Quick Start Guide

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Stripe account (get keys from https://dashboard.stripe.com/)
- OpenAI API key (get from https://platform.openai.com/)

## 1. Database Setup

```bash
# Create database
createdb invoiceai

# Or using psql
psql -U postgres
CREATE DATABASE invoiceai;
\q
```

## 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your credentials:
# - DATABASE_URL: Your PostgreSQL connection string
# - JWT_SECRET: Random secret string for JWT
# - STRIPE_SECRET_KEY: From Stripe dashboard
# - STRIPE_WEBHOOK_SECRET: From Stripe webhook setup (see below)
# - STRIPE_PRO_PRICE_ID: Create product in Stripe, copy price ID
# - OPENAI_API_KEY: From OpenAI dashboard

# Initialize database schema
npm run init-db

# Start development server
npm run dev
```

Backend will run on http://localhost:5000

## 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env:
VITE_API_URL=http://localhost:5000/api
VITE_STRIPE_PUBLIC_KEY=pk_test_... (from Stripe)

# Start development server
npm run dev
```

Frontend will run on http://localhost:5173

## 4. Stripe Setup

### Create Product and Price

1. Go to https://dashboard.stripe.com/products
2. Click "Add Product"
3. Name: "BillMate Pro"
4. Price: €19.00 / month (recurring)
5. Copy the Price ID (starts with `price_...`)
6. Add it to backend .env as `STRIPE_PRO_PRICE_ID`

### Setup Webhook

1. Go to https://dashboard.stripe.com/webhooks
2. Click "Add endpoint"
3. Endpoint URL: `https://your-domain.com/api/subscriptions/webhook`
   - For local testing, use Stripe CLI or ngrok
4. Select events to listen to:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
5. Copy the webhook signing secret (starts with `whsec_...`)
6. Add it to backend .env as `STRIPE_WEBHOOK_SECRET`

### Local Testing with Stripe CLI

```bash
# Install Stripe CLI
brew install stripe/stripe-cli/stripe

# Login
stripe login

# Forward webhooks to local server
stripe listen --forward-to localhost:5000/api/subscriptions/webhook

# Copy the webhook signing secret from output
# Add to .env as STRIPE_WEBHOOK_SECRET
```

## 5. Test the App

1. Open http://localhost:5173
2. Register a new account
3. You'll start with Free plan (3 invoices/month)
4. Create a client
5. Create an invoice
6. Download PDF
7. Go to Pricing page
8. Use Stripe test card: 4242 4242 4242 4242
   - Expiry: Any future date
   - CVC: Any 3 digits
   - ZIP: Any 5 digits
9. After successful payment, you'll have Pro features!
10. Generate AI proposals

## Common Issues

### Database Connection Error
- Make sure PostgreSQL is running
- Check DATABASE_URL format: `postgresql://username:password@localhost:5432/invoiceai`

### Stripe Webhook Not Working
- Use Stripe CLI for local development
- Make sure webhook secret matches in .env

### OpenAI API Error
- Check API key is valid
- Ensure you have credits in OpenAI account

## Next Steps

- Customize invoice PDF template in `backend/src/services/pdfService.js`
- Adjust AI prompt in `backend/src/services/openaiService.js`
- Modify pricing in `frontend/src/pages/Pricing.jsx`
- Add your branding/logo
- Deploy to production (see DEPLOYMENT.md)

## Support

If you encounter issues, check:
- Backend logs in terminal
- Frontend console in browser DevTools
- Database connection
- Environment variables are set correctly
