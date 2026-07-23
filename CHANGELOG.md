# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [1.0.0] - 2026-07-23

### Added

- Full Mongoose data layer: `User`, `RefreshToken`, `Category`, `Tool`, `PremiumService`, `Favorite`, `Review`, `Log` models with validation, indexes (including a weighted text index for search), and hooks.
- Complete REST API in an MVC structure (`server/config`, `models`, `controllers`, `routes`, `middleware`, `services`, `validators`, `utils`) covering auth, users, categories, tools, favorites, reviews, premium services, search, history, analytics, and logs.
- JWT access-token + rotated httpOnly refresh-token authentication with bcrypt password hashing and role-based access control (guest/user/admin).
- Full React frontend on Vite + React Router 7 + Axios + Tailwind: public pages (landing, tool explorer with search/filter/sort/pagination, category browser, tool detail with reviews), a user dashboard (favorites, history, my reviews, profile, settings), and a full admin panel (tools, categories, review moderation, users, premium listings, analytics, logs).
- Seed script populating 16 OSINT categories and 96 tools, plus demo users/reviews outside production.
- Backend integration test suite (`node:test` + `supertest` + `mongodb-memory-server`) covering auth, RBAC, CRUD, search, and the review-approval rating recompute.
- ESLint flat config covering both the React frontend and the Node/ESM backend.
- `LICENSE`, `CONTRIBUTING.md`, this changelog.

### Changed

- Migrated the backend off the raw `mongodb` driver onto Mongoose; MongoDB Atlas is now a hard boot requirement (no in-memory dev fallback).
- Replaced the hand-rolled `fetch` API client with an axios instance + per-resource API modules.
- Restructured routing into three nested layouts (public/dashboard/admin) — fixes a bug where the original `MainLayout` never received its routes.
- `vercel.json` now uses `buildCommand`/`outputDirectory`/`rewrites` instead of a static builder that never ran `vite build`.
- Global search now matches on a prefix (`sho` → `Shodan`) instead of requiring a full stemmed word, for a working typeahead experience.
- Upgraded `bcrypt` 5 → 6, removing a transitive dependency on a vulnerable `tar` version (critical advisory).

### Removed

- The in-memory data-store fallback and legacy sha256/bcrypt-sha256 password hash migration path.
- `server/scripts/migrate-hash.js` (no longer needed once the app runs fresh on Mongoose/Atlas with bcrypt-only hashing).
- Unused `useApi` hook (dead code — never imported anywhere in the final page implementations).

### Fixed

- `server/scripts/rotateAdmin.js` crashed with `require is not defined` when run as an ES module; rewritten on Mongoose.
- A Mongoose 9 change to pre-save/pre-validate hook signatures (`next` is no longer injected into `async` middleware functions).
- An `ObjectId`-as-string bug in the seed script that silently zeroed out rating recomputation for seeded reviews.
