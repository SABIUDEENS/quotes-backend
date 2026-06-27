import { getDb, saveDb } from '../utils/db';

export interface QuoteRequest {
  id: number;
  customer: string;
  project: string;
  status: string;
  estimatedValue: number;
  createdDate: string;
}

export interface AnalysisResult {
  id: number;
  quoteId: number;
  risk: string;
  confidence: number;
  missingItems: string[];
  analyzedAt: string;
}

export interface CreateQuoteInput {
  customer: string;
  project: string;
  estimatedValue: number;
}

const VALID_STATUSES = ['New', 'In Review', 'Needs Info', 'Completed'];

export async function getAllQuotes(): Promise<QuoteRequest[]> {
  const db = await getDb();
  const result = db.exec('SELECT * FROM QuoteRequest ORDER BY id DESC');
  if (!result.length) return [];
  const { columns, values } = result[0];
  return values.map((row) => {
    const obj: Record<string, unknown> = {};
    columns.forEach((col, i) => (obj[col] = row[i]));
    return obj as unknown as QuoteRequest;
  });
}

export async function getQuoteById(id: number): Promise<(QuoteRequest & { analysis?: AnalysisResult }) | null> {
  const db = await getDb();

  const qResult = db.exec(`SELECT * FROM QuoteRequest WHERE id = ${id}`);
  if (!qResult.length || !qResult[0].values.length) return null;

  const { columns: qCols, values: qVals } = qResult[0];
  const quote: Record<string, unknown> = {};
  qCols.forEach((col, i) => (quote[col] = qVals[0][i]));

  const aResult = db.exec(`SELECT * FROM AnalysisResult WHERE quoteId = ${id}`);
  let analysis: AnalysisResult | undefined;
  if (aResult.length && aResult[0].values.length) {
    const { columns: aCols, values: aVals } = aResult[0];
    const raw: Record<string, unknown> = {};
    aCols.forEach((col, i) => (raw[col] = aVals[0][i]));
    analysis = {
      ...(raw as unknown as AnalysisResult),
      missingItems: JSON.parse(raw.missingItems as string),
    };
  }

  return { ...(quote as unknown as QuoteRequest), analysis };
}

export async function createQuote(input: CreateQuoteInput): Promise<QuoteRequest> {
  const db = await getDb();
  const now = new Date().toISOString();
  db.run(
    `INSERT INTO QuoteRequest (customer, project, estimatedValue, createdDate) VALUES (?, ?, ?, ?)`,
    [input.customer, input.project, input.estimatedValue, now]
  );

  const idResult = db.exec('SELECT last_insert_rowid() as id');
  const newId = idResult[0].values[0][0] as number;
  saveDb();

  const result = db.exec(`SELECT * FROM QuoteRequest WHERE id = ${newId}`);
  const { columns, values } = result[0];
  const obj: Record<string, unknown> = {};
  columns.forEach((col, i) => (obj[col] = values[0][i]));
  return obj as unknown as QuoteRequest;
}

export async function saveAnalysis(
  quoteId: number,
  risk: string,
  confidence: number,
  missingItems: string[]
): Promise<AnalysisResult> {
  const db = await getDb();
  const missingJson = JSON.stringify(missingItems);
  const now = new Date().toISOString();
  db.run(
    `INSERT OR REPLACE INTO AnalysisResult (quoteId, risk, confidence, missingItems, analyzedAt)
     VALUES (?, ?, ?, ?, ?)`,
    [quoteId, risk, confidence, missingJson, now]
  );
  saveDb();

  const result = db.exec(`SELECT * FROM AnalysisResult WHERE quoteId = ${quoteId}`);
  const { columns, values } = result[0];
  const raw: Record<string, unknown> = {};
  columns.forEach((col, i) => (raw[col] = values[0][i]));
  return {
    ...(raw as unknown as AnalysisResult),
    missingItems: JSON.parse(raw.missingItems as string),
  };
}

export async function updateQuoteStatus(id: number, status: string): Promise<QuoteRequest | null> {
  if (!VALID_STATUSES.includes(status)) return null;

  const db = await getDb();
  db.run(`UPDATE QuoteRequest SET status = ? WHERE id = ?`, [status, id]);
  saveDb();

  return getQuoteById(id);
}

export { VALID_STATUSES };
