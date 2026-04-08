# Ecommerce API

[![CI](https://github.com/benjaminserrano23/ecommerce-api/actions/workflows/ci.yml/badge.svg)](https://github.com/benjaminserrano23/ecommerce-api/actions/workflows/ci.yml)

REST API for an ecommerce platform built with Express, Prisma, and PostgreSQL. Features JWT authentication, cart management, order processing with stock control, and rate limiting via an external microservice.

## Features

- **Products & Categories** — Full CRUD with pagination and search
- **JWT Authentication** — Register, login, role-based access (customer/admin)
- **Shopping Cart** — Add, update, remove items with stock validation
- **Orders** — Create from cart (atomic transaction: stock decrement + cart clear)
- **Rate Limiting** — Delegates to [ratelimiter-go](https://github.com/benjaminserrano23/ratelimiter-go) service (fail-open)
- **Input Validation** — Zod schemas on all endpoints
- **Docker Compose** — API + PostgreSQL + Redis + ratelimiter in one command

## Quick Start

```bash
# With Docker (recommended)
docker compose up --build
# API at http://localhost:3001

# Or locally
cp .env.example .env  # edit DATABASE_URL
npx prisma migrate dev
npx prisma db seed
npm run dev
```

## API Endpoints

### Auth
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /auth/register | - | Register |
| POST | /auth/login | - | Login |
| GET | /auth/me | user | Profile |

### Products
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /products?page=&search=&category= | - | List (paginated) |
| GET | /products/:id | - | Detail |
| POST | /products | admin | Create |
| PUT | /products/:id | admin | Update |
| DELETE | /products/:id | admin | Delete |

### Categories
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /categories | - | List all |
| POST | /categories | admin | Create |
| PUT | /categories/:id | admin | Update |
| DELETE | /categories/:id | admin | Delete |

### Cart
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /cart | user | View cart |
| POST | /cart/items | user | Add item |
| PUT | /cart/items/:id | user | Update qty |
| DELETE | /cart/items/:id | user | Remove item |
| DELETE | /cart | user | Clear cart |

### Orders
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /orders | user | Create from cart |
| GET | /orders | user | List own orders |
| GET | /orders/:id | user | Order detail |
| PATCH | /orders/:id/status | admin | Update status |

## Architecture

```
Client → Express API (:3001) → PostgreSQL (:5432)
              ↓
        ratelimiter-go (:8080) → Redis (:6379)
```

## Development

```bash
npm run dev          # Dev server with hot reload
npm test             # Run tests
npm run build        # Compile TypeScript
npx prisma studio    # Visual database browser
```

## Tech Stack

- TypeScript + Express
- Prisma ORM + PostgreSQL
- Zod (validation)
- JWT (authentication)
- Docker + Docker Compose
