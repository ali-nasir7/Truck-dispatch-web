'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Fetches a signed, timestamped form token from the server. Pages stay
 * statically rendered while each visitor still gets a fresh token.
 */
export function useFormToken(form: 'contact' | 'fit') {
  const [token, setToken] = useState('');
  const issued = useRef(0);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch(`/api/form-token?form=${form}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as { token?: string };
      if (data.token) {
        setToken(data.token);
        issued.current = Date.now();
        return data.token;
      }
    } catch {
      /* the submit handler reports a clear error if no token is available */
    }
    return '';
  }, [form]);

  useEffect(() => {
    void refresh();
    // Tokens last 6 hours; refresh well before that for long-open tabs.
    const t = setInterval(() => void refresh(), 4 * 60 * 60 * 1000);
    return () => clearInterval(t);
  }, [refresh]);

  /** Returns a usable token, refreshing if missing. */
  const ensure = useCallback(async () => token || (await refresh()), [token, refresh]);

  return { token, ensure, refresh, issuedAt: issued };
}

/** Client-side mirrors of the server validators (the server re-validates). */
export const validators = {
  email: (v: string) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(v.trim()),
  phone: (v: string) => {
    const d = v.replace(/\D/g, '');
    return /^[0-9+().\-\s]+$/.test(v.trim()) && d.length >= 10 && d.length <= 15;
  },
  mc: (v: string) => v.trim() === '' || /^(?:(?:MC|US\s*DOT|DOT)\s*[-#]?\s*)?\d{4,8}$/i.test(v.trim()),
};
