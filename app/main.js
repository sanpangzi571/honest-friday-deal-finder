// Honest Friday — routing and the filterable deal grid.
//
// Routes: #/ (the finder, with filter state carried in the hash query,
// e.g. #/?cat=Audio&min=40) and #/deal/<id> (one deal's page).

import { DEALS, CATEGORIES } from './data.js';
import { money, discountPct, savedAmount } from './format.js';
import { dealScore, verdictFor } from './signal.js';
import { cardHtml, compareHtml, legendHtml, detailHtml, siblingsOf, esc } from './views.js';

const app = document.getElementById('app');
const note = document.getElementById('masthead-note');

const SIBLINGS = new Map(DEALS.map((d) => [d.id, siblingsOf(d, DEALS)]));
const SCORES = new Map(DEALS.map((d) => [d.id, dealScore(d, SIBLINGS.get(d.id))]));

function parseHash() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, query] = raw.split('?');
  return { path, params: new URLSearchParams(query || '') };
}

function stateFrom(params) {
  return {
    q: params.get('q') || '',
    cat: params.get('cat') || 'All',
    store: params.get('store') || 'All stores',
    min: Number(params.get('min') || 0),
    sort: params.get('sort') || 'best',
    trueOnly: params.get('true') === '1',
  };
}

function hashFor(state) {
  const p = new URLSearchParams();
  if (state.q) p.set('q', state.q);
  if (state.cat !== 'All') p.set('cat', state.cat);
  if (state.store !== 'All stores') p.set('store', state.store);
  if (state.min) p.set('min', String(state.min));
  if (state.sort !== 'best') p.set('sort', state.sort);
  if (state.trueOnly) p.set('true', '1');
  const qs = p.toString();
  return '#/' + (qs ? '?' + qs : '');
}

function applyFilters(state) {
  const needle = state.q.trim().toLowerCase();
  let list = DEALS.filter((d) => {
    if (state.cat !== 'All' && d.cat !== state.cat) return false;
    if (state.store !== 'All stores' && d.store !== state.store) return false;
    if (discountPct(d) < state.min) return false;
    if (state.trueOnly && verdictFor(d, SIBLINGS.get(d.id)).tier.key !== 'true') return false;
    if (needle && !(d.name + ' ' + d.store + ' ' + d.cat).toLowerCase().includes(needle)) return false;
    return true;
  });
  const by = {
    best: (a, b) => SCORES.get(b.id) - SCORES.get(a.id),
    discount: (a, b) => discountPct(b) - discountPct(a),
    saving: (a, b) => savedAmount(b) - savedAmount(a),
    priceAsc: (a, b) => a.price - b.price,
    priceDesc: (a, b) => b.price - a.price,
  };
  return list.sort(by[state.sort] || by.best);
}

function statsHtml() {
  const stores = new Set(DEALS.map((d) => d.store)).size;
  const oneTime = DEALS.filter((d) => !d.per);
  const saved = oneTime.reduce((sum, d) => sum + savedAmount(d), 0);
  const latest = DEALS.map((d) => d.checked).sort().at(-1);
  return `
  <div class="stat-strip">
    <div class="stat"><b>${DEALS.length}</b><span>deals checked</span></div>
    <div class="stat"><b>${stores}</b><span>stores covered</span></div>
    <div class="stat"><b>${money(saved)}</b><span>listed savings vs usual prices</span></div>
    <div class="stat"><b>${esc(latest.split(',').slice(0, 2).join(','))}</b><span>last price check</span></div>
  </div>`;
}

function toolbarHtml(state) {
  const stores = ['All stores', ...new Set(DEALS.map((d) => d.store))].sort((a, b) =>
    a === 'All stores' ? -1 : b === 'All stores' ? 1 : a.localeCompare(b),
  );
  const chips = ['All', ...CATEGORIES]
    .map(
      (c) => `<button class="chip" data-cat="${esc(c)}" aria-pressed="${state.cat === c}">${esc(c)}</button>`,
    )
    .join('');
  const storeOpts = stores
    .map((s) => `<option ${state.store === s ? 'selected' : ''}>${esc(s)}</option>`)
    .join('');
  const minOpts = [0, 20, 30, 40, 50]
    .map((m) => `<option value="${m}" ${state.min === m ? 'selected' : ''}>${m ? m + '%+ off' : 'Any discount'}</option>`)
    .join('');
  const sortOpts = [
    ['best', 'Best deals first'],
    ['discount', 'Biggest % off'],
    ['saving', 'Biggest $ saving'],
    ['priceAsc', 'Price: low to high'],
    ['priceDesc', 'Price: high to low'],
  ]
    .map(([v, label]) => `<option value="${v}" ${state.sort === v ? 'selected' : ''}>${label}</option>`)
    .join('');
  return `
  <div class="toolbar">
    <div class="search-row">
      <label class="search-box">
        <span aria-hidden="true">⌕</span>
        <input id="f-q" type="search" placeholder="Search products, stores, categories…" value="${esc(state.q)}">
      </label>
      <select class="select" id="f-store" aria-label="Store">${storeOpts}</select>
      <select class="select" id="f-min" aria-label="Minimum discount">${minOpts}</select>
      <select class="select" id="f-sort" aria-label="Sort">${sortOpts}</select>
    </div>
    <div class="chips">${chips}</div>
    <label class="toggle"><input type="checkbox" id="f-true" ${state.trueOnly ? 'checked' : ''}> True deals only (45%+ off)</label>
  </div>`;
}

function renderHome(state) {
  const list = applyFilters(state);
  const grid = list.length
    ? `<div class="grid">${list.map((d) => cardHtml(d, DEALS)).join('')}</div>`
    : `<div class="empty"><h3>No deals match that filter</h3><p>Loosen the discount floor or clear the search — every deal here was checked, none are hidden behind a paywall of filters.</p></div>`;
  app.innerHTML = `
  <section class="hero">
    <h1>Black Friday deals, <span class="hl">checked at the store</span> before they earn a place here.</h1>
    <p class="hero-sub">Our agent read every one of these prices on the store's own product page this Black Friday weekend —
       the sale price, the usual price and the discount have to agree before a deal is listed, and the card says when the check happened.</p>
    ${statsHtml()}
  </section>
  ${compareHtml(DEALS)}
  ${legendHtml()}
  ${toolbarHtml(state)}
  <p class="result-line">Showing <b>${list.length}</b> of ${DEALS.length} checked deals</p>
  ${grid}`;
  note.textContent = 'Real deals, checked one by one — Black Friday weekend 2026.';
  wireToolbar(state);
}

function wireToolbar(state) {
  const go = (patch) => {
    const next = { ...state, ...patch };
    history.replaceState(null, '', hashFor(next));
    renderHome(next);
  };
  document.getElementById('f-q').addEventListener('input', (e) => {
    const v = e.target.value;
    const next = { ...state, q: v };
    history.replaceState(null, '', hashFor(next));
    // Re-render only the grid + result line so typing keeps focus.
    state.q = v;
    renderResults(state);
  });
  document.getElementById('f-store').addEventListener('change', (e) => go({ store: e.target.value }));
  document.getElementById('f-min').addEventListener('change', (e) => go({ min: Number(e.target.value) }));
  document.getElementById('f-sort').addEventListener('change', (e) => go({ sort: e.target.value }));
  document.getElementById('f-true').addEventListener('change', (e) => go({ trueOnly: e.target.checked }));
  app.querySelectorAll('.chip').forEach((chip) =>
    chip.addEventListener('click', () => go({ cat: chip.dataset.cat })),
  );
}

function renderResults(state) {
  const list = applyFilters(state);
  const line = app.querySelector('.result-line');
  if (line) line.innerHTML = `Showing <b>${list.length}</b> of ${DEALS.length} checked deals`;
  const old = app.querySelector('.grid, .empty');
  if (!old) return;
  const div = document.createElement('div');
  div.innerHTML = list.length
    ? `<div class="grid">${list.map((d) => cardHtml(d, DEALS)).join('')}</div>`
    : `<div class="empty"><h3>No deals match that filter</h3><p>Loosen the discount floor or clear the search.</p></div>`;
  old.replaceWith(div.firstElementChild);
}

function render() {
  const { path, params } = parseHash();
  const dealMatch = path.match(/^\/deal\/(.+)$/);
  if (dealMatch) {
    const deal = DEALS.find((d) => d.id === dealMatch[1]);
    if (deal) {
      app.innerHTML = detailHtml(deal, DEALS);
      note.textContent = 'One deal, checked closely.';
      window.scrollTo(0, 0);
      return;
    }
  }
  renderHome(stateFrom(params));
}

window.addEventListener('hashchange', render);
render();
