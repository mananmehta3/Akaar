import type { OrderStatus } from '../types';

/** Statuses between "seller accepted" and "delivered" — the seller's active job queue. */
export const ACTIVE_STATUSES: OrderStatus[] = ['accepted', 'printing', 'quality_check', 'dispatched'];

/** Short, unambiguous status-chip wording — used anywhere a status appears as a small
 *  badge (order lists, chat header, job cards). Distinct from ORDER_STEPS' longer
 *  stepper-row labels ("Seller accepted", "Ready for pickup / Dispatched", etc). */
export const STATUS_CHIP_LABEL: Record<OrderStatus, string> = {
  placed: 'Awaiting confirmation',
  accepted: 'Accepted',
  printing: 'Printing',
  quality_check: 'Quality check',
  dispatched: 'Ready',
  delivered: 'Delivered',
  declined: 'Declined',
};

/** Tailwind-ish dot colour per status, for the small "● Status" indicator rows. */
export const STATUS_DOT_CLASS: Record<OrderStatus, string> = {
  placed: 'bg-amber-500',
  accepted: 'bg-trust-500',
  printing: 'bg-brand-500',
  quality_check: 'bg-brand-500',
  dispatched: 'bg-brand-500',
  delivered: 'bg-trust-500',
  declined: 'bg-ink-400',
};
