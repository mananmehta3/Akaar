import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Send, ChevronRight, Zap, X } from 'lucide-react';
import FlowHeader from '../../components/layout/FlowHeader';
import Badge from '../../components/ui/Badge';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import { findDesign } from '../../data/designs';
import { findPrinter } from '../../data/printers';
import { formatINR, formatDateTime } from '../../lib/format';
import { STATUS_CHIP_LABEL } from '../../lib/orders';

const CUSTOMER_QUICK_REPLIES = [
  'Hi! Can you print this in black?',
  'Perfect. Please go ahead.',
  'Can you have it ready sooner?',
  'Thank you!',
];

const SELLER_QUICK_REPLIES = [
  'Yes, I can do that.',
  "I'll have it ready tomorrow.",
  'I need clarification on the design.',
  'Printing has started.',
];

export default function Chat() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const currentUser = useAuthStore((s) => s.currentUser);
  const order = useAppStore((s) => s.orders.find((o) => o.id === orderId));
  const designs = useAppStore((s) => s.designs);
  const printers = useAppStore((s) => s.printers);
  const messages = useAppStore((s) => s.messages).filter((m) => m.orderId === orderId);
  const sendMessage = useAppStore((s) => s.sendMessage);
  const markThreadRead = useAppStore((s) => s.markThreadRead);
  const [draft, setDraft] = useState('');
  const [showQuickReplies, setShowQuickReplies] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages.length]);

  // Marks everything up to "now" read for this user+order whenever they're viewing
  // this thread — including the moment they open it and whenever a new message
  // lands while they're still here.
  useEffect(() => {
    if (!currentUser || !orderId) return;
    markThreadRead(currentUser.id, orderId);
  }, [currentUser, orderId, messages.length, markThreadRead]);

  if (!order || !currentUser) {
    return (
      <div className="flex flex-1 flex-col">
        <FlowHeader title="Chat" />
        <p className="p-6 text-center text-[13px] text-ink-500">Conversation not found.</p>
      </div>
    );
  }

  const design = findDesign(designs, order.designId);
  const printer = findPrinter(printers, order.printerId);
  const isCustomer = currentUser.role === 'customer';
  const counterpartName = isCustomer ? printer?.partnerName ?? 'Seller' : order.customerName;
  const quickReplies = isCustomer ? CUSTOMER_QUICK_REPLIES : SELLER_QUICK_REPLIES;
  const orderDetailPath = isCustomer ? `/order/${order.id}` : `/partner/jobs/${order.id}`;

  const handleSend = (text: string) => {
    if (!text.trim()) return;
    sendMessage(order.id, text);
    setDraft('');
    setShowQuickReplies(false);
  };

  return (
    <div className="flex flex-1 flex-col">
      <FlowHeader title={`Chat with ${counterpartName}`} onBack={() => navigate(-1)} />

      <button
        onClick={() => navigate(orderDetailPath)}
        className="flex shrink-0 items-center justify-between border-b border-ink-200 bg-ink-50 px-4 py-3 text-left active:opacity-80"
      >
        <div className="min-w-0">
          <p className="truncate text-[11.5px] text-ink-500">Order #{order.id}</p>
          <p className="truncate text-[13.5px] font-semibold text-ink-900">{design.name}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Badge tone={order.status === 'delivered' ? 'trust' : 'brand'}>{STATUS_CHIP_LABEL[order.status]}</Badge>
          <span className="text-[13.5px] font-bold text-ink-900">{formatINR(order.pricing.customerPrice)}</span>
          <span className="flex items-center text-[11px] font-medium text-ink-500">
            View Order <ChevronRight size={13} />
          </span>
        </div>
      </button>

      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {messages.length === 0 && (
          <p className="pt-10 text-center text-[13px] text-ink-400">Say hello to get things moving 👋</p>
        )}
        {messages.map((m) => {
          const mine = m.senderId === currentUser.id;
          return (
            <div key={m.id} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
              <div
                className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                  mine ? 'bg-brand-500 text-white' : 'bg-ink-100 text-ink-800'
                }`}
              >
                {m.message}
              </div>
              <span className="mt-1 px-1 text-[10.5px] text-ink-400">
                {mine ? 'You' : m.senderName} · {formatDateTime(m.timestamp)}
              </span>
            </div>
          );
        })}
      </div>

      {showQuickReplies && (
        <div className="flex shrink-0 flex-wrap gap-2 border-t border-ink-200 bg-ink-50 px-4 py-3">
          {quickReplies.map((text) => (
            <button
              key={text}
              onClick={() => handleSend(text)}
              className="rounded-full border border-ink-200 bg-white px-3 py-1.5 text-[12px] font-medium text-ink-700 active:scale-[0.97]"
            >
              {text}
            </button>
          ))}
        </div>
      )}

      <div className="safe-bottom flex shrink-0 items-center gap-2 border-t border-ink-200 px-4 py-3">
        <button
          onClick={() => setShowQuickReplies((v) => !v)}
          aria-label="Quick Reply"
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full active:scale-95 ${
            showQuickReplies ? 'bg-ink-950 text-white' : 'bg-ink-100 text-ink-600'
          }`}
        >
          {showQuickReplies ? <X size={16} /> : <Zap size={16} />}
        </button>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSend(draft);
          }}
          placeholder={`Message ${counterpartName}…`}
          className="h-10 flex-1 rounded-full border border-ink-200 bg-white px-4 text-[13px] outline-none focus:border-brand-400"
        />
        <button
          onClick={() => handleSend(draft)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white active:scale-95"
          aria-label="Send"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}
