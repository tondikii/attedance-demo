/**
 * Kehadiran Harian (F-11, daily). Table per date with filters
 * (date / status / search) + CSV export via lib/csv.ts.
 */

import {
  AttendanceStatus,
  type AttendanceStatus as AttendanceStatusType,
} from "@attedance/shared";
import { For, Show, createMemo, createSignal } from "solid-js";
import { Badge } from "../components/Badge";
import { Select, DateInput } from "../components/controls";
import { EmptyState } from "../components/EmptyState";
import { DownloadIcon } from "../components/icons";
import { Pagination, normalizePageSize } from "../components/Pagination";
import { FadeIn } from "../components/motion";
import { exportCsv } from "../lib/csv";
import { useQueryString } from "../lib/queryString";
import {
  dailyRows,
  dateLabel,
  mockCompany,
  today,
  type DailyRow,
} from "../mock/data";

const PAGE_SIZE_DEFAULT = 10;

const STATUS_FILTERS: { value: string; label: string }[] = [
  { value: "", label: "Semua status" },
  { value: AttendanceStatus.OnTime, label: "Tepat Waktu" },
  { value: AttendanceStatus.Late, label: "Terlambat" },
  { value: AttendanceStatus.Alpha, label: "Alpha" },
  { value: AttendanceStatus.Leave, label: "Izin" },
  { value: AttendanceStatus.Sick, label: "Sakit" },
  { value: AttendanceStatus.Corrected, label: "Dikoreksi" },
];

function exportDaily(date: string, rows: DailyRow[]): void {
  exportCsv(
    `kehadiran-harian-${date}.csv`,
    ["tanggal", "nama", "email", "jam in", "jam out", "status", "keterangan"],
    rows.map((row) => [
      date,
      row.employee.name,
      row.employee.email,
      row.clockIn ?? "",
      row.clockOut ?? "",
      row.status,
      row.note ?? "",
    ]),
  );
}

export default function Daily() {
  const qs = useQueryString();
  const [date, setDate] = createSignal(qs.get("date", today()));
  const [statusFilter, setStatusFilter] = createSignal(qs.get("status"));
  const [query, setQuery] = createSignal(qs.get("q"));
  const [page, setPage] = createSignal(qs.getNumber("page", 1));
  const [pageSize, setPageSize] = createSignal(normalizePageSize(qs.getNumber("limit", PAGE_SIZE_DEFAULT)));

  const rows = createMemo<DailyRow[]>(() => dailyRows(date()));

  const filtered = createMemo(() => {
    const q = query().trim().toLowerCase();
    return rows().filter((row) => {
      const statusOk = !statusFilter() || row.status === statusFilter();
      const searchOk =
        !q ||
        row.employee.name.toLowerCase().includes(q) ||
        row.employee.email.toLowerCase().includes(q);
      return statusOk && searchOk;
    });
  });

  const pageCount = createMemo(() => Math.max(1, Math.ceil(filtered().length / pageSize())));
  const safePage = createMemo(() => Math.min(Math.max(1, page()), pageCount()));
  const paged = createMemo(() => {
    const start = (safePage() - 1) * pageSize();
    return filtered().slice(start, start + pageSize());
  });

  function applyQuery(nextPage: number, nextSize: number): void {
    setPage(nextPage);
    setPageSize(nextSize);
    qs.set({
      date: date() !== today() ? date() : null,
      status: statusFilter() || null,
      q: query().trim() || null,
      page: nextPage > 1 ? nextPage : null,
      limit: nextSize !== PAGE_SIZE_DEFAULT ? nextSize : null,
    });
  }

  return (
    <FadeIn>
      <div class="page-header">
        <div>
          <h1 class="page-title">Kehadiran Harian</h1>
          <p class="page-subtitle">{dateLabel(date())} · Jadwal {mockCompany.scheduleIn}–{mockCompany.scheduleOut}</p>
        </div>
        <button
          type="button"
          class="btn btn-secondary"
          onClick={() => exportDaily(date(), filtered())}
        >
          <DownloadIcon size={16} />
          Ekspor CSV
        </button>
      </div>

      <div class="toolbar mb-md">
        <div style={{ "min-width": "160px" }}>
          <DateInput
            value={date()}
            onChange={(value) => { setDate(value || today()); applyQuery(1, pageSize()); }}
            aria-label="Filter tanggal"
          />
        </div>
        <div style={{ "min-width": "160px" }}>
          <Select
            value={statusFilter()}
            options={STATUS_FILTERS}
            onChange={(value) => { setStatusFilter(value); applyQuery(1, pageSize()); }}
            aria-label="Filter status"
          />
        </div>
        <div style={{ position: "relative", "flex": "1", "min-width": "200px" }}>
          <input
            class="input"
            type="search"
            placeholder="Cari nama atau email…"
            value={query()}
            onInput={(e) => { setQuery(e.currentTarget.value); applyQuery(1, pageSize()); }}
            aria-label="Cari karyawan"
          />
        </div>
      </div>

      <Show
        when={filtered().length > 0}
        fallback={
          <div class="card">
            <EmptyState title="Tidak ada data" body="Tidak ada kehadiran yang cocok dengan filter saat ini." />
          </div>
        }
      >
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Nama</th>
                <th>Email</th>
                <th>Jam Masuk</th>
                <th>Jam Pulang</th>
                <th>Status</th>
                <th>Keterangan</th>
              </tr>
            </thead>
            <tbody>
              <For each={paged()}>
                {(row) => (
                  <tr>
                    <td>
                      <div style={{ display: "flex", "align-items": "center", gap: "var(--space-sm)" }}>
                        <div class="avatar" style={{ width: "30px", height: "30px", "font-size": "0.8rem" }}>
                          {row.employee.name.charAt(0)}
                        </div>
                        <span style={{ "font-weight": "600" }}>{row.employee.name}</span>
                      </div>
                    </td>
                    <td>{row.employee.email}</td>
                    <td>{row.clockIn ?? "—"}</td>
                    <td>{row.clockOut ?? "—"}</td>
                    <td>
                      <Badge status={row.status as AttendanceStatusType} />
                    </td>
                    <td style={{ "font-size": "0.82rem", color: "var(--color-muted-foreground)" }}>
                      {row.note ?? "—"}
                    </td>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </div>
        <p class="hint mt-sm">
          {filtered().length} baris · status "Pending/Nonaktif" menandakan karyawan belum bisa absen.
        </p>
        <Pagination
          page={safePage()}
          pageCount={pageCount()}
          total={filtered().length}
          pageSize={pageSize()}
          onPageChange={(next) => applyQuery(next, pageSize())}
          onPageSizeChange={(nextSize) => applyQuery(1, nextSize)}
        />
      </Show>
    </FadeIn>
  );
}
