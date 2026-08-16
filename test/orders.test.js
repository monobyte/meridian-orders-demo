import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createOrder, applyPayment, getOrder } from '../src/orders.js';
import { reset } from '../src/store.js';

beforeEach(() => reset());

test('payments arriving one at a time settle the order', async () => {
  await createOrder('ord-1', 1);
  for (let i = 0; i < 10; i += 1) {
    await applyPayment('ord-1', 0.1);
  }
  const order = await getOrder('ord-1');
  assert.equal(order.paid, 1);
  assert.equal(order.status, 'settled');
});

test('overlapping payments preserve every update', async () => {
  await createOrder('ord-2', 1);
  const paidTotals = await Promise.all(
    Array.from({ length: 10 }, () => applyPayment('ord-2', 0.1)),
  );

  // All calls are started before any is awaited, forcing the shared-order
  // arrivals to overlap; each persisted update must appear exactly once.
  assert.deepEqual(paidTotals, [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]);
  const order = await getOrder('ord-2');
  assert.equal(order.paid, 1);
  assert.equal(order.status, 'settled');
});
