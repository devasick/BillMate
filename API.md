# 📚 API Documentation

Base URL: `http://localhost:5000/api` (development)

All authenticated endpoints require `Authorization: Bearer <token>` header.

---

## Authentication

### Register
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "fullName": "John Doe",
  "companyName": "Acme Inc" // optional
}

Response 201:
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "fullName": "John Doe",
    "companyName": "Acme Inc"
  }
}
```

### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response 200:
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "fullName": "John Doe"
  }
}
```

### Get Current User
```http
GET /auth/me
Authorization: Bearer <token>

Response 200:
{
  "user": {
    "id": 1,
    "email": "user@example.com",
    "fullName": "John Doe",
    "companyName": "Acme Inc"
  },
  "subscription": {
    "plan": "free",
    "status": "active",
    "invoiceCount": 2
  }
}
```

---

## Clients

### Create Client
```http
POST /clients
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "phone": "+1234567890",
  "address": "123 Main St, City",
  "company": "Smith Co"
}

Response 201:
{
  "message": "Client created successfully",
  "client": { ... }
}
```

### Get All Clients
```http
GET /clients
Authorization: Bearer <token>

Response 200:
{
  "clients": [
    {
      "id": 1,
      "name": "Jane Smith",
      "email": "jane@example.com",
      "company": "Smith Co",
      ...
    }
  ]
}
```

### Get Client by ID
```http
GET /clients/:id
Authorization: Bearer <token>

Response 200:
{
  "client": { ... }
}
```

### Update Client
```http
PUT /clients/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Jane Doe",
  "email": "jane.doe@example.com"
}

Response 200:
{
  "message": "Client updated successfully",
  "client": { ... }
}
```

### Delete Client
```http
DELETE /clients/:id
Authorization: Bearer <token>

Response 200:
{
  "message": "Client deleted successfully"
}
```

---

## Invoices

### Create Invoice
```http
POST /invoices
Authorization: Bearer <token>
Content-Type: application/json

{
  "clientId": 1, // optional
  "invoiceNumber": "INV-001",
  "issueDate": "2024-01-15",
  "dueDate": "2024-02-15",
  "taxRate": 20,
  "notes": "Payment within 30 days",
  "items": [
    {
      "description": "Web Development",
      "quantity": 10,
      "unitPrice": 100
    },
    {
      "description": "Hosting Setup",
      "quantity": 1,
      "unitPrice": 50
    }
  ]
}

Response 201:
{
  "message": "Invoice created successfully",
  "invoice": {
    "id": 1,
    "invoice_number": "INV-001",
    "total": 1260,
    ...
  }
}

Error 403 (Free plan limit reached):
{
  "error": "Invoice limit reached",
  "message": "You've reached your limit of 3 invoices. Upgrade to Pro for unlimited invoices.",
  "limit": 3,
  "current": 3
}
```

### Get All Invoices
```http
GET /invoices
Authorization: Bearer <token>

Response 200:
{
  "invoices": [
    {
      "id": 1,
      "invoice_number": "INV-001",
      "client_name": "Jane Smith",
      "total": 1260,
      "status": "draft",
      ...
    }
  ]
}
```

### Get Invoice by ID
```http
GET /invoices/:id
Authorization: Bearer <token>

Response 200:
{
  "invoice": {
    "id": 1,
    "invoice_number": "INV-001",
    "client_name": "Jane Smith",
    "total": 1260,
    "items": [
      {
        "description": "Web Development",
        "quantity": 10,
        "unit_price": 100,
        "amount": 1000
      }
    ],
    ...
  }
}
```

### Download Invoice PDF
```http
GET /invoices/:id/pdf
Authorization: Bearer <token>

Response 200:
Content-Type: application/pdf
Content-Disposition: attachment; filename=invoice-INV-001.pdf

[Binary PDF data]
```

### Update Invoice Status
```http
PATCH /invoices/:id/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "paid" // draft, sent, paid, cancelled
}

Response 200:
{
  "message": "Invoice status updated",
  "invoice": { ... }
}
```

### Delete Invoice
```http
DELETE /invoices/:id
Authorization: Bearer <token>

Response 200:
{
  "message": "Invoice deleted successfully"
}
```

---

## Proposals (Pro Only)

### Generate Proposal
```http
POST /proposals/generate
Authorization: Bearer <token>
Content-Type: application/json

{
  "clientId": 1, // optional
  "title": "Website Redesign Proposal",
  "projectDescription": "Client needs a modern website redesign with focus on UX/UI improvements, mobile responsiveness, and SEO optimization. Current site is outdated and not mobile-friendly. Timeline: 6-8 weeks."
}

Response 201:
{
  "message": "Proposal generated successfully",
  "proposal": {
    "id": 1,
    "title": "Website Redesign Proposal",
    "generated_content": "[AI-generated proposal content]",
    ...
  }
}

Error 403 (Not Pro):
{
  "error": "Pro feature",
  "message": "This feature is only available for Pro subscribers. Upgrade to access AI proposals."
}
```

### Get All Proposals
```http
GET /proposals
Authorization: Bearer <token>

Response 200:
{
  "proposals": [
    {
      "id": 1,
      "title": "Website Redesign Proposal",
      "client_name": "Jane Smith",
      "status": "draft",
      ...
    }
  ]
}
```

### Get Proposal by ID
```http
GET /proposals/:id
Authorization: Bearer <token>

Response 200:
{
  "proposal": {
    "id": 1,
    "title": "Website Redesign Proposal",
    "project_description": "...",
    "generated_content": "[AI-generated content]",
    "status": "draft",
    ...
  }
}
```

### Update Proposal
```http
PUT /proposals/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "generated_content": "[Edited content]",
  "status": "sent"
}

Response 200:
{
  "message": "Proposal updated successfully",
  "proposal": { ... }
}
```

### Delete Proposal
```http
DELETE /proposals/:id
Authorization: Bearer <token>

Response 200:
{
  "message": "Proposal deleted successfully"
}
```

---

## Subscriptions

### Create Checkout Session
```http
POST /subscriptions/checkout
Authorization: Bearer <token>

Response 200:
{
  "sessionUrl": "https://checkout.stripe.com/..."
}
```

### Create Portal Session
```http
POST /subscriptions/portal
Authorization: Bearer <token>

Response 200:
{
  "sessionUrl": "https://billing.stripe.com/..."
}
```

### Stripe Webhook
```http
POST /subscriptions/webhook
Content-Type: application/json
Stripe-Signature: [signature]

[Stripe event payload]

Response 200:
{
  "received": true
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "error": "Validation error",
  "details": [
    {
      "msg": "Invalid email",
      "param": "email"
    }
  ]
}
```

### 401 Unauthorized
```json
{
  "error": "Invalid token"
}
```

### 403 Forbidden
```json
{
  "error": "Invoice limit reached",
  "message": "You've reached your limit of 3 invoices."
}
```

### 404 Not Found
```json
{
  "error": "Invoice not found"
}
```

### 500 Server Error
```json
{
  "error": "Server error"
}
```

---

## Rate Limiting

- **Limit**: 100 requests per 15 minutes per IP
- **Response**: 429 Too Many Requests
```json
{
  "error": "Too many requests, please try again later."
}
```

---

## Webhooks

### Stripe Events Handled

1. **checkout.session.completed**
   - Activates Pro subscription
   - Creates Stripe customer
   - Resets invoice count

2. **customer.subscription.updated**
   - Updates subscription status
   - Updates billing period

3. **customer.subscription.deleted**
   - Downgrades to free plan
   - Resets invoice count

4. **invoice.payment_succeeded**
   - Resets monthly invoice count

5. **invoice.payment_failed**
   - Logs payment failure

---

## Testing

### Test Cards (Stripe)
- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`
- Auth required: `4000 0025 0000 3155`

### Test Data
```javascript
// Example invoice data
{
  "invoiceNumber": "INV-" + Date.now(),
  "issueDate": "2024-01-15",
  "dueDate": "2024-02-15",
  "taxRate": 20,
  "items": [
    {
      "description": "Service",
      "quantity": 1,
      "unitPrice": 100
    }
  ]
}
```
