'use client';

import { useEffect, useRef, useState } from 'react';
import { apiGet } from '@/lib/api';

interface GoogleIdentity {
  accounts: {
    id: {
      initialize: (options: {
        client_id: string;
        callback: (response: { credential?: string }) => void;
        ux_mode?: string;
      }) => void;
      renderButton: (element: HTMLElement, options: Record<string, unknown>) => void;
    };
  };
}

declare global {
  interface Window {
    google?: GoogleIdentity;
  }
}

let scriptPromise: Promise<void> | null = null;

function loadGoogleScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.google?.accounts?.id) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = () => {
        scriptPromise = null;
        reject(new Error('Could not load Google Sign-In'));
      };
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

/**
 * "Continue with Google" button. The OAuth client ID is read from the backend
 * (`GET /auth/google/config`), so no Google key is stored in the web app.
 */
export function GoogleSignInButton({
  onCredential,
  disabled = false,
  label = 'Continue with Google',
}: {
  onCredential: (idToken: string) => void;
  disabled?: boolean;
  label?: string;
}) {
  const holderRef = useRef<HTMLDivElement>(null);
  const [clientId, setClientId] = useState('');
  const callbackRef = useRef(onCredential);
  callbackRef.current = onCredential;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const config = await apiGet<{ enabled?: boolean; webClientId?: string }>(
          '/auth/google/config',
        );
        if (cancelled || !config?.enabled || !config.webClientId) return;
        await loadGoogleScript();
        if (cancelled) return;
        setClientId(config.webClientId);
      } catch {
        // Hide the button when Google sign-in is not configured.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!clientId || !holderRef.current || !window.google?.accounts?.id) return;
    const holder = holderRef.current;
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: (response) => {
        if (response?.credential) callbackRef.current(response.credential);
      },
      ux_mode: 'popup',
    });
    holder.innerHTML = '';
    const width = Math.min(360, holder.parentElement?.clientWidth || 320);
    window.google.accounts.id.renderButton(holder, {
      theme: 'outline',
      size: 'large',
      text: 'continue_with',
      shape: 'pill',
      width,
    });
  }, [clientId]);

  if (!clientId) return null;

  return (
    <div className="grid gap-3">
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-line" />
        <span className="text-xs font-bold uppercase tracking-wide text-muted">or</span>
        <span className="h-px flex-1 bg-line" />
      </div>
      <div
        ref={holderRef}
        aria-label={label}
        aria-disabled={disabled}
        className={`flex justify-center ${disabled ? 'pointer-events-none opacity-60' : ''}`}
      />
    </div>
  );
}
