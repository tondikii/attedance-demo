/**
 * Mock data for the Fase 2A web dashboard.
 *
 * Everything here is local dummy data — no API calls. Fase 3 will replace
 * these exports with real data from the Eden client.
 *
 * Design notes:
 * - Employees are generated programmatically (25) so tables exercise
 *   pagination, filters, and long-list rendering (audit pass).
 * - Attendance for the current month is generated deterministically from a
 *   seeded PRNG so the Daily and Monthly views are always consistent
 *   (F-11 AC: "rekap bulanan angka konsisten dengan penjumlahan harian").
 * - Status rules follow F-08: on_time if clock-in <= schedule.in + grace,
 *   late otherwise; leave/sick only via approved leaves; corrected only via
 *   an approved correction (F-10).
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
  type UserStatus as UserStatusType,
  GRACE_DEFAULT_MINUTES,
  RADIUS_DEFAULT_M,
} from "@attedance/shared";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface MockCompany {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  radiusM: number;
  scheduleIn: string; // "HH:MM" (24h)
  scheduleOut: string; // "HH:MM" (24h)
  graceMinutes: number;
  timezone: string;
  trialDaysLeft: number;
  trialExpired: boolean;
}

export interface MockEmployee {
  id: string;
  name: string;
  email: string;
  status: UserStatusType;
  joinedAt: string; // YYYY-MM-DD
}

export interface MockAttendance {
  id: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  clockIn: string | null; // "HH:MM"
  clockOut: string | null; // "HH:MM"
  status: AttendanceStatusType;
  note: string | null;
}

export interface MockLeave {
  id: string;
  employeeId: string;
  startDate: string;
  endDate: string;
  type: (typeof LeaveType)[keyof typeof LeaveType];
  reason: string;
  status: (typeof LeaveStatus)[keyof typeof LeaveStatus];
  approverNote: string | null;
  createdAt: string;
}

export interface MockCorrection {
  id: string;
  employeeId: string;
  date: string;
  kind: (typeof CorrectionKind)[keyof typeof CorrectionKind];
  reason: string;
  status: (typeof CorrectionStatus)[keyof typeof CorrectionStatus];
  approverNote: string | null;
  createdAt: string;
}

export interface MockNotification {
  id: string;
  type: (typeof NotificationType)[keyof typeof NotificationType];
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}

/** A row in the daily attendance table. */
export interface DailyRow {
  employee: MockEmployee;
  attendance: MockAttendance | null;
  /** Derived display status; non-active employees use their UserStatus. */
  status: AttendanceStatusType | UserStatusType;
  clockIn: string | null;
  clockOut: string | null;
  note: string | null;
}

/** Per-employee monthly summary (F-11). */
export interface MonthlySummary {
  employee: MockEmployee;
  workdays: number;
  onTime: number; // hadir tepat waktu (includes corrected days)
  late: number; // terlambat
  alpha: number;
  leave: number; // izin (approved)
  sick: number; // sakit (approved)
  corrected: number; // hari yang dikoreksi (masuk ke onTime juga)
}

// ---------------------------------------------------------------------------
// Date helpers
// ---------------------------------------------------------------------------

function pad2(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

export function formatDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function today(): string {
  return formatDate(new Date());
}

export function currentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}`;
}

/** Indonesian month label, e.g. "Agustus 2026". */
export function monthLabel(month: string): string {
  const names = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
  ];
  const [year, monthNum] = month.split("-").map(Number);
  if (!year || !monthNum) return month;
  return `${names[monthNum - 1] ?? monthNum} ${year}`;
}

/** Short Indonesian date label, e.g. "Sen, 18 Agu". */
export function dateLabel(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  if (!year || !month || !day) return dateStr;
  const dayNames = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
  ];
  const date = new Date(year, month - 1, day);
  return `${dayNames[date.getDay()] ?? ""}, ${day} ${monthNames[month - 1] ?? ""}`;
}

function isWorkday(date: Date): boolean {
  const day = date.getDay();
  return day !== 0 && day !== 6; // Monday..Friday
}

/** All YYYY-MM-DD strings for workdays (Mon-Fri) in the given month. */
export function workdaysOfMonth(month: string): string[] {
  const [year, monthNum] = month.split("-").map(Number);
  if (!year || !monthNum) return [];
  const result: string[] = [];
  const date = new Date(year, monthNum - 1, 1);
  while (date.getMonth() === monthNum - 1) {
    if (isWorkday(date)) result.push(formatDate(date));
    date.setDate(date.getDate() + 1);
  }
  return result;
}

// ---------------------------------------------------------------------------
// Company & employees (25 employees so pagination is exercised)
// ---------------------------------------------------------------------------

export const mockCompany: MockCompany = {
  id: "company-1",
  name: "PT Nusantara Digital",
  address: "Jl. Jend. Sudirman No. 1, Jakarta Pusat",
  lat: -6.2088,
  lng: 106.8456,
  radiusM: RADIUS_DEFAULT_M,
  scheduleIn: "09:00",
  scheduleOut: "17:00",
  graceMinutes: GRACE_DEFAULT_MINUTES,
  timezone: "Asia/Jakarta",
  trialDaysLeft: 9,
  trialExpired: false,
};

const FIRST_NAMES = [
  "Andi", "Budi", "Citra", "Dewi", "Eko", "Fitri", "Galih", "Hana", "Irfan", "Joko",
  "Kartika", "Lukman", "Maya", "Nanda", "Okta", "Putri", "Qori", "Rizky", "Sari", "Tono",
  "Umi", "Vina", "Wawan", "Yuli", "Zaki",
];
const LAST_NAMES = [
  "Pratama", "Santoso", "Lestari", "Anggraini", "Wijaya", "Rahayu", "Nugroho", "Sari",
  "Ramadhan", "Susilo", "Hidayat", "Kurniawan", "Dewi", "Prasetyo", "Utami", "Maulana",
  "Ananda", "Purnama", "Setiawan", "Harahap", "Fauzi", "Aulia", "Saputra", "Wulandari", "Gunawan",
];

export const mockEmployees: MockEmployee[] = FIRST_NAMES.map((first, index) => {
  // Deterministic statuses: index 4 pending, index 8 inactive, index 18 pending, rest active.
  let status: UserStatusType = UserStatus.Active;
  if (index === 4 || index === 18) status = UserStatus.Pending;
  if (index === 8) status = UserStatus.Inactive;
  const joined = new Date(2026, 6, 1 + index);
  return {
    id: `emp-${index + 1}`,
    name: `${first} ${LAST_NAMES[index] ?? ""}`.trim(),
    email: `${first.toLowerCase()}.${LAST_NAMES[index]?.toLowerCase() ?? ""}@nusantaradigital.id`,
    status,
    joinedAt: formatDate(joined),
  };
});

export const activeEmployees = mockEmployees.filter((e) => e.status === UserStatus.Active);

// ---------------------------------------------------------------------------
// Leaves, corrections, notifications (mock, dates relative to today)
// ---------------------------------------------------------------------------

function shiftDays(base: Date, delta: number): string {
  const copy = new Date(base);
  copy.setDate(copy.getDate() + delta);
  return formatDate(copy);
}

const todayDate = new Date();

const LEAVE_REASONS = [
  "Acara keluarga di luar kota",
  "Demam dan perlu istirahat di rumah",
  "Keperluan pribadi (administrasi bank)",
  "Menghadiri acara pernikahan saudara",
  "Sakit gigi dan kontrol ke dokter",
  "Urusan keluarga mendesak",
  "Isolasi mandiri karena kurang sehat",
  "Menemani orang tua berobat",
  "Keperluan dinas luar kantor",
  "Sakit kepala berat",
];

export const mockLeaves: MockLeave[] = Array.from({ length: 18 }, (_, index) => {
  const employee = mockEmployees[(index * 3) % activeEmployees.length] ?? mockEmployees[0]!;
  const isSick = index % 3 === 0;
  const dayOffset = index % 7 === 0 ? index : -(index % 9) - 1;
  const start = shiftDays(todayDate, dayOffset);
  const multiDay = index % 5 === 0;
  const end = multiDay ? shiftDays(todayDate, dayOffset + 1) : start;
  // Statuses: first 6 pending, next 9 approved, last 3 rejected.
  let status: LeaveStatus = LeaveStatus.Pending;
  if (index >= 6 && index < 15) status = LeaveStatus.Approved;
  if (index >= 15) status = LeaveStatus.Rejected;
  return {
    id: `leave-${index + 1}`,
    employeeId: employee.id,
    startDate: start,
    endDate: end,
    type: isSick ? LeaveType.Sick : LeaveType.Leave,
    reason: LEAVE_REASONS[index % LEAVE_REASONS.length] ?? "Alasan lain",
    status,
    approverNote: status === LeaveStatus.Pending ? null : status === LeaveStatus.Approved ? "Disetujui." : "Tidak disetujui: keterangan kurang jelas.",
    createdAt: shiftDays(todayDate, dayOffset - 1),
  };
});

const CORRECTION_KINDS: CorrectionKind[] = [
  CorrectionKind.ForgotIn,
  CorrectionKind.ForgotOut,
  CorrectionKind.GpsFail,
  CorrectionKind.WrongTime,
  CorrectionKind.Other,
];
const CORRECTION_REASONS = [
  "Lupa melakukan clock-in saat tiba di kantor",
  "Lupa melakukan clock-out saat pulang",
  "GPS tidak akurat sehingga clock-in ditolak",
  "Salah menekan tombol absen (jam tercatat tidak sesuai)",
  "Kendala aplikasi saat hendak absen",
];

export const mockCorrections: MockCorrection[] = Array.from({ length: 14 }, (_, index) => {
  const employee = mockEmployees[(index * 5 + 1) % activeEmployees.length] ?? mockEmployees[0]!;
  const dayOffset = -(index % 10) - 1;
  // Statuses: first 5 pending, next 6 approved, last 3 rejected.
  let status: CorrectionStatus = CorrectionStatus.Pending;
  if (index >= 5 && index < 11) status = CorrectionStatus.Approved;
  if (index >= 11) status = CorrectionStatus.Rejected;
  return {
    id: `correction-${index + 1}`,
    employeeId: employee.id,
    date: shiftDays(todayDate, dayOffset),
    kind: CORRECTION_KINDS[index % CORRECTION_KINDS.length] ?? CorrectionKind.Other,
    reason: CORRECTION_REASONS[index % CORRECTION_REASONS.length] ?? "Alasan lain",
    status,
    approverNote: status === CorrectionStatus.Pending ? null : status === CorrectionStatus.Approved ? "Dicatat sesuai keterangan." : "Tidak disetujui: bukti kurang.",
    createdAt: shiftDays(todayDate, dayOffset),
  };
});

const NOTIF_TITLES: { type: NotificationType; title: string; body: string }[] = [
  { type: NotificationType.TrialReminder, title: "Trial tersisa 9 hari", body: "Masa trial perusahaan Anda akan berakhir. Pilih paket untuk melanjutkan." },
  { type: NotificationType.LeaveSubmitted, title: "Pengajuan izin baru", body: "Seorang karyawan mengajukan izin baru yang menunggu persetujuan." },
  { type: NotificationType.CorrectionResult, title: "Koreksi disetujui", body: "Koreksi kehadiran telah disetujui dan data diperbarui." },
  { type: NotificationType.LeaveResult, title: "Izin disetujui", body: "Pengajuan izin telah disetujui oleh admin." },
  { type: NotificationType.CorrectionSubmitted, title: "Koreksi baru masuk", body: "Ada pengajuan koreksi kehadiran yang menunggu review." },
  { type: NotificationType.ReminderIn, title: "Pengingat absen masuk", body: "Jangan lupa clock-in sebelum jam masuk + grace period." },
];

export const mockNotifications: MockNotification[] = Array.from({ length: 18 }, (_, index) => {
  const template = NOTIF_TITLES[index % NOTIF_TITLES.length] ?? NOTIF_TITLES[0]!;
  const unread = index < 7;
  return {
    id: `notif-${index + 1}`,
    type: template.type,
    title: template.title,
    body: template.body,
    isRead: !unread,
    createdAt: shiftDays(todayDate, -(index % 6)),
  };
});

// ---------------------------------------------------------------------------
// Attendance generator (deterministic per date + employee)
// ---------------------------------------------------------------------------

function hashSeed(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function minutesToTime(minutes: number): string {
  const total = ((minutes % 1440) + 1440) % 1440;
  return `${pad2(Math.floor(total / 60))}:${pad2(total % 60)}`;
}

function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return (hours ?? 0) * 60 + (minutes ?? 0);
}

/**
 * Generate the attendance record for one employee on one date, or `null`
 * when the employee does not work that day (pending/inactive or weekend).
 * Leave/sick only via approved leaves; corrected only via approved correction.
 */
function attendanceForDate(employee: MockEmployee, date: string): MockAttendance | null {
  if (employee.status !== UserStatus.Active) return null;

  // Approved leave covering this date wins (F-08: leave/sick instead of alpha).
  const approvedLeave = mockLeaves.find(
    (leave) =>
      leave.employeeId === employee.id &&
      leave.status === LeaveStatus.Approved &&
      date >= leave.startDate &&
      date <= leave.endDate,
  );
  if (approvedLeave) {
    return {
      id: `att-${employee.id}-${date}`,
      employeeId: employee.id,
      date,
      clockIn: null,
      clockOut: null,
      status: approvedLeave.type === LeaveType.Sick ? AttendanceStatus.Sick : AttendanceStatus.Leave,
      note: approvedLeave.type === LeaveType.Sick ? "Sakit (disetujui)" : "Izin (disetujui)",
    };
  }

  // Approved correction for this date (F-10: attendance updated + marked corrected).
  const approvedCorrection = mockCorrections.find(
    (correction) =>
      correction.employeeId === employee.id &&
      correction.status === CorrectionStatus.Approved &&
      correction.date === date,
  );
  if (approvedCorrection) {
    return {
      id: `att-${employee.id}-${date}`,
      employeeId: employee.id,
      date,
      clockIn: "09:05",
      clockOut: "17:00",
      status: AttendanceStatus.Corrected,
      note: "Dikoreksi (disetujui)",
    };
  }

  // Otherwise deterministic pseudo-random attendance.
  const rand = mulberry32(hashSeed(`${employee.id}:${date}`));
  const roll = rand();

  if (roll < 0.2) {
    // Alpha: no clock-in and no approved leave on a workday (F-08).
    return {
      id: `att-${employee.id}-${date}`,
      employeeId: employee.id,
      date,
      clockIn: null,
      clockOut: null,
      status: AttendanceStatus.Alpha,
      note: "Belum ada kehadiran",
    };
  }

  const scheduleIn = timeToMinutes(mockCompany.scheduleIn);
  const grace = mockCompany.graceMinutes;
  // Clock-in between 08:40 and 09:30, then apply the real F-08 rule.
  const clockInMin = scheduleIn - 20 + Math.floor(rand() * 51);
  const status = clockInMin <= scheduleIn + grace ? AttendanceStatus.OnTime : AttendanceStatus.Late;
  const clockOutMin = 16 * 60 + 50 + Math.floor(rand() * 41); // 16:50..17:30
  const lateMinutes = Math.max(0, clockInMin - (scheduleIn + grace));

  return {
    id: `att-${employee.id}-${date}`,
    employeeId: employee.id,
    date,
    clockIn: minutesToTime(clockInMin),
    clockOut: minutesToTime(clockOutMin),
    status,
    note: status === AttendanceStatus.Late ? `Terlambat ${lateMinutes} menit` : null,
  };
}

/** All attendance records for the given month (workdays × active employees). */
export function attendancesForMonth(month: string): MockAttendance[] {
  return workdaysOfMonth(month).flatMap((date) =>
    activeEmployees.map((employee) => attendanceForDate(employee, date)).filter((att): att is MockAttendance => att !== null),
  );
}

/** Attendance records for a single date. */
export function attendancesForDate(date: string): MockAttendance[] {
  return activeEmployees
    .map((employee) => attendanceForDate(employee, date))
    .filter((att): att is MockAttendance => att !== null);
}

/** Daily table rows: attendance for active employees + pending/inactive rows. */
export function dailyRows(date: string): DailyRow[] {
  const attendanceByEmployee = new Map(attendancesForDate(date).map((att) => [att.employeeId, att]));
  return mockEmployees.map((employee) => {
    const attendance = attendanceByEmployee.get(employee.id) ?? null;
    return {
      employee,
      attendance,
      status: attendance?.status ?? employee.status,
      clockIn: attendance?.clockIn ?? null,
      clockOut: attendance?.clockOut ?? null,
      note: attendance?.note ?? (employee.status === UserStatus.Pending ? "Menunggu aktivasi" : employee.status === UserStatus.Inactive ? "Karyawan nonaktif" : null),
    };
  });
}

/** Per-employee monthly summary aggregated from the same daily data (F-11). */
export function monthlySummaries(month: string): MonthlySummary[] {
  const attendance = attendancesForMonth(month);
  return mockEmployees.map((employee) => {
    const rows = attendance.filter((att) => att.employeeId === employee.id);
    const counts = {
      workdays: rows.length,
      onTime: 0,
      late: 0,
      alpha: 0,
      leave: 0,
      sick: 0,
      corrected: 0,
    };
    for (const row of rows) {
      switch (row.status) {
        case AttendanceStatus.OnTime:
          counts.onTime += 1;
          break;
        case AttendanceStatus.Late:
          counts.late += 1;
          break;
        case AttendanceStatus.Alpha:
          counts.alpha += 1;
          break;
        case AttendanceStatus.Leave:
          counts.leave += 1;
          break;
        case AttendanceStatus.Sick:
          counts.sick += 1;
          break;
        case AttendanceStatus.Corrected:
          counts.corrected += 1;
          counts.onTime += 1; // corrected days still count as present
          break;
      }
    }
    return { employee, ...counts };
  });
}
