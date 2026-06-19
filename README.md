# Ledger-System-Backend

A lightweight, ledger-based backend service implemented in JavaScript (Node.js, Express, Mongoose). The service records immutable ledger entries (debits and credits) for each transaction, enabling auditable, consistent account balances and idempotent transfers.

## Table of Contents
- [Features](#features)
- [Architecture & Key Concepts](#architecture--key-concepts)
- [API Endpoints](#api-endpoints)
- [Data Models (summary)](#data-models-summary)
- [Transaction Flow & Reliability](#transaction-flow--reliability)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Scripts](#scripts)
- [Testing & Observability](#testing--observability)
- [Contributing](#contributing)
- [License](#license)
- [Contact](#contact)

## Features
- Create and manage user accounts
- Create transactions between accounts
- Immutable ledger entries for each transaction (DEBIT/CREDIT)
- Balance computed on-demand from ledger aggregation
- Auth-protected endpoints (middleware hooks present)
- System route for bootstrapping initial funds

## Architecture & Key Concepts
- Express-based HTTP server (entry: `server.js`, app in `src/app.js`).
- MongoDB via Mongoose; connection at `src/db/db.js`.
- Routes organized under `src/routes/`:
  - Auth: `src/routes/auth.routes.js`
  - Accounts: `src/routes/account.routes.js`
  - Transactions: `src/routes/transaction.routes.js`
- Models in `src/models/`:
  - `account` model exposes `getBalance()` which aggregates ledger entries.
  - `ledger` model enforces immutability at schema level via pre-hooks.
- Controllers implement route behavior in `src/controllers/`.
- Authentication/authorization enforced via `src/middlewares/auth.middleware`.

Design choices:
- Immutable ledger entries provide a full audit trail and deterministic balance calculation.
- Balances are derived from ledger aggregation (credits − debits).
- Transactions reference ledger entries and use idempotency to prevent duplicates.

## API Endpoints (summary)
All routes are mounted under `/api`.

- GET /
  - Health / sanity check: returns "Ledger Service is up and running"

- Auth (`/api/auth`)
  - See `src/routes/auth.routes.js` for available auth endpoints (registration, login, etc.).

- Accounts (`/api/accounts`)
  - POST /create — Create a new account for the authenticated user (protected)
  - GET / — List accounts for authenticated user (protected)
  - GET /balance/:accountId — Retrieve computed balance for an account (protected)

- Transactions (`/api/transactions`)
  - POST / — Create a new transaction (transfer between accounts). Body should include `{ from, to, amount, idempotencyKey }` (protected)
  - POST /system/initial-funds — Create initial funds transaction from system user (protected by system-user middleware)

Note: All protected endpoints require implementing authentication tokens/sessions handled by `src/middlewares/auth.middleware`.

## Data Models (summary)
- Account
  - user: ObjectId (ref: user)
  - status: `ACTIVE|FROZEN|CLOSED` (default: `ACTIVE`)
  - currency: String (default: `INR`)
  - Balance is not stored; computed by `account.getBalance()` which aggregates ledger entries.

- Ledger
  - account: ObjectId (ref: account) — indexed, immutable
  - amount: Number — immutable
  - transaction: ObjectId (ref: transaction) — indexed, immutable
  - type: `CREDIT|DEBIT` — immutable
  - Schema pre-hooks prevent updates or deletes to preserve immutability.

- Transaction (higher-level)
  - from, to: account references
  - amount: Number
  - idempotencyKey: client-provided token to ensure idempotent retries
  - status: `pending|success|failed`

## Transaction Flow & Reliability
Typical transfer flow (A -> B amount X):
1. Create a Transaction record with `idempotencyKey` and status `pending`.
2. Create a DEBIT ledger entry for account A (deduct in ledger).
3. Create a CREDIT ledger entry for account B.
4. If both ledger entries succeed, update Transaction status to `success`.
5. On partial failure (e.g., debit created but credit failed):
   - Either perform a compensating ledger entry to revert the debit, or
   - Retry the missing step safely while ensuring the idempotency key prevents duplicates.

Balance calculation:
Balance(account) = SUM(CREDIT amounts) − SUM(DEBIT amounts)

## Getting Started
Prerequisites
- Node.js (LTS recommended)
- MongoDB (local or hosted)
- Git

Quick start
1. Clone the repository:
   git clone https://github.com/Lambo-IITian/Ledger-System-Backend.git
2. Install dependencies:
   npm install
3. Configure environment variables (see next section).
4. Start the server (development):
   npm run dev
   or production-like:
   npm start
5. The server listens on port 3001 by default (see `server.js`).

## Environment Variables
- MONGO_URI — MongoDB connection string (required)
- NODE_ENV — `development|production`

Example `.env`:

MONGO_URI=mongodb://localhost:27017/ledger
NODE_ENV=development

Keep secrets out of version control and use a secrets manager in production.

## Scripts
From package.json:
- npm run dev — `npx nodemon server.js` (development)
- npm start — `node server.js`

## Testing & Observability
Testing
- Add unit tests for controllers, models, and the `getBalance()` aggregation.
- Add integration tests for transaction creation, idempotency behavior, and failure recovery.

Logging & Monitoring
- Log transaction lifecycle events with transaction id and idempotency key.
- Expose metrics and alerts for failure/retry rates.

## Security Considerations
- Validate and sanitize all inputs.
- Implement robust authentication and authorization.
- Use rate limiting for transaction creation endpoints.
- Store secrets in a secure store for production deployment.

## Contributing
1. Fork the repository
2. Create a branch: `feature/your-feature`
3. Add tests and documentation
4. Open a pull request describing your change

## License
Add a LICENSE file to the project root (e.g., MIT).

## Contact
For questions or help, open an issue in this repository.
