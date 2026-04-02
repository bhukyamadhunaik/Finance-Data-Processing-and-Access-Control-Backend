# Finance Data Processing and Access Control Backend

## Overview
This is a robust, well-structured Node.js backend for managing financial records and user permissions. It is built using **TypeScript**, **Express**, **Prisma**, and **SQLite**.

The system demonstrates:
- **Clean Architecture & Logical Routing**: Separation of concerns across Models, Middlewares, Controllers, and Routes.
- **Data Persistence**: Uses an SQLite database via Prisma ORM for type-safe database access.
- **Robust Validation**: `Zod` schema validation for all incoming requests before they hit the controllers.
- **Mock Role-based Access Control (RBAC)**: Supports roles (`VIEWER`, `ANALYST`, `ADMIN`) utilizing custom middleware and a mock header-based authentication strategy.
- **Error Handling**: Follows a standard and global error-handling pattern ensuring graceful recovery.

### Why this Stack?
- **TypeScript & Express**: Ideal for maintainability, clarity, and rapid API development.
- **Prisma & SQLite**: The easiest way to showcase a solid relational data schema and complex aggregation capabilities seamlessly, without requiring external database setups for a reviewer.

## Prerequisites
- Node.js (v18+)

## Setup & Running Locally

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Initialize Database**
   This pushes the schema to SQLite and generates the Prisma client.
   ```bash
   npx prisma db push
   npx prisma generate
   ```

3. **Start the Development Server**
   ```bash
   npm run dev
   ```
   The backend will be available at `http://localhost:3000`.

## API Documentation

### Authentication Example
Pass the `x-user-id` header in your requests to represent an authenticated session. E.g:
`x-user-id: <admin-uuid>`

---

### Endpoints

#### User Management (Admin Only)
- **POST `/api/users`**: Create a user.
  - Body: `{ name, email, role? }`
- **GET `/api/users`**: List all users.
- **PUT `/api/users/:id/role`**: Update a user's role.
  - Body: `{ role }` (`VIEWER` | `ANALYST` | `ADMIN`)
- **PUT `/api/users/:id/status`**: Update active status.
  - Body: `{ isActive: boolean }`

#### Financial Records
- **POST `/api/records`** (Admin Only): Create a new record.
  - Body: `{ amount, category, type }` (`type`: `INCOME` | `EXPENSE`)
- **GET `/api/records`** (Admin & Analyst): List records with pagination and filters.
  - Query Params: `type`, `category`, `startDate`, `endDate`, `page`, `limit`
- **GET `/api/records/:id`** (Admin & Analyst): Get details.
- **PUT `/api/records/:id`** (Admin Only): Update a record.
- **DELETE `/api/records/:id`** (Admin Only): Soft delete a record.

#### Dashboard Summaries
- **GET `/api/dashboard/summary`** (Admin & Analyst): Aggregated totals, category breakdown, and recent activity.
  - Query Params: `startDate`, `endDate` (optional)
