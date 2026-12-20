const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

const cases = [
  {
    name: '#1001 mixed slabs, no coupon',
    items: [
      { name: 'Rice', price: 640, qty: 1, hsn: '1006' },
      { name: 'Ghee', price: 360, qty: 1, hsn: '0405' }
    ],
    coupon: '',
    expected: { subtotal: 1000, discount: 0, tax: 75.2, cgst: 37.6, sgst: 37.6, total: 1075.2, rates: [5, 12] },
    checkout: { discount: 0, tax: 75.2, total: 1075.2 }
  },
  {
    name: '#1002 SAVE10',
    items: [
      { name: 'Rice', price: 640, qty: 1, hsn: '1006' },
      { name: 'Oil', price: 190, qty: 2, hsn: '1512' }
    ],
    coupon: 'SAVE10',
    expected: { subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9, rates: [5, 5] },
    checkout: { discount: 102, tax: 45.9, total: 963.9 }
  },
  {
    name: '#1004 SAVE10 cap',
    items: [{ name: 'Oil', price: 1120, qty: 2, hsn: '1508' }],
    coupon: 'SAVE10',
    expected: { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5, rates: [5] },
    checkout: { discount: 150, tax: 104.5, total: 2194.5 }
  },
  {
    name: '#1008 18% without coupon',
    items: [{ name: 'Tea', price: 250, qty: 2, hsn: '0902' }],
    coupon: '',
    expected: { subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590, rates: [18] },
    checkout: { discount: 0, tax: 90, total: 590 }
  }
];

for (const fixture of cases) {
  test('CURRENT BEHAVIOUR: ' + fixture.name, () => {
    const actual = invoice.computeInvoiceFigures(fixture);
    const checkout = pricing.computeTotals(fixture.items, fixture.coupon);
    const { subtotal, discount, tax, cgst, sgst, total, rates } = fixture.expected;
    assert.deepEqual(
      { subtotal: actual.subtotal, discount: actual.discount, tax: actual.tax,
        cgst: actual.cgst, sgst: actual.sgst, total: actual.total,
        rates: actual.rows.map(row => row.gstPercent) },
      { subtotal, discount, tax, cgst, sgst, total, rates }
    );
    assert.deepEqual(
      { discount: checkout.discount, tax: checkout.tax, total: checkout.total },
      fixture.checkout
    );
  });
}

test('Invoice matches checkout for capped SAVE10', () => {
  const fixture = cases[2];
  const actual = invoice.computeInvoiceFigures(fixture);
  const checkout = pricing.computeTotals(fixture.items, fixture.coupon);
  for (const key of ['subtotal', 'discount', 'tax', 'cgst', 'sgst', 'total']) {
    assert.equal(actual[key], checkout[key], key);
  }
  assert.deepEqual(actual.rows.map(row => [row.gstPercent, row.lineTax]),
    checkout.lines.map(line => [line.gstPercent, line.tax]));
});
