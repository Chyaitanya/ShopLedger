const test = require('node:test');
const assert = require('node:assert/strict');
const orders = require('../lib/orders');
const dates = require('../lib/dates');
const ledger = require('../lib/ledger');

function orderIds(filters) {
  const db = {
    orders: [
      { id: 1008, date: '15/03/2022' },
      { id: 1004, date: '30/01/2022' },
      { id: 1001, date: '28/12/2021' },
      { id: 1005, date: '02/02/2022' }
    ]
  };
  return orders.list(db, filters).map(order => order.id);
}

test('CURRENT BEHAVIOUR: default order', () => {
  assert.deepEqual(orderIds(), [1008, 1005, 1004, 1001]);
});

test('CURRENT BEHAVIOUR: from only', () => {
  assert.deepEqual(orderIds({ from: '2022-01-30' }), [1008, 1005, 1004]);
});

test('CURRENT BEHAVIOUR: to only', () => {
  assert.deepEqual(orderIds({ to: '2022-02-02' }), [1005, 1004, 1001]);
});

test('CURRENT BEHAVIOUR: cross-month range', () => {
  assert.deepEqual(orderIds({ from: '2022-01-30', to: '2022-02-02' }), [1005, 1004]);
});

test('CURRENT BEHAVIOUR: normalizeDateKey', () => {
  assert.equal(dates.normalizeDateKey('2022-03-15'), '15/03/2022');
  assert.equal(dates.normalizeDateKey(' 15/03/2022 '), '15/03/2022');
  assert.equal(dates.normalizeDateKey(''), '');
});

function khata() {
  return {
    customers: [{
      id: 1, name: 'Meera', openingBalance: 450, totalBilled: 1982.01,
      totalSettled: 1200, balance: 1232.01
    }],
    nextSettlementId: 501,
    settlements: []
  };
}

function checkPayment(amount, totalSettled, balance) {
  const db = khata();
  const result = ledger.recordSettlement(db, '1', amount, 'upi');
  assert.equal(result.ok, true);
  assert.equal(db.customers[0].totalSettled, totalSettled);
  assert.equal(db.customers[0].balance, balance);
  assert.equal(db.settlements.length, 1);
  assert.equal(db.settlements[0].amount, 500);
  assert.equal(db.nextSettlementId, 502);
}

test('CURRENT BEHAVIOUR: numeric 500', () => {
  checkPayment(500, 1700, 732.01);
});

test('CURRENT BEHAVIOUR: string "500"', () => {
  checkPayment('500', 1700, 732.01);
});

function checkRejected(amount) {
  const db = khata();
  const result = ledger.recordSettlement(db, '1', amount);
  assert.equal(result.ok, false);
  assert.deepEqual(db, khata());
}

test('CURRENT BEHAVIOUR: zero', () => {
  checkRejected(0);
});

test('CURRENT BEHAVIOUR: negative amount', () => {
  checkRejected(-500);
});

test('CURRENT BEHAVIOUR: non-numeric amount', () => {
  checkRejected('abc');
});

test('A year-spanning range includes both endpoints, newest first', () => {
  assert.deepEqual(orderIds({ from: '2021-12-28', to: '2022-02-02' }),
    [1005, 1004, 1001]);
});

test('Repeated payments add numerically and preserve paise', () => {
  const db = khata();
  const first = ledger.recordSettlement(db, '1', '500');
  assert.equal(first.customer.balance, 732.01);
  const second = ledger.recordSettlement(db, '1', '32.01');
  assert.equal(second.customer.totalSettled, 1732.01);
  assert.equal(second.customer.balance, 700);
  assert.deepEqual(db.settlements.map(entry => entry.amount), [32.01, 500]);
});

test('Invalid payments leave the customer, entries and counter unchanged', () => {
  for (const amount of ['500abc', 'Infinity', Infinity, NaN, true, [500], {}, null, '', ' ', '0', '-1']) {
    checkRejected(amount);
  }
});

test('Payments must be representable in whole paise', () => {
  checkRejected('0.001');
  checkRejected(Number.MAX_VALUE);
});

test('An unreadable prior total blocks the payment without changing the ledger', () => {
  const db = khata();
  db.customers[0].totalSettled = '1200abc';
  const before = structuredClone(db);
  assert.equal(ledger.recordSettlement(db, '1', '500').ok, false);
  assert.deepEqual(db, before);
});
