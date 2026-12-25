import { Context } from 'hono';
import { ContentfulStatusCode } from 'hono/utils/http-status';
import { ApiResponse, ErrorCode } from '../types';

export class ScraperError extends Error {
  constructor(
    public code: ErrorCode,
    message: string,
    public status: ContentfulStatusCode = 500
  ) {
    super(message);
    this.name = 'ScraperError';
  }
}

export function sendSuccess<T>(c: Context, data: T, status: ContentfulStatusCode = 200) {
  const payload: ApiResponse<T> = { success: true, data, error: null };
  return c.json(payload, status);
}

export function sendError(c: Context, code: ErrorCode, message: string, status: ContentfulStatusCode) {
  const payload: ApiResponse<null> = {
    success: false,
    data: null,
    error: { code, message }
  };
  return c.json(payload, status);
}
