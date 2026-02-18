# 🚀 Deployment Guide

## Production Deployment Options

### Option 1: Render (Recommended - Free tier available)

#### Deploy Backend

1. **Create PostgreSQL Database**
   - Go to https://dashboard.render.com
   - New → PostgreSQL
   - Name: `invoiceai-db`
   - Plan: Free or Starter
   - Copy the Internal Database URL

2. **Deploy Backend API**
   - New → Web Service
   - Connect your GitHub repo
   - Name: `invoiceai-api`
   - Root Directory: `backend`
   - Environment: Node
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Plan: Free or Starter
   
   **Environment Variables:**
   ```
   NODE_ENV=production
   PORT=5000
   DATABASE_URL=[your-render-postgres-url]
   JWT_SECRET=[generate-random-string]
   STRIPE_SECRET_KEY=[your-stripe-secret]
   STRIPE_WEBHOOK_SECRET=[your-stripe-webhook-secret]
   STRIPE_PRO_PRICE_ID=[your-stripe-price-id]
   OPENAI_API_KEY=[your-openai-key]
   FRONTEND_URL=https://your-frontend-url.vercel.app
   FREE_INVOICE_LIMIT=3
   ```

3. **Initialize Database**
   - After deployment, go to Shell tab
   - Run: `npm run init-db`

#### Deploy Frontend

1. **Vercel (Recommended for Frontend)**
   - Go to https://vercel.com
   - New Project
   - Import your GitHub repo
   - Root Directory: `frontend`
   - Framework Preset: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
   
   **Environment Variables:**
   ```
   VITE_API_URL=https://invoiceai-api.onrender.com/api
   VITE_STRIPE_PUBLIC_KEY=[your-stripe-public-key]
   ```

2. **Deploy**
   - Click Deploy
   - Your app will be live at `https://your-app.vercel.app`

---

### Option 2: Railway

#### Backend + Database

1. **New Project** → Deploy PostgreSQL
2. **New Service** → GitHub Repo
   - Root: `backend`
   - Build: `npm install`
   - Start: `npm start`
3. Add environment variables (same as Render)
4. Get public URL from Railway

#### Frontend on Vercel
- Same as Option 1

---

### Option 3: DigitalOcean App Platform

#### Full Stack Deployment

1. **Create App** → Select GitHub repo
2. **Add Database**: PostgreSQL (Managed)
3. **Backend Component**:
   - Type: Web Service
   - Source: `backend`
   - Build: `npm install && npm run init-db`
   - Run: `npm start`
   - HTTP Port: 5000
4. **Frontend Component**:
   - Type: Static Site
   - Source: `frontend`
   - Build: `npm run build`
   - Output: `dist`
5. Add environment variables for both

---

## Post-Deployment Setup

### 1. Update Stripe Webhook

Update webhook endpoint to production URL:
```
https://your-backend-url.com/api/subscriptions/webhook
```

### 2. Update CORS

Backend automatically uses `FRONTEND_URL` env variable for CORS.

### 3. Test Payment Flow

1. Create test account
2. Navigate to pricing
3. Use Stripe test card: 4242 4242 4242 4242
4. Verify webhook events are received

### 4. Monitor

- Check backend logs for errors
- Monitor Stripe dashboard for payments
- Set up error tracking (optional: Sentry)

---

## Environment Variables Checklist

### Backend (.env)
- [ ] `NODE_ENV=production`
- [ ] `PORT=5000`
- [ ] `DATABASE_URL`
- [ ] `JWT_SECRET` (min 32 chars)
- [ ] `JWT_EXPIRE=7d`
- [ ] `STRIPE_SECRET_KEY` (starts with `sk_`)
- [ ] `STRIPE_WEBHOOK_SECRET` (starts with `whsec_`)
- [ ] `STRIPE_PRO_PRICE_ID` (starts with `price_`)
- [ ] `OPENAI_API_KEY` (starts with `sk-`)
- [ ] `FRONTEND_URL` (your frontend domain)
- [ ] `FREE_INVOICE_LIMIT=3`

### Frontend (.env)
- [ ] `VITE_API_URL` (backend URL + `/api`)
- [ ] `VITE_STRIPE_PUBLIC_KEY` (starts with `pk_`)

---

## Cost Estimation

### Minimal Setup (Free/Low Cost)
- **Render Free**: Backend + DB ($0)
- **Vercel Free**: Frontend ($0)
- **Stripe**: No monthly fee, 2.9% + €0.30 per transaction
- **OpenAI**: ~$0.002 per proposal
- **Total**: ~$0-5/month initially

### Recommended Setup (~€500/month revenue target)
- **Render Starter**: $7/month (backend)
- **Render Postgres**: $7/month (database)
- **Vercel Pro**: $20/month (better performance)
- **Stripe fees**: ~€16/month (on €500 revenue)
- **OpenAI**: ~€5/month
- **Total**: ~€55/month
- **Profit**: €445/month at 26 Pro subs

---

## Scaling Tips

### When you reach 50+ users:
1. **Upgrade database** to more resources
2. **Add caching** (Redis for sessions)
3. **CDN** for static assets (Cloudflare)
4. **Email service** (SendGrid for notifications)

### When you reach 100+ users:
1. **Horizontal scaling** (multiple backend instances)
2. **Queue system** (Bull/BullMQ for AI generation)
3. **Monitoring** (DataDog, New Relic)
4. **Backups** (automated DB backups)

---

## Security Checklist

- [ ] HTTPS enabled (automatic on Render/Vercel)
- [ ] Environment variables secured
- [ ] JWT secret is strong (min 32 chars)
- [ ] Stripe webhook signature verified
- [ ] Rate limiting enabled (already in code)
- [ ] SQL injection protected (using parameterized queries)
- [ ] CORS configured correctly
- [ ] Dependencies updated regularly

---

## Monitoring

### Essential Metrics to Track:
1. **User signups** per day
2. **Invoices created** per day
3. **Conversion rate** (Free → Pro)
4. **Churn rate** (Pro cancellations)
5. **API errors** and response times
6. **Database queries** performance

### Tools:
- Render Dashboard (basic metrics)
- Stripe Dashboard (revenue, subscriptions)
- PostgreSQL logs (slow queries)
- Frontend: Vercel Analytics

---

## Backup Strategy

### Database Backups
- Render: Automatic daily backups (paid plans)
- Railway: Manual backups via CLI
- DigitalOcean: Point-in-time recovery

### Manual Backup:
```bash
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql
```

---

## Rollback Plan

If deployment fails:
1. Keep old version running
2. Test new version thoroughly
3. Use platform rollback feature (Render/Vercel have 1-click rollback)
4. Keep database migrations reversible

---

## Going Live Checklist

- [ ] Production database created and initialized
- [ ] Backend deployed and health check passing
- [ ] Frontend deployed and accessible
- [ ] Stripe product and price created
- [ ] Stripe webhook configured and tested
- [ ] Test user account created
- [ ] Full payment flow tested
- [ ] Invoice PDF generation tested
- [ ] AI proposal generation tested
- [ ] Error monitoring setup
- [ ] Domain name configured (optional)
- [ ] SSL certificate active

---

## Custom Domain Setup

### Backend (Render)
1. Settings → Custom Domain
2. Add CNAME: `api.yourdomain.com` → `your-app.onrender.com`
3. Update `FRONTEND_URL` env var

### Frontend (Vercel)
1. Settings → Domains
2. Add domain: `yourdomain.com`
3. Update DNS: CNAME to `cname.vercel-dns.com`
4. Update backend `FRONTEND_URL`

---

## Support & Maintenance

### Weekly Tasks:
- Check error logs
- Monitor subscription metrics
- Review Stripe dashboard

### Monthly Tasks:
- Update dependencies
- Review user feedback
- Optimize slow queries
- Check security advisories

---

## Success! 🎉

Your SaaS is now live and ready to make money!

**Next Steps:**
1. Share on Twitter, LinkedIn, Product Hunt
2. Create content (blog posts, tutorials)
3. Reach out to freelancers directly
4. Join communities and share your tool
5. Iterate based on user feedback

**Target: 26 Pro subscribers = €500/month**

Good luck! 🚀
