/**
 * Tiny query-string sync helpers for the dashboard (SolidJS).
 * Reads/writes URLSearchParams so filters + pagination survive reload and
 * are shareable — mirrors what a real list API would accept (Fase 3).
 */

import { useLocation, useNavigate } from "@solidjs/router";

export function useQueryString() {
  const location = useLocation();
  const navigate = useNavigate();

  /** Current parsed params (reactive on navigation). */
  function params(): URLSearchParams {
    return new URLSearchParams(location.search);
  }

  function get(key: string, fallback = ""): string {
    return params().get(key) ?? fallback;
  }

  function getNumber(key: string, fallback: number): number {
    const raw = Number(params().get(key));
    return Number.isFinite(raw) && raw > 0 ? raw : fallback;
  }

  /** Set one or more params and update the URL (replace, no history spam). */
  function set(updates: Record<string, string | number | null | undefined>): void {
    const next = params();
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === undefined || value === "") {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    }
    const search = next.toString();
    navigate(search ? `?${search}` : location.pathname, { replace: true });
  }

  return { get, getNumber, set, params };
}
