import { test } from 'node:test';
import assert from 'node:assert/strict';
import { postWithRetry } from '../src/http-client.js';

// The gateway accepts the charge, then the connection times out before the
// response arrives. The client must not charge the customer twice.
test('a timed-out charge is only applied once', async () => {
  let charged = 0;
  let attempts = 0;

  const send = async (body) => {
    attempts += 1;
    charged += body.amount;
    if (attempts < 3) throw new Error('gateway timeout');
    return { ok: true };
  };

  await postWithRetry(send, { orderId: 'ord-3', amount: 25 });

  assert.equal(charged, 25);
});
