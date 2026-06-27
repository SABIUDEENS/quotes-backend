import { Request, Response } from 'express';
import * as quoteService from '../services/quote.service';

function handleError(res: Response, err: unknown) {
  if (typeof err === 'object' && err !== null && 'status' in err) {
    const e = err as { status: number; message: string; errors?: string[]; allowedValues?: string[] };
    return res.status(e.status).json({
      error: e.message,
      ...(e.errors && { errors: e.errors }),
      ...(e.allowedValues && { allowedValues: e.allowedValues }),
    });
  }
  const message = err instanceof Error ? err.message : 'Internal server error';
  return res.status(500).json({ error: message });
}

export async function getAllQuotes(req: Request, res: Response) {
  try {
    const quotes = await quoteService.getAllQuotes();
    res.json({ data: quotes, count: quotes.length });
  } catch (err) {
    handleError(res, err);
  }
}

export async function getQuoteById(req: Request, res: Response) {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid quote id' });
    const quote = await quoteService.getQuoteById(id);
    res.json(quote);
  } catch (err) {
    handleError(res, err);
  }
}

export async function createQuote(req: Request, res: Response) {
  try {
    const quote = await quoteService.createQuote(req.body);
    res.status(201).json(quote);
  } catch (err) {
    handleError(res, err);
  }
}

export async function analyzeQuote(req: Request, res: Response) {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid quote id' });
    const result = await quoteService.analyzeQuoteById(id);
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
}

export async function updateStatus(req: Request, res: Response) {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid quote id' });
    const result = await quoteService.updateStatus(id, req.body.status);
    res.json(result);
  } catch (err) {
    handleError(res, err);
  }
}
