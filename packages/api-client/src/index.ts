export interface ApiClientOptions {
  baseUrl: string;
  getToken?: () => string | null;
}

export function createClient(options: ApiClientOptions) {
  const { baseUrl, getToken } = options;

  async function request<T>(path: string, init: RequestInit = {}): Promise<{ data: T | null; error: { message: string } | null }> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(init.headers as Record<string, string> | undefined),
    };
    const token = getToken?.();
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${baseUrl}${path}`, { ...init, headers });
    const json = (await res.json().catch(() => null)) as { success: boolean; data?: T; error?: { message: string } } | null;
    if (!res.ok || json?.success === false) {
      return { data: null, error: json?.error ?? { message: res.statusText } };
    }
    return { data: (json?.data as T) ?? (json as T), error: null };
  }

  return {
    request,
    auth: {
      login: (body: { email: string; password: string }) =>
        request<{ accessToken: string; refreshToken: string }>("/api/auth/login", {
          method: "POST",
          body: JSON.stringify(body),
        }),
      registerCompany: (body: { companyName: string; email: string; password: string; name: string }) =>
        request<{ accessToken: string; refreshToken: string }>("/api/auth/company/register", {
          method: "POST",
          body: JSON.stringify(body),
        }),
    },
    health: () => request<{ status: string }>("/api/health"),
  };
}
