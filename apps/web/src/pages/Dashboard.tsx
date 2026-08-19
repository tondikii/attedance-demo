/**
 * Dashboard ringkas hari ini (F-12).
 * Cards: total, sudah absen, belum absen, terlambat, izin, alpha + lists
 * "Belum absen" & "Terlambat hari ini". Rows link to the employee page
 * (mock: opens a small detail modal).
 */

import { useNavigate } from "@solidjs/router";
import { motion } from "@motionone/solid";
import { For, Show, createMemo, createSignal } from "solid-js";
import {
  AttendanceStatus,
  UserStatus,
} from "@attedance/shared";
import { Badge } from "../components/Badge";
import { EmptyState } from "../components/EmptyState";
import {
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  CloseIcon,
  FileTextIcon,
  UsersIcon,
} from "../components/icons";
import {
  activeEmployees,
  dailyRows,
  dateLabel,
  mockCompany,
  mockEmployees,
  today,
  type DailyRow,
  type MockEmployee,
} from "../mock/data";

const todayStr = today();

function employeeDetailModal(
  open: () => boolean,
  setOpen: (value: boolean) => void,
  employee: () => MockEmployee | null,
) {
  return (
    <Show when={open() && employee()}>
      <div class="modal" role="dialog" aria-modal="true" aria-label="Detail karyawan">
        <div class="backdrop" onClick={() => setOpen(false)} />
        <div class="modal-card">
          <div class="modal-header">
            <h2 class="modal-title">Detail Karyawan</h2>
            <button type="button" class="btn-icon" aria-label="Tutup" onClick={() => setOpen(false)}>
              <CloseIcon />
            </button>
          </div>
          <div style={{ display: "flex", gap: "var(--space-md)", "align-items": "center" }}>
            <div class="avatar">{employee()?.name.charAt(0)}</div>
            <div>
              <div style={{ "font-weight": "700" }}>{employee()?.name}</div>
              <div style={{ "font-size": "0.85rem", color: "var(--color-muted-foreground)" }}>
                {employee()?.email}
              </div>
            </div>
          </div>
          <div class="mt-md">
            <Badge status={employee()?.status ?? UserStatus.Pending} />
          </div>
          <p class="mt-md" style={{ "font-size": "0.85rem", color: "var(--color-muted-foreground)" }}>
            Detail lengkap dan riwayat kehadiran akan tersedia setelah integrasi API (Fase 3).
          </p>
        </div>
      </div>
    </Show>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [detailEmployee, setDetailEmployee] = createSignal<MockEmployee | null>(null);
  const [detailOpen, setDetailOpen] = createSignal(false);

  const rows = createMemo<DailyRow[]>(() => dailyRows(todayStr));

  const stats = createMemo(() => {
    const all = rows();
    const attendanceRows = all.filter((row) => row.employee.status === UserStatus.Active);
    const already = attendanceRows.filter((row) => row.clockIn !== null).length;
    const notYet = attendanceRows.filter((row) => row.clockIn === null).length;
    const late = all.filter((row) => row.status === AttendanceStatus.Late).length;
    const leave = all.filter((row) => row.status === AttendanceStatus.Leave || row.status === AttendanceStatus.Sick).length;
    const alpha = all.filter((row) => row.status === AttendanceStatus.Alpha).length;
    return {
      total: mockEmployees.length,
      already,
      notYet,
      late,
      leave,
      alpha,
    };
  });

  const notYetRows = createMemo(() =>
    rows().filter((row) => row.employee.status === UserStatus.Active && row.clockIn === null),
  );
  const lateRows = createMemo(() =>
    rows().filter((row) => row.status === AttendanceStatus.Late),
  );
  const NOT_YET_PREVIEW = 5;
  const LATE_PREVIEW = 5;

  function openEmployee(employee: MockEmployee): void {
    setDetailEmployee(employee);
    setDetailOpen(true);
  }

  return (
    <div>
      <div class="page-header">
        <div>
          <h1 class="page-title">Dashboard</h1>
          <p class="page-subtitle">
            {mockCompany.name} · {dateLabel(todayStr)} · {activeEmployees.length} karyawan aktif
          </p>
        </div>
      </div>

      <div class="stats-grid">
        <motion.div
          class="stat-card"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.02 }}
          reducedMotion="user"
        >
          <div class="stat-label">
            <UsersIcon size={16} /> Total Karyawan
          </div>
          <div class="stat-value">{stats().total}</div>
        </motion.div>
        <motion.div
          class="stat-card"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.07 }}
          reducedMotion="user"
        >
          <div class="stat-label">
            <CheckCircleIcon size={16} /> Sudah Absen
          </div>
          <div class="stat-value">{stats().already}</div>
        </motion.div>
        <motion.div
          class="stat-card"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.12 }}
          reducedMotion="user"
        >
          <div class="stat-label">
            <ClockIcon size={16} /> Belum Absen
          </div>
          <div class="stat-value">{stats().notYet}</div>
        </motion.div>
        <motion.div
          class="stat-card"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.17 }}
          reducedMotion="user"
        >
          <div class="stat-label">
            <ClockIcon size={16} /> Terlambat
          </div>
          <div class="stat-value">{stats().late}</div>
        </motion.div>
        <motion.div
          class="stat-card"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.22 }}
          reducedMotion="user"
        >
          <div class="stat-label">
            <FileTextIcon size={16} /> Izin / Sakit
          </div>
          <div class="stat-value">{stats().leave}</div>
        </motion.div>
        <motion.div
          class="stat-card"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.27 }}
          reducedMotion="user"
        >
          <div class="stat-label">
            <CalendarIcon size={16} /> Alpha
          </div>
          <div class="stat-value">{stats().alpha}</div>
        </motion.div>
      </div>

      <div class="two-col">
        <section class="card">
          <h2 class="card-title">Belum Absen</h2>
          <Show
            when={notYetRows().length > 0}
            fallback={<EmptyState title="Semua sudah absen" body="Belum ada karyawan aktif yang belum absen hari ini." />}
          >
            <div class="people-list">
              <For each={notYetRows().slice(0, NOT_YET_PREVIEW)}>
                {(row) => (
                  <div class="people-row" onClick={() => openEmployee(row.employee)}>
                    <div class="avatar">{row.employee.name.charAt(0)}</div>
                    <div class="people-info">
                      <div class="people-name">{row.employee.name}</div>
                      <div class="people-meta">{row.employee.email}</div>
                    </div>
                    <Badge status={row.status} />
                  </div>
                )}
              </For>
              <Show when={notYetRows().length > NOT_YET_PREVIEW}>
                <button
                  type="button"
                  class="btn btn-ghost btn-sm"
                  onClick={() => navigate("/attendance/daily")}
                >
                  Lihat {notYetRows().length - NOT_YET_PREVIEW} karyawan lainnya →
                </button>
              </Show>
            </div>
          </Show>
        </section>

        <section class="card">
          <h2 class="card-title">Terlambat Hari Ini</h2>
          <Show
            when={lateRows().length > 0}
            fallback={<EmptyState title="Tidak ada yang terlambat" body="Semua karyawan hadir tepat waktu hari ini." />}
          >
            <div class="people-list">
              <For each={lateRows().slice(0, LATE_PREVIEW)}>
                {(row) => (
                  <div class="people-row" onClick={() => openEmployee(row.employee)}>
                    <div class="avatar">{row.employee.name.charAt(0)}</div>
                    <div class="people-info">
                      <div class="people-name">{row.employee.name}</div>
                      <div class="people-meta">
                        {row.clockIn ? `Clock-in ${row.clockIn} · ${row.note ?? ""}` : row.employee.email}
                      </div>
                    </div>
                    <Badge status={row.status} />
                  </div>
                )}
              </For>
              <Show when={lateRows().length > LATE_PREVIEW}>
                <button
                  type="button"
                  class="btn btn-ghost btn-sm"
                  onClick={() => navigate("/attendance/daily")}
                >
                  Lihat {lateRows().length - LATE_PREVIEW} karyawan lainnya →
                </button>
              </Show>
            </div>
          </Show>
        </section>
      </div>

      {employeeDetailModal(detailOpen, setDetailOpen, detailEmployee)}

      <button
        type="button"
        class="btn btn-ghost btn-sm mt-md"
        onClick={() => navigate("/attendance/daily")}
      >
        Lihat rekap harian lengkap →
      </button>
    </div>
  );
}
