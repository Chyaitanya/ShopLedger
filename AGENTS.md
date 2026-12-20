# ShopLedger repository guide

## Structure

- `server.js` serves the browser UI, mounts API routers and renders printable invoices.
- `config.js` contains shop details, GST slabs, coupon rules and inventory defaults.
- `routes/` contains Express handlers for products, orders, customers and reports.
- `lib/` contains business logic for pricing, tax, coupons, inventory, orders, ledger, invoices, reports, dates and storage.
- `public/` contains the HTML, browser JavaScript and CSS.
- `data/db.json` is the persistent JSON store.
- `docs/architecture.svg` maps the application, order placement and cancellation paths.

## Working conventions

- Use CommonJS modules and follow the surrounding JavaScript style.
- Keep HTTP handling in routes and business calculations in `lib/`.
- `lib/store.js` rewrites the entire `data/db.json` file. Use in-memory fixtures for unit tests and an isolated project copy with disposable data for HTTP checks that modify records.

## Inventory and cancellation

- Products use `id`, `stock` (physical units) and `reserved` (wholesale holds). Saved order lines use `id` for the product and `qty` for the quantity. The parent order has its own `id`.
- `POST /api/orders` in `routes/orders.js` resolves catalog items and calls `inventory.check()`. Sellable units equal `max(0, stock - reserved)`. The current check rejects exact availability and checks repeated product IDs separately, which can allow overselling.
- After pricing and any Khata charge, `inventory.reserve()` subtracts `qty` from `stock` for pending and completed orders. It leaves `reserved` unchanged. The route then calls `orders.add()`, audits and saves.
- Known issue in `POST /api/orders/:id/cancel` — `lib/orders.js` → `cancel()` calls `lib/inventory.js` → `release()`, which looks for `productId` and skips normal saved lines. Even a match would reduce `reserved` without restoring `stock`. Cancellation and Khata reversal can still succeed.

## Billing and order history

- Checkout and `invoice.computeInvoiceFigures()` both use `pricing.computeTotals()`. Keep coupon allocation, HSN rates and rounding consistent. Reconciliation compares recomputed invoice figures with stored order totals and GST.
- Orders and settlements store local dates as `DD/MM/YYYY`. The browser sends `YYYY-MM-DD` filters. `orders.list()` uses `dates.normalizeDateKey()` and `Date.UTC()` for inclusive comparisons and newest-first sorting.
- The settlement form sends a string through `routes/customers.js`. In `lib/ledger.js`, `recordSettlement()` validates the payment, adds integer paise and saves amounts in rupees. Check both the settlement entry and the customer's cumulative totals.

## Verification

- Run `node --test` for the suite. The `npm test` script is a placeholder that exits unsuccessfully.
- Focused checks are `node --test test/invoice.test.js` and `node --test test/orders-ledger.test.js`. Neither file covers inventory or cancellation.
- For inventory changes, check exact availability, repeated product IDs, existing wholesale holds and both order statuses. Compare `stock`, `reserved`, sellable units and the Khata balance before purchase, after purchase and after cancellation. Check that a second cancellation changes nothing.
- For date changes, check month and year boundaries, inclusive endpoints and equal dates. For settlements, check repeated payments, numeric strings and invalid amounts using in-memory customers.
