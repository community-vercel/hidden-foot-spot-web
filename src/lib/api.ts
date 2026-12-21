import type { Tokens, AppUser } from './types';

const UPSTREAM_API = (
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000/api/v1'
).replace(/\/$/, '');

// In the browser, call the same-origin Next.js proxy (/api-proxy -> upstream)
// so API hosts that do not allow this origin by CORS still work.
export const API_BASE =
  typeof window === 'undefined' ? UPSTREAM_API : '/api-proxy';

export const API_ORIGIN = /^https?:\/\//i.test(UPSTREAM_API)
  ? UPSTREAM_API.replace(/\/api\/v1\/?$/, '')
  : '';

const STORAGE_KEY = 'hfs_web_auth';
export const AUTH_CHANGED_EVENT = 'hfs-auth-changed';

export interface StoredAuth {
  user: AppUser;
  tokens: Tokens;
}

export interface FieldError {
  field?: string;
  message?: string;
}

export class ApiError extends Error {
  status: number;
  errors?: FieldError[];
  isNetwork?: boolean;
  code?: string;
  constructor(
    message: string,
    status = 0,
    errors?: FieldError[],
    isNetwork = false,
    code?: string,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
    this.isNetwork = isNetwork;
    this.code = code;
  }
}

export function getStoredAuth(): StoredAuth | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredAuth;
    if (!parsed?.tokens?.accessToken || !parsed?.user) return null;
    return parsed;
  } catch {
    return null;
  }
}

function dispatchAuthChanged() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUTH_CHANGED_EVENT));
  }
}

export function setStoredAuth(auth: StoredAuth) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
  dispatchAuthChanged();
}

export function clearStoredAuth() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
  dispatchAuthChanged();
}

let refreshPromise: Promise<string | null> | null = null;

async function refreshOnce(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    const stored = getStoredAuth();
    if (!stored?.tokens?.refreshToken) return null;
    try {
      const res = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: stored.tokens.refreshToken }),
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.success) {
        clearStoredAuth();
        return null;
      }
      const data = payload.data || {};
      const tokens = data.tokens || data;
      if (!tokens?.accessToken) {
        clearStoredAuth();
        return null;
      }
      setStoredAuth({
        user: data.user || stored.user,
        tokens: {
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken || stored.tokens.refreshToken,
        },
      });
      return tokens.accessToken as string;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

type QueryValue = string | number | boolean | undefined | null;

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  query?: Record<string, QueryValue>;
  auth?: boolean;
}

export interface ApiResult<T> {
  data: T;
  message: string;
  meta?: { pagination?: Record<string, unknown> } & Record<string, unknown>;
}

function buildUrl(path: string, query?: Record<string, QueryValue>) {
  const base = /^https?:\/\//i.test(API_BASE)
    ? API_BASE
    : `${window.location.origin}${API_BASE}`;
  const url = new URL(`${base}${path.startsWith('/') ? path : `/${path}`}`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

async function doRequest<T>(
  path: string,
  options: RequestOptions,
  tokenOverride?: string | null,
  retry = true,
): Promise<ApiResult<T>> {
  const auth = options.auth !== false;
  const stored = getStoredAuth();
  const token = tokenOverride ?? (auth ? stored?.tokens?.accessToken : undefined);
  const hasBody = options.body !== undefined;

  let res: Response;
  try {
    res = await fetch(buildUrl(path, options.query), {
      method: options.method || 'GET',
      headers: {
        Accept: 'application/json',
        ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: hasBody ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError(
      'No internet connection. Check your network and try again.',
      0,
      undefined,
      true,
    );
  }

  const payload = await res.json().catch(() => null);

  if (
    res.status === 401 &&
    auth &&
    retry &&
    stored?.tokens?.refreshToken &&
    !path.includes('/auth/refresh')
  ) {
    const newToken = await refreshOnce();
    if (newToken) {
      return doRequest<T>(path, options, newToken, false);
    }
    clearStoredAuth();
  }

  if (!res.ok || !payload?.success) {
    throw new ApiError(
      payload?.message || `Request failed (${res.status})`,
      res.status,
      Array.isArray(payload?.errors) ? payload.errors : undefined,
      false,
      typeof payload?.code === 'string' ? payload.code : undefined,
    );
  }

  return { data: payload.data as T, message: payload.message, meta: payload.meta };
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}) {
  return doRequest<T>(path, options);
}

export async function apiGet<T>(path: string, query?: Record<string, QueryValue>) {
  return (await doRequest<T>(path, { query })).data;
}

export async function apiPost<T>(path: string, body?: unknown, query?: Record<string, QueryValue>) {
  return (await doRequest<T>(path, { method: 'POST', body, query })).data;
}

export async function apiPatch<T>(path: string, body?: unknown) {
  return (await doRequest<T>(path, { method: 'PATCH', body })).data;
}

export async function apiPut<T>(path: string, body?: unknown) {
  return (await doRequest<T>(path, { method: 'PUT', body })).data;
}

export async function apiDelete<T>(path: string, body?: unknown) {
  return (await doRequest<T>(path, { method: 'DELETE', body })).data;
}

export async function uploadImages(files: File[]): Promise<string[]> {
  const stored = getStoredAuth();
  const form = new FormData();
  for (const file of files) form.append('images', file);
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/uploads`, {
      method: 'POST',
      headers: stored?.tokens?.accessToken
        ? { Authorization: `Bearer ${stored.tokens.accessToken}` }
        : undefined,
      body: form,
    });
  } catch {
    throw new ApiError('No internet connection. Check your network and try again.', 0, undefined, true);
  }
  const payload = await res.json().catch(() => null);
  if (!res.ok || !payload?.success) {
    throw new ApiError(payload?.message || `Upload failed (${res.status}).`, res.status);
  }
  const filesData = payload?.data?.files;
  if (!Array.isArray(filesData)) return [];
  return filesData
    .map((f: Record<string, unknown>) => String(f.absolute_url || f.url || ''))
    .filter(Boolean);
}
