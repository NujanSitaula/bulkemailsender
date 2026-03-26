'use client';

const TOKEN_KEY = 'bulkmail_token';

function getBaseUrl() {
  return process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8000';
}

export async function apiFetch<T = unknown>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const token = window.localStorage.getItem(TOKEN_KEY);
  const baseUrl = getBaseUrl();

  const res = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(init?.headers ?? {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || `Request failed: ${res.status}`);
  }

  // Some endpoints may return empty responses (e.g. deletes).
  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

