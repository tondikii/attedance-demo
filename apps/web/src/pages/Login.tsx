/**
 * Login page (F-05, mock). Any email/password combo works (Fase 2A).
 * Stores a mock session in localStorage, then redirects to /.
 */

import { A, useNavigate } from "@solidjs/router";
import { Show, createSignal } from "solid-js";
import { setSession } from "../lib/auth";
import { LogoIcon } from "../components/icons";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = createSignal("");
  const [password, setPassword] = createSignal("");
  const [emailError, setEmailError] = createSignal<string | null>(null);
  const [passwordError, setPasswordError] = createSignal<string | null>(null);

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function validate(): boolean {
    let valid = true;
    if (!email().trim()) {
      setEmailError("Email wajib diisi");
      valid = false;
    } else if (!EMAIL_RE.test(email().trim())) {
      setEmailError("Format email tidak valid");
      valid = false;
    } else {
      setEmailError(null);
    }

    if (!password()) {
      setPasswordError("Password wajib diisi");
      valid = false;
    } else {
      setPasswordError(null);
    }
    return valid;
  }

  function handleSubmit(event: Event): void {
    event.preventDefault();
    if (!validate()) return;
    setSession({ email: email().trim(), name: "Administrator", createdAt: new Date().toISOString() });
    navigate("/", { replace: true });
  }

  return (
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-brand">
          <LogoIcon size={26} />
          <span>Attedance</span>
        </div>
        <h1 class="auth-title">Masuk</h1>
        <p class="auth-subtitle">Kelola kehadiran karyawan perusahaan Anda</p>

        <form onSubmit={handleSubmit} novalidate>
          <div class="field">
            <label class="label" for="login-email">Email</label>
            <input
              id="login-email"
              class="input"
              type="email"
              placeholder="nama@perusahaan.com"
              value={email()}
              onInput={(e) => setEmail(e.currentTarget.value)}
              aria-invalid={emailError() ? "true" : undefined}
            />
            <Show when={emailError()}>
              <span class="error-text">{emailError()}</span>
            </Show>
          </div>

          <div class="field">
            <label class="label" for="login-password">Password</label>
            <input
              id="login-password"
              class="input"
              type="password"
              placeholder="••••••••"
              value={password()}
              onInput={(e) => setPassword(e.currentTarget.value)}
              aria-invalid={passwordError() ? "true" : undefined}
            />
            <Show when={passwordError()}>
              <span class="error-text">{passwordError()}</span>
            </Show>
            <div style={{ "text-align": "right" }}>
              <A href="/forgot-password" style={{ "font-size": "0.8rem" }}>
                Lupa password?
              </A>
            </div>
          </div>

          <button type="submit" class="btn btn-primary btn-block">
            Masuk
          </button>
        </form>

        <p class="auth-footer">
          Belum punya akun? <A href="/register">Daftar perusahaan</A>
        </p>
      </div>
    </div>
  );
}
