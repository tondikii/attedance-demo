/**
 * Rekap Bulanan (F-11, monthly). Per-employee summary consistent with the
 * daily mock (both derive from the same deterministic generator), month
 * filter + CSV export.
 */

import { For, Show, createMemo, createSignal } from "solid-js";
import { UserStatus } from "@attedance/shared";
import { Badge } from "../components/Badge";
import { Select } from "../components/controls";
import { EmptyState } from "../components/EmptyState";
import { DownloadIcon } from "../components/icons";
import { Pagination, normalizePageSize } from "../components/Pagination";
import { FadeIn } from "../components/motion";
import { exportCsv } from "../lib/csv";
import { useQueryString } from "../lib/queryString";
import {
  currentMonth,
  monthlySummaries,
  monthLabel,
  workdaysOfMonth,
  type MonthlySummary,
} from "../mock/data";

const PAGE_SIZE_DEFAULT = 8;

const MONTHS = Array.from({ length: 12 }, (_, index) => {
  const date = new Date();
  date.setDate(1);
  date.setMonth(date.getMonth() - index);
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  return `${date.getFullYear()}-${mm}`;
});

export default function Monthly() {
  const qs = useQueryString();
  const [month, setMonth] = createSignal(qs.get("month", currentMonth()));
  const [page, setPage] = createSignal(qs.getNumber("page", 1));
  const [pageSize, setPageSize] = createSignal(normalizePageSize(qs.getNumber("limit", PAGE_SIZE_DEFAULT)));

  const summaries = createMemo<MonthlySummary[]>(() => monthlySummaries(month()));
  const totalWorkdays = createMemo(() => workdaysOfMonth(month()).length);
  const pageCount = createMemo(() => Math.max(1, Math.ceil(summaries().length / pageSize())));
  const safePage = createMemo(() => Math.min(Math.max(1, page()), pageCount()));
  const paged = createMemo(() => {
    const start = (safePage() - 1) * pageSize();
    return summaries().slice(start, start + pageSize());
  });

  function applyQuery(nextPage: number, nextSize: number): void {
    setPage(nextPage);
    setPageSize(nextSize);
    qs.set({
      month: month() !== currentMonth() ? month() : null,
      page: nextPage > 1 ? nextPage : null,
      limit: nextSize !== PAGE_SIZE_DEFAULT ? nextSize : null,
    });
  }

  function exportMonthly(): void {
    exportCsv(
      `rekap-bulanan-${month()}.csv`,
      ["nama", "email", "hari kerja", "tepat waktu", "terlambat", "alpha", "izin", "sakit", "dikoreksi"],
      summaries().map((summary) => [
        summary.employee.name,
        summary.employee.email,
        String(summary.workdays),
        String(summary.onTime),
        String(summary.late),
        String(summary.alpha),
        String(summary.leave),
        String(summary.sick),
        String(summary.corrected),
      ]),
    );
  }

  return (
    <FadeIn>
      <div class="page-header">
        <div>
          <h1 class="page-title">Rekap Bulanan</h1>
          <p class="page-subtitle">{monthLabel(month())} · {totalWorkdays()} hari kerja</p>
        </div>
        <button type="button" class="btn btn-secondary" onClick={exportMonthly}>
          <DownloadIcon size={16} />
          Ekspor CSV
        </button>
      </div>

      <div class="toolbar mb-md">
        <div style={{ "min-width": "200px" }}>
          <Select
            value={month()}
            options={MONTHS.map((m) => ({ value: m, label: monthLabel(m) }))}
            onChange={(value) => { setMonth(value); applyQuery(1, pageSize()); }}
            aria-label="Filter bulan"
          />
        </div>
      </div>

      <Show
        when={summaries().length > 0}
        fallback={
          <div class="card">
            <EmptyState title="Belum ada rekap" body="Belum ada data kehadiran untuk bulan ini." />
          </div>
        }
      >
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Nama</th>
                <th>Email</th>
                <th>Hari Kerja</th>
                <th>Tepat Waktu</th>
                <th>Terlambat</th>
                <th>Alpha</th>
                <th>Izin</th>
                <th>Sakit</th>
                <th>Dikoreksi</th>
                <th>Ringkasan</th>
              </tr>
            </thead>
            <tbody>
              <For each={paged()}>
                {(summary) => (
                  <tr>
                    <td>
                      <div style={{ display: "flex", "align-items": "center", gap: "var(--space-sm)" }}>
                        <div class="avatar" style={{ width: "30px", height: "30px", "font-size": "0.8rem" }}>
                          {summary.employee.name.charAt(0)}
                        </div>
                        <span style={{ "font-weight": "600" }}>{summary.employee.name}</span>
                      </div>
                    </td>
                    <td>{summary.employee.email}</td>
                    <td>{summary.workdays}</td>
                    <td>{summary.onTime}</td>
                    <td>{summary.late}</td>
                    <td>{summary.alpha}</td>
                    <td>{summary.leave}</td>
                    <td>{summary.sick}</td>
                    <td>{summary.corrected}</td>
                    <td>
                      <Show
                        when={summary.alpha > 0}
                        fallback={<Badge status={UserStatus.Active} label="OK" />}
                      >
                        <span class="hint">{summary.alpha} hari tanpa absen</span>
                      </Show>
                    </td>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </div>
        <Pagination
          page={safePage()}
          pageCount={pageCount()}
          total={summaries().length}
          pageSize={pageSize()}
          onPageChange={(next) => applyQuery(next, pageSize())}
          onPageSizeChange={(nextSize) => applyQuery(1, nextSize)}
        />
      </Show>
    </FadeIn>
  );
}
