/**
 * Small client-side toast helper for mock actions (2A.10).
 * Simple, non-reactive stack managed with plain DOM calls.
 */

export interface ToastOptions {
  kind?: "success" | "error";
  durationMs?: number;
}

export function showToast(message: string, options: ToastOptions = {}): void {
  const { kind = "success", durationMs = 3200 } = options;
  let stack = document.querySelector<HTMLDivElement>(".toast-stack");
  if (!stack) {
    stack = document.createElement("div");
    stack.className = "toast-stack";
    document.body.appendChild(stack);
  }

  const toast = document.createElement("div");
  toast.className = kind === "error" ? "toast toast-error" : "toast toast-success";
  toast.textContent = message;
  stack.appendChild(toast);

  window.setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transition = "opacity 200ms ease";
    window.setTimeout(() => toast.remove(), 200);
  }, durationMs);
}
