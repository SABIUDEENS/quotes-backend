import express from 'express';
import quoteRoutes from './routes/quote.routes';
import { notFound, errorHandler } from './middleware/errorHandler';
import { getDb } from './utils/db';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/quotes', quoteRoutes);

// 404 + error handler
app.use(notFound);
app.use(errorHandler);

// Init DB then start server
getDb().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`FastAPI URL: ${process.env.FASTAPI_URL || 'NOT SET — using mock'}`);
  });
}).catch((err) => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});

export default app;
