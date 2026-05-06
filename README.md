# 99Tech — Backend Assignment

This repository contains three backend problems as part of the 99Tech take-home assessment.

---

## Repository Structure

```
.
├── problem-4/   # Three sum(1..n) implementations in TypeScript
├── problem-5/   # Express + TypeORM CRUD API (MySQL, Docker)
└── problem-6/   # Real-Time Leaderboard module design (Redis + DB)
```

---

## Problem 4 — Sum to N

**Location:** `problem-4/`

Three distinct implementations of a function that computes `1 + 2 + ... + n` for any integer `n`.

| Implementation | Algorithm                  | Time | Space    |
| -------------- | -------------------------- | ---- | -------- |
| `sum_to_n_a`   | Gauss closed-form formula  | O(1) | O(1)     |
| `sum_to_n_b`   | Iterative accumulation     | O(n) | O(1)     |
| `sum_to_n_c`   | Divide & Conquer recursion | O(n) | O(log n) |

All implementations support negative integers and validate input (throws `TypeError` on non-integer input).

**Run:**

```bash
cd problem-4
yarn install
yarn start
```

---

## Problem 5 — CRUD REST API

**Location:** `problem-5/`

A production-grade REST API built with **Express**, **TypeORM**, and **MySQL 8**, fully containerised.

### Tech Stack

- **Runtime:** Node.js 18, TypeScript 5
- **Framework:** Express 4
- **ORM:** TypeORM 0.3 (MySQL 8)
- **Validation:** class-validator + Zod (env schema)
- **Security:** bcrypt (password hashing), helmet, CORS, rate limiting
- **Container:** Docker (multi-stage build), Docker Compose

### Features

- CRUD endpoints for `User` resource with pagination, search, and status filter
- Password field with bcrypt hashing — hash never returned in API responses (`select: false`)
- Zod-validated environment schema — fails fast at startup on missing/invalid vars
- Global rate limiting (`express-rate-limit`) configurable via env vars
- TypeORM migrations (versioned schema changes)
- Multi-stage Dockerfile — production image contains only compiled `dist/` + prod dependencies

### Environment Variables

Copy `.env.example` to `.env` and adjust values:

```env
PORT=3000
NODE_ENV=development
APP_NAME=Express-Test-App

DB_HOST=localhost
DB_PORT=3366
DB_USERNAME=admin
DB_PASSWORD=123123
DB_NAME=crud_api_db

BCRYPT_SALT_ROUNDS=10
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
```

### Run with Docker Compose (recommended)

```bash
cd problem-5
cp .env.example .env
docker compose up -d --build
```

The `api` service waits for the MySQL healthcheck to pass before starting.

### Run locally

```bash
cd problem-5
cp .env.example .env        # set DB_HOST=localhost
yarn install
docker compose up -d mysql  # spin up only the DB
yarn migration:run
yarn dev
```

### API Endpoints

| Method   | Path                | Description            |
| -------- | ------------------- | ---------------------- |
| `POST`   | `/api/v1/users`     | Create user            |
| `GET`    | `/api/v1/users`     | List users (paginated) |
| `GET`    | `/api/v1/users/:id` | Get user by ID         |
| `PUT`    | `/api/v1/users/:id` | Update user            |
| `DELETE` | `/api/v1/users/:id` | Delete user            |

Query params for list: `page`, `limit`, `search`, `status`.

---

## Problem 6 — Real-Time Leaderboard Module

**Location:** `problem-6/`

Architecture specification and implementation guide for a live Top-10 scoreboard.

### Design Highlights

- **Hot path:** Redis Sorted Set (`ZINCRBY` / `ZREVRANGE`) — O(log N) writes, O(1) Top-10 reads
- **Durability:** Write-behind background job consumes a Redis Stream and UPSERTs into the primary DB (idempotent on `event_id`)
- **Security:** JWT auth + one-time `action_ticket` (nonce + TTL + user binding) + server-computed `delta` — clients cannot forge scores
- **Live updates:** WebSocket or SSE; push only when Top-10 changes
- **Rate limiting:** sliding-window per `user_id` and IP

See [`problem-6/README.md`](./problem-6/README.md) for the full specification including API design, data model, Redis key schema, failure modes, and operational playbook.

---

## Author

**ThanhLe** — [99Tech Backend Assessment 2026]
