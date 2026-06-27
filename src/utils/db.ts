import initSqlJs, { Database } from 'sql.js';
import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(__dirname, '../../data/dev.db');

let db: Database;

export async function getDb(): Promise<Database> {
  if (db) return db;

  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS QuoteRequest (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer TEXT NOT NULL,
      project TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'New',
      estimatedValue REAL NOT NULL,
      createdDate TEXT NOT NULL
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS AnalysisResult (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      quoteId INTEGER UNIQUE NOT NULL,
      risk TEXT NOT NULL,
      confidence REAL NOT NULL,
      missingItems TEXT NOT NULL,
      analyzedAt TEXT NOT NULL,
      FOREIGN KEY (quoteId) REFERENCES QuoteRequest(id)
    );
  `);

  saveDb();
  return db;
}

export function saveDb(): void {
  if (!db) return;
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}
