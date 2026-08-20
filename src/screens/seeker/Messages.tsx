import { useNavigate } from 'react-router-dom';
import { MessageCircle, ChevronRight } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import { findDesign } from '../../data/designs';
import { findPrinter } from '../../data/printers';
import { STATUS_CHIP_LABEL } from '../../lib/orders';
import { unreadCountForOrder } from '../../lib/chat';
import Badge from '../../components/ui/Badge';

export default function Messages() {
  const navigate = useNavigate();
  const currentUser = useAuthStore((s) => s.currentUser);
  const orders = useAppStore((s) => s.orders);
  const designs = useAppStore((s) => s.designs);
  const printers = useAppStore((s) => s.printers);
  const messages = useAppStore((s) => s.messages);
  const readReceipts = useAppStore((s) => s.readReceipts);

  const myOrders = orders
    .filter((o) => o.customerId === currentUser?.id)
    .sort((a, b) => {
      const aLast = messages.filter((m) => m.orderId === a.id).at(-1)?.timestamp ?? a.createdAt;
      const bLast = messages.filter((m) => m.orderId === b.id).at(-1)?.timestamp ?? b.createdAt;
      return bLast - aLast;
    });

  return (
    <div className="flex flex-1 flex-col pb-6">
      <header className="safe-top shrink-0 px-5 pb-2 pt-6">
        <h1 className="text-[22px] font-bold text-ink-950">Chat</h1>
        <p className="mt-0.5 text-[13px] text-ink-500">Message the seller printing your order.</p>
      </header>

      {myOrders.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-8 text-center">
          <MessageCircle size={30} className="text-ink-300" />
          <p className="text-[13px] text-ink-400">Place an order to start a conversation with a seller.</p>
        </div>
      ) : (
        <div className="mt-3 flex-1 space-y-2 px-5">
          {myOrders.map((order) => {
            const design = findDesign(designs, order.designId);
            const printer = findPrinter(printers, order.printerId);
            const last = messages.filter((m) => m.orderId === order.id).at(-1);
            const unread = currentUser ? unreadCountForOrder(messages, order.id, currentUser.id, readReceipts) : 0;
            if (!printer) return null;
            return (
              <button
                key={order.id}
                onClick={() => navigate(`/chat/${order.id}`)}
                className="flex w-full items-center gap-3 rounded-2xl border border-ink-200 bg-white p-3.5 text-left active:scale-[0.99]"
              >
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[13px] font-bold text-white"
                  style={{ backgroundColor: printer.avatarColor }}
                >
                  {printer.partnerName.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[13.5px] font-semibold text-ink-900">{printer.partnerName}</p>
                    <Badge tone={order.status === 'delivered' ? 'trust' : 'neutral'}>{STATUS_CHIP_LABEL[order.status]}</Badge>
                  </div>
                  <p className="truncate text-[12px] text-ink-500">{design.name}</p>
                  <p className={`truncate text-[11.5px] ${unread > 0 ? 'font-semibold text-ink-800' : 'text-ink-400'}`}>
                    {last ? `${last.senderRole === 'customer' ? 'You: ' : ''}${last.message}` : 'No messages yet'}
                  </p>
                </div>
                {unread > 0 ? (
                  <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-brand-500 px-1.5 text-[10.5px] font-bold text-white">
                    {unread}
                  </span>
                ) : (
                  <ChevronRight size={16} className="shrink-0 text-ink-300" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
