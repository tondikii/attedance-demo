import { createSignal, Show } from "solid-js";
import { useNavigate, A } from "@solidjs/router";
import { setSession } from "../lib/auth";

function validate(values: { companyName: string; name: string; email: string; password: string }) {
  const errs: Record<string, string> = {};
  if (!values.companyName.trim() || values.companyName.trim().length < 2) errs.companyName = "Nama perusahaan minimal 2 karakter";
  if (!values.name.trim() || values.name.trim().length < 2) errs.name = "Nama minimal 2 karakter";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errs.email = "Format email tidak valid";
  if (!values.password || values.password.length < 8) errs.password = "Password minimal 8 karakter";
  return errs;
}

export default function Register() {
  const navigate = useNavigate();
  const [companyName, setCompanyName] = createSignal("PT Maju Jaya Abadi");
  const [name, setName] = createSignal("Admin");
  const [email, setEmail] = createSignal("admin@majujaya.id");
  const [password, setPassword] = createSignal("password123");
  const [agree, setAgree] = createSignal(true);
  const [touched, setTouched] = createSignal(false);
  const [serverErr, setServerErr] = createSignal<string | null>(null);

  const errs = () => validate({ companyName: companyName(), name: name(), email: email(), password: password() });
  const canSubmit = () => Object.keys(errs()).length === 0 && agree();

  const submit = (e: Event) => {
    e.preventDefault();
    setTouched(true);
    if (!canSubmit()) return;
    if (email().includes("sudah@")) { setServerErr("Email sudah terdaftar — gunakan email lain."); return; }
    setSession({ email: email(), name: name() });
    navigate("/dashboard", { replace: true });
  };

  return (
    <div style={{ "min-height": "100vh", display: "grid", "place-items": "center", padding: "24px", background: "linear-gradient(135deg,#eff6ff 0%,#f8fafc 55%,#fff7ed 100%)" }}>
      <div class="card" style={{ width: "100%", "max-width": "520px", padding: "28px", "border-radius": "20px" }}>
        <div style={{ display: "flex", "align-items": "center", gap: "10px", "margin-bottom": "14px" }}>
          <div style={{ width: "36px", height: "36px", "border-radius": "10px", background: "linear-gradient(135deg,#2563eb,#4f46e5)", display: "grid", "place-items": "center", color: "white", "font-weight": "800" }}>A</div>
          <div>
            <div style={{ "font-weight": "800", "letter-spacing": "-0.02em" }}>Attedance</div>
            <div style={{ "font-size": "12px", color: "var(--color-fg-subtle)" }}>Daftar perusahaan — trial 14 hari full fitur</div>
          </div>
          <span class="badge" style={{ "margin-left": "auto", background: "#eff6ff", color: "#1d4ed8", border: "1px solid #bfdbfe" }}>Mock</span>
        </div>

        <h1 style={{ "font-size": "20px", "font-weight": "800", "letter-spacing": "-0.02em", margin: "0 0 6px" }}>Daftar perusahaan</h1>
        <p style={{ "font-size": "13px", color: "var(--color-fg-muted)", margin: "0 0 14px", "line-height": "1.6" }}>Setelah daftar, trial 14 hari aktif otomatis. Data disimpan lokal (mock).</p>

        <Show when={serverErr()}><div role="alert" style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#991b1b", padding: "10px 12px", "border-radius": "10px", "font-size": "13px", "margin-bottom": "12px" }}>{serverErr()}</div></Show>

        <form onSubmit={submit} novalidate style={{ display: "grid", gap: "12px" }}>
          <div>
            <label class="label" for="companyName">Nama perusahaan</label>
            <input id="companyName" class="input" classList={{ "input-error": !!touched() && !!errs().companyName }} value={companyName()} onInput={(e) => setCompanyName(e.currentTarget.value)} placeholder="PT Contoh Jaya" />
            <Show when={touched() && errs().companyName}><div class="error-text">{errs().companyName}</div></Show>
          </div>
          <div style={{ display: "grid", gap: "12px", "grid-template-columns": "1fr 1fr" }}>
            <div>
              <label class="label" for="name">Nama owner</label>
              <input id="name" class="input" classList={{ "input-error": !!touched() && !!errs().name }} value={name()} onInput={(e) => setName(e.currentTarget.value)} placeholder="Budi" />
              <Show when={touched() && errs().name}><div class="error-text">{errs().name}</div></Show>
            </div>
            <div>
              <label class="label" for="email">Email owner</label>
              <input id="email" class="input" classList={{ "input-error": !!touched() && !!errs().email }} type="email" value={email()} onInput={(e) => setEmail(e.currentTarget.value)} placeholder="admin@perusahaan.id" />
              <Show when={touched() && errs().email}><div class="error-text">{errs().email}</div></Show>
            </div>
          </div>
          <div>
            <label class="label" for="password">Password</label>
            <input id="password" class="input" classList={{ "input-error": !!touched() && !!errs().password }} type="password" value={password()} onInput={(e) => setPassword(e.currentTarget.value)} placeholder="Minimal 8 karakter" />
            <Show when={touched() && errs().password}><div class="error-text">{errs().password}</div></Show>
            <div class="hint">Gunakan kombinasi huruf & angka. Tip: email “sudah@...” memicu error duplikat (mock).</div>
          </div>
          <label style={{ display: "flex", gap: "8px", "align-items": "flex-start", "font-size": "13px", color: "var(--color-fg-muted)", "line-height": "1.5" }}>
            <input type="checkbox" checked={agree()} onChange={(e) => setAgree(e.currentTarget.checked)} style={{ "margin-top": "3px" }} />
            <span>Saya menyetujui Syarat & Ketentuan dan Kebijakan Privasi Attedance.</span>
          </label>
          <Show when={touched() && !agree()}><div class="error-text">Anda harus menyetujui syarat untuk melanjutkan.</div></Show>
          <button type="submit" class="btn btn-primary" style={{ width: "100%", "justify-content": "center", "margin-top": "4px" }}>Buat akun & mulai trial</button>
          <div style={{ "font-size": "13px", color: "var(--color-fg-subtle)", "text-align": "center" }}>Sudah punya akun? <A href="/login" style={{ color: "var(--color-primary)", "font-weight": "700" }}>Masuk</A></div>
        </form>
      </div>
    </div>
  );
}
