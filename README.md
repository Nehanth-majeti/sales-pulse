# SaaS Subscription Billing & Analytics Platform

A production-ready full-stack MERN application with Stripe billing, role-based access control, and a real-time analytics dashboard.

## Tech Stack

**Frontend:** React 18, Vite, Tailwind CSS, React Router v6, Recharts, React Hook Form, Axios  
**Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs, Stripe  
**Database:** MongoDB Atlas  
**Deployment:** Vercel (frontend) + Render (backend)

---

## Project Structure

```
saas-platform/
├── client/          # React frontend (Vite)
└── server/          # Node.js + Express backend
```

---

## Quick Start

### Prerequisites
- Node.js >= 18
- MongoDB Atlas account
- Stripe account (test mode keys)

### 1. Clone & install

```bash
git clone https://github.com/your-username/saas-platform.git
cd saas-platform

# Install backend deps
cd server && npm install

# Install frontend deps
cd ../client && npm install
```

### 2. Configure environment variables

**Backend** — copy and fill in `server/.env.example`:
```bash
cp server/.env.example server/.env
```

```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/saas-platform
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=7d
STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxx
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

**Frontend** — copy and fill in `client/.env.example`:
```bash
cp client/.env.example client/.env
```

```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Seed the database

```bash
cd server
npm run seed
```

This creates:
- **Admin:** admin@saasplatform.com / Admin@123
- **Manager:** manager@saasplatform.com / Manager@123
- **User:** john@example.com / User@1234
- 3 plans: Starter ($9), Pro ($29), Enterprise ($99)
- Sample subscriptions and payment history

### 4. Run development servers

```bash
# Terminal 1 — backend
cd server && npm run dev

# Terminal 2 — frontend
cd client && npm run dev
```

App runs at: http://localhost:5173  
API runs at: http://localhost:5000

---

## Stripe Setup

### Test mode
1. Get your test keys from https://dashboard.stripe.com/test/apikeys
2. Add `sk_test_...` as `STRIPE_SECRET_KEY` in `server/.env`

### Create Stripe products & prices
In Stripe dashboard, create recurring prices for each plan and copy the Price IDs (e.g. `price_xxx`) into your plans via the Admin → Plans panel, or directly into the seed file.

### Webhook (local testing)
```bash
# Install Stripe CLI
stripe listen --forward-to localhost:5000/api/billing/webhook
# Copy the webhook secret to STRIPE_WEBHOOK_SECRET in .env
```

---

## API Reference

### Auth
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/login` | Login | Public |
| POST | `/api/auth/logout` | Logout | Public |
| GET | `/api/auth/me` | Get current user | Protected |

### Plans
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/plans` | List all active plans | Public |

### Billing
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/billing/checkout` | Create Stripe checkout session | User |
| POST | `/api/billing/webhook` | Stripe webhook handler | Stripe |
| GET | `/api/billing/invoices` | Get user invoices | User |
| GET | `/api/billing/subscription` | Get user subscription | User |
| POST | `/api/billing/cancel` | Cancel subscription | User |
| POST | `/api/billing/resume` | Resume subscription | User |

### Analytics
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/analytics/overview` | Key metrics overview | Admin/Manager |
| GET | `/api/analytics/revenue` | Revenue trend (12mo) | Admin/Manager |
| GET | `/api/analytics/users` | User growth (12mo) | Admin/Manager |
| GET | `/api/analytics/subscriptions` | Subscription stats | Admin/Manager |

### Admin
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/admin/users` | List users (paginated) | Admin |
| PUT | `/api/admin/users/:id/role` | Update user role | Admin |
| PUT | `/api/admin/users/:id/status` | Toggle user active/inactive | Admin |
| DELETE | `/api/admin/users/:id` | Delete user | Admin |
| GET | `/api/admin/subscriptions` | List all subscriptions | Admin |
| POST | `/api/admin/plans` | Create plan | Admin |
| PUT | `/api/admin/plans/:id` | Update plan | Admin |
| DELETE | `/api/admin/plans/:id` | Delete plan | Admin |

---

## Role-Based Access

| Feature | Admin | Manager | User |
|---------|-------|---------|------|
| Dashboard | ✓ | ✓ | ✓ |
| Billing & Subscriptions | ✓ | — | ✓ |
| Analytics | ✓ | ✓ | — |
| Monitoring | ✓ | ✓ | — |
| User Management | ✓ | — | — |
| Plan Management | ✓ | — | — |
| Subscription Management | ✓ | — | — |

---

## Deployment

### Backend → Render

1. Push code to GitHub
2. Create a new **Web Service** on https://render.com
3. Connect your repo, set root directory to `server/`
4. Build command: `npm install`
5. Start command: `npm start`
6. Add all environment variables from `server/.env`
7. Note your Render service URL (e.g. `https://saas-api.onrender.com`)

**Stripe webhook on Render:**
- Go to Stripe Dashboard → Webhooks → Add endpoint
- URL: `https://saas-api.onrender.com/api/billing/webhook`
- Events: `customer.subscription.*`, `invoice.payment_succeeded`, `invoice.payment_failed`
- Copy the signing secret to `STRIPE_WEBHOOK_SECRET` env var on Render

### Frontend → Vercel

1. Push client code to GitHub
2. Import project on https://vercel.com
3. Set root directory to `client/`
4. Build command: `npm run build`
5. Output directory: `dist`
6. Add environment variable: `VITE_API_URL=https://saas-api.onrender.com/api`
7. Deploy

### MongoDB Atlas

1. Create cluster at https://cloud.mongodb.com
2. Create database user
3. Whitelist `0.0.0.0/0` (or Render's IP range)
4. Copy connection string to `MONGO_URI`

---

## Environment Variables Summary

### Backend (`server/.env`)
| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default 5000) |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret for signing JWTs |
| `JWT_EXPIRE` | JWT expiry (e.g. 7d) |
| `STRIPE_SECRET_KEY` | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `CLIENT_URL` | Frontend URL for CORS |
| `NODE_ENV` | development or production |

### Frontend (`client/.env`)
| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend API base URL |

---

## License

MIT
