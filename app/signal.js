// The "is it really a deal" signal.
//
// The verdict grades only what the data shows: how deep the cut is against
// the store's usual price, how much money that cut is worth, and — where the
// same product was checked at more than one store — whether this listing is
// the cheapest of them. The thresholds are printed on the site itself, in the
// legend above the deal grid, so a shopper can re-grade any card by hand.

import { discountPct, savedAmount, money } from './format.js';

export const TIERS = [
  { key: 'true', label: 'True deal', cls: 'badge-true', blurb: 'a cut of 45% or more off the usual price' },
  { key: 'good', label: 'Good deal', cls: 'badge-good', blurb: 'a cut of 30–44% off the usual price' },
  { key: 'fair', label: 'Fair sale', cls: 'badge-fair', blurb: 'a cut of 20–29% off the usual price' },
  { key: 'light', label: 'Light trim', cls: 'badge-light', blurb: 'a cut under 20% — the usual Black Friday dressing on a small markdown' },
];

export function tierFor(pct) {
  if (pct >= 45) return TIERS[0];
  if (pct >= 30) return TIERS[1];
  if (pct >= 20) return TIERS[2];
  return TIERS[3];
}

// A 0–100 score for sorting "best first": depth of cut dominates, the cash
// saved breaks ties, and being the cheapest checked store for the product
// earns a small bonus.
export function dealScore(deal, siblings) {
  const pct = discountPct(deal);
  let score = pct * 1.15 + Math.min(savedAmount(deal), 500) / 25;
  if (siblings && siblings.length > 1) {
    const cheapest = Math.min(...siblings.map((d) => d.price));
    if (deal.price <= cheapest) score += 6;
  }
  return Math.max(1, Math.min(99, Math.round(score)));
}

export function verdictFor(deal, siblings) {
  const pct = discountPct(deal);
  const tier = tierFor(pct);
  const evidence = [];
  evidence.push(
    `${pct}% below the usual ${money(deal.usual)}${deal.per ? ' monthly rate' : ''} — a saving of ${money(savedAmount(deal))}${deal.per ? ' a month' : ''}.`,
  );
  if (siblings && siblings.length > 1) {
    const prices = siblings.map((d) => d.price);
    const cheapest = Math.min(...prices);
    if (deal.price <= cheapest) {
      evidence.push(`Cheapest of the ${siblings.length} stores checked for this product.`);
    } else {
      const best = siblings.find((d) => d.price === cheapest);
      evidence.push(
        `${money(deal.price - cheapest)} more than at ${best.store} (${money(cheapest)}), checked the same evening.`,
      );
    }
  }
  if (deal.note) evidence.push(deal.note);
  return { tier, pct, evidence };
}
