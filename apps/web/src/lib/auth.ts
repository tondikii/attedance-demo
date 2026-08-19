/**
 * Mock authentication helpers backed by localStorage.
 *
 * This is a Fase 2A placeholder: any email/password combination logs in.
 * Fase 3 will replace it with the Eden client + real JWT session.
 */

const SESSION_KEY = "attedance.session";

export interface MockSession {
  /** Email of the signed-in user (admin/owner). */
  email: string;
  /** Display name of the signed-in user. */
  name: string;
  /** ISO timestamp of when the session was created. */
  createdAt: string;
}

/**
 * Read the current mock session, or `null` when not signed in.
 */
export function getSession(): MockSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as MockSession;
  } catch {
    // Corrupt payload — treat as signed out.
    return null;
  }
}

/**
 * Persist a new mock session.
 */
export function setSession(session: MockSession): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

/**
 * Clear the mock session (logout).
 */
export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}
