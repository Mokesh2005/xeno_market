# Xeno FDE Internship Assignment - Shopify Ingestion Service

This project implements a multi-tenant Data Ingestion Service for Shopify, including a Backend API and an Insights Dashboard.

## Architecture

- **Backend**: Node.js, Express, Prisma (ORM).
- **Frontend**: Next.js, TailwindCSS, Recharts.
- **Database**: PostgreSQL.
- **Multi-tenancy**: Row-level isolation via `tenantId` in `Tenant`, `Product`, `Customer`, `Order` tables.

## Features

1.  **Multi-tenant Onboarding**: Register multiple Shopify stores (Tenants).
2.  **Data Ingestion**:
    - **Manual Sync**: Trigger via button on Dashboard.
    - **Webhooks**: Automatic updates for `products/create`, `products/update`, `orders/create`, `orders/updated`.
3.  **Insights Dashboard**:
    - View Total Revenue, Orders, and Customers.
    - Sales Trend Chart.
    - Top Customers by Spend.

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- PostgreSQL
- Docker (optional)

### database Setup
1.  Run PostgreSQL via Docker:
    ```bash
    docker-compose up -d
    ```
2.  Or ensure local Postgres is running and update `backend/.env`.

### Backend Setup
1.  Navigate to `backend`:
    ```bash
    cd backend
    npm install
    ```
2.  Setup Database:
    ```bash
    npx prisma migrate dev --name init
    ```
3.  **Seed Demo Data**:
    ```bash
    npm run seed
    ```
4.  Start Server:
    ```bash
    npm start
    ```
    Server runs on `http://localhost:3001`.

### Frontend Setup
1.  Navigate to `frontend`:
    ```bash
    cd frontend
    npm install
    ```
2.  Start Development Server:
    ```bash
    npm run dev
    ```
    App runs on `http://localhost:3000`.

## API Endpoints

- `POST /api/tenants`: Register a new store.
- `GET /api/tenants`: List all tenants (for login).
- `POST /api/ingest`: Trigger sync for a tenant.
- `GET /api/insights?tenantId=...`: Get dashboard stats.
- `POST /webhooks`: Handle Shopify webhooks (Topic header required).

## Assumptions

- We assume the user provides a valid Access Token manually during onboarding (simulating OAuth result).
- Currency conversion is not handled (defaults to raw value).
- Webhook HMAC verification is skipped for simplicity.

## Deployment

- **Backend**: Deploy to Render/Railway as a Node.js service.
- **Frontend**: Deploy to Vercel.
- **Database**: Use a managed Postgres (e.g. Neon, Supabase).
