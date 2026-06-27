# Quotes Backend — Backend Internship Assignment

A REST API service built with **Node.js + TypeScript + Express** that manages quote requests and integrates with a FastAPI AI analysis service.

---

## Tech Stack

- **Runtime:** Node.js + TypeScript
- **Framework:** Express.js
- **Database:** SQLite (via sql.js — zero native dependencies)
- **HTTP Client:** Axios (for FastAPI integration)
- **Dev Runner:** tsx

---

## Project Structure

```
src/
├── controllers/     # Request/response handling
├── routes/          # Express route definitions
├── services/        # Business logic layer
├── repositories/    # Database access layer
├── middleware/      # Error handling middleware
└── utils/           # DB initialization
```

---

## Setup & Run

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
npm start
```

Server runs on `http://localhost:3000` by default.

---

## Environment Variables

| Variable      | Default | Description                          |
|---------------|---------|--------------------------------------|
| `PORT`        | `3000`  | Port to run the server on            |
| `FASTAPI_URL` | (none)  | Base URL of FastAPI service. If not set, mock responses are used. |

---

## API Reference

### Health Check
```
GET /health
```

### Quotes

| Method  | Endpoint                  | Description                          |
|---------|---------------------------|--------------------------------------|
| GET     | `/quotes`                 | List all quotes                      |
| GET     | `/quotes/:id`             | Get quote by ID (includes analysis)  |
| POST    | `/quotes`                 | Create a new quote                   |
| POST    | `/quotes/:id/analyze`     | Analyze quote via FastAPI            |
| PATCH   | `/quotes/:id/status`      | Update quote status                  |

### POST /quotes — Request Body
```json
{
  "customer": "Acme Corp",
  "project": "Bridge Construction",
  "estimatedValue": 150000
}
```

### PATCH /quotes/:id/status — Request Body
```json
{
  "status": "In Review"
}
```
Allowed values: `New`, `In Review`, `Needs Info`, `Completed`

---

## FastAPI Integration

The service calls `POST /analyze` on the configured FastAPI URL:

**Request:**
```json
{ "quote_id": "Q1001" }
```

**Response:**
```json
{
  "risk": "Medium",
  "missing_items": ["Structural drawings", "Load requirements"],
  "confidence": 91
}
```

If `FASTAPI_URL` is not set, mock responses are returned automatically.

---

## Error Handling

All errors return consistent JSON:

```json
{ "error": "Description of what went wrong" }
```

Validation errors include a list:
```json
{
  "error": "Validation failed",
  "errors": ["customer is required", "estimatedValue must be a non-negative number"]
}
```
