# Contributing to BlackVault

Thanks for your interest in improving BlackVault. This document covers the local setup and the conventions the codebase follows.

## Getting started

1. Fork and clone the repository.
2. Install dependencies: `npm install`.
3. Copy `.env.example` to `.env` and fill in a MongoDB connection string (a local `mongod`/Atlas cluster) and a real `JWT_SECRET`.
4. Seed the database: `npm run seed`.
5. Run the backend: `npm run server`. Run the frontend in a second terminal: `npm run dev`.
6. Visit `http://localhost:3000`. Sign in as `admin` with your `ADMIN_PASSWORD`.

## Before opening a PR

Run all three checks locally — CI runs the same:

```
npm run lint
npm test
npm run build
```

## Code conventions

- **Backend** (`server/`) follows MVC: `models/` (Mongoose schemas), `controllers/` (request handlers, wrapped in `asyncHandler`), `routes/` (Express routers, validation + auth middleware only — no business logic), `services/` (cross-cutting logic reused by multiple controllers), `validators/` (express-validator chains), `middleware/`, `utils/`.
- **Frontend** (`src/`) follows: `pages/` (route-level components, one per route), `components/` (reusable, presentational where possible), `components/ui/` (design-system primitives — Button, Card, Input, Modal, etc.), `api/` (one thin wrapper module per backend resource, all HTTP calls go through `lib/axios.js`), `hooks/`, `contexts/`, `layouts/`.
- New backend endpoints need: a validator (if they accept a body), a controller using `asyncHandler`, a route wired through `protect`/`authorize` as appropriate, and a test in `server/tests/`.
- Errors on the backend should be thrown as `ApiError` (see `server/utils/ApiError.js`) and left to the centralized error middleware — don't hand-roll `res.status().json()` error responses in controllers.
- No comments explaining *what* code does — name things clearly instead. A comment is only warranted for a non-obvious *why* (a workaround, a subtle invariant, a deliberate trade-off).

## Tests

Backend tests use `node:test` + `supertest` + `mongodb-memory-server` (a real, ephemeral MongoDB — not a mock) against the exported Express `app`. Add a test alongside the resource you're touching in `server/tests/`.

## Commit messages

Focus on *why* a change was made, not a restatement of the diff. No strict format is enforced, but keep the first line under ~70 characters.

## Reporting issues

Open a GitHub issue with reproduction steps. For security-sensitive reports, please avoid filing a public issue — see the project's security policy if one is configured.
