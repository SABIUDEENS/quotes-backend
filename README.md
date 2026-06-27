Quotes Backend
Backend Internship Assignment — Node.js + TypeScript + Express


Overview

This is a REST API that manages quote requests and integrates with a FastAPI AI service for document analysis. You can create quotes, trigger analysis, and update statuses through a clean layered architecture.


Tech Stack

- Node.js with TypeScript
- Express.js
- SQLite via sql.js (no native dependencies, works out of the box)
- Axios for calling the FastAPI service
- tsx for running TypeScript in development


Project Structure

src/
  controllers/    handles HTTP requests and responses
  routes/         defines the Express routes
  services/       business logic lives here
  repositories/   all database access goes through here
  middleware/      error handling
  utils/          database initialization


Getting Started

Clone the repo and install dependencies:

  npm install

Start the development server:

  npm run dev

The server runs on http://localhost:3000


Environment Variables

FASTAPI_URL   (optional) Base URL of the FastAPI service.
              If not set, the service uses mock responses automatically.

PORT          Port to run on. Defaults to 3000.


API Endpoints

GET    /health                 Check if server is running

GET    /quotes                 Get all quotes
GET    /quotes/:id             Get a single quote with its analysis result
POST   /quotes                 Create a new quote
POST   /quotes/:id/analyze     Run AI analysis on a quote
PATCH  /quotes/:id/status      Update the status of a quote


Creating a Quote

POST /quotes

{
  "customer": "Acme Corp",
  "project": "Bridge Construction",
  "estimatedValue": 150000
}

All three fields are required. estimatedValue must be a positive number.


Updating Status

PATCH /quotes/:id/status

{
  "status": "In Review"
}

Accepted values: New, In Review, Needs Info, Completed


FastAPI Integration

When you hit POST /quotes/:id/analyze, the backend calls the FastAPI service at POST /analyze:

Request it sends:
  { "quote_id": "1" }

Response it expects:
  { "risk": "Medium", "missing_items": ["Structural drawings"], "confidence": 91 }

If FASTAPI_URL is not configured, a mock response is returned so you can test the full flow locally without the AI service running.


Error Responses

All errors come back as JSON:

  { "error": "Quote with id 999 not found" }

Validation errors include a breakdown:

  {
    "error": "Validation failed",
    "errors": ["customer is required", "estimatedValue must be a non-negative number"]
  }
