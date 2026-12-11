import type { Order } from '@t2pr/shared';

/** Returns a new array, newest order first; the array passed in is not changed. */
export function sortOrdersNewestFirst(orders: readonly Order[]): Order[] {
  return [...orders].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

/** Formats an ISO date (createdAt) in a readable local form. */
export function formatOrderDate(iso: string, locale?: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));
}
