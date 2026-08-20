// ---------- Users / auth ----------

export type UserRole = 'customer' | 'seller';

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

// ---------- Designs (demand-side "product") ----------
//
// A Design is always backed by a real, parsed STL file — `geometryUrl` points
// to either a bundled demo STL (public/models/*.stl) or a data: URL created
// from a user's own upload. dimensionsMm/volumeCm3 are the actual values
// extracted from that file's geometry (see src/lib/stl.ts) — never guessed.

export type FileType = 'STL';
export type DesignCategory =
  | 'Prototypes'
  | 'Miniatures'
  | 'Replacement Parts'
  | 'Custom Gifts'
  | 'Engineering Parts';

export interface Design {
  id: string;
  name: string;
  category: DesignCategory;
  fileType: FileType;
  fileName: string;
  fileSizeBytes: number;
  /** Source of truth for rendering: a public path (demo) or a data: URL (upload). */
  geometryUrl: string;
  /** Real, parsed geometry — length(x)/width(y)/height(z) in millimetres. */
  dimensionsMm: { x: number; y: number; z: number };
  /** Real, parsed mesh volume in cm³. */
  volumeCm3: number;
  accentColor: string;
  isDemo: boolean;
  uploadedBy?: string;
  uploadedAt: number;
}

// ---------- Print configuration ----------

export type Material = 'PLA' | 'PETG' | 'ABS' | 'Resin';
export type Quality = 'Draft' | 'Standard' | 'High Detail';
export type Infill = 10 | 20 | 30 | 50 | 80;

export interface PrintConfig {
  designId: string;
  material: Material;
  quality: Quality;
  infill: Infill;
  color: string;
  colorName: string;
  quantity: number;
}

// ---------- Printers (supply-side "merchant" == seller) ----------

export type PrinterType = 'FDM' | 'SLA' | 'Resin' | 'SLS';
export type AvailabilityState = 'available_now' | 'today' | 'tomorrow' | 'busy';
export type PrinterStatus = 'available' | 'printing' | 'offline';

export interface Review {
  id: string;
  author: string;
  rating: number;
  text: string;
  daysAgo: number;
  designName: string;
}

export interface PreviousPrint {
  id: string;
  label: string;
  color: string;
}

/** The seller's own configurable pricing inputs — the only place rates live. */
export interface SellerPricingConfig {
  machineRate: number; // ₹ per machine-hour
  materialRates: Record<Material, number>; // ₹ per gram, per material
  platformCommission: number; // 0–1
  minimumOrderFee: number; // ₹
  speedFactor: number; // <1 faster than baseline, >1 slower
}

export interface Printer extends SellerPricingConfig {
  id: string;
  sellerId: string;
  partnerName: string;
  ownerName: string;
  avatarColor: string;
  model: string;
  type: PrinterType;
  buildVolumeMm: { x: number; y: number; z: number };
  materials: Material[];
  colors: string[];
  distanceKm: number;
  rating: number;
  completedPrints: number;
  onTimePct: number;
  verified: boolean;
  availability: AvailabilityState;
  status: PrinterStatus;
  baseTurnaroundHours: number;
  deliverySupported: boolean;
  pickupSupported: boolean;
  locationArea: string;
  reviews: Review[];
  previousPrints: PreviousPrint[];
  bio: string;
}

// ---------- Matching / pricing ----------

/**
 * The single, canonical output of calculatePrice(). Every screen — customer
 * or seller — reads its numbers from a PriceBreakdown produced by that one
 * function; nothing recomputes price independently.
 */
export interface PriceBreakdown {
  materialCost: number;
  machineCost: number;
  platformFee: number;
  deliveryFee: number;
  customerPrice: number;
  sellerPayout: number;
  estimatedSellerCost: number;
  estimatedProfit: number;
  estimatedGrams: number;
  estimatedPrintHours: number;
  estimatedVolumeCm3: number;
}

export interface MatchedPrinter {
  printer: Printer;
  score: number;
  pricing: PriceBreakdown;
  etaHours: number;
  etaLabel: string;
}

export type MatchTag = 'best_match' | 'cheapest' | 'fastest' | 'best_rated';

// ---------- Orders ----------

export type FulfillmentMethod = 'delivery' | 'pickup';

export type OrderStatus =
  | 'placed'
  | 'accepted'
  | 'printing'
  | 'quality_check'
  | 'dispatched'
  | 'delivered'
  | 'declined';

export const ORDER_STEPS: { key: OrderStatus; label: string }[] = [
  { key: 'placed', label: 'Order placed' },
  { key: 'accepted', label: 'Seller accepted' },
  { key: 'printing', label: 'Printing' },
  { key: 'quality_check', label: 'Quality check' },
  { key: 'dispatched', label: 'Ready for pickup / Dispatched' },
  { key: 'delivered', label: 'Delivered' },
];

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  sellerId: string;
  designId: string;
  printerId: string;
  configuration: PrintConfig;
  fulfillment: FulfillmentMethod;
  pricing: PriceBreakdown;
  status: OrderStatus;
  createdAt: number;
  statusUpdatedAt: number;
  estimatedDeliveryLabel: string;
}

// ---------- Chat ----------

export interface Message {
  id: string;
  orderId: string;
  senderId: string;
  senderRole: UserRole;
  senderName: string;
  message: string;
  timestamp: number;
}
