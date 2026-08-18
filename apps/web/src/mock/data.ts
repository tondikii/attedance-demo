import {
  AttendanceStatus,
  UserStatus,
  LeaveStatus,
  LeaveType,
  CorrectionKind,
  CorrectionStatus,
  NotificationType,
  RADIUS_DEFAULT_M,
} from "@attedance/shared";

// ----- Company (mock) -----
export const mockCompany = {
  id: "co_1",
  name: "PT Maju Jaya Abadi",
  address: "Jl. Sudirman No. 88, Jakarta Selatan — DKI Jakarta 12190",
  lat: -6.2088,
  lng: 106.8456,
  radiusM: RADIUS_DEFAULT_M,
  scheduleIn: "09:00",
  scheduleOut: "17:00",
  graceMinutes: 15,
  timezone: "Asia/Jakarta",
  // trial ends in 11 days from today (mock)
  trialEndsAt: new Date(Date.now() + 11 * 24 * 60 * 60 * 1000).toISOString(),
  trialExpired: false,
};

// ----- Employees -----
export type MockEmployee = {
  id: string;
  name: string;
  email: string;
  status: string;
  avatar: string;
  joinedAt: string;
};

export const mockEmployees: MockEmployee[] = [
  { id: "u1", name: "Budi Santoso", email: "budi@majujaya.id", status: UserStatus.Active, avatar: "BS", joinedAt: "2026-02-10" },
  { id: "u2", name: "Siti Aminah", email: "siti@majujaya.id", status: UserStatus.Active, avatar: "SA", joinedAt: "2026-03-01" },
  { id: "u3", name: "Andi Wijaya", email: "andi@majujaya.id", status: UserStatus.Active, avatar: "AW", joinedAt: "2026-01-15" },
  { id: "u4", name: "Rina Marlina", email: "rina@majujaya.id", status: UserStatus.Active, avatar: "RM", joinedAt: "2026-04-12" },
  { id: "u5", name: "Joko Prasetyo", email: "joko@majujaya.id", status: UserStatus.Active, avatar: "JP", joinedAt: "2026-05-20" },
  { id: "u6", name: "Dewi Lestari", email: "dewi@majujaya.id", status: UserStatus.Active, avatar: "DL", joinedAt: "2026-06-02" },
  { id: "u7", name: "Farhan Hidayat", email: "farhan@majujaya.id", status: UserStatus.Pending, avatar: "FH", joinedAt: "2026-08-10" },
  { id: "u8", name: "Maya Sari", email: "maya@majujaya.id", status: UserStatus.Active, avatar: "MS", joinedAt: "2026-02-28" },
  { id: "u9", name: "Rizky Pratama", email: "rizky@majujaya.id", status: UserStatus.Inactive, avatar: "RP", joinedAt: "2026-03-14" },
  { id: "u10", name: "Anisa Rahma", email: "anisa@majujaya.id", status: UserStatus.Active, avatar: "AR", joinedAt: "2026-07-01" },
];

// ----- Attendance Daily (today = 2026-08-17 mock) -----
export type MockAttendance = {
  id: string;
  employeeId: string;
  employeeName: string;
  email: string;
  date: string;
  clockIn: string | null;
  clockOut: string | null;
  status: string;
  isCorrected?: boolean;
  note?: string;
};

const TODAY = "2026-08-17";

export const mockAttendanceDaily: MockAttendance[] = [
  { id: "a1", employeeId: "u1", employeeName: "Budi Santoso", email: "budi@majujaya.id", date: TODAY, clockIn: "08:58", clockOut: "17:03", status: AttendanceStatus.OnTime },
  { id: "a2", employeeId: "u2", employeeName: "Siti Aminah", email: "siti@majujaya.id", date: TODAY, clockIn: "09:18", clockOut: "17:05", status: AttendanceStatus.Late, note: "Terlambat 3 menit" },
  { id: "a3", employeeId: "u3", employeeName: "Andi Wijaya", email: "andi@majujaya.id", date: TODAY, clockIn: null, clockOut: null, status: AttendanceStatus.Alpha },
  { id: "a4", employeeId: "u4", employeeName: "Rina Marlina", email: "rina@majujaya.id", date: TODAY, clockIn: "08:45", clockOut: "17:00", status: AttendanceStatus.OnTime },
  { id: "a5", employeeId: "u5", employeeName: "Joko Prasetyo", email: "joko@majujaya.id", date: TODAY, clockIn: "09:22", clockOut: null, status: AttendanceStatus.Late },
  { id: "a6", employeeId: "u6", employeeName: "Dewi Lestari", email: "dewi@majujaya.id", date: TODAY, clockIn: null, clockOut: null, status: AttendanceStatus.Leave, note: "Izin disetujui" },
  { id: "a7", employeeId: "u8", employeeName: "Maya Sari", email: "maya@majujaya.id", date: TODAY, clockIn: "09:02", clockOut: "17:10", status: AttendanceStatus.OnTime },
  { id: "a8", employeeId: "u10", employeeName: "Anisa Rahma", email: "anisa@majujaya.id", date: TODAY, clockIn: "09:31", clockOut: null, status: AttendanceStatus.Late },
  // corrected example
  { id: "a9", employeeId: "u5", employeeName: "Joko Prasetyo", email: "joko@majujaya.id", date: "2026-08-16", clockIn: "08:59", clockOut: "17:00", status: AttendanceStatus.Corrected, isCorrected: true, note: "Dikoreksi (GPS gagal)" },
];

// ----- Monthly summary (consistent with daily mock, simplified) -----
export type MockMonthly = {
  employeeId: string;
  name: string;
  email: string;
  hadir: number;
  terlambat: number;
  alpha: number;
  izin: number;
  sakit: number;
  corrected: number;
};

export const mockMonthly: MockMonthly[] = [
  { employeeId: "u1", name: "Budi Santoso", email: "budi@majujaya.id", hadir: 18, terlambat: 1, alpha: 0, izin: 1, sakit: 0, corrected: 0 },
  { employeeId: "u2", name: "Siti Aminah", email: "siti@majujaya.id", hadir: 16, terlambat: 3, alpha: 0, izin: 0, sakit: 1, corrected: 1 },
  { employeeId: "u3", name: "Andi Wijaya", email: "andi@majujaya.id", hadir: 14, terlambat: 0, alpha: 2, izin: 2, sakit: 0, corrected: 0 },
  { employeeId: "u4", name: "Rina Marlina", email: "rina@majujaya.id", hadir: 19, terlambat: 0, alpha: 0, izin: 0, sakit: 0, corrected: 0 },
  { employeeId: "u5", name: "Joko Prasetyo", email: "joko@majujaya.id", hadir: 15, terlambat: 4, alpha: 1, izin: 0, sakit: 0, corrected: 1 },
  { employeeId: "u6", name: "Dewi Lestari", email: "dewi@majujaya.id", hadir: 12, terlambat: 0, alpha: 0, izin: 3, sakit: 2, corrected: 0 },
  { employeeId: "u8", name: "Maya Sari", email: "maya@majujaya.id", hadir: 17, terlambat: 2, alpha: 0, izin: 1, sakit: 0, corrected: 0 },
  { employeeId: "u10", name: "Anisa Rahma", email: "anisa@majujaya.id", hadir: 13, terlambat: 5, alpha: 1, izin: 0, sakit: 1, corrected: 0 },
];

// ----- Leaves -----
export type MockLeave = {
  id: string;
  employeeName: string;
  email: string;
  type: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: string;
  approverNote?: string;
  createdAt: string;
};

export const mockLeaves: MockLeave[] = [
  { id: "lv1", employeeName: "Dewi Lestari", email: "dewi@majujaya.id", type: LeaveType.Leave, startDate: "2026-08-17", endDate: "2026-08-18", reason: "Acara keluarga di Bandung", status: LeaveStatus.Pending, createdAt: "2026-08-16" },
  { id: "lv2", employeeName: "Andi Wijaya", email: "andi@majujaya.id", type: LeaveType.Sick, startDate: "2026-08-14", endDate: "2026-08-15", reason: "Demam, ada surat dokter", status: LeaveStatus.Approved, approverNote: "Semoga lekas sembuh", createdAt: "2026-08-13" },
  { id: "lv3", employeeName: "Rizky Pratama", email: "rizky@majujaya.id", type: LeaveType.Leave, startDate: "2026-08-10", endDate: "2026-08-12", reason: "Cuti tahunan", status: LeaveStatus.Rejected, approverNote: "Stok tim menipis minggu tersebut", createdAt: "2026-08-09" },
  { id: "lv4", employeeName: "Maya Sari", email: "maya@majujaya.id", type: LeaveType.Sick, startDate: "2026-08-05", endDate: "2026-08-05", reason: "Sakit kepala berat", status: LeaveStatus.Pending, createdAt: "2026-08-05" },
];

// ----- Corrections -----
export type MockCorrection = {
  id: string;
  employeeName: string;
  email: string;
  date: string;
  kind: string;
  reason: string;
  status: string;
  approverNote?: string;
  createdAt: string;
};

export const mockCorrections: MockCorrection[] = [
  { id: "cr1", employeeName: "Joko Prasetyo", email: "joko@majujaya.id", date: "2026-08-16", kind: CorrectionKind.GpsFail, reason: "GPS gagal mendeteksi di lobi, sudah coba ulang 3x", status: CorrectionStatus.Pending, createdAt: "2026-08-16" },
  { id: "cr2", employeeName: "Siti Aminah", email: "siti@majujaya.id", date: "2026-08-15", kind: CorrectionKind.ForgotIn, reason: "Lupa clock-in karena rapat pagi", status: CorrectionStatus.Approved, approverNote: "Disetujui, hadir jam 08:55", createdAt: "2026-08-15" },
  { id: "cr3", employeeName: "Budi Santoso", email: "budi@majujaya.id", date: "2026-08-12", kind: CorrectionKind.WrongTime, reason: "Salah set zona waktu HP", status: CorrectionStatus.Rejected, approverNote: "Bukti foto tidak sesuai jam", createdAt: "2026-08-12" },
  { id: "cr4", employeeName: "Andi Wijaya", email: "andi@majujaya.id", date: "2026-08-11", kind: CorrectionKind.ForgotOut, reason: "Buru-buru pulang, lupa clock-out", status: CorrectionStatus.Pending, createdAt: "2026-08-11" },
];

// ----- Notifications -----
export type MockNotification = {
  id: string;
  type: string;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
};

export const mockNotifications: MockNotification[] = [
  { id: "n1", type: NotificationType.LeaveSubmitted, title: "Pengajuan izin baru", body: "Dewi Lestari mengajukan izin 17–18 Agu", isRead: false, createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString() },
  { id: "n2", type: NotificationType.CorrectionSubmitted, title: "Koreksi kehadiran", body: "Joko Prasetyo — GPS gagal 16 Agu", isRead: false, createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString() },
  { id: "n3", type: NotificationType.TrialReminder, title: "Trial sisa 11 hari", body: "Trial Anda berakhir 28 Agu. Pilih paket agar tidak terblokir.", isRead: false, createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() },
  { id: "n4", type: NotificationType.LeaveResult, title: "Izin disetujui", body: "Andi Wijaya — sakit 14–15 Agu disetujui", isRead: true, createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() },
  { id: "n5", type: NotificationType.ReminderIn, title: "Pengingat absen masuk", body: "Jadwal masuk 09:00 — 3 karyawan belum absen", isRead: true, createdAt: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString() },
];

// Re-export TODAY for consumers
export const MOCK_TODAY = TODAY;
