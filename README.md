[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/sanpangzi571/honest-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/sanpangzi571/honest-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

# Honest Friday — Real Black Friday Deals, Checked One by One

A Black Friday and Cyber Monday deal finder with a strict house rule: **a deal is only listed after its price has been read on the store's own product page.** Every deal shows its product, its store, a link to the product at that store, the sale price, the usual price, the discount, and the time the price was checked.

## What it does

- **Checked deals, not scraped claims** — each entry was found in a public deals listing that names the store, then opened at the store itself; the sale price on the card is the one the store page showed. A deal whose price could not be confirmed at the store was left out.
- **An honest verdict on every card** — the cut is graded against the usual price (True deal ≥ 45% off, Good deal 30–44%, Fair sale 20–29%, Light trim under 20%), with the evidence printed on the card.
- **Same product, several stores** — where a product was checked at more than one store, the prices sit side by side and the cheapest is marked.
- **Search and filters that work** — full-text search plus filters by category, store and minimum discount, a "true deals only" switch, and five sort orders including a deal score.
- **A page per deal** — a receipt-style price breakdown (usual price, sale price, discount, saving), why it earned its verdict, the check time, the listing it came from, and the same product at other stores.
- **Static and self-contained** — plain files under `app/`, no build step, no network requests; it runs from any static host, on a desktop and on a phone.

## Run it

```sh
node serve.ts            # serves app/ at http://localhost:8080
```

To produce the hand-in output (the site plus its dossier):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `app/` — the site: `index.html`, `style.css`, and ES modules (`data.js` the checked deals, `signal.js` the verdict rules, `views.js` the rendering, `format.js` money formatting, `main.js` routing and filters)
- `main.ts` — the hand-in program (Node 22, standard library only): copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library
- `vendor/makefun-frontend.ts` — the make.fun dossier library, shipped unchanged
- `screenshots/` — renders of the site itself, listed in `shots.json`

Entered in the make.fun bounty [Build the best real Black Friday deal finder](https://make.fun/bounty/black-friday-deal-finder-01). MIT licensed.
