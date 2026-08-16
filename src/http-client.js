// HTTP client used by the payment gateway integration.
//
// The gateway sometimes times out after it has already accepted a request, so
// the client retries.

export const RETRY_LIMIT = 3;

export async function postWithRetry(send, body) {
  let lastError = null;

  for (let attempt = 0; attempt < RETRY_LIMIT; attempt += 1) {
    try {
      return await send(body);
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError;
}
