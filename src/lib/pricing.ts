import type { Material, PrintConfig, PriceBreakdown, FulfillmentMethod, SellerPricingConfig } from '../types';

/**
 * ============================================================================
 * THE pricing engine. calculatePrice() is the ONLY function in the app that
 * computes money or print-time numbers. Every screen — customer configure,
 * printer comparison, printer detail, checkout, order storage, seller job
 * cards, seller job detail, seller earnings — calls this same function with
 * the same three inputs (design volume, the seller's own pricing config, and
 * the customer's print configuration) and renders whatever it returns.
 * Nothing recomputes a price independently. See PriceBreakdown in types.ts.
 * ============================================================================
 */

// Configurable constants — the only "hardcoded" numbers, and they're inputs
// to the engine, not prices themselves.

/** What a seller pays per gram for raw filament/resin — used to estimate their cost, not the customer's price. */
export const RAW_MATERIAL_COST_PER_G: Record<Material, number> = {
  PLA: 11,
  PETG: 13,
  ABS: 12,
  Resin: 22,
};

/** Rough power + machine-wear cost per printing hour, for the seller's cost estimate. */
export const ELECTRICITY_COST_PER_HOUR = 120;

/** Default rates offered to a newly-registered seller / used for a pre-seller ballpark estimate. */
export const DEFAULT_MATERIAL_RATES: Record<Material, number> = {
  PLA: 25,
  PETG: 30,
  ABS: 35,
  Resin: 50,
};
export const DEFAULT_MACHINE_RATE = 800;
// Commission is 1/10th of its pre-scale value (10% → 1%) so that, applied to a
// subtotal that's now ~10x bigger, the platform fee itself lands back where it
// was before this pass — every other price went up 10x, the fee didn't.
export const DEFAULT_PLATFORM_COMMISSION = 0.01;
export const DEFAULT_MINIMUM_ORDER_FEE = 500;

/** Material density in g/cm³ — used to turn printed volume into a weight. */
const MATERIAL_DENSITY_G_PER_CM3: Record<Material, number> = {
  PLA: 1.24,
  PETG: 1.27,
  ABS: 1.04,
  Resin: 1.1,
};

const QUALITY_TIME_MULT: Record<PrintConfig['quality'], number> = {
  Draft: 0.7,
  Standard: 1.0,
  'High Detail': 1.6,
};

/** Baseline printer throughput used for the prototype's time estimate (cm³/hour at Standard quality). */
const BASE_PRINT_SPEED_CM3_PER_HOUR = 16;
const SETUP_OVERHEAD_HOURS = 0.35;

const roundToNearest = (n: number, step: number) => Math.round(n / step) * step;

/** Fraction of the bounding solid actually printed: infill core + an outer-shell allowance. */
function printedVolumeFraction(infillPct: number): number {
  return Math.min(1, infillPct / 100 + 0.15);
}

export function estimateGrams(volumeCm3: number, config: PrintConfig): number {
  const printedCm3 = volumeCm3 * printedVolumeFraction(config.infill);
  const grams = printedCm3 * MATERIAL_DENSITY_G_PER_CM3[config.material] * config.quantity;
  return Math.max(1, Math.round(grams));
}

export function estimatePrintHours(
  volumeCm3: number,
  config: PrintConfig,
  seller: Pick<SellerPricingConfig, 'speedFactor'>
): number {
  const printedCm3 = volumeCm3 * printedVolumeFraction(config.infill);
  const perItemHours =
    (printedCm3 / BASE_PRINT_SPEED_CM3_PER_HOUR) * QUALITY_TIME_MULT[config.quality] * (seller.speedFactor || 1);
  const totalHours = (perItemHours + SETUP_OVERHEAD_HOURS) * (1 + (config.quantity - 1) * 0.55);
  return Math.max(0.25, Math.round(totalHours * 12) / 12); // nearest 5 minutes
}

export function estimateDeliveryFee(distanceKm: number, fulfillment: FulfillmentMethod): number {
  if (fulfillment === 'pickup') return 0;
  return Math.min(900, Math.max(300, roundToNearest(300 + distanceKm * 40, 100)));
}

export interface PricingDesignInput {
  volumeCm3: number;
}

/**
 * The single pricing/time calculation used everywhere in the app.
 *   customerPrice = materialCost + machineCost (or minimumOrderFee) + platformFee + deliveryFee
 *   sellerPayout  = customerPrice − platformFee − deliveryFee   (what the seller actually receives)
 *   estimatedProfit = sellerPayout − estimatedSellerCost         (seller's own raw cost, not their rate)
 */
export function calculatePrice(
  design: PricingDesignInput,
  seller: SellerPricingConfig & { distanceKm: number },
  config: PrintConfig,
  fulfillment: FulfillmentMethod = 'delivery'
): PriceBreakdown {
  const grams = estimateGrams(design.volumeCm3, config);
  const hours = estimatePrintHours(design.volumeCm3, config, seller);

  const rawMaterialCost = grams * seller.materialRates[config.material];
  const rawMachineCost = hours * seller.machineRate;
  let subtotal = rawMaterialCost + rawMachineCost;
  subtotal = Math.max(subtotal, seller.minimumOrderFee);
  subtotal = Math.round(subtotal);

  // Material/machine are shown to the customer proportionally even when the
  // minimum-order-fee floor kicks in, so the two line items still sum to the subtotal.
  const rawSum = rawMaterialCost + rawMachineCost || 1;
  const materialCost = Math.round((rawMaterialCost / rawSum) * subtotal);
  const machineCost = subtotal - materialCost;

  const platformFee = Math.round(subtotal * seller.platformCommission);
  const deliveryFee = estimateDeliveryFee(seller.distanceKm, fulfillment);
  const customerPrice = subtotal + platformFee + deliveryFee;
  const sellerPayout = subtotal;

  const estimatedSellerCost = Math.round(grams * RAW_MATERIAL_COST_PER_G[config.material] + hours * ELECTRICITY_COST_PER_HOUR);
  const estimatedProfit = sellerPayout - estimatedSellerCost;

  return {
    materialCost,
    machineCost,
    platformFee,
    deliveryFee,
    customerPrice,
    sellerPayout,
    estimatedSellerCost,
    estimatedProfit,
    estimatedGrams: grams,
    estimatedPrintHours: hours,
    estimatedVolumeCm3: Math.round(design.volumeCm3 * printedVolumeFraction(config.infill) * 10) / 10,
  };
}

/** A synthetic, platform-average "seller" — used only for a ballpark estimate
 *  before the customer has picked a real seller (e.g. on the configure screen). */
export function referenceSellerConfig(distanceKm = 4): SellerPricingConfig & { distanceKm: number } {
  return {
    machineRate: DEFAULT_MACHINE_RATE,
    materialRates: DEFAULT_MATERIAL_RATES,
    platformCommission: DEFAULT_PLATFORM_COMMISSION,
    minimumOrderFee: DEFAULT_MINIMUM_ORDER_FEE,
    speedFactor: 1,
    distanceKm,
  };
}
