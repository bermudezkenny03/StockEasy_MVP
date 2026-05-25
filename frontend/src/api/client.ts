const BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';

type ApiErrorPayload = {
  message?: string;
  error?: string;
};

type ApiRequestOptions = Omit<RequestInit, 'headers'> & {
  token?: string;
  headers?: HeadersInit;
};

export class ApiError extends Error {
  status: number;
  payload: ApiErrorPayload | null;

  constructor(message: string, status: number, payload: ApiErrorPayload | null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

async function parseJson(response: Response): Promise<unknown> {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export async function apiRequest<T>(
  path: string,
  { token, headers, ...options }: ApiRequestOptions = {}
): Promise<T> {
  const requestHeaders = new Headers(headers);

  if (!requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json');
  }

  if (token) {
    requestHeaders.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: requestHeaders,
  });
  const payload = await parseJson(response);

  if (!response.ok) {
    const errorPayload = payload && typeof payload === 'object' ? (payload as ApiErrorPayload) : null;
    const message = errorPayload?.message || errorPayload?.error || response.statusText || 'Error de red';
    throw new ApiError(message, response.status, errorPayload);
  }

  return payload as T;
}
