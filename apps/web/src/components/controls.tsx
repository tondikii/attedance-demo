/**
 * Custom styled form controls (replace native selects/datepickers which look
 * unstyled/jadul). Design: flat teal, consistent with MASTER.md, animated
 * open/close, keyboard + click-outside handling.
 *
 * - Select: custom dropdown (button + panel) with fade/slide animation
 * - DateInput: custom text input with calendar popover (month grid)
 */

import { For, Show, createEffect, createSignal, onCleanup, onMount } from "solid-js";
import { CalendarIcon, CheckIcon, ChevronDownIcon } from "./icons";

/* ------------------------------------------------------------------ */
/* Select                                                              */
/* ------------------------------------------------------------------ */

interface SelectOption {
  value: string;
  label: string;
}

export function Select(props: {
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  label?: string;
  "aria-label"?: string;
  class?: string;
}) {
  const [open, setOpen] = createSignal(false);
  const [leaving, setLeaving] = createSignal(false);
  let rootRef: HTMLDivElement | undefined;
  let panelRef: HTMLDivElement | undefined;

  const selectedLabel = () => props.options.find((o) => o.value === props.value)?.label ?? props.value;

  function close(animate = true): void {
    if (!animate) {
      setOpen(false);
      return;
    }
    setLeaving(true);
    window.setTimeout(() => {
      setOpen(false);
      setLeaving(false);
    }, 140);
  }

  function toggle(): void {
    if (open()) close();
    else setOpen(true);
  }

  function pick(value: string): void {
    props.onChange(value);
    close();
  }

  onMount(() => {
    function onDocClick(event: MouseEvent): void {
      if (rootRef && !rootRef.contains(event.target as Node)) close();
    }
    function onKey(event: KeyboardEvent): void {
      if (event.key === "Escape") close();
    }
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKey);
    onCleanup(() => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKey);
    });
  });

  return (
    <div class="custom-select" ref={rootRef}>
      <button
        type="button"
        class="custom-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open()}
        aria-label={props["aria-label"] ?? props.label}
        onClick={toggle}
      >
        <span class="custom-select-value">{selectedLabel()}</span>
        <span classList={{ "custom-select-chevron": true, "custom-select-chevron-open": open() }}>
          <ChevronDownIcon size={16} />
        </span>
      </button>
      <Show when={open()}>
        <div
          ref={panelRef}
          role="listbox"
          classList={{ "custom-select-panel": true, "custom-select-panel-leave": leaving() }}
        >
          <For each={props.options}>
            {(option) => (
              <button
                type="button"
                role="option"
                aria-selected={option.value === props.value}
                classList={{ "custom-select-option": true, "custom-select-option-active": option.value === props.value }}
                onClick={() => pick(option.value)}
              >
                <span>{option.label}</span>
                <Show when={option.value === props.value}>
                  <CheckIcon size={15} />
                </Show>
              </button>
            )}
          </For>
        </div>
      </Show>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* DateInput (calendar popover)                                        */
/* ------------------------------------------------------------------ */

function parseDate(value: string): { year: number; month: number; day: number } | null {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;
  return { year, month, day };
}

function formatDate(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function DateInput(props: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  "aria-label"?: string;
}) {
  const [open, setOpen] = createSignal(false);
  const [leaving, setLeaving] = createSignal(false);
  const [text, setText] = createSignal(props.value);
  const [error, setError] = createSignal(false);
  const [viewYear, setViewYear] = createSignal(2026);
  const [viewMonth, setViewMonth] = createSignal(1); // 1-12
  let rootRef: HTMLDivElement | undefined;

  const parsed = () => parseDate(props.value);

  createEffect(() => {
    const p = parsed();
    if (p) {
      setViewYear(p.year);
      setViewMonth(p.month);
    }
  });

  /** Grid of days for the viewed month (Mon-first), with blanks. */
  const days = () => {
    const year = viewYear();
    const month = viewMonth();
    const first = new Date(year, month - 1, 1);
    const startOffset = (first.getDay() + 6) % 7; // Monday=0
    const daysInMonth = new Date(year, month, 0).getDate();
    const cells: (number | null)[] = [];
    for (let i = 0; i < startOffset; i += 1) cells.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);
    return cells;
  };

  const isToday = (d: number) => {
    const now = new Date();
    return now.getFullYear() === viewYear() && now.getMonth() + 1 === viewMonth() && now.getDate() === d;
  };

  const isSelected = (d: number) => {
    const p = parsed();
    return !!p && p.year === viewYear() && p.month === viewMonth() && p.day === d;
  };

  function close(animate = true): void {
    if (!animate) {
      setOpen(false);
      return;
    }
    setLeaving(true);
    window.setTimeout(() => {
      setOpen(false);
      setLeaving(false);
    }, 140);
  }

  function commit(value: string): void {
    setText(value);
    setError(false);
    props.onChange(value);
    close();
  }

  function commitText(): void {
    const p = parseDate(text());
    if (p && p.day >= 1 && p.day <= new Date(p.year, p.month, 0).getDate()) {
      commit(formatDate(p.year, p.month, p.day));
    } else {
      setError(true);
    }
  }

  function prevMonth(): void {
    if (viewMonth() === 1) {
      setViewMonth(12);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function nextMonth(): void {
    if (viewMonth() === 12) {
      setViewMonth(1);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  onMount(() => {
    function onDocClick(event: MouseEvent): void {
      if (rootRef && !rootRef.contains(event.target as Node)) close();
    }
    document.addEventListener("click", onDocClick);
    onCleanup(() => document.removeEventListener("click", onDocClick));
  });

  const monthNames = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
  ];
  const dayNames = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

  return (
    <div class="custom-date" ref={rootRef}>
      <div classList={{ "custom-date-input": true, "custom-date-input-error": error() }}>
        <CalendarIcon size={16} />
        <input
          type="text"
          inputmode="numeric"
          placeholder="YYYY-MM-DD"
          value={text()}
          onInput={(e) => { setText(e.currentTarget.value); setError(false); }}
          onKeyDown={(e) => { if (e.key === "Enter") commitText(); if (e.key === "Escape") close(); }}
          aria-label={props["aria-label"] ?? props.label}
        />
        <button
          type="button"
          class="custom-date-open"
          aria-label="Buka kalender"
          onClick={() => (open() ? close() : setOpen(true))}
        >
          <ChevronDownIcon size={15} />
        </button>
      </div>
      {error() && <span class="error-text">Format tanggal tidak valid (YYYY-MM-DD)</span>}

      <Show when={open()}>
        <div classList={{ "custom-date-panel": true, "custom-date-panel-leave": leaving() }}>
          <div class="custom-date-header">
            <button type="button" class="custom-date-nav" aria-label="Bulan sebelumnya" onClick={prevMonth}>‹</button>
            <span class="custom-date-month">{monthNames[viewMonth() - 1]} {viewYear()}</span>
            <button type="button" class="custom-date-nav" aria-label="Bulan berikutnya" onClick={nextMonth}>›</button>
          </div>
          <div class="custom-date-week">
            <For each={dayNames}>{(d) => <span>{d}</span>}</For>
          </div>
          <div class="custom-date-grid">
            <For each={days()}>
              {(d) =>
                d === null ? (
                  <span />
                ) : (
                  <button
                    type="button"
                    classList={{
                      "custom-date-day": true,
                      "custom-date-day-today": isToday(d),
                      "custom-date-day-selected": isSelected(d),
                    }}
                    onClick={() => commit(formatDate(viewYear(), viewMonth(), d))}
                  >
                    {d}
                  </button>
                )
              }
            </For>
          </div>
          <div class="custom-date-footer">
            <button type="button" class="btn btn-ghost btn-sm" onClick={() => commit("")}>Hapus</button>
            <span class="hint">Klik tanggal untuk memilih</span>
          </div>
        </div>
      </Show>
    </div>
  );
}
