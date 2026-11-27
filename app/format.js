// Money and number formatting for prices read at US stores.

export function money(value) {
  const rounded = Math.round(value * 100) / 100;
  const text = Number.isInteger(rounded)
    ? rounded.toLocaleString('en-US')
    : rounded.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return '$' + text;
}

export function moneyShort(value) {
  // Card-sized prices: keep cents only when they carry meaning.
  if (Number.isInteger(value)) return '$' + value.toLocaleString('en-US');
  return money(value);
}

export function discountPct(deal) {
  if (!deal.usual || deal.usual <= deal.price) return 0;
  return Math.round(((deal.usual - deal.price) / deal.usual) * 100);
}

export function savedAmount(deal) {
  return Math.max(0, deal.usual - deal.price);
}
