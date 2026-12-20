const test = require('node:test');
const assert = require('node:assert/strict');
const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

function product(stock, reserved) {
  return { id: 11, sku: 'SPC-001', name: 'Chilli powder', hsn: '0904', price: 220, stock, reserved };
}

function line(p, qty) {
  return { id: p.id, sku: p.sku, name: p.name, hsn: p.hsn, price: p.price, qty };
}

function counts(p) {
  return { stock: p.stock, reserved: p.reserved };
}

test('CURRENT BEHAVIOUR: one sellable, qty 1', () => {
  const p = product(1, 0);
  assert.equal(inventory.check([p], [line(p, 1)]).ok, true);
});

test('CURRENT BEHAVIOUR: one sellable, qty 2', () => {
  const p = product(1, 0);
  assert.equal(inventory.check([p], [line(p, 2)]).ok, false);
});

test('CURRENT BEHAVIOUR: one sellable, qty 0', () => {
  const p = product(1, 0);
  assert.equal(inventory.check([p], [line(p, 0)]).ok, true);
});

test('CURRENT BEHAVIOUR: stock 4, reserved 3', () => {
  const p = product(4, 3);
  assert.equal(inventory.getSellableStock(p), 1);
  assert.equal(inventory.check([p], [line(p, 1)]).ok, true);
  assert.equal(inventory.check([p], [line(p, 2)]).ok, false);
});

test('CURRENT BEHAVIOUR: reserve then cancel a pending order', () => {
  const p = product(8, 3);
  const order = { id: 42, status: 'pending', paymentMode: 'cash', items: [line(p, 2)] };
  const db = { products: [p], orders: [order] };

  assert.deepEqual(counts(p), { stock: 8, reserved: 3 });
  inventory.reserve(db.products, order.items);
  assert.deepEqual(counts(p), { stock: 6, reserved: 3 });
  assert.equal(orders.cancel(db, order.id, 'Changed mind').ok, true);
  assert.equal(order.status, 'cancelled');
  assert.deepEqual(counts(p), { stock: 8, reserved: 3 });
});

test('Selling all available units leaves only wholesale holds', () => {
  const p = product(7, 3);
  const items = [line(p, 4)];
  assert.equal(inventory.check([p], items).ok, true);
  inventory.reserve([p], items);
  assert.deepEqual(counts(p), { stock: 3, reserved: 3 });
  assert.equal(inventory.check([p], [line(p, 1)]).ok, false);
});

test('Repeated lines share one sellable limit per product', () => {
  const p = product(7, 3);
  assert.equal(inventory.check([p], [line(p, 3), line(p, 2)]).ok, false);
  assert.equal(inventory.check([p], [line(p, 2), line(p, 2)]).ok, true);
  assert.deepEqual(counts(p), { stock: 7, reserved: 3 });
});

test('Invalid quantities cannot offset or bypass the sellable limit', () => {
  const p = product(4, 3);
  assert.equal(inventory.check([p], [line(p, -1), line(p, 2)]).ok, false);
  assert.equal(inventory.check([p], [line(p, 1), line(p, NaN)]).ok, false);
});

test('Cancelling a completed order restores every product exactly once', () => {
  const spice = product(7, 3);
  const rice = { id: 1, sku: 'GRN-001', name: 'Rice', hsn: '1006', price: 640, stock: 5, reserved: 1 };
  const items = [line(spice, 2), line(rice, 2), line(spice, 1)];
  const db = {
    products: [spice, rice],
    orders: [{ id: 43, status: 'completed', paymentMode: 'cash', items }]
  };
  const before = db.products.map(counts);
  inventory.reserve(db.products, items);
  assert.deepEqual(db.products.map(counts), [{ stock: 4, reserved: 3 }, { stock: 3, reserved: 1 }]);
  assert.equal(orders.cancel(db, 43).ok, true);
  assert.deepEqual(db.products.map(counts), before);
  assert.equal(orders.cancel(db, 43).ok, false);
  assert.deepEqual(db.products.map(counts), before);
});
