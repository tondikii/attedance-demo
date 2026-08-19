/**
 * Pagination component (reusable, best-practice). Client-side paging.
 * Features:
 * - First/prev/next/last buttons
 * - Windowed page numbers (max ~7 visible, ellipsis gaps) — handles 1000+ pages
 * - Jump-to-page input for large page counts
 * - Page-size selector (normalized so the current value always matches an option)
 * - Page clamping when total shrinks (after filtering)
 */

import { For, Show, createMemo, createSignal } from "solid-js";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";
import { Select } from "./controls";

export const PAGE_SIZE_OPTIONS = [5, 10, 25, 50] as const;
export const DEFAULT_PAGE_SIZE = 10;

/** Normalize a raw page-size value (e.g. from query string) to a valid option. */
export function normalizePageSize(raw: number, fallback: number = DEFAULT_PAGE_SIZE): number {
  return (PAGE_SIZE_OPTIONS as readonly number[]).includes(raw) ? raw : fallback;
}

interface PaginationProps {
  page: number; // 1-based
  pageCount: number;
  total: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: readonly number[];
}

/**
 * Windowed page list: first, current±1, last, with ellipsis gaps.
 * Stable and compact even with thousands of pages.
 */
function pageItems(current: number, count: number): (number | "…")[] {
  if (count <= 7) {
    return Array.from({ length: count }, (_, index) => index + 1);
  }
  const items: (number | "…")[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(count - 1, current + 1);
  if (start > 2) items.push("…");
  for (let page = start; page <= end; page += 1) items.push(page);
  if (end < count - 1) items.push("…");
  items.push(count);
  return items;
}

export function Pagination(props: PaginationProps) {
  const [jump, setJump] = createSignal("");
  const safePage = createMemo(() => Math.min(Math.max(1, props.page), props.pageCount));
  const items = createMemo(() => pageItems(safePage(), props.pageCount));
  const rangeStart = createMemo(() => (props.total === 0 ? 0 : (safePage() - 1) * props.pageSize + 1));
  const rangeEnd = createMemo(() => Math.min(safePage() * props.pageSize, props.total));
  const options = () => props.pageSizeOptions ?? PAGE_SIZE_OPTIONS;

  function go(page: number): void {
    const clamped = Math.min(Math.max(1, page), props.pageCount);
    if (clamped === safePage()) return;
    props.onPageChange(clamped);
  }

  function submitJump(event: Event): void {
    event.preventDefault();
    const value = Number(jump());
    if (Number.isInteger(value) && value >= 1) {
      go(value);
    }
    setJump("");
  }

  return (
    <Show when={props.pageCount > 1 || props.total > 0}>
      <div class="pagination" role="navigation" aria-label="Navigasi halaman">
        <div class="pagination-left">
          <span class="pagination-range">
            Menampilkan {rangeStart()}–{rangeEnd()} dari {props.total}
          </span>
          <Show when={props.onPageSizeChange}>
            <label class="pagination-size-label">
              <span>Baris/halaman</span>
              <div style={{ "min-width": "92px" }}>
                <Select
                  value={String(props.pageSize)}
                  options={options().map((size) => ({ value: String(size), label: `${size}` }))}
                  onChange={(value) => props.onPageSizeChange?.(Number(value))}
                  aria-label="Ubah jumlah baris per halaman"
                />
              </div>
            </label>
          </Show>
        </div>

        <div class="pagination-controls">
          <button
            type="button"
            class="pagination-btn"
            aria-label="Halaman pertama"
            disabled={safePage() <= 1}
            onClick={() => go(1)}
          >
            <span class="pagination-first">«</span>
          </button>
          <button
            type="button"
            class="pagination-btn"
            aria-label="Halaman sebelumnya"
            disabled={safePage() <= 1}
            onClick={() => go(safePage() - 1)}
          >
            <ChevronLeftIcon size={16} />
          </button>

          <For each={items()}>
            {(item) =>
              item === "…" ? (
                <span class="pagination-ellipsis" aria-hidden="true">…</span>
              ) : (
                <button
                  type="button"
                  classList={{ "pagination-btn": true, "pagination-active": item === safePage() }}
                  aria-label={`Halaman ${item}`}
                  aria-current={item === safePage() ? "page" : undefined}
                  onClick={() => go(item as number)}
                >
                  {item}
                </button>
              )
            }
          </For>

          <button
            type="button"
            class="pagination-btn"
            aria-label="Halaman berikutnya"
            disabled={safePage() >= props.pageCount}
            onClick={() => go(safePage() + 1)}
          >
            <ChevronRightIcon size={16} />
          </button>
          <button
            type="button"
            class="pagination-btn"
            aria-label="Halaman terakhir"
            disabled={safePage() >= props.pageCount}
            onClick={() => go(props.pageCount)}
          >
            <span class="pagination-first">»</span>
          </button>

          <Show when={props.pageCount > 10}>
            <form class="pagination-jump" onSubmit={submitJump}>
              <input
                class="input input-sm"
                type="number"
                min={1}
                max={props.pageCount}
                placeholder="Hal…"
                value={jump()}
                onInput={(e) => setJump(e.currentTarget.value)}
                aria-label="Lompat ke halaman"
              />
            </form>
          </Show>
        </div>
      </div>
    </Show>
  );
}
