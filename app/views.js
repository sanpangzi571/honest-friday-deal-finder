// Rendering: deal cards, the cross-store comparison strip and the deal
// detail page. Pure string templates; every value comes from data.js.

import { money, moneyShort, discountPct, savedAmount } from './format.js';
import { verdictFor, dealScore, TIERS } from './signal.js';

export function esc(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function siblingsOf(deal, deals) {
  if (!deal.group) return [deal];
  return deals.filter((d) => d.group === deal.group);
}

export function badgeHtml(tier) {
  return `<span class="badge ${tier.cls}">${tier.label}</span>`;
}

export function cardHtml(deal, deals) {
  const sibs = siblingsOf(deal, deals);
  const v = verdictFor(deal, sibs);
  const score = dealScore(deal, sibs);
  return `
  <a class="card" href="#/deal/${deal.id}">
    <div class="card-top">
      <span class="store">${esc(deal.store)}</span>
      <span class="score">score <b>${score}</b></span>
    </div>
    <h3>${esc(deal.name)}</h3>
    <div class="price-row">
      <span class="price">${moneyShort(deal.price)}${deal.per ? `<span class="per">/${deal.per}</span>` : ''}</span>
      <span class="usual">${moneyShort(deal.usual)}</span>
      <span class="off">−${v.pct}%</span>
    </div>
    <div>${badgeHtml(v.tier)} <span class="save">Save ${money(savedAmount(deal))}${deal.per ? '/mo' : ''}</span></div>
    <p class="evidence">${esc(v.evidence[0])}</p>
    ${deal.note ? `<p class="note">${esc(deal.note)}</p>` : ''}
    <div class="card-meta">
      <span>Checked ${esc(deal.checked)}</span>
      <span class="go">Details →</span>
    </div>
  </a>`;
}

export function compareHtml(deals) {
  const groups = new Map();
  for (const d of deals) {
    if (!d.group) continue;
    if (!groups.has(d.group)) groups.set(d.group, []);
    groups.get(d.group).push(d);
  }
  const multi = [...groups.values()].filter((g) => g.length > 1);
  if (!multi.length) return '';
  const cards = multi
    .map((g) => {
      const sorted = [...g].sort((a, b) => a.price - b.price);
      const rows = sorted
        .map(
          (d, i) => `
      <a class="compare-row ${i === 0 ? 'best' : ''}" href="#/deal/${d.id}">
        <span class="c-store">${esc(d.store)} ${i === 0 ? '<span class="c-tag">cheapest</span>' : ''}</span>
        <span class="c-price"><small>${moneyShort(d.usual)}</small>${moneyShort(d.price)}${d.per ? '/mo' : ''}</span>
      </a>`,
        )
        .join('');
      return `<div class="compare-card"><h3>${esc(sorted[0].shortName || sorted[0].name)}</h3>${rows}</div>`;
    })
    .join('');
  return `
  <section class="compare">
    <h2>Same product, several stores</h2>
    <p>Where a product was checked at more than one store, the prices sit side by side — the gap is often the whole deal.</p>
    <div class="compare-grid">${cards}</div>
  </section>`;
}

export function legendHtml() {
  const items = TIERS.map((t) => `<span class="badge ${t.cls}">${t.label}</span>`).join('');
  return `
  <section class="legend">
    <h2>The verdict on every card</h2>
    <p>Each deal is graded on the depth of its cut against the store's usual price:
       <b>True deal</b> is a cut of 45% or more, <b>Good deal</b> 30–44%, <b>Fair sale</b> 20–29%,
       and <b>Light trim</b> anything under 20%. Where the same product was checked at several stores,
       the card also says whether this is the cheapest of them.</p>
    <div class="legend-row">${items}</div>
  </section>`;
}

export function detailHtml(deal, deals) {
  const sibs = siblingsOf(deal, deals);
  const v = verdictFor(deal, sibs);
  const score = dealScore(deal, sibs);
  const others = sibs
    .filter((d) => d.id !== deal.id)
    .map(
      (d) => `
      <a class="other-row" href="#/deal/${d.id}">
        <span><b>${esc(d.store)}</b> — ${esc(d.name)}</span>
        <b>${moneyShort(d.price)}${d.per ? '/mo' : ''}</b>
      </a>`,
    )
    .join('');
  const evidence = v.evidence.map((line) => `<li>${esc(line)}</li>`).join('');
  return `
  <a class="back" href="#/">← All deals</a>
  <article class="detail">
    <span class="store">${esc(deal.store)} · ${esc(deal.cat)}</span>
    <h1>${esc(deal.name)}</h1>
    <div>${badgeHtml(v.tier)} <span class="score">deal score <b>${score}</b> / 100</span></div>
    <div class="detail-grid">
      <div class="receipt">
        <div class="price">${money(deal.price)}${deal.per ? `<span class="per">/${deal.per}</span>` : ''}</div>
        <table>
          <tr><td>Usual price</td><td>${money(deal.usual)}${deal.per ? '/mo' : ''}</td></tr>
          <tr><td>Sale price</td><td>${money(deal.price)}${deal.per ? '/mo' : ''}</td></tr>
          <tr><td>Discount</td><td>−${v.pct}%</td></tr>
          <tr class="total"><td>You save</td><td>${money(savedAmount(deal))}${deal.per ? '/mo' : ''}</td></tr>
        </table>
        <a class="cta" href="${esc(deal.url)}" target="_blank" rel="noopener">See it at ${esc(deal.store)} →</a>
      </div>
      <div>
        <h2>Why this verdict</h2>
        <ul>${evidence}</ul>
        <h2>The check</h2>
        <p class="fact">Price read at <b>${esc(deal.store)}</b> on <b>${esc(deal.checked)}</b>.</p>
        <p class="fact">Found in <b>${esc(deal.sourceName)}</b>, a deals listing that names the store:
           <a href="${esc(deal.sourceUrl)}" target="_blank" rel="noopener">see the listing</a>.</p>
        <p class="fact">Store page: <a href="${esc(deal.url)}" target="_blank" rel="noopener">${esc(deal.url)}</a></p>
        ${others ? `<h2>Same product, other stores</h2><div class="others">${others}</div>` : ''}
      </div>
    </div>
  </article>`;
}
