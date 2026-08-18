export type MockSession = { email: string; name: string };

const KEY = "attedance_mock_auth";

export function getSession(): MockSession | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as MockSession) : null;
  } catch {
    return null;
  }
}

export function setSession(s: MockSession) {
  localStorage.setItem(KEY, JSON.stringify(s));
}

export function clearSession() {
  localStorage.removeItem(KEY);
}

export function isAuthed(): boolean {
  return !!getSession();
}
