# Meridian

A small orders API. An order has a total, a paid amount, and a status. Payments
arrive from a payment gateway and are recorded against the order.

## The problem

Order totals drift by a cent, and sometimes by much more. Support has reported
orders that show as `open` after the customer paid in full, and one customer
who was charged three times for the same payment.

The test suite reproduces all of it:

```bash
npm test
```

Four tests fail. They do not all have the same cause.

## Layout

| Path | Purpose |
| --- | --- |
| `src/money.js` | rounding and splitting helpers |
| `src/orders.js` | the orders API |
| `src/store.js` | order storage |
| `src/http-client.js` | gateway calls and retries |
| `migrations/` | the orders table |
| `test/` | the failing suite |
