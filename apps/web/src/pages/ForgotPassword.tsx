import { createSignal, Show } from "solid-js";
import { A } from "@solidjs/router";

export default function ForgotPassword() {
  const [email, setEmail] = createSignal("");
  const [touched, setTouched] = createSignal(false);
  const [sent, setSent] = createSignal(false);

  const err = () => {
    const v = email().trim();
    if (!v) return "Email wajib diisi";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "Format email tidak valid";
    return null;
  };
  const canSubmit = () => !err();

  const submit = (e: Event) => {
    e.preventDefault();
    setTouched(true);
    if (!canSubmit()) return;
    setSent(true);
  };

  return (
    <div style={{ "min-height": "100vh", display: "grid", "place-items": "center", padding: "24px", background: "linear-gradient(135deg,#eff6ff 0%,#f8fafc 55%,#fff7ed 100%)" }}>
      <div class="card" style={{ width: "100%", "max-width": "440px", padding: "28px", "border-radius": "20px" }}>
        <div style={{ display: "flex", "align-items": "center", gap: "10px", "margin-bottom": "14px" }}>
          <div style={{ width: "36px", height: "36px", "border-radius": "10px", background: "linear-gradient(135deg,#2563eb,#4f46e5)", display: "grid", "place-items": "center", color: "white", "font-weight": "800" }}>A</div>
          <div>
            <div style={{ "font-weight": "800" }}>Attedance</div>
            <div style={{ "font-size": "12px", color: "var(--color-fg-subtle)" }}>Reset password</div>
          </div>
          <span class="badge" style={{ "margin-left": "auto", background: "#eff6ff", color: "#1d4ed8", border: "1px solid #bfdbfe" }}>Mock</span>
        </div>

        <h1 style={{ "font-size": "20px", "font-weight": "800", "letter-spacing": "-0.02em", margin: "0 0 6px" }}>Lupa password</h1>
        <p style={{ "font-size": "13px", color: "var(--color-fg-muted)", margin: "0 0 14px", "line-height": "1.6" }}>
          Masukkan email Anda. Kami akan mengirim link reset (mock — tidak ada email sungguhan).
        </p>

        <Show
          when={!sent()}
          fallback={
            <div style={{ background: "#ecfdf5", border: "1px solid #a7f3d0", color: "#065f46", padding: "14px", "border-radius": "12px", "font-size": "13px", "line-height": "1.6" }}>
              <div style={{ "font-weight": "700" }}>Link reset terkirim (mock)</div>
              <div>Jika email {email()} terdaftar, link reset valid 1 jam telah “dikirim”. Cek inbox Anda.</div>
              <div style={{ "margin-top": "10px" }}><A href="/login" class="btn btn-primary btn-sm">Kembali ke login</A></div>
            </div>
          }
        >
          <form onSubmit={submit} novalidate style={{ display: "grid", gap: "12px" }}>
            <div>
              <label class="label" for="email">Email</label>
              <input id="email" class="input" classList={{ "input-error": !!touched() && !!err() }} type="email" value={email()} onInput={(e) => setEmail(e.currentTarget.value)} placeholder="admin@perusahaan.id" />
              <Show when={touched() && err()}><div class="error-text">{err()}</div></Show>
            </div>
            <button type="submit" class="btn btn-primary" style={{ width: "100%", "justify-content": "center" }}>Kirim link reset</button>
            <div style={{ "font-size": "13px", "text-align": "center", color: "var(--color-fg-subtle)" }}>
              Ingat password? <A href="/login" style={{ color: "var(--color-primary)", "font-weight": "700" }}>Masuk</A>
            </div>
          </form>
        </Show>
      </div>
    </div>
  );
}
