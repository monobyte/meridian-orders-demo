// HTTP client used by the payment gateway integration.
//
// The gateway sometimes times out after it has already accepted a request, so
// the client retries. Replayed requests must carry the same idempotency key so
// the gateway can return the original charge rather than create another one.

import { randomUUID } from 'node:crypto';

export const RETRY_LIMIT = 3;

export async function postWithRetry(send, body) {
  const requestBody = {
    ...body,
    idempotencyKey: body.idempotencyKey ?? randomUUID(),
  };
  let lastError = null;

  for (let attempt = 0; attempt < RETRY_LIMIT; attempt += 1) {
    try {
      return await send(requestBody);
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError;
}
