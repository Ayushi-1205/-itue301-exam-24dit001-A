# SwiftParcel – Courier Booking & Tracking System

ITUE301 – Advanced Web Development Frameworks Practical Examination Project.

## Project Structure

```text
.
├── frontend/          # React + Vite frontend application
│   ├── src/
│   │   ├── components/  # Reusable UI & routing components (NavBar, ParcelCard, ProtectedRoute)
│   │   ├── pages/       # Route page components (LoginPage, BookParcelPage, MyParcelsPage, AgentPanel)
│   │   ├── context/     # React Context for state management (AuthContext)
│   │   ├── config.js    # Reads VITE_API_URL environment variable
│   │   └── assets/      # Static assets
│   ├── .env.example     # Sample environment variables (no secrets)
│   ├── public/
│   ├── index.html
│   └── package.json
├── backend/           # Reserved for Express.js + MongoDB backend (upcoming Task 3+)
├── .gitignore
└── README.md
```

## Tech Stack

- **Frontend:** React.js, Vite, React Router
- **Backend (Upcoming Tasks):** Node.js, Express.js, MongoDB with Mongoose

---

## Running the Frontend

1. Install dependencies (if not already installed):

   ```bash
   cd frontend
   npm install
   ```

2. Configure the backend API URL environment variable (see below).

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Build for production or preview the production bundle:

   ```bash
   npm run build
   npm run preview
   ```

---

## Environment Variable Setup (`VITE_API_URL`)

The frontend reads the backend base URL from the Vite environment variable `VITE_API_URL` in `frontend/src/config.js`.

1. Copy `frontend/.env.example` to `frontend/.env` (`.env` is gitignored and never committed):

   ```env
   VITE_API_URL=http://localhost:5000
   ```

2. If `VITE_API_URL` is omitted, `config.js` falls back to `http://localhost:5000`.

---

## API Endpoints Used (Task 2 Frontend Integration)

All requests include the `Authorization: Bearer <token>` header from `AuthContext` and redirect to `/` after calling `logout()` if the server returns `401`.

| Method | Endpoint | Page | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/parcels/my` | `MyParcelsPage` | Fetch logged-in customer's parcels on mount via `useEffect()` |
| `PATCH` | `/api/v1/parcels/:id/cancel` | `MyParcelsPage` | Cancel a `booked` parcel and update that parcel in React state |
| `POST` | `/api/v1/parcels` | `BookParcelPage` | Submit booking (`originHub`, `destinationCity`, `weightKg`, `serviceType`); server calculates final charge and returns `trackingId` |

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

### Network Verification (`vite preview` at `http://localhost:4173`)

- **Initial load / reload (`/`):** Only `index-BopPBUrD.js` and `index-BQEgnppQ.css` were downloaded; `AgentPanel-BsPhPCx9.js` was **not** requested.
- **Navigating to `/agent` (as `agent`):** `GET http://localhost:4173/assets/AgentPanel-BsPhPCx9.js` (`200 OK`, `694` bytes) downloaded only when `/agent` was opened.
- **Slow 3G check in Chrome DevTools:** Open DevTools → **Network** tab → select **Slow 3G** throttling → reload `/` (confirm `AgentPanel-*.js` is absent) → log in as `agent` and open `/agent` (confirm `Loading agent tools...` fallback and on-demand download of `AgentPanel-*.js`).
