const tokenKey = 'workout.authToken';
export const sessionExpiredEvent = 'workout:session-expired';

export function readToken() {
  return localStorage.getItem(tokenKey);
}

export function saveToken(token: string | null) {
  if (token === null) localStorage.removeItem(tokenKey);
  else localStorage.setItem(tokenKey, token);
}

export type FieldErrors = Record<string, string>;

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly fields: FieldErrors = {},
    public readonly details: { routines?: string[] } = {},
  ) {
    super(message);
  }
}

interface Options {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: object;
  signal?: AbortSignal;
}

export async function apiRequest<T>(path: string, options: Options = {}): Promise<T> {
  const token = readToken();
  const headers = new Headers({ Accept: 'application/json' });
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (options.body !== undefined) headers.set('Content-Type', 'application/json');

  const response = await fetch(`/api${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: options.signal,
  });

  if (response.status === 401 && token && token === readToken()) {
    saveToken(null);
    window.dispatchEvent(new Event(sessionExpiredEvent));
  }
  if (response.status === 204) return undefined as T;

  const payload = await response.json().catch(() => undefined);
  if (!response.ok || payload === undefined) {
    throw new ApiError(
      response.status,
      payload?.error?.message ?? 'The service is temporarily unavailable. Please try again.',
      payload?.error?.fields,
      payload?.error?.details,
    );
  }

  return payload as T;
}
