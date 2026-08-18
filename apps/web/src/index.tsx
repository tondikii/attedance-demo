import { render } from "solid-js/web";
import { Router, Route, Navigate, useNavigate } from "@solidjs/router";
import { lazy, onMount, Show } from "solid-js";
import "./styles.css";
import { AppLayout } from "./layout/Layout";
import { getSession } from "./lib/auth";

const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const CompanySettings = lazy(() => import("./pages/CompanySettings"));
const Employees = lazy(() => import("./pages/Employees"));
const Daily = lazy(() => import("./pages/Daily"));
const Monthly = lazy(() => import("./pages/Monthly"));
const Leaves = lazy(() => import("./pages/Leaves"));
const Corrections = lazy(() => import("./pages/Corrections"));
const Billing = lazy(() => import("./pages/Billing"));

function Guard(props: { children: any }) {
  const nav = useNavigate();
  onMount(() => {
    if (!getSession()) nav("/login", { replace: true });
  });
  return (
    <Show when={!!getSession()} fallback={<div style={{ padding: "40px", "text-align": "center", color: "var(--color-fg-subtle)" }}>Mengalihkan ke login…</div>}>
      <AppLayout>{props.children}</AppLayout>
    </Show>
  );
}

function NotFound() {
  return (
    <div style={{ "min-height": "60vh", display: "grid", "place-items": "center", padding: "24px" }}>
      <div class="card" style={{ padding: "28px", "max-width": "480px", width: "100%", "text-align": "center" }}>
        <div style={{ width: "48px", height: "48px", "border-radius": "12px", background: "#f1f5f9", display: "grid", "place-items": "center", margin: "0 auto", color: "#64748b" }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9" /><path d="M12 8v6M12 16h.01" /></svg>
        </div>
        <h1 style={{ "font-size": "18px", "font-weight": "800", margin: "14px 0 6px" }}>Halaman tidak ditemukan</h1>
        <p style={{ "font-size": "13px", color: "var(--color-fg-muted)", "line-height": "1.6", margin: "0 0 14px" }}>URL yang Anda buka tidak tersedia. Kembali ke dashboard atau login.</p>
        <div style={{ display: "flex", gap: "8px", "justify-content": "center" }}>
          <a href="/dashboard" class="btn btn-primary btn-sm">Ke Dashboard</a>
          <a href="/login" class="btn btn-ghost btn-sm">Ke Login</a>
        </div>
      </div>
    </div>
  );
}

render(
  () => (
    <Router>
      <Route path="/" component={() => <Navigate href="/dashboard" />} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/forgot-password" component={ForgotPassword} />
      <Route path="/dashboard" component={() => <Guard><Dashboard /></Guard>} />
      <Route path="/settings/company" component={() => <Guard><CompanySettings /></Guard>} />
      <Route path="/employees" component={() => <Guard><Employees /></Guard>} />
      <Route path="/attendance/daily" component={() => <Guard><Daily /></Guard>} />
      <Route path="/attendance/monthly" component={() => <Guard><Monthly /></Guard>} />
      <Route path="/leaves" component={() => <Guard><Leaves /></Guard>} />
      <Route path="/corrections" component={() => <Guard><Corrections /></Guard>} />
      <Route path="/billing" component={() => <Guard><Billing /></Guard>} />
      <Route path="/*" component={NotFound} />
    </Router>
  ),
  document.getElementById("root")!,
);
