/**
 * Mock auth for the mobile app (2B.2).
 * Stores a fake session in SecureStore-like storage (AsyncStorage in mock;
 * Fase 3 will use expo-secure-store + real tokens).
 */

import AsyncStorage from "@react-native-async-storage/async-storage";

const SESSION_KEY = "attedance.session";

export interface MockSession {
  email: string;
  name: string;
  role: "employee" | "admin";
  createdAt: string;
}

export async function getSession(): Promise<MockSession | null> {
  const raw = await AsyncStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as MockSession;
  } catch {
    return null;
  }
}

export async function setSession(session: MockSession): Promise<void> {
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export async function clearSession(): Promise<void> {
  await AsyncStorage.removeItem(SESSION_KEY);
}
