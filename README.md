# BlackVault

> One Platform. Every OSINT Tool.

BlackVault is a MERN-stack OSINT directory platform. It doesn't perform OSINT itself — it's a curated hub for discovering, searching, filtering, bookmarking, reviewing, and launching external OSINT tools and resources across 16 categories (search engines, SOCMINT, email intelligence, WHOIS, domain/DNS intelligence, reverse image search, metadata analysis, breach databases, geolocation, dark web resources, phone intelligence, cryptocurrency investigation, threat intelligence platforms, commercial investigation platforms, and reconnaissance frameworks).

## Stack

- **Frontend**: React 18, React Router 7, Tailwind CSS, Axios, Vite
- **Backend**: Node.js, Express, MVC architecture (config/models/controllers/routes/middleware/services/validators/utils)
- **Database**: MongoDB Atlas via Mongoose ODM
- **Auth**: JWT access tokens (in-memory, 15 min) + rotated httpOnly refresh tokens (7 day, bcrypt-hashed), bcrypt password hashing, role-based access control (guest/user/admin)
- **Security**: Helmet, CORS allowlist, rate limiting, express-mongo-sanitize, express-validator
- **Deploy**: Frontend → Vercel, Backend → Render

## Features

- **Public**: landing page, tool explorer (search/filter/sort/paginate), category directory, tool detail pages with reviews, typeahead search
- **User dashboard**: favorites, visit history, my reviews, profile, account settings
- **Admin panel**: tool CRUD, category CRUD, review moderation, user management (roles/status), premium listing management, analytics dashboard, activity/audit logs

## Local development

1. Install dependencies:
   ```
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in a MongoDB Atlas connection string (or a local MongoDB instance) plus a real `JWT_SECRET`.
3. Seed the database (categories, ~96 tools, admin account, and — outside production — demo users/reviews):
   ```
   npm run seed
   ```
4. Start the backend API:
   ```
   npm run server
   ```
5. In a separate terminal, start the frontend:
   ```
   npm run dev
   ```
6. Visit `http://localhost:3000`. Log in as the seeded admin using the username `admin` and the password set in `ADMIN_PASSWORD`.

### Tests

```
npm test
```

Runs the backend integration suite (`node:test` + `supertest` + `mongodb-memory-server`, an in-process real MongoDB — not a mock) covering auth, RBAC, tools, categories, favorites, reviews (including rating recompute), and search.

### Linting

```
npm run lint
```

ESLint flat config (`eslint.config.js`) covering both `src/` (React) and `server/` (Node/ESM).

### Admin password rotation

```
npm run rotate-admin
```

Generates a new admin password and updates the account in MongoDB.

## Project structure

```
server/
  config/       env validation, Mongoose connection, shared enums
  models/       Mongoose schemas (User, RefreshToken, Category, Tool, PremiumService, Favorite, Review, Log)
  controllers/  request handlers (wrapped in asyncHandler, throw ApiError)
  routes/       Express routers — auth/RBAC middleware + validators only, no business logic
  middleware/   protect/authorize, rate limiters, centralized error handler
  services/     cross-cutting logic reused across controllers (tokens, search query building, rating recompute)
  validators/   express-validator chains
  scripts/      seed.js, rotateAdmin.js, generate-admin-env.js
  tests/        node:test + supertest integration suite
src/
  api/          one thin axios wrapper module per backend resource
  pages/        route-level components (public/, dashboard/, admin/)
  components/   reusable components; components/ui/ holds design-system primitives
  layouts/      MainLayout / DashboardLayout / AdminLayout (nested React Router routes)
  hooks/        useDebounce, useFavorites, usePagination
  contexts/     auth (session) and toast (notifications)
```

## API endpoints

All routes are under `/api`. See `server/routes/index.js` for the full mount list.

| Resource | Base path | Notes |
|---|---|---|
| Auth | `/api/auth` | register, login, refresh, logout, logout-all |
| Users | `/api/users` | `/me` self-service; admin list/get/update/delete |
| Categories | `/api/categories` | public list/detail; admin CRUD |
| Tools | `/api/tools` | public list (search/filter/sort/paginate)/detail/visit; admin CRUD; nested reviews |
| Favorites | `/api/favorites` | authenticated user's own favorites |
| Reviews | `/api/reviews` | `/me`; admin list + approve/reject |
| Premium Services | `/api/premium-services` | public active listings; admin CRUD |
| Search | `/api/search` | typeahead (prefix match) |
| History | `/api/history` | derived from the Log collection |
| Analytics | `/api/analytics` | admin-only: overview, per-tool stats, signup growth |
| Logs | `/api/logs` | admin-only, read-only audit trail |

## Known deferred items

- `npm audit` reports one moderate advisory (esbuild/Vite dev-server CORS issue) that only affects `npm run dev` locally, not the production build or deployed app. Fixing it requires a Vite 5→8 major-version bump; deliberately deferred to its own upgrade pass rather than forced in blind.

## Authentication design

- Login issues a short-lived JWT access token (returned in the response body, kept only in memory on the client — never `localStorage`) plus an httpOnly, rotated refresh token stored as a secure cookie.
- Every refresh re-reads the live user record from the database, so a role change or account deactivation takes effect on the very next request rather than only after the access token expires.
- `POST /api/auth/logout` revokes the current refresh token; `POST /api/auth/logout-all` revokes every refresh token for the account (also triggered automatically when an admin changes a user's role or deactivates them).

## Deployment

### Render (backend)

1. Create a new Web Service from this repository.
2. Build command: `npm ci`. Start command: `npm run server`.
3. Set the environment variables listed in `render.yaml` (`MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `FRONTEND_ORIGIN` — your Vercel URL).
4. `COOKIE_SAMESITE=None` is required in production since the frontend and backend live on different domains; the refresh cookie is also marked `Secure`, so this only works over HTTPS (which both Render and Vercel provide by default).

### Vercel (frontend)

1. Import this repository. Vercel will use the `buildCommand`/`outputDirectory` in `vercel.json` (`npm run build` → `dist/`).
2. Set the `VITE_API_BASE` project environment variable to your deployed Render API URL (e.g. `https://black-vault-api.onrender.com`). This is baked in at build time.

### MongoDB Atlas

1. Create a cluster and a database user.
2. Whitelist `0.0.0.0/0` (or Render's egress IPs) for network access.
3. Copy the connection string into `MONGODB_URI`.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Changelog

See [CHANGELOG.md](CHANGELOG.md).

## License

MIT — see [LICENSE](LICENSE).
