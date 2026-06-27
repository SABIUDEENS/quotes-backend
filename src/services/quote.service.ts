import * as quoteRepo from '../repositories/quote.repository';
import { analyzeQuote } from './fastapi.service';

export async function getAllQuotes() {
  return quoteRepo.getAllQuotes();
}

export async function getQuoteById(id: number) {
  const quote = await quoteRepo.getQuoteById(id);
  if (!quote) throw { status: 404, message: `Quote with id ${id} not found` };
  return quote;
}

export async function createQuote(body: { customer?: unknown; project?: unknown; estimatedValue?: unknown }) {
  const errors: string[] = [];

  if (!body.customer || typeof body.customer !== 'string' || body.customer.trim() === '') {
    errors.push('customer is required');
  }
  if (!body.project || typeof body.project !== 'string' || body.project.trim() === '') {
    errors.push('project is required');
  }
  if (body.estimatedValue === undefined || body.estimatedValue === null) {
    errors.push('estimatedValue is required');
  } else if (typeof body.estimatedValue !== 'number' || body.estimatedValue < 0) {
    errors.push('estimatedValue must be a non-negative number');
  }

  if (errors.length > 0) {
    throw { status: 400, message: 'Validation failed', errors };
  }

  return quoteRepo.createQuote({
    customer: (body.customer as string).trim(),
    project: (body.project as string).trim(),
    estimatedValue: body.estimatedValue as number,
  });
}

export async function analyzeQuoteById(id: number) {
  const quote = await quoteRepo.getQuoteById(id);
  if (!quote) throw { status: 404, message: `Quote with id ${id} not found` };

  const analysisData = await analyzeQuote(String(id));

  const analysis = await quoteRepo.saveAnalysis(
    id,
    analysisData.risk,
    analysisData.confidence,
    analysisData.missing_items
  );

  return { ...quote, analysis };
}

export async function updateStatus(id: number, status: unknown) {
  if (!status || typeof status !== 'string') {
    throw {
      status: 400,
      message: 'status is required',
      allowedValues: quoteRepo.VALID_STATUSES,
    };
  }

  if (!quoteRepo.VALID_STATUSES.includes(status)) {
    throw {
      status: 400,
      message: `Invalid status: "${status}"`,
      allowedValues: quoteRepo.VALID_STATUSES,
    };
  }

  const quote = await quoteRepo.getQuoteById(id);
  if (!quote) throw { status: 404, message: `Quote with id ${id} not found` };

  return quoteRepo.updateQuoteStatus(id, status);
}
