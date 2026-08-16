import { test } from 'node:test';
import assert from 'node:assert/strict';
import { add, splitEvenly, sum } from '../src/money.js';
import { planSplit } from '../src/orders.js';

test('adds two amounts', () => {
  assert.equal(add(10.25, 4.5), 14.75);
});

test('sums a list of amounts', () => {
  assert.equal(sum([1.1, 2.2, 3.3]), 6.6);
});

test('an under-billing split allocates the remainder cent to the first payer', () => {
  const { shares, billed } = planSplit(100, 3);
  assert.deepEqual(shares, [33.34, 33.33, 33.33]);
  assert.equal(billed, 100);
});

test('a small under-billing split allocates the remainder cent to the first payer', () => {
  const { shares, billed } = planSplit(0.1, 3);
  assert.deepEqual(shares, [0.04, 0.03, 0.03]);
  assert.equal(billed, 0.1);
});

test('an over-billing split gives later payers the lower cent share', () => {
  const shares = splitEvenly(0.05, 2);
  assert.deepEqual(shares, [0.03, 0.02]);
  assert.equal(sum(shares), 0.05);
});

test('a sub-cent total retains the legacy per-share rounding behaviour', () => {
  const { shares, billed } = planSplit(0.005, 2);
  assert.deepEqual(shares, [0, 0]);
  assert.equal(billed, 0);
});
