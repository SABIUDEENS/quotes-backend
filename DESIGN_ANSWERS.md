# Design Questions — Answers

---

**Q1. Why did you separate controllers, services and repositories?**

Each layer has a single responsibility. Controllers handle HTTP — parsing requests, sending responses, and nothing else. Services contain business logic — validation, orchestration, rules — with no knowledge of HTTP or SQL. Repositories handle all database access, so if we swap SQLite for PostgreSQL, only the repository changes.

This separation makes each layer independently testable. I can unit test the service layer by mocking the repository, without touching the database or HTTP stack.

---

**Q2. If FastAPI takes 30 seconds to respond, should the client wait? If not, what would you do?**

No — a 30-second HTTP response is not acceptable for a frontend client. I would make the analysis asynchronous:

1. `POST /quotes/:id/analyze` immediately returns `202 Accepted` with a job ID.
2. The actual FastAPI call runs in a background worker (e.g., a job queue like BullMQ backed by Redis).
3. The client polls `GET /quotes/:id/analysis-status` or receives a webhook/WebSocket notification when results are ready.

This keeps the API responsive and the UX clean regardless of how long FastAPI takes.

---

**Q3. Suppose FastAPI returns invalid JSON. How should your backend behave?**

The `axios` call will throw a JSON parse error. My `fastapi.service.ts` catches all Axios errors and wraps them in meaningful messages. For invalid JSON specifically, I would catch the parse error and return a `502 Bad Gateway` to the client with the message `"FastAPI returned an invalid response"` — never leaking raw parse errors upstream. The quote itself remains unaffected since we only save analysis after a successful parse.

---

**Q4. If there are 500,000 quote requests, how would you improve performance?**

- **Indexes:** Add indexes on `status` and `createdDate` columns — the most common filter/sort fields.
- **Pagination:** Return results in pages (e.g., `GET /quotes?page=1&limit=20`) rather than fetching all rows.
- **Connection pooling:** Use a proper DB driver with a connection pool (e.g., pg for PostgreSQL) instead of a single connection.
- **Caching:** Cache frequently read quotes (e.g., Redis with a short TTL) to avoid repeated DB hits.
- **Move to PostgreSQL:** SQLite is single-writer and not suited for high concurrency at this scale.

---

**Q5. Suppose two users update the same quote simultaneously. How would you prevent inconsistent data?**

Use **optimistic locking**: add a `version` integer column to `QuoteRequest`. When updating, include `WHERE id = ? AND version = ?` and increment `version`. If the row count returned is 0, another update happened first — return a `409 Conflict` so the client can retry with fresh data.

For more critical operations, use a **database transaction** with an explicit row lock (`SELECT ... FOR UPDATE` in PostgreSQL).

---

**Q6. Would you store every FastAPI analysis or only the latest? Explain.**

In my implementation I store only the latest (using `INSERT OR REPLACE`). For this use case — a quote review workflow — the current risk assessment is what matters for decisions.

However, if audit requirements or compliance were involved, I would store every analysis with a timestamp. This creates an audit trail: you can see how risk changed over time as the quote evolved. The trade-off is storage growth, which can be managed with retention policies.

---

**Q7. Where would you place business rules (controller, service or database)? Why?**

In the **service layer**. 

- Controllers are thin — they parse HTTP and delegate. Putting rules there couples business logic to the transport layer.
- The database enforces constraints (NOT NULL, UNIQUE, FK) but is not the right place for domain rules like "a quote in Completed status cannot be re-analyzed."
- The service layer is transport-agnostic and database-agnostic, making rules easy to test in isolation and reuse across different entry points (REST API, CLI, background jobs).
