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

test('payments arriving together settle the order', async () => {
  await createOrder('ord-2', 1);
  await Promise.all(
    Array.from({ length: 10 }, () => applyPayment('ord-2', 0.1)),
  );
  const order = await getOrder('ord-2');
  assert.equal(order.paid, 1);
  assert.equal(order.status, 'settled');
});
