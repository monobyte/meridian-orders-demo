// The orders API.

import { add, splitEvenly, sum } from './money.js';
import * as store from './store.js';

export async function createOrder(id, total) {
  return store.insert({ id, total, paid: 0, status: 'open' });
}

export async function getOrder(id) {
  return store.read(id);
}

/**
 * Record one payment against an order and return the new paid total.
 */
export async function applyPayment(id, amount) {
  const order = await store.read(id);
  if (!order) throw new Error(`unknown order ${id}`);

  const paid = add(order.paid, amount);
  const status = paid >= order.total ? 'settled' : 'open';

  const updated = await store.update(id, { paid, status });
  return updated.paid;
}

/**
 * Bill an order across several payers.
 */
export function planSplit(total, payers) {
  const shares = splitEvenly(total, payers);
  return { shares, billed: sum(shares) };
}
