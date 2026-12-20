# ShopLedger

ShopLedger is a Node.js and Express billing application for a retail and wholesale shop. It manages products, stock, customer Khata accounts, orders, GST invoices and business reports from a browser-based interface.

## Features

- Retail and wholesale billing
- GST and HSN-based tax calculation
- Coupon validation and discount allocation
- Physical stock and wholesale reservation tracking
- Order creation, history and cancellation
- Customer Khata balances and settlements
- Printable HTML invoices
- Daily sales, inventory and customer reports
- Responsive browser interface

## Tech Stack

- Node.js
- Express
- Vanilla JavaScript
- HTML and CSS
- JSON file-based storage

## Requirements

- Node.js 18 or newer
- npm

## Installation

```bash
git clone https://github.com/Chyaitanya/ShopLedger.git
cd ShopLedger
npm install
```

## Running the Application

```bash
npm start
```

Then open `http://localhost:3000`.

The port can be changed with the `PORT` environment variable:

```bash
PORT=4000 npm start
```

## Running Tests

Run the complete Node.js test suite:

```bash
node --test
```

Run focused suites:

```bash
node --test test/inventory.test.js
node --test test/invoice.test.js
node --test test/orders-ledger.test.js
```

> `npm test` is currently a placeholder and is not the project test command.

## Project Structure

```text
server.js           Express server and printable invoice route
config.js           Shop, GST, coupon and inventory configuration
data/db.json        JSON application data
lib/                Pricing, inventory, ledger, order and report logic
routes/             Products, orders, customers and reports APIs
public/             Browser HTML, CSS and JavaScript
test/               Node.js test suites
docs/architecture.svg
                    Application and order-flow architecture
```

## Recent Updates

- Added exact stock availability checks for duplicate order lines.
- Added repeated-product inventory validation.
- Improved cancellation to restore stock correctly.
- Updated invoice calculations to share checkout pricing logic.
- Fixed date filtering across month and year boundaries.
- Added whole-paise-safe Khata settlement handling.
- Added inventory, invoice, order and ledger test coverage.

## Participation

This project is maintained and updated by **Chaitanya**.

Contributions are welcome:

1. Fork the repository.
2. Create a feature branch.
3. Make the changes and add focused tests.
4. Run `node --test`.
5. Open a pull request.
