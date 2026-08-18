import { createSignal, Show } from "solid-js";
import { useNavigate, A } from "@solidjs/router";
import { setSession } from "../lib/auth";

function fieldError(v: string, kind: "email" | "password"): string | null {
  if (kind === "email") {
    if (!v.trim()) return "Email wajib diisi";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "Format email tidak valid";
  }
  if (kind === "password") {
    if (!v) return "Password wajib diisi";
    if (v.length < 1) return "Password wajib diisi";
  }
  return null;
}

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = createSignal("admin@majujaya.id");
  const [password, setPassword] = createSignal("password123");
  const [touched, setTouched] = createSignal(false);
  const [serverErr, setServerErr] = createSignal<string | null>(null);

  const e1 = () => fieldError(email(), "email");
  const e2 = () => fieldError(password(), "password");
  const canSubmit = () => !e1() && !e2();

  const submit = (e: Event) => {
    e.preventDefault();
    setTouched(true);
    if (!canSubmit()) return;
    // mock: accept any valid form; show error only if email contains "salah"
    if (email().includes("salah")) {
      setServerErr("Email atau password salah. Periksa kembali.");
      return;
    }
    setServerErr(null);
    setSession({ email: email(), name: "Admin" });
    navigate("/dashboard", { replace: true });
  };

  return (
    <div style={{ "min-height": "100vh", display: "grid", "place-items": "center", padding: "24px", background: "linear-gradient(135deg,#eff6ff 0%,#f8fafc 55%,#fff7ed 100%)" }}>
      <div class="card" style={{ width: "100%", "max-width": "440px", padding: "28px", "border-radius": "20px" }}>
        <div style={{ display: "flex", "align-items": "center", gap: "10px", "margin-bottom": "18px" }}>
          <div style={{ width: "36px", height: "36px", "border-radius": "10px", background: "linear-gradient(135deg,#2563eb,#4f46e5)", display: "grid", "place-items": "center", color: "white", "font-weight": "800" }}>A</div>
          <div>
            <div style={{ "font-weight": "800", "letter-spacing": "-0.02em" }}>Attedance</div>
            <div style={{ "font-size": "12px", color: "var(--color-fg-subtle)" }}>Masuk ke dashboard perusahaan</div>
          </div>
          <span class="badge" style={{ "margin-left": "auto", background: "#eff6ff", color: "#1d4ed8", border: "1px solid #bfdbfe" }}>Mock</span>
        </div>

        <h1 style={{ "font-size": "20px", "font-weight": "800", "letter-spacing": "-0.02em", margin: "0 0 6px" }}>Masuk</h1>
        <p style={{ "font-size": "13px", color: "var(--color-fg-muted)", margin: "0 0 16px", "line-height": "1.6" }}>
          Gunakan email perusahaan Anda. Validasi form mengikuti schema dari <code style={{ background: "#f1f5f9", padding: "1px 6px", "border-radius": "6px" }}>@attedance/shared</code> (mock).
        </p>

        <Show when={serverErr()}>
          <div role="alert" style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#991b1b", padding: "10px 12px", "border-radius": "10px", "font-size": "13px", "margin-bottom": "12px" }}>{serverErr()}</div>
        </Show>

        <form onSubmit={submit} novalidate style={{ display: "grid", gap: "14px" }}>
          <div>
            <label class="label" for="email">Email</label>
            <input id="email" class="input" classList={{ "input-error": !!touched() && !!e1() }} type="email" autocomplete="email" value={email()} onInput={(e) => setEmail(e.currentTarget.value)} placeholder="admin@perusahaan.id" />
            <Show when={touched() && e1()}><div class="error-text">{e1()}</div></Show>
          </div>
          <div>
            <label class="label" for="password">Password</label>
            <input id="password" class="input" classList={{ "input-error": !!touched() && !!e2() }} type="password" autocomplete="current-password" value={password()} onInput={(e) => setPassword(e.currentTarget.value)} placeholder="••••••••" />
            <Show when={touched() && e2()}><div class="error-text">{e2()}</div></Show>
            <div style={{ display: "flex", "justify-content": "flex-end", "margin-top": "8px" }}>
              <A href="/forgot-password" style={{ "font-size": "12px", color: "var(--color-primary)", "font-weight": "600" }}>Lupa password?</A>
            </div>
          </div>
          <button type="submit" class="btn btn-primary" style={{ width: "100%", "justify-content": "center", "margin-top": "4px" }} disabled={!canSubmit() && touched()}>Masuk</button>
          <div style={{ "font-size": "13px", color: "var(--color-fg-subtle)", "text-align": "center" }}>
            Belum punya akun? <A href="/register" style={{ color: "var(--color-primary)", "font-weight": "700" }}>Daftar perusahaan</A>
          </div>
          <div class="hint" style={{ "text-align": "center" }}>Tip: coba pakai email dengan kata “salah” untuk melihat error mock.</div>
        </form>
      </div>
    </div>
  );
}
