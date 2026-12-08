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
├── backend/                   # Express.js REST API (Task 3)
│   ├── config/
│   │   └── store.js           # Temporary in-memory store & seed data (replaced by MongoDB in Task 4)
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
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

## Tech Stack

- **Frontend:** React.js, Vite, React Router
- **Backend:** Node.js, Express.js, JSON Web Tokens (`jsonwebtoken`), `bcrypt`, `dotenv`, `cors`
- **Database (Upcoming Task 4):** MongoDB with Mongoose (Task 3 currently uses a temporary in-memory store in `backend/config/store.js`)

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

## Backend Setup & Running (Task 3)

1. Install backend dependencies:

   ```bash
   cd backend
   npm install
   ```

2. Create `backend/.env` from `backend/.env.example` (never commit `.env`):

   ```env
   PORT=5000
   MONGO_URI=
   JWT_SECRET=your_super_secret_jwt_key
   ```

   - `PORT`: Port for the Express server (defaults to `5000`).
   - `MONGO_URI`: Reserved for Task 4 MongoDB connection.
   - `JWT_SECRET`: Secret key used to sign and verify JWT tokens.

3. Start the backend server:

   ```bash
   npm start
   ```

   For auto-reload during development:

   ```bash
   npm run dev
   ```

---

## Backend REST API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register a new `customer` account (ignores client-sent role, hashes password with `bcrypt`) |
| `POST` | `/api/v1/auth/login` | Public | Verify password and issue a 1-hour JWT containing `id` and `role` |
| `GET` | `/api/v1/hubs` | Public | List all courier hubs |
| `PATCH` | `/api/v1/hubs/:id` | Agent | Toggle a hub's `isOperational` status |
| `POST` | `/api/v1/parcels` | Customer | Validate input and book a parcel with server-calculated charge |
| `GET` | `/api/v1/parcels/my` | Customer | List only the logged-in customer's parcels |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Owner only | Cancel the logged-in customer's own `booked` parcel |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent | Move a parcel to its next delivery status (`booked` → `in-transit` → `out-for-delivery` → `delivered`) |

---

## Middleware Pipeline & Order

Registered in `backend/server.js` in the following order:

1. `requestLogger` (`backend/middleware/requestLogger.js`) – Global logger that hooks into `res.on('finish')` and logs `[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]`.
2. `cors()` – Enables cross-origin requests from the Vite frontend.
3. `express.json()` – Parses incoming JSON request bodies.
4. **API Routers** (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`):
   - `authGuard` (`backend/middleware/authGuard.js`) – Extracts `Bearer <token>`, verifies JWT, attaches `req.user = { id, role }`, or returns `401`.
   - `authorize(...roles)` (`backend/middleware/authorize.js`) – Checks whether `req.user.role` is allowed, or returns `403`.
   - `validateParcel` (`backend/middleware/validateParcel.js`) – Validates `destinationCity`, `weightKg`, and `serviceType` before controller logic, returning `400` on invalid input.
5. `notFoundHandler` (`backend/middleware/notFoundHandler.js`) – Returns `404` JSON `{ success: false, message: "..." }` for unknown routes.
6. `errorHandler` (`backend/middleware/errorHandler.js`) – Registered last; catches errors and returns structured JSON `{ success: false, message: "..." }` without exposing stack traces.

---

## JWT Authentication Flow

1. **Register (`POST /api/v1/auth/register`)**: Customer submits `name`, `email`, and `password`. The server hashes the password with `bcrypt`, forces `role: "customer"`, and returns the user without `passwordHash`.
2. **Login (`POST /api/v1/auth/login`)**: Server checks email and verifies password via `bcrypt.compare()`. If valid, it signs a JWT with `{ id, role }` and `expiresIn: "1h"`, returning `{ success: true, token, user }`.
3. **Protected Requests**: Client sends `Authorization: Bearer <token>`. `authGuard` verifies the token and sets `req.user`, then `authorize(...)` checks role permissions.
4. **Testing Agent Routes**: Public registration never assigns `agent`. For Task 3 testing, `seedInitialData()` in `backend/config/store.js` seeds one development agent account (`agent@swiftparcel.com` / `Agent@123`).

---

## Richardson Maturity Model

This API is at **Richardson Maturity Model Level 2** because it exposes distinct resource URIs (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) and uses proper HTTP methods (`GET`, `POST`, `PATCH`) with meaningful status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`).
It does not reach Level 3 because responses return JSON resource representations directly without HATEOAS hypermedia links (`_links`) to advertise subsequent state transitions.

---

## Postman Testing Instructions

Start the backend (`cd backend && npm start`) at `http://localhost:5000`, then test these 10 cases in Postman:

1. **Customer Registration (`POST /api/v1/auth/register`)**: Body `{ "name": "Ayushi", "email": "ayushi@test.com", "password": "Password123" }` → Expect `201` with `role: "customer"` (and no `passwordHash`).
2. **Customer Login (`POST /api/v1/auth/login`)**: Body `{ "email": "ayushi@test.com", "password": "Password123" }` → Expect `200` and copy the returned `token`.
3. **Protected Route Without Token (`GET /api/v1/parcels/my`)**: No `Authorization` header → Expect `401`.
4. **Agent Route With Customer Token (`PATCH /api/v1/hubs/hub-1`)**: `Authorization: Bearer <customer_token>` → Expect `403`.
5. **Valid Parcel Booking (`POST /api/v1/parcels`)**: Customer token + `{ "originHub": "Ahmedabad Hub", "destinationCity": "Mumbai", "weightKg": 2, "serviceType": "express" }` → Expect `201` with `trackingId` and server-calculated `charge: 135`.
6. **Fetch Logged-In Customer's Parcels (`GET /api/v1/parcels/my`)**: Customer token → Expect `200` with only that customer's parcels.
7. **Cancel Another Customer's Parcel (`PATCH /api/v1/parcels/:id/cancel`)**: Log in as a second registered customer and cancel the first customer's parcel ID → Expect `403`.
8. **Agent Endpoint (`POST /api/v1/auth/login` with `agent@swiftparcel.com` / `Agent@123`, then `PATCH /api/v1/hubs/hub-1` or `PATCH /api/v1/parcels/:id/status`)**: Agent token → Expect `200`.
9. **Invalid Parcel Body (`POST /api/v1/parcels`)**: Customer token + `{ "destinationCity": "", "weightKg": "abc", "serviceType": "invalid" }` → Expect `400`.
10. **Unknown Endpoint (`GET /api/v1/unknown`)**: Expect `404` `{ "success": false, "message": "..." }`.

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
