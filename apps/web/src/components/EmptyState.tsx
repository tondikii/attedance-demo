import type { Component, JSX } from "solid-js";

export const EmptyState: Component<{
  title: string;
  description?: string;
  icon?: JSX.Element;
  action?: JSX.Element;
}> = (props) => {
  return (
    <div class="empty">
      <div style={{ display: "inline-flex", "align-items": "center", "justify-content": "center", width: "48px", height: "48px", "border-radius": "12px", background: "#f1f5f9", color: "#64748b" }}>
        {props.icon ?? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="11" cy="11" r="7" /><path d="M20 20L16 16" /></svg>
        )}
      </div>
      <h3 style={{ "font-weight": "700", "font-size": "15px", margin: "12px 0 6px" }}>{props.title}</h3>
      {props.description && <p style={{ margin: "0 auto 14px", "max-width": "420px", "font-size": "13px", "line-height": "1.6" }}>{props.description}</p>}
      {props.action}
    </div>
  );
};
