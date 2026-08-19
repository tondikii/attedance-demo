/**
 * App entry: full router with lazy-loaded routes (2A.1).
 *
 * Public routes: /login, /register, /forgot-password.
 * Authenticated routes are wrapped in the `Guard` component, which
 * redirects to /login when no mock session exists.
 */

import { lazy } from "solid-js";
import type { JSX } from "solid-js";
import { Navigate, Route, Router } from "@solidjs/router";
import { render } from "solid-js/web";
import { getSession } from "./lib/auth";
import { AppLayout } from "./layout/Layout";
import "./styles.css";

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

/**
 * Auth guard: redirects unauthenticated visitors to /login.
 * Routes that use it are wrapped in AppLayout (sidebar + header + banner).
 */
function Guard(props: { children?: JSX.Element }) {
  if (!getSession()) {
    return <Navigate href="/login" />;
  }
  return <AppLayout>{props.children}</AppLayout>;
}

function NotFound() {
  return (
    <div class="auth-page">
      <div class="auth-card" style={{ "text-align": "center" }}>
        <h1 class="auth-title">404 — Halaman tidak ditemukan</h1>
        <p class="auth-subtitle">Alamat yang Anda buka tidak tersedia atau telah dipindahkan.</p>
        <a href="/" class="btn btn-primary">
          Kembali ke Dashboard
        </a>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/forgot-password" component={ForgotPassword} />

      <Route path="/" component={Guard}>
        <Route path="" component={Dashboard} />
        <Route path="/employees" component={Employees} />
        <Route path="/attendance/daily" component={Daily} />
        <Route path="/attendance/monthly" component={Monthly} />
        <Route path="/leaves" component={Leaves} />
        <Route path="/corrections" component={Corrections} />
        <Route path="/settings/company" component={CompanySettings} />
        <Route path="/billing" component={Billing} />
      </Route>

      <Route path="*" component={NotFound} />
    </Router>
  );
}

render(() => <App />, document.getElementById("root")!);
