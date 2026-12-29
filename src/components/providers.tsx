'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import enMessages from '@/locales/en.json';
import {
  AUTH_CHANGED_EVENT,
  apiGet,
  apiPost,
  apiRequest,
  clearStoredAuth,
  getStoredAuth,
  setStoredAuth,
  type StoredAuth,
} from '@/lib/api';
import type { AppLanguage, AppUser, Tokens } from '@/lib/types';

/* -------------------------------------------------------------------------- */
/*  Auth                                                                      */
/* -------------------------------------------------------------------------- */

interface AuthContextValue {
  user: AppUser | null;
  ready: boolean;
  isLoggedIn: boolean;
  isCustomer: boolean;
  isOwner: boolean;
  isAdmin: boolean;
  adoptAuth: (data: { user?: AppUser; tokens?: Tokens } & Record<string, unknown>) => void;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside Providers');
  return ctx;
}

/* -------------------------------------------------------------------------- */
/*  Language                                                                  */
/* -------------------------------------------------------------------------- */

interface I18nContextValue {
  locale: string;
  setLocale: (code: string) => Promise<void>;
  t: (key: string, params?: Record<string, string>) => string;
  languages: AppLanguage[];
  ready: boolean;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside Providers');
  return ctx;
}

const LOCALE_KEY = 'hfs_locale';

/* -------------------------------------------------------------------------- */
/*  Toast + confirm                                                           */
/* -------------------------------------------------------------------------- */

type ToastKind = 'success' | 'error' | 'info';

interface Toast {
  id: number;
  kind: ToastKind;
  message: string;
}

interface ConfirmOptions {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

interface UiContextValue {
  toast: (kind: ToastKind, message: string) => void;
  confirm: (options: ConfirmOptions) => Promise<boolean>;
}

const UiContext = createContext<UiContextValue>({
  toast: () => undefined,
  confirm: async () => false,
});

export function useUi() {
  return useContext(UiContext);
}

/* -------------------------------------------------------------------------- */
/*  Providers                                                                 */
/* -------------------------------------------------------------------------- */

export function Providers({ children }: { children: ReactNode }) {
  /* ----- Auth state ----- */
  const [auth, setAuth] = useState<StoredAuth | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    setAuth(getStoredAuth());
    setAuthReady(true);
    const onChange = () => setAuth(getStoredAuth());
    window.addEventListener(AUTH_CHANGED_EVENT, onChange);
    return () => window.removeEventListener(AUTH_CHANGED_EVENT, onChange);
  }, []);

  const adoptAuth = useCallback(
    (data: { user?: AppUser; tokens?: Tokens } & Record<string, unknown>) => {
      const stored = getStoredAuth();
      const tokens = (data.tokens || (data as unknown as Tokens)) as Tokens;
      const user = (data.user || stored?.user) as AppUser;
      if (user && tokens?.accessToken) {
        const next: StoredAuth = {
          user,
          tokens: {
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken || '',
          },
        };
        setStoredAuth(next);
        setAuth(next);
        const lang = user.preferred_language;
        if (lang) {
          window.localStorage.setItem(LOCALE_KEY, lang);
          window.dispatchEvent(new CustomEvent('hfs-locale-changed'));
        }
      }
    },
    [],
  );

  const refreshUser = useCallback(async () => {
    if (!getStoredAuth()) return;
    try {
      const data = await apiGet<{ user?: AppUser }>('/auth/me');
      const stored = getStoredAuth();
      if (data?.user && stored) {
        const next = { ...stored, user: data.user };
        setStoredAuth(next);
        setAuth(next);
      }
    } catch {
      // Keep the stored user when the refresh fails.
    }
  }, []);

  const signOut = useCallback(async () => {
    const stored = getStoredAuth();
    try {
      await apiRequest('/auth/logout', {
        method: 'POST',
        body: { refreshToken: stored?.tokens?.refreshToken },
      });
    } catch {
      // Local sign-out is enough when the token already expired.
    }
    clearStoredAuth();
    setAuth(null);
  }, []);

  /* ----- Language state ----- */
  const [locale, setLocaleState] = useState('en');
  const [messages, setMessages] = useState<Record<string, string>>(
    enMessages as Record<string, string>,
  );
  const [languages, setLanguages] = useState<AppLanguage[]>([]);
  const [i18nReady, setI18nReady] = useState(false);
  const requestId = useRef(0);

  const setLocale = useCallback(async (code: string) => {
    const next = (code || 'en').trim().toLowerCase() || 'en';
    setLocaleState(next);
    if (typeof window !== 'undefined') window.localStorage.setItem(LOCALE_KEY, next);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const stored = window.localStorage.getItem(LOCALE_KEY);
    if (stored) {
      setLocaleState(stored);
    } else {
      // No manual choice yet: follow the browser language first.
      const supported = ['en', 'vi', 'th', 'km', 'lo', 'zh', 'es', 'nl', 'de', 'pt', 'fr'];
      const list = window.navigator.languages?.length
        ? window.navigator.languages
        : [window.navigator.language];
      const match = list
        .map((l) => l.toLowerCase().split('-')[0])
        .find((code) => supported.includes(code));
      if (match) setLocaleState(match);

      // Then prefer the language of the user's location (for example a user
      // in Portugal gets Portuguese even with an English browser).
      if (window.navigator.geolocation) {
        window.navigator.geolocation.getCurrentPosition(
          async (position) => {
            try {
              const data = await apiGet<{ language?: string | null }>('/languages/detect', {
                lat: position.coords.latitude.toFixed(4),
                lng: position.coords.longitude.toFixed(4),
              });
              const located = (data?.language || '').toLowerCase();
              if (
                !cancelled &&
                located &&
                supported.includes(located) &&
                !window.localStorage.getItem(LOCALE_KEY)
              ) {
                setLocaleState(located);
              }
            } catch {
              // Keep the browser language when the lookup fails.
            }
          },
          () => undefined,
          { timeout: 8000, maximumAge: 600000 },
        );
      }
    }
    const onLocale = () => {
      const updated = window.localStorage.getItem(LOCALE_KEY);
      if (updated) setLocaleState(updated);
    };
    window.addEventListener('hfs-locale-changed', onLocale);
    return () => {
      cancelled = true;
      window.removeEventListener('hfs-locale-changed', onLocale);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    const request = ++requestId.current;
    const english = enMessages as Record<string, string>;
    if (locale === 'en') {
      setMessages(english);
      setI18nReady(true);
      document.documentElement.dir = 'ltr';
      return;
    }
    (async () => {
      try {
        const data = await apiGet<{ messages?: Record<string, string>; direction?: string }>(
          `/translations/ui/${encodeURIComponent(locale)}`,
        );
        if (request !== requestId.current) return;
        const merged: Record<string, string> = { ...english };
        if (data?.messages) {
          for (const [k, v] of Object.entries(data.messages)) {
            if (v !== null && v !== undefined) merged[k] = String(v);
          }
        }
        setMessages(merged);
        document.documentElement.dir = data?.direction === 'rtl' ? 'rtl' : 'ltr';
      } catch {
        if (request !== requestId.current) return;
        setMessages(english);
        document.documentElement.dir = 'ltr';
      } finally {
        if (request === requestId.current) setI18nReady(true);
      }
    })();
  }, [locale]);

  useEffect(() => {
    apiGet<AppLanguage[]>('/languages')
      .then((list) => setLanguages(Array.isArray(list) ? list : []))
      .catch(() => {
        setLanguages([
          { code: 'en', name: 'English', native_name: 'English', is_default: true },
        ]);
      });
  }, []);

  const t = useCallback(
    (key: string, params?: Record<string, string>) => {
      let value = messages[key] ?? (enMessages as Record<string, string>)[key] ?? key;
      if (params) {
        for (const [name, replacement] of Object.entries(params)) {
          value = value.replaceAll(`{${name}}`, replacement);
        }
      }
      return value;
    },
    [messages],
  );

  /* ----- Toasts + confirm ----- */
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);
  const toast = useCallback((kind: ToastKind, message: string) => {
    toastId.current += 1;
    const id = toastId.current;
    setToasts((prev) => [...prev.slice(-3), { id, kind, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((x) => x.id !== id));
    }, 5000);
  }, []);

  const [confirmState, setConfirmState] = useState<
    (ConfirmOptions & { resolve: (value: boolean) => void }) | null
  >(null);
  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setConfirmState({ ...options, resolve });
    });
  }, []);
  const closeConfirm = (result: boolean) => {
    confirmState?.resolve(result);
    setConfirmState(null);
  };

  const authValue = useMemo<AuthContextValue>(
    () => ({
      user: auth?.user ?? null,
      ready: authReady,
      isLoggedIn: Boolean(auth?.tokens?.accessToken && auth?.user),
      isCustomer: auth?.user?.role === 'customer',
      isOwner: auth?.user?.role === 'owner',
      isAdmin: auth?.user?.role === 'admin',
      adoptAuth,
      signOut,
      refreshUser,
    }),
    [auth, authReady, adoptAuth, signOut, refreshUser],
  );

  const i18nValue = useMemo<I18nContextValue>(
    () => ({ locale, setLocale, t, languages, ready: i18nReady }),
    [locale, setLocale, t, languages, i18nReady],
  );

  const uiValue = useMemo<UiContextValue>(() => ({ toast, confirm }), [toast, confirm]);

  return (
    <AuthContext.Provider value={authValue}>
      <I18nContext.Provider value={i18nValue}>
        <UiContext.Provider value={uiValue}>
          {children}

          {/* Toasts */}
          <div className="pointer-events-none fixed bottom-4 right-4 z-[120] flex w-[min(92vw,380px)] flex-col gap-2">
            {toasts.map((item) => (
              <div
                key={item.id}
                className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg ${
                  item.kind === 'error'
                    ? 'border-red-200 bg-red-50 text-red-800'
                    : item.kind === 'success'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-sky-200 bg-sky-50 text-sky-900'
                }`}
              >
                {item.kind === 'error' ? (
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                ) : item.kind === 'success' ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                ) : (
                  <Info className="mt-0.5 h-5 w-5 shrink-0" />
                )}
                <p className="flex-1 text-sm font-medium leading-snug">{item.message}</p>
                <button
                  type="button"
                  onClick={() => setToasts((prev) => prev.filter((x) => x.id !== item.id))}
                  className="opacity-60 hover:opacity-100"
                  aria-label="Dismiss"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Confirm dialog */}
          {confirmState ? (
            <div className="fixed inset-0 z-[130] flex items-center justify-center bg-black/45 p-4">
              <div className="w-full max-w-sm rounded-3xl border border-line bg-white p-6 shadow-2xl">
                <h3 className="text-lg font-extrabold text-ink">{confirmState.title}</h3>
                {confirmState.message ? (
                  <p className="mt-2 text-sm leading-relaxed text-muted">{confirmState.message}</p>
                ) : null}
                <div className="mt-6 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => closeConfirm(false)}
                    className="rounded-xl px-4 py-2 text-sm font-bold text-muted hover:bg-cream"
                  >
                    {confirmState.cancelLabel || 'Cancel'}
                  </button>
                  <button
                    type="button"
                    onClick={() => closeConfirm(true)}
                    className={`rounded-xl px-4 py-2 text-sm font-bold text-white ${
                      confirmState.destructive
                        ? 'bg-red-600 hover:bg-red-700'
                        : 'bg-coral hover:bg-coraldark'
                    }`}
                  >
                    {confirmState.confirmLabel || 'Confirm'}
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </UiContext.Provider>
      </I18nContext.Provider>
    </AuthContext.Provider>
  );
}
