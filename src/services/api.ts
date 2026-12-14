import {
  enableDemoMode,
  handleDemoApiRequest,
  isDemoMode,
} from './demoMode';

export const API_ORIGIN = import.meta.env.VITE_API_URL || '';
const API_BASE = `${API_ORIGIN}/api/v1`;

let inMemoryAccessToken: string | null = null;

export function setInMemoryToken(token: string | null) {
  inMemoryAccessToken = token;
}

export function getInMemoryToken(): string | null {
  return inMemoryAccessToken;
}

function isNetworkOrUnavailableError(err: unknown): boolean {
  if (err instanceof TypeError) return true;
  const msg = err instanceof Error ? err.message : String(err);
  return /failed to fetch|networkerror|load failed|network request failed|unexpected token|json/i.test(msg);
}

async function refreshAccessToken(): Promise<string | null> {
  if (isDemoMode()) return 'demo-local-token';
  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
    });
    if (!res.ok) return null;
    const json = await res.json();
    if (json?.success && json?.data?.access_token) {
      inMemoryAccessToken = json.data.access_token;
      return inMemoryAccessToken;
    }
    return null;
  } catch (err) {
    console.error('[SkillSetu API] Refresh token unreachable:', err);
    return null;
  }
}

export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {},
  retryOn401 = true
): Promise<{ success: boolean; data: T; message: string; isDemo?: boolean }> {
  // If user is already in Demo Mode, fulfill non-auth requests locally unless signing into real backend
  const isAuthAttempt = endpoint === '/auth/login' || endpoint === '/auth/register';
  if (isDemoMode() && !isAuthAttempt) {
    return handleDemoApiRequest<T>(endpoint, options);
  }

  const headers: Record<string, string> = {
    'X-Requested-With': 'XMLHttpRequest',
    ...(options.headers as Record<string, string>),
  };

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (inMemoryAccessToken && inMemoryAccessToken !== 'demo-local-token') {
    headers['Authorization'] = `Bearer ${inMemoryAccessToken}`;
  }

  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      credentials: 'include',
      headers,
    });

    if (
      res.status === 401 &&
      retryOn401 &&
      !endpoint.startsWith('/auth/login') &&
      !endpoint.startsWith('/auth/refresh')
    ) {
      const newToken = await refreshAccessToken();
      if (newToken && newToken !== 'demo-local-token') {
        return apiRequest<T>(endpoint, options, false);
      }
    }

    const contentType = res.headers.get('content-type') || '';

    // Static hosting / missing backend often returns 404/502/503 HTML instead of JSON
    if ((res.status === 404 || res.status >= 502) && !contentType.includes('application/json')) {
      throw new TypeError(`Backend unavailable (${res.status})`);
    }

    if (contentType.includes('text/csv')) {
      const csvText = await res.text();
      if (!res.ok) throw new Error('CSV export failed');
      return { success: true, data: csvText as unknown as T, message: 'OK' };
    }

    const payload = await res.json();
    if (!res.ok || !payload.success) {
      throw new Error(payload?.message || payload?.detail || `Request failed (${res.status})`);
    }
    return payload;
  } catch (err) {
    if (isNetworkOrUnavailableError(err)) {
      console.error(`[SkillSetu API] ${endpoint} unreachable, switching to Demo Mode:`, err);
      enableDemoMode();
      return handleDemoApiRequest<T>(endpoint, options);
    }
    console.error(`[SkillSetu API] Request error on ${endpoint}:`, err);
    throw err;
  }
}
