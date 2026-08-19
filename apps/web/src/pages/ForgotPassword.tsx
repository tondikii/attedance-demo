/**
 * Forgot password page (F-05, mock). Dummy submit: always shows a success
 * message — no real email is sent in Fase 2A.
 */

import { A } from "@solidjs/router";
import { Show, createSignal } from "solid-js";
import { LogoIcon, MailIcon } from "../components/icons";

export default function ForgotPassword() {
  const [email, setEmail] = createSignal("");
  const [error, setError] = createSignal<string | null>(null);
  const [submitted, setSubmitted] = createSignal(false);

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function handleSubmit(event: Event): void {
    event.preventDefault();
    if (!email().trim()) {
      setError("Email wajib diisi");
      return;
    }
    if (!EMAIL_RE.test(email().trim())) {
      setError("Format email tidak valid");
      return;
    }
    setError(null);
    setSubmitted(true);
  }

  return (
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-brand">
          <LogoIcon size={26} />
          <span>Attedance</span>
        </div>
        <h1 class="auth-title">Lupa Password</h1>
        <p class="auth-subtitle">Kami akan mengirimkan tautan reset ke email Anda</p>

        <Show
          when={!submitted()}
          fallback={
            <div style={{ "text-align": "center" }}>
              <div style={{ display: "flex", "justify-content": "center", "margin-bottom": "var(--space-md)" }}>
                <MailIcon size={36} />
              </div>
              <p style={{ "font-size": "0.9rem", color: "var(--color-muted-foreground)" }}>
                Jika email <strong>{email()}</strong> terdaftar, tautan reset password
                akan dikirimkan. Silakan cek kotak masuk Anda.
              </p>
              <A href="/login" class="btn btn-secondary mt-lg">
                Kembali ke Login
              </A>
            </div>
          }
        >
          <form onSubmit={handleSubmit} novalidate>
            <div class="field">
              <label class="label" for="forgot-email">Email</label>
              <input
                id="forgot-email"
                class="input"
                type="email"
                placeholder="nama@perusahaan.com"
                value={email()}
                onInput={(e) => setEmail(e.currentTarget.value)}
                aria-invalid={error() ? "true" : undefined}
              />
              <Show when={error()}>
                <span class="error-text">{error()}</span>
              </Show>
            </div>

            <button type="submit" class="btn btn-primary btn-block">
              Kirim Tautan Reset
            </button>
          </form>
        </Show>

        <p class="auth-footer">
          <A href="/login">Kembali ke Login</A>
        </p>
      </div>
    </div>
  );
}
