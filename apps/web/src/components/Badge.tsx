/**
 * Status badge with a deterministic color map.
 * Every status string comes from @attedance/shared enums — never hardcoded.
 *
 * Note: some enum values share the same string ("pending", "approved",
 * "rejected" appear in both UserStatus and LeaveStatus/CorrectionStatus),
 * so the map is keyed by status family to keep labels distinct.
 */

import {
  AttendanceStatus,
  type AttendanceStatus as AttendanceStatusType,
  type CorrectionStatus as CorrectionStatusType,
  LeaveStatus,
  type LeaveStatus as LeaveStatusType,
  UserStatus,
  type UserStatus as UserStatusType,
} from "@attedance/shared";
import { Show } from "solid-js";

export type BadgeStatus =
  | AttendanceStatusType
  | UserStatusType
  | LeaveStatusType
  | CorrectionStatusType
  | "rejected";

interface BadgeTone {
  label: string;
  className: string;
  dot?: boolean;
}

const ATTENDANCE_TONES: Record<AttendanceStatusType, BadgeTone> = {
  [AttendanceStatus.OnTime]: { label: "Tepat Waktu", className: "badge-green", dot: true },
  [AttendanceStatus.Late]: { label: "Terlambat", className: "badge-orange", dot: true },
  [AttendanceStatus.Alpha]: { label: "Alpha", className: "badge-red", dot: true },
  [AttendanceStatus.Leave]: { label: "Izin", className: "badge-blue", dot: true },
  [AttendanceStatus.Sick]: { label: "Sakit", className: "badge-purple", dot: true },
  [AttendanceStatus.Corrected]: { label: "Dikoreksi", className: "badge-teal", dot: true },
};

const USER_TONES: Record<UserStatusType, BadgeTone> = {
  [UserStatus.Pending]: { label: "Pending", className: "badge-yellow", dot: true },
  [UserStatus.Active]: { label: "Aktif", className: "badge-green", dot: true },
  [UserStatus.Inactive]: { label: "Nonaktif", className: "badge-slate", dot: true },
};

/** LeaveStatus and CorrectionStatus share the same string values. */
const REVIEW_TONES: Record<LeaveStatusType, BadgeTone> = {
  [LeaveStatus.Pending]: { label: "Menunggu", className: "badge-yellow", dot: true },
  [LeaveStatus.Approved]: { label: "Disetujui", className: "badge-green", dot: true },
  [LeaveStatus.Rejected]: { label: "Ditolak", className: "badge-red", dot: true },
};

function toneFor(status: BadgeStatus): BadgeTone {
  if (status in ATTENDANCE_TONES) return ATTENDANCE_TONES[status as AttendanceStatusType];
  if (status in USER_TONES) return USER_TONES[status as UserStatusType];
  if (status in REVIEW_TONES) return REVIEW_TONES[status as LeaveStatusType];
  return { label: status, className: "badge-slate" };
}

export function Badge(props: { status: BadgeStatus; label?: string }) {
  const tone = () => toneFor(props.status);
  return (
    <span classList={{ badge: true, [tone().className]: true }}>
      <Show when={tone().dot}>
        <span class="badge-dot" />
      </Show>
      {props.label ?? tone().label}
    </span>
  );
}
