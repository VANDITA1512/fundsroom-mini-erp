# Fundsroom Mini ERP + CRM Prototype

This repository contains a starter implementation for the Fundsroom Infotech Full Stack Developer case study.

## Structure

- `backend/` - Node.js + TypeScript + Express API with JWT auth, customers, products, inventory, and challans.
- `frontend/` - React + TypeScript + Vite UI for login, customer/product management, and challan workflows.
- `postman_collection.json` - sample API collection for login and core endpoints.

## Quick start

1. Install backend dependencies

   cd backend
   npm install

2. Install frontend dependencies

   cd ../frontend
   npm install

3. Configure backend environment

   Copy `backend/.env.example` to `backend/.env` and update:

   - `DATABASE_URL` for PostgreSQL.
   - `JWT_SECRET`

4. Run backend

   cd backend
   npm run dev

5. Run frontend

   cd ../frontend
   npm run dev

## Notes

- The backend uses Prisma and is written to support PostgreSQL through `DATABASE_URL`.
- The UI is intentionally simple, focusing on required flows.
- Use the sample login users from `backend/prisma/seed.ts`.

## Known limitations

- No role-based UI visibility for all routes yet; authentication and protected API access exist.
- Challan approval is a simple `confirm` endpoint and does not include advanced workflow.
- No file upload or invoices, only core CRM/product/inventory/challan logic.
