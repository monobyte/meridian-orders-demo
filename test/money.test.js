import { test } from 'node:test';
import assert from 'node:assert/strict';
import { add, sum } from '../src/money.js';
import { planSplit } from '../src/orders.js';

test('adds two amounts', () => {
  assert.equal(add(10.25, 4.5), 14.75);
});

test('sums a list of amounts', () => {
  assert.equal(sum([1.1, 2.2, 3.3]), 6.6);
});

test('an even split bills the whole order', () => {
  const { billed } = planSplit(100, 3);
  assert.equal(billed, 100);
});

test('a split of an odd amount bills the whole order', () => {
  const { billed } = planSplit(0.1, 3);
  assert.equal(billed, 0.1);
});
