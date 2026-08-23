/**
 * Mock data for the Fase 2B mobile app (employee view).
 * Local dummy data only — Fase 3 will replace these with the Eden client.
 * Mirrors the web mock (apps/web/src/mock/data.ts) for consistency.
 */

import {
  AttendanceStatus,
  type AttendanceStatus as AttendanceStatusType,
  CorrectionKind,
  CorrectionStatus,
  LeaveStatus,
  LeaveType,
  NotificationType,
  UserStatus,
  GRACE_DEFAULT_MINUTES,
  RADIUS_DEFAULT_M,
} from "@attedance/shared";
import { formatDate, today } from "../lib/date";

export interface MobileCompany {
  name: string;
  address: string;
  lat: number;
  lng: number;
  radiusM: number;
  scheduleIn: string;
  scheduleOut: string;
  graceMinutes: number;
  trialActive: boolean;
}

export const mockCompany: MobileCompany = {
  name: "PT Nusantara Digital",
  address: "Jl. Jend. Sudirman No. 1, Jakarta Pusat",
  lat: -6.2088,
  lng: 106.8456,
  radiusM: RADIUS_DEFAULT_M,
  scheduleIn: "09:00",
  scheduleOut: "17:00",
  graceMinutes: GRACE_DEFAULT_MINUTES,
  trialActive: true,
};

export interface MobileEmployee {
  name: string;
  email: string;
  status: UserStatus;
  role: "employee";
}

export const mockEmployee: MobileEmployee = {
  name: "Andi Pratama",
  email: "andi@nusantaradigital.id",
  status: UserStatus.Active,
  role: "employee",
};

export interface MobileAttendance {
  id: string;
  date: string; // YYYY-MM-DD
  clockIn: string | null;
  clockOut: string | null;
  status: AttendanceStatusType;
  note: string | null;
  selfieThumb: string | null; // mock avatar color instead of real photo
  distanceM: number | null; // distance to office at clock-in
  accuracyM: number | null; // gps accuracy at clock-in
  correctionNote: string | null; // admin note when corrected
}

function shiftDays(base: Date, delta: number): string {
  const copy = new Date(base);
  copy.setDate(copy.getDate() + delta);
  return formatDate(copy);
}

const todayDate = new Date();
const todayStr = today();

/** Deterministic pseudo-random attendance for the last ~10 workdays. */
export const mockHistory: MobileAttendance[] = Array.from({ length: 10 }, (_, index) => {
  const date = shiftDays(todayDate, -(index + 1));
  const roll = (index * 7) % 10;
  let status: AttendanceStatusType = AttendanceStatus.OnTime;
  let clockIn: string | null = "08:50";
  let clockOut: string | null = "17:05";
  let note: string | null = null;
  let distanceM: number | null = 42;
  let accuracyM: number | null = 8;
  let correctionNote: string | null = null;
  if (roll === 0) {
    status = AttendanceStatus.Late;
    clockIn = "09:20";
    note = "Terlambat 5 menit";
    distanceM = 148;
  } else if (roll === 1) {
    status = AttendanceStatus.Alpha;
    clockIn = null;
    clockOut = null;
    note = "Belum ada kehadiran";
    distanceM = null;
    accuracyM = null;
  } else if (roll === 2) {
    status = AttendanceStatus.Corrected;
    note = "Dikoreksi (disetujui)";
    correctionNote = "Catatan admin: koreksi disetujui.";
  }
  return {
    id: `att-${date}`,
    date,
    clockIn,
    clockOut,
    status,
    note,
    selfieThumb: index % 3 === 0 ? null : "#0d9488",
    distanceM,
    accuracyM,
    correctionNote,
  };
});

/** Today's status: what the Home screen shows (mock: already clocked-in). */
export interface TodayStatus {
  clockedIn: boolean;
  clockedOut: boolean;
  clockInTime: string | null;
  status: AttendanceStatusType | null;
  scheduleIn: string;
  scheduleOut: string;
  graceMinutes: number;
}

export const mockToday: TodayStatus = {
  clockedIn: true,
  clockedOut: false,
  clockInTime: "08:52",
  status: AttendanceStatus.OnTime,
  scheduleIn: mockCompany.scheduleIn,
  scheduleOut: mockCompany.scheduleOut,
  graceMinutes: mockCompany.graceMinutes,
};

export interface MobileLeave {
  id: string;
  startDate: string;
  endDate: string;
  type: LeaveType;
  reason: string;
  status: LeaveStatus;
  approverNote: string | null;
  createdAt: string;
}

export const mockLeaves: MobileLeave[] = [
  {
    id: "leave-1",
    startDate: shiftDays(todayDate, -5),
    endDate: shiftDays(todayDate, -5),
    type: LeaveType.Leave,
    reason: "Acara keluarga di luar kota",
    status: LeaveStatus.Approved,
    approverNote: "Disetujui.",
    createdAt: shiftDays(todayDate, -6),
  },
  {
    id: "leave-2",
    startDate: todayStr,
    endDate: todayStr,
    type: LeaveType.Sick,
    reason: "Demam dan perlu istirahat di rumah",
    status: LeaveStatus.Pending,
    approverNote: null,
    createdAt: todayStr,
  },
];

export interface MobileCorrection {
  id: string;
  date: string;
  kind: CorrectionKind;
  reason: string;
  status: CorrectionStatus;
  approverNote: string | null;
  createdAt: string;
}

export const mockCorrections: MobileCorrection[] = [
  {
    id: "correction-1",
    date: shiftDays(todayDate, -3),
    kind: CorrectionKind.GpsFail,
    reason: "GPS tidak akurat sehingga clock-in ditolak",
    status: CorrectionStatus.Pending,
    approverNote: null,
    createdAt: shiftDays(todayDate, -3),
  },
];

export interface MobileNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}

export const mockNotifications: MobileNotification[] = [
  {
    id: "notif-1",
    type: NotificationType.LeaveResult,
    title: "Izin disetujui",
    body: "Pengajuan izin Anda (acara keluarga) telah disetujui.",
    isRead: false,
    createdAt: shiftDays(todayDate, -1),
  },
  {
    id: "notif-2",
    type: NotificationType.ReminderIn,
    title: "Pengingat absen masuk",
    body: "Jangan lupa clock-in sebelum jam 09:15.",
    isRead: true,
    createdAt: todayStr,
  },
  {
    id: "notif-3",
    type: NotificationType.CorrectionResult,
    title: "Koreksi ditolak",
    body: "Koreksi kehadiran Anda ditolak: bukti kurang.",
    isRead: true,
    createdAt: shiftDays(todayDate, -2),
  },
];

/** Mock offline queue: pending actions that failed while offline. */
export interface QueuedAction {
  id: string;
  kind: "clock_in" | "clock_out" | "leave" | "correction";
  label: string;
  createdAt: string;
}

export const mockOfflineQueue: QueuedAction[] = [
  {
    id: "q-1",
    kind: "clock_in",
    label: "Absen masuk gagal saat offline — menunggu pengiriman",
    createdAt: todayStr,
  },
];

/* ------------------------------ Notification settings ---------------------- */

export interface NotificationSettings {
  reminderEnabled: boolean;
  leaveResultEnabled: boolean;
}

export const mockNotificationSettings: NotificationSettings = {
  reminderEnabled: true,
  leaveResultEnabled: true,
};

/* ---------------------------------- FAQ ------------------------------------ */

export interface FaqItem {
  question: string;
  answer: string;
}

export const mockFaq: FaqItem[] = [
  {
    question: "Bagaimana cara absen masuk?",
    answer:
      "Buka halaman Beranda, lalu tekan tombol Absen Masuk. Ambil selfie dan pastikan GPS menyala dengan akurasi tinggi. Anda harus berada dalam radius kantor untuk bisa absen.",
  },
  {
    question: "Apa itu toleransi keterlambatan (grace period)?",
    answer:
      "Toleransi adalah kelonggaran waktu setelah jam masuk. Contoh: jam masuk 09.00 dengan toleransi 15 menit berarti Anda tetap dianggap tepat waktu jika absen sebelum 09.15.",
  },
  {
    question: "Kenapa absen saya ditolak?",
    answer:
      "Absen ditolak jika Anda berada di luar radius kantor, akurasi GPS rendah (di atas 50 meter), atau aplikasi lokasi palsu terdeteksi. Periksa koneksi dan izin lokasi, lalu coba lagi.",
  },
  {
    question: "Saya lupa absen masuk. Bagaimana?",
    answer:
      "Ajukan koreksi kehadiran melalui menu Ajukan → Koreksi. Pilih jenis 'Lupa absen masuk', isi alasan, lalu kirim. Admin akan meninjau dan menyetujuinya.",
  },
  {
    question: "Saya sakit dan tidak bisa masuk kerja. Bagaimana?",
    answer:
      "Ajukan izin melalui menu Ajukan → Izin/Sakit. Pilih jenis 'Sakit', tentukan tanggal, dan tulis alasan. Anda bisa melampirkan surat dokter sebagai bukti pendukung.",
  },
  {
    question: "Apa yang dimaksud status Alpha?",
    answer:
      "Alpha berarti tidak ada kehadiran dan tidak ada izin yang disetujui pada hari kerja tersebut. Status ini otomatis ditandai setelah jam pulang.",
  },
  {
    question: "Absen saat tidak ada koneksi internet?",
    answer:
      "Aksi absen Anda akan diantrekan di perangkat dan dikirim otomatis saat koneksi pulih. Jika tetap gagal, Anda bisa mengajukan koreksi kehadiran.",
  },
];

/* ------------------------------- App version -------------------------------- */

export const APP_VERSION = "1.0.0 (mock)";
