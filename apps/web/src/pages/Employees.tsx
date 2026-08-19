/**
 * Employees page (F-04, mock).
 * Table with badge status, search by name/email, invite modal (nama+email)
 * with validation, and toggle to deactivate an employee.
 */

import { UserStatus, type UserStatus as UserStatusType } from "@attedance/shared";
import { For, Show, createMemo, createSignal } from "solid-js";
import { Badge } from "../components/Badge";
import { EmptyState } from "../components/EmptyState";
import { CloseIcon, PlusIcon, SearchIcon } from "../components/icons";
import { Pagination, normalizePageSize } from "../components/Pagination";
import { FadeIn } from "../components/motion";
import { showToast } from "../components/toast";
import { useQueryString } from "../lib/queryString";
import { mockEmployees, type MockEmployee } from "../mock/data";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Employees() {
  const qs = useQueryString();
  const [query, setQuery] = createSignal(qs.get("q"));
  const [page, setPage] = createSignal(qs.getNumber("page", 1));
  const [pageSize, setPageSize] = createSignal(normalizePageSize(qs.getNumber("limit", 8), 8));
  const [inviteOpen, setInviteOpen] = createSignal(false);
  const [inviteName, setInviteName] = createSignal("");
  const [inviteEmail, setInviteEmail] = createSignal("");
  const [inviteError, setInviteError] = createSignal<string | null>(null);

  const filtered = createMemo(() => {
    const q = query().trim().toLowerCase();
    if (!q) return mockEmployees;
    return mockEmployees.filter(
      (employee) =>
        employee.name.toLowerCase().includes(q) || employee.email.toLowerCase().includes(q),
    );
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
    qs.set({ q: query().trim() || null, page: nextPage > 1 ? nextPage : null, limit: nextSize !== 8 ? nextSize : null });
  }

  function openInvite(): void {
    setInviteName("");
    setInviteEmail("");
    setInviteError(null);
    setInviteOpen(true);
  }

  function submitInvite(event: Event): void {
    event.preventDefault();
    const name = inviteName().trim();
    const email = inviteEmail().trim();

    if (name.length < 2) {
      setInviteError("Nama minimal 2 karakter");
      return;
    }
    if (!email) {
      setInviteError("Email wajib diisi");
      return;
    }
    if (!EMAIL_RE.test(email)) {
      setInviteError("Format email tidak valid");
      return;
    }
    const alreadyInvited = mockEmployees.some(
      (employee) => employee.email.toLowerCase() === email.toLowerCase(),
    );
    if (alreadyInvited) {
      setInviteError("Email sudah diundang di perusahaan ini");
      return;
    }

    // Mock: push to the local list and show as pending (2A.6).
    mockEmployees.push({
      id: `emp-${Date.now()}`,
      name,
      email,
      status: UserStatus.Pending,
      joinedAt: "",
    });
    setInviteOpen(false);
    showToast(`Undangan terkirim ke ${email}`);
  }

  function toggleStatus(employee: MockEmployee): void {
    if (employee.status === UserStatus.Active) {
      employee.status = UserStatus.Inactive;
      showToast(`${employee.name} dinonaktifkan`);
    } else if (employee.status === UserStatus.Inactive) {
      employee.status = UserStatus.Active;
      showToast(`${employee.name} diaktifkan kembali`);
    }
  }

  return (
    <FadeIn>
      <div class="page-header">
        <div>
          <h1 class="page-title">Karyawan</h1>
          <p class="page-subtitle">Kelola dan undang karyawan perusahaan Anda</p>
        </div>
        <button type="button" class="btn btn-primary" onClick={openInvite}>
          <PlusIcon size={16} />
          Undang Karyawan
        </button>
      </div>

      <div class="toolbar mb-md">
        <div style={{ position: "relative", "min-width": "min(320px, 100%)" }}>
          <span
            style={{
              position: "absolute",
              left: "10px",
              top: "50%",
              transform: "translateY(-50%)",
              display: "flex",
              color: "var(--color-muted-foreground)",
            }}
          >
            <SearchIcon size={16} />
          </span>
          <input
            class="input"
            type="search"
            placeholder="Cari nama atau email…"
            value={query()}
            onInput={(e) => { setQuery(e.currentTarget.value); applyQuery(1, pageSize()); }}
            style={{ "padding-left": "36px" }}
            aria-label="Cari karyawan"
          />
        </div>
      </div>

      <Show
        when={filtered().length > 0}
        fallback={
          <div class="card">
            <EmptyState title="Tidak ada karyawan" body="Coba ubah kata kunci pencarian atau undang karyawan baru." />
          </div>
        }
      >
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Nama</th>
                <th>Email</th>
                <th>Status</th>
                <th>Bergabung</th>
                <th style={{ "text-align": "right" }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              <For each={paged()}>
                {(employee) => (
                  <tr>
                    <td>
                      <div style={{ display: "flex", "align-items": "center", gap: "var(--space-sm)" }}>
                        <div class="avatar" style={{ width: "30px", height: "30px", "font-size": "0.8rem" }}>
                          {employee.name.charAt(0)}
                        </div>
                        <span style={{ "font-weight": "600" }}>{employee.name}</span>
                      </div>
                    </td>
                    <td>{employee.email}</td>
                    <td>
                      <Badge status={employee.status as UserStatusType} />
                    </td>
                    <td>{employee.joinedAt || "—"}</td>
                    <td style={{ "text-align": "right" }}>
                      <Show
                        when={employee.status !== UserStatus.Pending}
                        fallback={<span class="hint">Menunggu aktivasi</span>}
                      >
                        <button
                          type="button"
                          class="btn btn-ghost btn-sm"
                          onClick={() => toggleStatus(employee)}
                        >
                          {employee.status === UserStatus.Active ? "Nonaktifkan" : "Aktifkan"}
                        </button>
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
          total={filtered().length}
          pageSize={pageSize()}
          onPageChange={(next) => applyQuery(next, pageSize())}
          onPageSizeChange={(nextSize) => applyQuery(1, nextSize)}
        />
      </Show>

      <Show when={inviteOpen()}>
        <div class="modal" role="dialog" aria-modal="true" aria-label="Undang karyawan">
          <div class="backdrop" onClick={() => setInviteOpen(false)} />
          <div class="modal-card">
            <div class="modal-header">
              <h2 class="modal-title">Undang Karyawan</h2>
              <button type="button" class="btn-icon" aria-label="Tutup" onClick={() => setInviteOpen(false)}>
                <CloseIcon />
              </button>
            </div>
            <p class="hint mb-md">
              Karyawan akan menerima undangan lewat email dan muncul dengan status "Pending"
              sampai akunnya diaktifkan.
            </p>
            <form onSubmit={submitInvite} novalidate>
              <div class="field">
                <label class="label" for="invite-name">Nama</label>
                <input
                  id="invite-name"
                  class="input"
                  type="text"
                  placeholder="Nama lengkap karyawan"
                  value={inviteName()}
                  onInput={(e) => setInviteName(e.currentTarget.value)}
                />
              </div>
              <div class="field">
                <label class="label" for="invite-email">Email</label>
                <input
                  id="invite-email"
                  class="input"
                  type="email"
                  placeholder="karyawan@perusahaan.com"
                  value={inviteEmail()}
                  onInput={(e) => setInviteEmail(e.currentTarget.value)}
                  aria-invalid={inviteError() ? "true" : undefined}
                />
                <Show when={inviteError()}>
                  <span class="error-text">{inviteError()}</span>
                </Show>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-ghost" onClick={() => setInviteOpen(false)}>
                  Batal
                </button>
                <button type="submit" class="btn btn-primary">Kirim Undangan</button>
              </div>
            </form>
          </div>
        </div>
      </Show>
    </FadeIn>
  );
}
