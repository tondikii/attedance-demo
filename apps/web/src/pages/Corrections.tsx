/**
 * Koreksi Kehadiran (F-10, mock). List + detail modal with approve/reject.
 * Approving updates the day's attendance and records an audit trail
 * (mock; Fase 3 persists attendance_audits).
 */

import {
  CorrectionKind,
  CorrectionStatus,
  type CorrectionStatus as CorrectionStatusType,
} from "@attedance/shared";
import { For, Show, createMemo, createSignal } from "solid-js";
import { Badge } from "../components/Badge";
import { EmptyState } from "../components/EmptyState";
import { CloseIcon } from "../components/icons";
import { Pagination, normalizePageSize } from "../components/Pagination";
import { FadeIn } from "../components/motion";
import { showToast } from "../components/toast";
import { useQueryString } from "../lib/queryString";
import {
  dateLabel,
  mockCorrections,
  mockEmployees,
  type MockCorrection,
} from "../mock/data";

const PAGE_SIZE_DEFAULT = 8;

function employeeName(employeeId: string): string {
  return mockEmployees.find((employee) => employee.id === employeeId)?.name ?? "Karyawan";
}

const KIND_LABELS: Record<string, string> = {
  [CorrectionKind.ForgotIn]: "Lupa clock-in",
  [CorrectionKind.ForgotOut]: "Lupa clock-out",
  [CorrectionKind.GpsFail]: "GPS gagal",
  [CorrectionKind.WrongTime]: "Salah jam",
  [CorrectionKind.Other]: "Lainnya",
};

const FILTERS: { value: string; label: string }[] = [
  { value: "", label: "Semua" },
  { value: CorrectionStatus.Pending, label: "Menunggu" },
  { value: CorrectionStatus.Approved, label: "Disetujui" },
  { value: CorrectionStatus.Rejected, label: "Ditolak" },
];

export default function Corrections() {
  const qs = useQueryString();
  const [filter, setFilter] = createSignal(qs.get("status"));
  const [page, setPage] = createSignal(qs.getNumber("page", 1));
  const [pageSize, setPageSize] = createSignal(normalizePageSize(qs.getNumber("limit", PAGE_SIZE_DEFAULT)));
  const [selected, setSelected] = createSignal<MockCorrection | null>(null);
  const [note, setNote] = createSignal("");

  const all = createMemo(() => [...mockCorrections].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  const list = createMemo(() => {
    if (!filter()) return all();
    return all().filter((correction) => correction.status === filter());
  });

  const pageCount = createMemo(() => Math.max(1, Math.ceil(list().length / pageSize())));
  const safePage = createMemo(() => Math.min(Math.max(1, page()), pageCount()));
  const paged = createMemo(() => {
    const start = (safePage() - 1) * pageSize();
    return list().slice(start, start + pageSize());
  });

  function countFor(status: string): number {
    return status === "" ? all().length : all().filter((correction) => correction.status === status).length;
  }

  function applyQuery(nextPage: number, nextSize: number): void {
    setPage(nextPage);
    setPageSize(nextSize);
    qs.set({
      status: filter() || null,
      page: nextPage > 1 ? nextPage : null,
      limit: nextSize !== PAGE_SIZE_DEFAULT ? nextSize : null,
    });
  }

  function openDetail(correction: MockCorrection): void {
    setSelected(correction);
    setNote("");
  }

  function decide(action: "approve" | "reject"): void {
    const correction = selected();
    if (!correction) return;
    correction.status = action === "approve" ? CorrectionStatus.Approved : CorrectionStatus.Rejected;
    correction.approverNote = note().trim() || null;
    closeDetail();
    showToast(
      action === "approve"
        ? `Kehadiran ${employeeName(correction.employeeId)} diperbarui · audit trail disimpan.`
        : `Koreksi ${employeeName(correction.employeeId)} ditolak.`,
      action === "reject" ? { kind: "error" } : undefined,
    );
  }

  function closeDetail(): void {
    setSelected(null);
  }

  return (
    <FadeIn>
      <div class="page-header">
        <div>
          <h1 class="page-title">Koreksi Kehadiran</h1>
          <p class="page-subtitle">Tinjau pengajuan koreksi absen dari karyawan</p>
        </div>
      </div>

      <div class="toolbar mb-md">
        <For each={FILTERS}>
          {(option) => (
            <button
              type="button"
              classList={{ pill: true, "pill-active": filter() === option.value }}
              onClick={() => { setFilter(option.value); applyQuery(1, pageSize()); }}
            >
              {option.label}
              <span class="pill-count">{countFor(option.value)}</span>
            </button>
          )}
        </For>
      </div>

      <Show
        when={list().length > 0}
        fallback={
          <div class="card">
            <EmptyState title="Tidak ada pengajuan koreksi" body="Belum ada koreksi pada filter ini." />
          </div>
        }
      >
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Karyawan</th>
                <th>Jenis Koreksi</th>
                <th>Tanggal</th>
                <th>Alasan</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <For each={paged()}>
                {(correction) => (
                  <tr class="row-clickable" onClick={() => openDetail(correction)}>
                    <td>
                      <div style={{ display: "flex", "align-items": "center", gap: "var(--space-sm)" }}>
                        <div class="avatar" style={{ width: "30px", height: "30px", "font-size": "0.8rem" }}>
                          {employeeName(correction.employeeId).charAt(0)}
                        </div>
                        <span style={{ "font-weight": "600" }}>{employeeName(correction.employeeId)}</span>
                      </div>
                    </td>
                    <td>{KIND_LABELS[correction.kind] ?? correction.kind}</td>
                    <td>{dateLabel(correction.date)}</td>
                    <td style={{ "max-width": "280px", overflow: "hidden", "text-overflow": "ellipsis", "white-space": "nowrap" }}>
                      {correction.reason}
                    </td>
                    <td>
                      <Badge status={correction.status as CorrectionStatusType} />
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
          total={list().length}
          pageSize={pageSize()}
          onPageChange={(next) => applyQuery(next, pageSize())}
          onPageSizeChange={(nextSize) => applyQuery(1, nextSize)}
        />
      </Show>

      <Show when={selected()}>
        <div class="modal" role="dialog" aria-modal="true" aria-label="Detail pengajuan koreksi">
          <div class="backdrop" onClick={closeDetail} />
          <div class="modal-card">
            <div class="modal-header">
              <h2 class="modal-title">Detail Koreksi</h2>
              <button type="button" class="btn-icon" aria-label="Tutup" onClick={closeDetail}>
                <CloseIcon />
              </button>
            </div>

            <dl style={{ "font-size": "0.9rem", "display": "grid", "grid-template-columns": "auto 1fr", gap: "8px 16px", margin: 0 }}>
              <dt style={{ "font-weight": 600 }}>Karyawan</dt>
              <dd style={{ margin: 0 }}>{employeeName(selected()!.employeeId)}</dd>
              <dt style={{ "font-weight": 600 }}>Jenis koreksi</dt>
              <dd style={{ margin: 0 }}>{KIND_LABELS[selected()!.kind] ?? selected()!.kind}</dd>
              <dt style={{ "font-weight": 600 }}>Tanggal</dt>
              <dd style={{ margin: 0 }}>{dateLabel(selected()!.date)}</dd>
              <dt style={{ "font-weight": 600 }}>Alasan</dt>
              <dd style={{ margin: 0 }}>{selected()!.reason}</dd>
              <dt style={{ "font-weight": 600 }}>Status</dt>
              <dd style={{ margin: 0 }}>
                <Badge status={selected()!.status as CorrectionStatusType} />
              </dd>
              <Show when={selected()!.approverNote}>
                <dt style={{ "font-weight": 600 }}>Catatan admin</dt>
                <dd style={{ margin: 0 }}>{selected()!.approverNote}</dd>
              </Show>
            </dl>

            <Show when={selected()!.status === CorrectionStatus.Pending}>
              <div class="field mt-md">
                <label class="label" for="correction-note">Catatan (opsional)</label>
                <textarea
                  id="correction-note"
                  class="textarea"
                  placeholder="Catatan untuk karyawan…"
                  value={note()}
                  onInput={(e) => setNote(e.currentTarget.value)}
                />
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-danger" onClick={() => decide("reject")}>
                  Tolak
                </button>
                <button type="button" class="btn btn-primary" onClick={() => decide("approve")}>
                  Setujui
                </button>
              </div>
            </Show>
          </div>
        </div>
      </Show>
    </FadeIn>
  );
}
