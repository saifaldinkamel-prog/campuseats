// Browser calls only the API Gateway (port 4000), never the individual services.
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

// Reads the login token saved by the login page (browser only).
export function getToken(): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const row = document.cookie.split('; ').find(part => part.startsWith('token='));
  return row ? decodeURIComponent(row.slice('token='.length)) : undefined;
}

// token: give it on the server (from cookies()); in the browser it is read from the cookie.
export async function api<T>(path: string, options?: RequestInit, token?: string): Promise<T> {
  const authToken = token ?? getToken();
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        ...options?.headers,
      },
    });
  } catch {
    throw new Error('Cannot connect to API Gateway. Is port 4000 running?');
  }
  const data = await response.json();
  if (!response.ok) {
    const message = data?.message;
    throw new Error(Array.isArray(message) ? message.join(', ') : message || 'Request failed');
  }
  return data as T;
}
