import type { Message } from '../types';

/** Key used in the store's readReceipts map: one last-read timestamp per (user, order). */
export const readReceiptKey = (userId: string, orderId: string): string => `${userId}:${orderId}`;

/** Unread messages in one order's thread, from the other party's perspective of `userId`. */
export function unreadCountForOrder(
  messages: Message[],
  orderId: string,
  userId: string,
  readReceipts: Record<string, number>
): number {
  const lastRead = readReceipts[readReceiptKey(userId, orderId)] ?? 0;
  return messages.filter((m) => m.orderId === orderId && m.senderId !== userId && m.timestamp > lastRead).length;
}

/** Total unread messages across every order id supplied — e.g. for a nav badge. */
export function totalUnreadCount(
  messages: Message[],
  orderIds: string[],
  userId: string,
  readReceipts: Record<string, number>
): number {
  return orderIds.reduce((sum, id) => sum + unreadCountForOrder(messages, id, userId, readReceipts), 0);
}
