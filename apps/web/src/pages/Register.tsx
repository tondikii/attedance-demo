/**
 * Company registration page (F-01, mock).
 * Fields: nama perusahaan, alamat, email owner, password + agree terms.
 * Validates per shared rules (name min 2, email format, password min 8),
 * then stores a mock session and redirects to /.
 */

import { A, useNavigate } from "@solidjs/router";
import { Show, createSignal } from "solid-js";
import { setSession } from "../lib/auth";
import { LogoIcon } from "../components/icons";

interface FieldError {
  companyName?: string;
  address?: string;
  email?: string;
  password?: string;
  agree?: string;
}

export default function Register() {
  const navigate = useNavigate();
  const [companyName, setCompanyName] = createSignal("");
  const [address, setAddress] = createSignal("");
  const [email, setEmail] = createSignal("");
  const [password, setPassword] = createSignal("");
  const [agree, setAgree] = createSignal(false);
  const [errors, setErrors] = createSignal<FieldError>({});

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function validate(): boolean {
    const next: FieldError = {};
    if (companyName().trim().length < 2) next.companyName = "Nama perusahaan minimal 2 karakter";
    if (!address().trim()) next.address = "Alamat wajib diisi";
    if (!email().trim()) {
      next.email = "Email wajib diisi";
    } else if (!EMAIL_RE.test(email().trim())) {
      next.email = "Format email tidak valid";
    }
    if (password().length < 8) next.password = "Password minimal 8 karakter";
    if (!agree()) next.agree = "Anda harus menyetujui syarat & ketentuan";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(event: Event): void {
    event.preventDefault();
    if (!validate()) return;
    setSession({ email: email().trim(), name: companyName().trim(), createdAt: new Date().toISOString() });
    navigate("/", { replace: true });
  }

  return (
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-brand">
          <LogoIcon size={26} />
          <span>Attedance</span>
        </div>
        <h1 class="auth-title">Daftar Perusahaan</h1>
        <p class="auth-subtitle">Coba gratis 14 hari, semua fitur terbuka</p>

        <form onSubmit={handleSubmit} novalidate>
          <div class="field">
            <label class="label" for="reg-name">Nama perusahaan</label>
            <input
              id="reg-name"
              class="input"
              type="text"
              placeholder="PT Nusantara Digital"
              value={companyName()}
              onInput={(e) => setCompanyName(e.currentTarget.value)}
              aria-invalid={errors().companyName ? "true" : undefined}
            />
            <Show when={errors().companyName}>
              <span class="error-text">{errors().companyName}</span>
            </Show>
          </div>

          <div class="field">
            <label class="label" for="reg-address">Alamat</label>
            <input
              id="reg-address"
              class="input"
              type="text"
              placeholder="Jl. Jend. Sudirman No. 1, Jakarta"
              value={address()}
              onInput={(e) => setAddress(e.currentTarget.value)}
              aria-invalid={errors().address ? "true" : undefined}
            />
            <Show when={errors().address}>
              <span class="error-text">{errors().address}</span>
            </Show>
          </div>

          <div class="field">
            <label class="label" for="reg-email">Email owner</label>
            <input
              id="reg-email"
              class="input"
              type="email"
              placeholder="owner@perusahaan.com"
              value={email()}
              onInput={(e) => setEmail(e.currentTarget.value)}
              aria-invalid={errors().email ? "true" : undefined}
            />
            <Show when={errors().email}>
              <span class="error-text">{errors().email}</span>
            </Show>
          </div>

          <div class="field">
            <label class="label" for="reg-password">Password</label>
            <input
              id="reg-password"
              class="input"
              type="password"
              placeholder="Minimal 8 karakter"
              value={password()}
              onInput={(e) => setPassword(e.currentTarget.value)}
              aria-invalid={errors().password ? "true" : undefined}
            />
            <Show when={errors().password}>
              <span class="error-text">{errors().password}</span>
            </Show>
          </div>

          <div class="field">
            <label class="checkbox-row">
              <input
                type="checkbox"
                checked={agree()}
                onChange={(e) => setAgree(e.currentTarget.checked)}
              />
              <span style={{ "font-size": "0.85rem" }}>
                Saya menyetujui syarat &amp; ketentuan layanan
              </span>
            </label>
            <Show when={errors().agree}>
              <span class="error-text">{errors().agree}</span>
            </Show>
          </div>

          <button type="submit" class="btn btn-primary btn-block">
            Daftar &amp; Mulai Trial 14 Hari
          </button>
        </form>

        <p class="auth-footer">
          Sudah punya akun? <A href="/login">Masuk</A>
        </p>
      </div>
    </div>
  );
}
