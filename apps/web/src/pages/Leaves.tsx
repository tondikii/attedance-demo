/**
 * Izin & Sakit (F-09, mock). List with filter pending/approved/rejected,
 * detail modal with approve/reject + note.
 */

import {
  LeaveStatus,
  LeaveType,
  type LeaveStatus as LeaveStatusType,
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
  mockEmployees,
  mockLeaves,
  type MockLeave,
} from "../mock/data";

const PAGE_SIZE_DEFAULT = 8;

function employeeName(employeeId: string): string {
  return mockEmployees.find((employee) => employee.id === employeeId)?.name ?? "Karyawan";
}

const FILTERS: { value: string; label: string }[] = [
  { value: "", label: "Semua" },
  { value: LeaveStatus.Pending, label: "Menunggu" },
  { value: LeaveStatus.Approved, label: "Disetujui" },
  { value: LeaveStatus.Rejected, label: "Ditolak" },
];

export default function Leaves() {
  const qs = useQueryString();
  const [filter, setFilter] = createSignal(qs.get("status"));
  const [page, setPage] = createSignal(qs.getNumber("page", 1));
  const [pageSize, setPageSize] = createSignal(normalizePageSize(qs.getNumber("limit", PAGE_SIZE_DEFAULT)));
  const [selected, setSelected] = createSignal<MockLeave | null>(null);
  const [note, setNote] = createSignal("");

  const all = createMemo(() => [...mockLeaves].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  const list = createMemo(() => {
    if (!filter()) return all();
    return all().filter((leave) => leave.status === filter());
  });

  const pageCount = createMemo(() => Math.max(1, Math.ceil(list().length / pageSize())));
  const safePage = createMemo(() => Math.min(Math.max(1, page()), pageCount()));
  const paged = createMemo(() => {
    const start = (safePage() - 1) * pageSize();
    return list().slice(start, start + pageSize());
  });

  function countFor(status: string): number {
    return status === "" ? all().length : all().filter((leave) => leave.status === status).length;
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

  function openDetail(leave: MockLeave): void {
    setSelected(leave);
    setNote("");
  }

  function closeDetail(): void {
    setSelected(null);
  }

  function decide(action: "approve" | "reject"): void {
    const leave = selected();
    if (!leave) return;
    leave.status = action === "approve" ? LeaveStatus.Approved : LeaveStatus.Rejected;
    leave.approverNote = note().trim() || null;
    closeDetail();
    showToast(
      action === "approve"
        ? `Izin ${employeeName(leave.employeeId)} disetujui. Rekap kehadiran diperbarui.`
        : `Izin ${employeeName(leave.employeeId)} ditolak.`,
      action === "reject" ? { kind: "error" } : undefined,
    );
  }

  return (
    <FadeIn>
      <div class="page-header">
        <div>
          <h1 class="page-title">Izin &amp; Sakit</h1>
          <p class="page-subtitle">Tinjau dan setujui pengajuan izin karyawan</p>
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
            <EmptyState title="Tidak ada pengajuan" body="Belum ada pengajuan izin atau sakit pada filter ini." />
          </div>
        }
      >
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Karyawan</th>
                <th>Jenis</th>
                <th>Tanggal</th>
                <th>Alasan</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <For each={paged()}>
                {(leave) => (
                  <tr class="row-clickable" onClick={() => openDetail(leave)}>
                    <td>
                      <div style={{ display: "flex", "align-items": "center", gap: "var(--space-sm)" }}>
                        <div class="avatar" style={{ width: "30px", height: "30px", "font-size": "0.8rem" }}>
                          {employeeName(leave.employeeId).charAt(0)}
                        </div>
                        <span style={{ "font-weight": "600" }}>{employeeName(leave.employeeId)}</span>
                      </div>
                    </td>
                    <td>{leave.type === LeaveType.Sick ? "Sakit" : "Izin"}</td>
                    <td>
                      {dateLabel(leave.startDate)}
                      {leave.endDate !== leave.startDate ? ` – ${dateLabel(leave.endDate)}` : ""}
                    </td>
                    <td style={{ "max-width": "280px", overflow: "hidden", "text-overflow": "ellipsis", "white-space": "nowrap" }}>
                      {leave.reason}
                    </td>
                    <td>
                      <Badge status={leave.status as LeaveStatusType} />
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
        <div class="modal" role="dialog" aria-modal="true" aria-label="Detail pengajuan izin">
          <div class="backdrop" onClick={closeDetail} />
          <div class="modal-card">
            <div class="modal-header">
              <h2 class="modal-title">Detail Pengajuan Izin</h2>
              <button type="button" class="btn-icon" aria-label="Tutup" onClick={closeDetail}>
                <CloseIcon />
              </button>
            </div>

            <dl style={{ "font-size": "0.9rem", "display": "grid", "grid-template-columns": "auto 1fr", gap: "8px 16px", margin: 0 }}>
              <dt style={{ "font-weight": 600 }}>Karyawan</dt>
              <dd style={{ margin: 0 }}>{employeeName(selected()!.employeeId)}</dd>
              <dt style={{ "font-weight": 600 }}>Jenis</dt>
              <dd style={{ margin: 0 }}>{selected()!.type === LeaveType.Sick ? "Sakit" : "Izin"}</dd>
              <dt style={{ "font-weight": 600 }}>Tanggal</dt>
              <dd style={{ margin: 0 }}>
                {dateLabel(selected()!.startDate)}
                {selected()!.endDate !== selected()!.startDate ? ` – ${dateLabel(selected()!.endDate)}` : ""}
              </dd>
              <dt style={{ "font-weight": 600 }}>Alasan</dt>
              <dd style={{ margin: 0 }}>{selected()!.reason}</dd>
              <dt style={{ "font-weight": 600 }}>Status</dt>
              <dd style={{ margin: 0 }}>
                <Badge status={selected()!.status as LeaveStatusType} />
              </dd>
              <Show when={selected()!.approverNote}>
                <dt style={{ "font-weight": 600 }}>Catatan admin</dt>
                <dd style={{ margin: 0 }}>{selected()!.approverNote}</dd>
              </Show>
            </dl>

            <Show when={selected()!.status === LeaveStatus.Pending}>
              <div class="field mt-md">
                <label class="label" for="leave-note">Catatan (opsional)</label>
                <textarea
                  id="leave-note"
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
