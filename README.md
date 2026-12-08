# SwiftParcel – Courier Booking & Tracking System

ITUE301 – Advanced Web Development Frameworks Practical Examination Project.

## Project Structure

```text
.
├── frontend/                  # React + Vite frontend application
│   ├── src/
│   │   ├── components/        # NavBar, ParcelCard, ProtectedRoute
│   │   ├── pages/             # LoginPage, BookParcelPage, MyParcelsPage, AgentPanel
│   │   ├── context/           # AuthContext
│   │   ├── config.js          # Reads VITE_API_URL environment variable
│   │   └── assets/            # Static assets
│   ├── .env.example
│   ├── index.html
│   └── package.json
├── backend/                   # Express.js + MongoDB REST API (Tasks 3 & 4)
│   ├── config/
│   │   ├── db.js              # Mongoose MongoDB connection helper
│   │   └── store.js           # JWT secret helper and server-side charge calculator
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── hubController.js
│   │   └── parcelController.js
│   ├── middleware/
│   │   ├── requestLogger.js
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── validateParcel.js
│   │   ├── notFoundHandler.js
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── scripts/
│   │   └── seed.js            # Idempotent hub & demo agent seeder
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

## Tech Stack

- **Frontend:** React.js, Vite, React Router
- **Backend:** Node.js, Express.js, Mongoose, MongoDB, JSON Web Tokens (`jsonwebtoken`), `bcrypt`, `dotenv`, `cors`

---

## Running the Frontend

1. Install dependencies (if not already installed):

   ```bash
   cd frontend
   npm install
   ```

2. Copy `frontend/.env.example` to `frontend/.env` (`.env` is gitignored):

   ```env
   VITE_API_URL=http://localhost:5000
   ```

   If `VITE_API_URL` is omitted, `frontend/src/config.js` falls back to `http://localhost:5000`.

3. Start the frontend development server:

   ```bash
   npm run dev
   ```

4. Build or preview the production bundle:

   ```bash
   npm run build
   npm run preview
   ```

---

## MongoDB & Backend Setup (Tasks 3 & 4)

1. Ensure MongoDB is running locally (default service on `127.0.0.1:27017`) or provide a MongoDB Atlas connection string.

2. Install backend dependencies:

   ```bash
   cd backend
   npm install
   ```

3. Create `backend/.env` from `backend/.env.example` (never commit `.env`):

   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=your_super_secret_jwt_key
   ```

   - `PORT`: Express server port (defaults to `5000`).
   - `MONGO_URI`: MongoDB connection string read by `backend/config/db.js`.
   - `JWT_SECRET`: Secret key used to sign and verify JWT tokens.

4. Seed initial hubs and the controlled test agent account:

   ```bash
   npm run seed
   ```

   The seed script (`backend/scripts/seed.js`) is idempotent: it checks whether each hub or agent already exists before creating records, so running it repeatedly will not create duplicates. It seeds 4 hubs (`Ahmedabad Hub`, `Mumbai Central Hub`, `Delhi North Hub`, and `Bengaluru South Hub` with `isOperational: false`) plus one agent account (`agent@swiftparcel.com` / `Agent@123`).

5. Start the backend server:

   ```bash
   npm start
   ```

   For auto-reload during development:

   ```bash
   npm run dev
   ```

---

## Mongoose Schemas & Indexes (Task 4)

All three models enable `{ timestamps: true }`:

### 1. `Customer` (`backend/models/Customer.js`)
- `name`: `String`, required
- `email`: `String`, required, unique, lowercase
- `password`: `String`, required, `select: false` (never returned in queries or API responses)
- `phone`: `String`
- `role`: `String`, enum `['customer', 'agent', 'admin']`, default `'customer'`

### 2. `Hub` (`backend/models/Hub.js`)
- `name`: `String`, required
- `city`: `String`, required
- `pincode`: `String`, required, matches `/^\d{6}$/` (6-digit pattern)
- `isOperational`: `Boolean`, default `true`

### 3. `Parcel` (`backend/models/Parcel.js`)
- `trackingId`: `String`, required, unique
- `customerId`: `ObjectId` ref `'Customer'`, required
- `originHub`: `ObjectId` ref `'Hub'`, required
- `destinationCity`: `String`, required
- `weightKg`: `Number`, required, `min: 0.1`, `max: 30`
- `serviceType`: `String`, enum `['standard', 'express']`, default `'standard'`
- `charge`: `Number`, `min: 0`
- `status`: `String`, enum `['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled']`, default `'booked'`
- **Compound Index:** `parcelSchema.index({ customerId: 1, createdAt: -1 })` to optimize `GET /api/v1/parcels/my` filtering by customer and sorting newest first.

---

## Business Rules (Task 4)

- **Charge Calculation (`POST /api/v1/parcels`)**:
  - Verifies `originHub` exists (`404` if missing, `400` if invalid ObjectId) and has `isOperational === true` (`400` if inactive).
  - Ignores any client-sent `charge` and computes the authoritative charge on the server:
    - `base = 50 + (20 × weightKg)`
    - For `express`, multiply by `1.5`
    - Round to nearest rupee (`Math.round`)
  - Generates a unique `trackingId` (`SP-XXXXXXXX`).
- **Customer Parcel Listing (`GET /api/v1/parcels/my`)**:
  - Filters by `customerId: req.user.id`, sorts `{ createdAt: -1 }`, and populates `originHub` with only `name` and `city`.
- **Parcel Cancellation (`PATCH /api/v1/parcels/:id/cancel`)**:
  - Checks ownership (`403` if another customer's parcel) and allows cancellation only when `status === 'booked'` (`400` otherwise).
- **Parcel Status Progression (`PATCH /api/v1/parcels/:id/status`)**:
  - Agent-only (`403` for non-agents).
  - Enforces strict single-step forward flow: `booked` → `in-transit` → `out-for-delivery` → `delivered`.
  - Backward movement, skipping steps, or advancing `delivered`/`cancelled` parcels returns HTTP `400`.

---

## Backend REST API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register a new `customer` account (ignores client-sent role, hashes password with `bcrypt`) |
| `POST` | `/api/v1/auth/login` | Public | Verify password and issue a 1-hour JWT containing `id` and `role` |
| `GET` | `/api/v1/hubs` | Public | List all courier hubs |
| `PATCH` | `/api/v1/hubs/:id` | Agent | Toggle a hub's `isOperational` status |
| `POST` | `/api/v1/parcels` | Customer | Validate hub/body and book a parcel with server-calculated charge |
| `GET` | `/api/v1/parcels/my` | Customer | List logged-in customer's parcels newest first with populated `originHub` (`name`, `city`) |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Owner only | Cancel the logged-in customer's own `booked` parcel |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent | Move a parcel forward by one status step |

---

## Middleware Pipeline & Error Handling

Registered in `backend/server.js` in the following order:

1. `requestLogger` (`backend/middleware/requestLogger.js`) – Global logger that hooks into `res.on('finish')` and logs `[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]`.
2. `cors()` – Enables cross-origin requests from the Vite frontend.
3. `express.json()` – Parses incoming JSON request bodies.
4. **API Routers** (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`):
   - `authGuard` (`backend/middleware/authGuard.js`) – Verifies Bearer JWT and sets `req.user = { id, role }`, or returns `401`.
   - `authorize(...roles)` (`backend/middleware/authorize.js`) – Checks `req.user.role`, or returns `403`.
   - `validateParcel` (`backend/middleware/validateParcel.js`) – Checks `originHub`, `destinationCity`, numeric `weightKg`, and allowed `serviceType`, returning `400` before database queries.
5. `notFoundHandler` (`backend/middleware/notFoundHandler.js`) – Returns `404` `{ success: false, message: "..." }` for unknown routes.
6. `errorHandler` (`backend/middleware/errorHandler.js`) – Registered last; maps Mongoose `ValidationError` → `400`, MongoDB duplicate key (`code === 11000`) → `409`, and Mongoose `CastError` → `400`, returning structured JSON without stack traces.

---

## JWT Authentication Flow

1. **Register (`POST /api/v1/auth/register`)**: Customer submits `name`, `email`, `password` (and optional `phone`). Server hashes password with `bcrypt`, forces `role: "customer"`, and returns the user without `password`.
2. **Login (`POST /api/v1/auth/login`)**: Server selects `+password`, verifies via `bcrypt.compare()`, signs a 1-hour JWT `{ id, role }`, and returns `{ success: true, token, user }`.
3. **Protected Requests**: Client sends `Authorization: Bearer <token>`. `authGuard` sets `req.user`, then `authorize(...)` checks role permissions.

---

## Richardson Maturity Model

This API is at **Richardson Maturity Model Level 2** because it exposes distinct resource URIs (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) and uses proper HTTP methods (`GET`, `POST`, `PATCH`) with meaningful status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`).
It does not reach Level 3 because responses return JSON resource representations directly without HATEOAS hypermedia links (`_links`) to advertise subsequent state transitions.

---

## Postman Testing Instructions (Tasks 3 & 4)

1. Run `cd backend && npm run seed && npm start`.
2. `GET /api/v1/hubs` → Confirm at least 3 hubs exist and `Bengaluru South Hub` has `isOperational: false`.
3. `POST /api/v1/auth/register` → Register a customer (`201`); repeat the same email to verify MongoDB duplicate-key `11000` returns `409` (`{ "success": false, "message": "Duplicate value for email..." }`).
4. `POST /api/v1/auth/login` → Log in as customer (`200`) and as seeded agent (`agent@swiftparcel.com` / `Agent@123`).
5. `POST /api/v1/parcels` with operational `originHub` `_id`, `weightKg: 2`, `serviceType: "express"`, `charge: 1` → Returns `201` with `trackingId` (`SP-...`) and server-calculated `charge: 135`.
6. `POST /api/v1/parcels` with `Bengaluru South Hub` `_id` → Returns `400` (`Selected origin hub is currently not operational.`).
7. `POST /api/v1/parcels` with `weightKg: 50` → Triggers Mongoose `ValidationError` and returns `400` (`Weight cannot exceed 30 kg.`).
8. `POST /api/v1/parcels` with `originHub: "invalid-id"` → Triggers Mongoose `CastError` and returns `400` (`Invalid _id format.`).
9. `GET /api/v1/parcels/my` → Returns customer's parcels sorted newest first with `originHub` populated (`name`, `city`).
10. `PATCH /api/v1/parcels/:id/status` (agent token) → Sending `{ "status": "delivered" }` on a `booked` parcel returns `400`; advancing `booked` → `in-transit` returns `200`; sending `{ "status": "booked" }` on `in-transit` returns `400`.
11. `PATCH /api/v1/parcels/:id/cancel` → Cancelling `booked` parcel by owner returns `200`; cancelling `in-transit` parcel returns `400`; cancelling another customer's parcel returns `403`.

---

## Performance Evidence – Code Splitting & Lazy Loading (`AgentPanel`)

`AgentPanel` is loaded dynamically with `React.lazy()` and `<Suspense fallback={...}>` in `frontend/src/App.jsx`.

> **Measurement Note:** `React.lazy()` for `AgentPanel` was included starting from the Task 1 commit (`1335174`), so no earlier commit in Git history contained `AgentPanel` without lazy loading. To capture an exact before/after baseline on the same codebase, the "Before lazy loading" build was measured by temporarily importing `AgentPanel` statically in `App.jsx` and running `npm run build`, then restoring `React.lazy()` + `Suspense`.

### Main JavaScript Bundle Size (`npm run build`)

| Build State | Main JS Bundle (`index-*.js`) | Lazy `AgentPanel` Chunk |
| :--- | :--- | :--- |
| **Before lazy loading** (static import of `AgentPanel`) | `271.03 kB` (`85.35 kB` gzip) | None (bundled inside `index-*.js`) |
| **After lazy loading** (`React.lazy` + `Suspense`) | `272.40 kB` (`85.95 kB` gzip) | `0.69 kB` (`0.38 kB` gzip) — `dist/assets/AgentPanel-BsPhPCx9.js` |

### Explanation of the Difference

- Without lazy loading, Vite bundles `AgentPanel` directly into the single main entry bundle (`index-*.js`), so every customer downloads agent-only code on initial load.
- With `React.lazy()` + `Suspense`, Vite splits `AgentPanel` into a separate chunk (`dist/assets/AgentPanel-BsPhPCx9.js`, `0.69 kB`). Customers never download the `AgentPanel` chunk during initial load or normal booking/tracking navigation—only users who navigate to `/agent` fetch it on demand.
- Because `AgentPanel` currently contains a lightweight Task 1/2 placeholder (`0.69 kB`), Vite's small dynamic-import preload helper (`~1.5 kB`) makes the split entry chunk `272.40 kB` vs `271.03 kB` right now; as agent features grow in later tasks, all additional `AgentPanel` code and dependencies stay isolated from the customer bundle.
