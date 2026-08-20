import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  PrintConfig,
  Order,
  FulfillmentMethod,
  OrderStatus,
  Design,
  Printer,
  Message,
} from '../types';
import { DESIGNS, DEMO_DESIGN_ID } from '../data/designs';
import { PRINTERS, DEMO_SELLER_PRINTER_ID } from '../data/printers';
import { DEMO_SELLER } from '../data/demoAccounts';
import { useAuthStore } from './useAuthStore';
import { calculatePrice } from '../lib/pricing';
import { ORDER_STEPS } from '../types';

export const RECOMMENDED_CONFIG: Omit<PrintConfig, 'designId'> = {
  material: 'PLA',
  quality: 'Standard',
  infill: 20,
  color: '#1E1B15',
  colorName: 'Black',
  quantity: 1,
};

const defaultConfig = (designId: string): PrintConfig => ({
  designId,
  ...RECOMMENDED_CONFIG,
});

// ---------------------------------------------------------------------------
// Seed order + chat history for the demo seller, so the dashboard/earnings/
// chat screens feel real on first load. Every number below comes from
// calculatePrice() using the seller's own real pricing config and a real
// bundled STL design — nothing here is a fabricated figure.
// ---------------------------------------------------------------------------

const sellerPrinter = PRINTERS.find((p) => p.id === DEMO_SELLER_PRINTER_ID)!;
const findSeedDesign = (id: string) => DESIGNS.find((d) => d.id === id)!;

function buildSeedOrder(params: {
  id: string;
  designId: string;
  customerId: string;
  customerName: string;
  config: Omit<PrintConfig, 'designId'>;
  status: OrderStatus;
  daysAgo: number;
}): Order {
  const design = findSeedDesign(params.designId);
  const configuration: PrintConfig = { designId: params.designId, ...params.config };
  const pricing = calculatePrice(design, sellerPrinter, configuration, 'delivery');
  const createdAt = Date.now() - params.daysAgo * 24 * 60 * 60 * 1000;
  return {
    id: params.id,
    customerId: params.customerId,
    customerName: params.customerName,
    sellerId: sellerPrinter.sellerId,
    designId: params.designId,
    printerId: sellerPrinter.id,
    configuration,
    fulfillment: 'delivery',
    pricing,
    status: params.status,
    createdAt,
    statusUpdatedAt: createdAt,
    estimatedDeliveryLabel: params.status === 'delivered' ? 'Delivered' : 'Tomorrow by 6 PM',
  };
}

const SEED_ORDERS: Order[] = [
  buildSeedOrder({
    id: 'AK-SEED-1001',
    designId: 'phone-stand',
    customerId: 'cust-rahul',
    customerName: 'Rahul',
    config: { material: 'PLA', quality: 'Standard', infill: 20, color: '#1E1B15', colorName: 'Black', quantity: 1 },
    status: 'delivered',
    daysAgo: 6,
  }),
  buildSeedOrder({
    id: 'AK-SEED-1002',
    designId: 'mechanical-gear',
    customerId: 'cust-neha',
    customerName: 'Neha',
    config: { material: 'PLA', quality: 'Standard', infill: 30, color: '#7A6F5F', colorName: 'Grey', quantity: 2 },
    status: 'delivered',
    daysAgo: 10,
  }),
  buildSeedOrder({
    id: 'AK-SEED-1003',
    designId: 'mounting-bracket',
    customerId: 'cust-karan',
    customerName: 'Karan',
    config: { material: 'PETG', quality: 'Standard', infill: 20, color: '#1E1B15', colorName: 'Black', quantity: 1 },
    status: 'printing',
    daysAgo: 1,
  }),
];

function minsAgo(mins: number) {
  return Date.now() - mins * 60 * 1000;
}

const SEED_MESSAGES: Message[] = [
  {
    id: 'm1',
    orderId: 'AK-SEED-1001',
    senderId: 'cust-rahul',
    senderRole: 'customer',
    senderName: 'Rahul',
    message: 'Hi, can you print this in black?',
    timestamp: minsAgo(8 * 60 + 12),
  },
  {
    id: 'm2',
    orderId: 'AK-SEED-1001',
    senderId: DEMO_SELLER.id,
    senderRole: 'seller',
    senderName: "Arjun's Maker Lab",
    message: 'Yes, black PLA is available.',
    timestamp: minsAgo(8 * 60 + 10),
  },
  {
    id: 'm3',
    orderId: 'AK-SEED-1001',
    senderId: 'cust-rahul',
    senderRole: 'customer',
    senderName: 'Rahul',
    message: 'Great. Will the print be ready tomorrow?',
    timestamp: minsAgo(8 * 60 + 9),
  },
  {
    id: 'm4',
    orderId: 'AK-SEED-1001',
    senderId: DEMO_SELLER.id,
    senderRole: 'seller',
    senderName: "Arjun's Maker Lab",
    message: 'Yes, I can have it ready by 5 PM.',
    timestamp: minsAgo(8 * 60 + 8),
  },
  {
    id: 'm5',
    orderId: 'AK-SEED-1001',
    senderId: 'cust-rahul',
    senderRole: 'customer',
    senderName: 'Rahul',
    message: 'Perfect, thank you!',
    timestamp: minsAgo(8 * 60 + 7),
  },
  {
    id: 'm6',
    orderId: 'AK-SEED-1003',
    senderId: 'cust-karan',
    senderRole: 'customer',
    senderName: 'Karan',
    message: 'Any update on my bracket print?',
    timestamp: minsAgo(35),
  },
];

const STATUS_ORDER: OrderStatus[] = ORDER_STEPS.map((s) => s.key);

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

interface AppState {
  // catalogue (mutable so seller edits + customer uploads flow everywhere)
  designs: Design[];
  printers: Printer[];
  addDesign: (design: Design) => void;
  renameDesign: (designId: string, name: string) => void;
  deleteDesign: (designId: string) => void;
  updatePrinter: (printerId: string, partial: Partial<Printer>) => void;
  addPrinter: (printer: Printer) => void;

  // customer print-configuration flow
  currentDesignId: string;
  config: PrintConfig;
  selectedPrinterId: string | null;
  fulfillment: FulfillmentMethod;
  setDesign: (designId: string) => void;
  updateConfig: (partial: Partial<PrintConfig>) => void;
  applyRecommendedConfig: () => void;
  selectPrinter: (printerId: string) => void;
  setFulfillment: (method: FulfillmentMethod) => void;
  resetSeekerFlow: () => void;

  // orders (also doubles as the seller's job queue)
  orders: Order[];
  placeOrder: () => string;
  advanceOrderStatus: (orderId: string) => void;
  acceptOrder: (orderId: string) => void;
  declineOrder: (orderId: string) => void;
  getOrder: (orderId: string) => Order | undefined;

  // chat
  messages: Message[];
  sendMessage: (orderId: string, text: string) => void;
  readReceipts: Record<string, number>; // `${userId}:${orderId}` -> last-read timestamp
  markThreadRead: (userId: string, orderId: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      designs: DESIGNS,
      printers: PRINTERS,
      addDesign: (design) => set((s) => ({ designs: [design, ...s.designs], currentDesignId: design.id })),
      renameDesign: (designId, name) =>
        set((s) => ({
          designs: s.designs.map((d) => (d.id === designId ? { ...d, name: name.trim() || d.name } : d)),
        })),
      deleteDesign: (designId) =>
        set((s) => {
          // Never delete a design an order still points to — every screen that
          // renders order history (Orders, Chat, seller Job Detail, earnings)
          // reads the design via this same id, and losing it would leave those
          // screens silently showing the wrong design instead of a clean error.
          if (s.orders.some((o) => o.designId === designId)) return s;
          return {
            designs: s.designs.filter((d) => d.id !== designId),
            currentDesignId: s.currentDesignId === designId ? DEMO_DESIGN_ID : s.currentDesignId,
          };
        }),
      updatePrinter: (printerId, partial) =>
        set((s) => ({
          printers: s.printers.map((p) => (p.id === printerId ? { ...p, ...partial } : p)),
        })),
      addPrinter: (printer) => set((s) => ({ printers: [...s.printers, printer] })),

      currentDesignId: DEMO_DESIGN_ID,
      config: defaultConfig(DEMO_DESIGN_ID),
      selectedPrinterId: null,
      fulfillment: 'delivery',

      setDesign: (designId) => set({ currentDesignId: designId, config: defaultConfig(designId), selectedPrinterId: null }),
      updateConfig: (partial) => set((s) => ({ config: { ...s.config, ...partial } })),
      applyRecommendedConfig: () =>
        set((s) => ({ config: { ...s.config, ...RECOMMENDED_CONFIG, designId: s.currentDesignId } })),
      selectPrinter: (printerId) => set({ selectedPrinterId: printerId }),
      setFulfillment: (method) => set({ fulfillment: method }),
      resetSeekerFlow: () =>
        set({
          currentDesignId: DEMO_DESIGN_ID,
          config: defaultConfig(DEMO_DESIGN_ID),
          selectedPrinterId: null,
          fulfillment: 'delivery',
        }),

      orders: SEED_ORDERS,
      placeOrder: () => {
        const s = get();
        const currentUser = useAuthStore.getState().currentUser;
        const design = s.designs.find((d) => d.id === s.currentDesignId) ?? s.designs[0];
        const printer = s.selectedPrinterId ? s.printers.find((p) => p.id === s.selectedPrinterId) : undefined;
        if (!printer || !currentUser) return '';
        const pricing = calculatePrice(design, printer, s.config, s.fulfillment);
        const id = `AK-${Date.now().toString(36).toUpperCase()}`;
        const now = Date.now();
        const order: Order = {
          id,
          customerId: currentUser.id,
          customerName: currentUser.name,
          sellerId: printer.sellerId,
          designId: design.id,
          printerId: printer.id,
          configuration: s.config,
          fulfillment: s.fulfillment,
          pricing,
          status: 'placed',
          createdAt: now,
          statusUpdatedAt: now,
          estimatedDeliveryLabel: s.fulfillment === 'pickup' ? 'Ready for pickup tomorrow' : 'Tomorrow by 6 PM',
        };
        set((st) => ({ orders: [order, ...st.orders] }));
        return id;
      },
      advanceOrderStatus: (orderId) =>
        set((s) => ({
          orders: s.orders.map((o) => {
            if (o.id !== orderId || o.status === 'declined') return o;
            const idx = STATUS_ORDER.indexOf(o.status);
            if (idx >= STATUS_ORDER.length - 1) return o;
            return { ...o, status: STATUS_ORDER[idx + 1], statusUpdatedAt: Date.now() };
          }),
        })),
      acceptOrder: (orderId) =>
        set((s) => ({
          orders: s.orders.map((o) => (o.id === orderId ? { ...o, status: 'accepted', statusUpdatedAt: Date.now() } : o)),
        })),
      declineOrder: (orderId) =>
        set((s) => ({
          orders: s.orders.map((o) => (o.id === orderId ? { ...o, status: 'declined', statusUpdatedAt: Date.now() } : o)),
        })),
      getOrder: (orderId) => get().orders.find((o) => o.id === orderId),

      messages: SEED_MESSAGES,
      sendMessage: (orderId, text) => {
        const s = get();
        const currentUser = useAuthStore.getState().currentUser;
        if (!currentUser || !text.trim()) return;
        const order = s.orders.find((o) => o.id === orderId);
        const senderName =
          currentUser.role === 'customer'
            ? currentUser.name
            : s.printers.find((p) => p.id === order?.printerId)?.partnerName ?? currentUser.name;
        const message: Message = {
          id: `msg-${Date.now()}`,
          orderId,
          senderId: currentUser.id,
          senderRole: currentUser.role,
          senderName,
          message: text.trim(),
          timestamp: Date.now(),
        };
        set((st) => ({ messages: [...st.messages, message] }));
      },
      readReceipts: {},
      markThreadRead: (userId, orderId) =>
        set((s) => ({ readReceipts: { ...s.readReceipts, [`${userId}:${orderId}`]: Date.now() } })),
    }),
    {
      // Bump the trailing version suffix whenever seed data or pricing constants
      // change: persisted printers/orders would otherwise rehydrate with stale
      // per-seller rates while pricing.ts's own constants (not persisted) update
      // immediately, producing internally-inconsistent numbers on old browsers.
      name: 'akaar-store-v2',
      partialize: (s) => ({
        designs: s.designs,
        printers: s.printers,
        orders: s.orders,
        messages: s.messages,
        readReceipts: s.readReceipts,
      }),
    }
  )
);

// ---------------------------------------------------------------------------
// Cross-tab live sync: this store persists to localStorage, which every tab
// on the same origin shares. When another tab writes a change (places an
// order, accepts one, sends a message, edits pricing…), the browser fires a
// 'storage' event in every OTHER tab — never the one that made the change.
// Rehydrating from that event pulls the new data straight into this tab's
// live React state, no reload needed. (Auth stays out of this on purpose —
// see useAuthStore — so two tabs can independently be the customer and the
// seller without one login overwriting the other.)
// ---------------------------------------------------------------------------
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === 'akaar-store-v2') {
      useAppStore.persist.rehydrate();
    }
  });
}
