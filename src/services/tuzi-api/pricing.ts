import { requestLogger } from '../request-logger';

export interface GroupInfo {
  Description: string;
  DisplayName: string;
  GroupRatio: number;
}

export interface ModelInfo {
  model_name: string;
  description: string;
  tags: string; // e.g., "生图", "对话"
  enable_groups: string[];
  [key: string]: unknown;
}

export interface PricingData {
  data: {
    group_info: Record<string, GroupInfo>;
    model_info: ModelInfo[];
  };
}

export async function fetchPricingData(): Promise<PricingData> {
  const url = 'https://api.tu-zi.com/api/pricing';
  const method = 'GET';
  const logId = requestLogger.startRequest(method, url);

  try {
    const response = await fetch(url);

    // Clone response to log body
    const clone = response.clone();
    let responseBody: unknown;
    try {
      const text = await clone.text();
      try {
        responseBody = JSON.parse(text);
      } catch {
        responseBody = text;
      }
    } catch {
      responseBody = '[Failed to read response body]';
    }

    requestLogger.completeRequest(logId, response.status, responseBody);

    if (!response.ok) {
      throw new Error(`Failed to fetch pricing data: ${response.statusText}`);
    }
    return response.json();
  } catch (error) {
    requestLogger.failRequest(logId, error);
    throw error;
  }
}
