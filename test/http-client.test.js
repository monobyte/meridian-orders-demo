import { test } from 'node:test';
import assert from 'node:assert/strict';
import { postWithRetry } from '../src/http-client.js';

// Model the external gateway's idempotency ledger, rather than merely
// suppressing a duplicate local record in the caller.
function idempotentGateway({ timeoutsBeforeResponse = 0 } = {}) {
  const charges = new Map();
  const idempotencyKeys = [];
  let attempts = 0;

  return {
    async send(body) {
      attempts += 1;
      idempotencyKeys.push(body.idempotencyKey);
      if (!charges.has(body.idempotencyKey)) {
        charges.set(body.idempotencyKey, body.amount);
      }
      if (attempts <= timeoutsBeforeResponse) {
        throw new Error('gateway timeout');
      }
      return { ok: true };
    },
    get attempts() {
      return attempts;
    },
    get charged() {
      return [...charges.values()].reduce((total, amount) => total + amount, 0);
    },
    get idempotencyKeys() {
      return idempotencyKeys;
    },
  };
}

// The gateway accepts the charge, then the connection times out before the
// response arrives. Every retry must identify the original external charge.
test('a timed-out accepted charge is only applied once across retries', async () => {
  const gateway = idempotentGateway({ timeoutsBeforeResponse: 2 });
  const payment = { orderId: 'ord-3', amount: 25 };

  await postWithRetry(gateway.send, payment);

  assert.equal(gateway.attempts, 3);
  assert.equal(gateway.charged, 25);
  assert.equal(new Set(gateway.idempotencyKeys).size, 1);
  assert.equal(payment.idempotencyKey, undefined);
});

test('a failed retry sequence retains one idempotency key for an accepted charge', async () => {
  const gateway = idempotentGateway({ timeoutsBeforeResponse: 3 });

  await assert.rejects(
    postWithRetry(gateway.send, { orderId: 'ord-4', amount: 25 }),
    /gateway timeout/,
  );

  assert.equal(gateway.attempts, 3);
  assert.equal(gateway.charged, 25);
  assert.equal(new Set(gateway.idempotencyKeys).size, 1);
});

test('uses a caller-provided idempotency key for each retry', async () => {
  const gateway = idempotentGateway({ timeoutsBeforeResponse: 1 });

  await postWithRetry(gateway.send, {
    orderId: 'ord-5',
    amount: 25,
    idempotencyKey: 'payment-ord-5-attempt-1',
  });

  assert.deepEqual(gateway.idempotencyKeys, [
    'payment-ord-5-attempt-1',
    'payment-ord-5-attempt-1',
  ]);
  assert.equal(gateway.charged, 25);
});
