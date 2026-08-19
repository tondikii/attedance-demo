/**
 * Date helpers shared across mobile screens.
 * Server truth in Fase 3 is Asia/Jakarta — these are display helpers only.
 */

export function pad2(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

export function formatDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function today(): string {
  return formatDate(new Date());
}
