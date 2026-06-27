import axios from 'axios';

const FASTAPI_URL = process.env.FASTAPI_URL || null; // null = use mock

export interface AnalysisResponse {
  risk: string;
  missing_items: string[];
  confidence: number;
}

// Mock response when FastAPI is not available
function mockAnalysis(quoteId: string): AnalysisResponse {
  const risks = ['Low', 'Medium', 'High'];
  const risk = risks[Math.floor(Math.random() * risks.length)];
  return {
    risk,
    missing_items: ['Structural drawings', 'Load requirements'],
    confidence: Math.floor(Math.random() * 20) + 80, // 80–99
  };
}

export async function analyzeQuote(quoteId: string): Promise<AnalysisResponse> {
  if (!FASTAPI_URL) {
    // Using mock — no real FastAPI configured
    return mockAnalysis(quoteId);
  }

  try {
    const response = await axios.post<AnalysisResponse>(
      `${FASTAPI_URL}/analyze`,
      { quote_id: quoteId },
      { timeout: 10000 }
    );
    return response.data;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      if (err.code === 'ECONNABORTED') {
        throw new Error('FastAPI service timed out');
      }
      if (!err.response) {
        throw new Error('FastAPI service is unavailable');
      }
      throw new Error(`FastAPI error: ${err.response.status}`);
    }
    throw new Error('Unexpected error calling FastAPI service');
  }
}
