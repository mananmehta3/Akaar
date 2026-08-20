import type { Design, PrintConfig, Printer, MatchedPrinter, MatchTag } from '../types';
import { calculatePrice } from './pricing';
import { etaDetailFromHours, etaLabelFromHours } from './format';

const AVAILABILITY_SCORE: Record<Printer['availability'], number> = {
  available_now: 100,
  today: 75,
  tomorrow: 45,
  busy: 10,
};

function isCompatible(design: Design, config: PrintConfig, printer: Printer): boolean {
  if (printer.status === 'offline') return false;
  if (!printer.materials.includes(config.material)) return false;
  const fitsVolume =
    design.dimensionsMm.x <= printer.buildVolumeMm.x &&
    design.dimensionsMm.y <= printer.buildVolumeMm.y &&
    design.dimensionsMm.z <= printer.buildVolumeMm.z;
  if (!fitsVolume) return false;
  if (printer.availability === 'busy') return false;
  return true;
}

const normalize = (value: number, min: number, max: number, invert = false): number => {
  if (max === min) return 100;
  const t = (value - min) / (max - min);
  const clamped = Math.min(1, Math.max(0, t));
  return (invert ? 1 - clamped : clamped) * 100;
};

export function getCompatibleMatches(design: Design, config: PrintConfig, printers: Printer[]): MatchedPrinter[] {
  const compatible = printers.filter((p) => isCompatible(design, config, p));

  const priced = compatible.map((printer) => {
    const pricing = calculatePrice(design, printer, config, 'delivery');
    const etaHours = printer.baseTurnaroundHours + pricing.estimatedPrintHours;
    return { printer, pricing, etaHours };
  });

  const prices = priced.map((p) => p.pricing.customerPrice);
  const distances = priced.map((p) => p.printer.distanceKm);
  const etas = priced.map((p) => p.etaHours);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const minDist = Math.min(...distances);
  const maxDist = Math.max(...distances);
  const minEta = Math.min(...etas);
  const maxEta = Math.max(...etas);

  const scored: MatchedPrinter[] = priced.map(({ printer, pricing, etaHours }) => {
    // Compatibility blends build-volume fit with how confidently we can vouch for the
    // printer's listed specs — verified partners and strong on-time history count here,
    // since an unverified printer's "compatibility" claim is less certain.
    const buildMargin =
      1 - design.dimensionsMm.x / printer.buildVolumeMm.x + (1 - design.dimensionsMm.z / printer.buildVolumeMm.z);
    const compatibilityScore = Math.min(
      100,
      58 + buildMargin * 12 + (printer.verified ? 16 : 0) + (printer.onTimePct - 90) * 1.1
    );

    const distanceScore = normalize(printer.distanceKm, minDist, maxDist, true);
    const priceScore = normalize(pricing.customerPrice, minPrice, maxPrice, true);
    const ratingScore = (printer.rating / 5) * 100;
    const availabilityScore = AVAILABILITY_SCORE[printer.availability];
    const deliverySpeedScore = normalize(etaHours, minEta, maxEta, true);

    const score =
      compatibilityScore * 0.3 +
      distanceScore * 0.15 +
      priceScore * 0.2 +
      ratingScore * 0.15 +
      availabilityScore * 0.1 +
      deliverySpeedScore * 0.1;

    return {
      printer,
      score: Math.round(score * 10) / 10,
      pricing,
      etaHours,
      etaLabel: etaLabelFromHours(etaHours),
    };
  });

  return scored.sort((a, b) => b.score - a.score);
}

export function tagMatches(matches: MatchedPrinter[]): Partial<Record<MatchTag, MatchedPrinter>> {
  if (matches.length === 0) return {};
  const bestMatch = matches[0];
  const cheapest = [...matches].sort((a, b) => a.pricing.customerPrice - b.pricing.customerPrice)[0];
  const fastest = [...matches].sort((a, b) => a.etaHours - b.etaHours)[0];
  const bestRated = [...matches].sort(
    (a, b) => b.printer.rating - a.printer.rating || b.printer.completedPrints - a.printer.completedPrints
  )[0];

  return { best_match: bestMatch, cheapest, fastest, best_rated: bestRated };
}

export const MATCH_TAG_META: Record<MatchTag, { label: string; blurb: string }> = {
  best_match: { label: 'Best Match', blurb: 'Best balance of price, quality and delivery.' },
  cheapest: { label: 'Cheapest', blurb: 'Lowest total price.' },
  fastest: { label: 'Fastest', blurb: 'Earliest completion.' },
  best_rated: { label: 'Best Rated', blurb: 'Highest-rated printer partner.' },
};

export const etaDetail = etaDetailFromHours;
