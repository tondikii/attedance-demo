import type { Component, JSX } from "solid-js";

const map: Record<string, { bg: string; fg: string; border: string; label: string }> = {
  on_time: { bg: "#ecfdf5", fg: "#065f46", border: "#a7f3d0", label: "Tepat waktu" },
  late: { bg: "#fffbeb", fg: "#92400e", border: "#fde68a", label: "Terlambat" },
  alpha: { bg: "#fef2f2", fg: "#991b1b", border: "#fecaca", label: "Alpha" },
  leave: { bg: "#eff6ff", fg: "#1e40af", border: "#bfdbfe", label: "Izin" },
  sick: { bg: "#fef3f8", fg: "#9d174d", border: "#fbcfe8", label: "Sakit" },
  corrected: { bg: "#f5f3ff", fg: "#5b21b6", border: "#ddd6fe", label: "Dikoreksi" },
  pending: { bg: "#fffbeb", fg: "#92400e", border: "#fde68a", label: "Pending" },
  active: { bg: "#ecfdf5", fg: "#065f46", border: "#a7f3d0", label: "Aktif" },
  inactive: { bg: "#f1f5f9", fg: "#475569", border: "#e2e8f0", label: "Nonaktif" },
  approved: { bg: "#ecfdf5", fg: "#065f46", border: "#a7f3d0", label: "Disetujui" },
  rejected: { bg: "#fef2f2", fg: "#991b1b", border: "#fecaca", label: "Ditolak" },
};

export const Badge: Component<{ status: string; label?: string; style?: JSX.CSSProperties }> = (props) => {
  const m = () => map[props.status] ?? { bg: "#f1f5f9", fg: "#334155", border: "#e2e8f0", label: props.status };
  const label = () => props.label ?? m().label;
  return (
    <span
      class="badge"
      style={{
        background: m().bg,
        color: m().fg,
        "border-color": m().border,
        ...(props.style as any),
      }}
    >
      {label()}
    </span>
  );
};
