/**
 * Auth state + navigation glue for the mobile app.
 * Keeps the root Stack's `authed` gate in sync with the session and drives
 * the post-login / post-logout navigation in one place. This avoids the
 * "RESET/REPLACE not handled" race where the target screen isn't mounted
 * yet at the moment the action is dispatched.
 */

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getSession, setSession, clearSession, type MockSession } from "../lib/auth";
import { navigationRef, resetToLogin } from "./rootNavigation";

interface AuthContextValue {
  authed: boolean;
  ready: boolean;
  signIn: (session: MockSession) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authed, setAuthed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void (async () => {
      const session = await getSession();
      setAuthed(!!session);
      setReady(true);
    })();
  }, []);

  async function signIn(session: MockSession): Promise<void> {
    await setSession(session);
    setAuthed(true);
    // Wait for the root Stack to register MainTabs, then navigate.
    requestAnimationFrame(() => {
      if (navigationRef.isReady()) {
        navigationRef.reset({ index: 0, routes: [{ name: "MainTabs" }] });
      }
    });
  }

  async function signOut(): Promise<void> {
    await clearSession();
    setAuthed(false);
    requestAnimationFrame(() => resetToLogin());
  }

  return (
    <AuthContext.Provider value={{ authed, ready, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
