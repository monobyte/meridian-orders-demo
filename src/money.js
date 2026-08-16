// Money helpers.
//
// Amounts move through the API as floating point numbers of currency units.
// Everything is rounded to two decimal places on the way out.

export function round2(value) {
  return Math.round(value * 100) / 100;
}

export function add(a, b) {
  return round2(a + b);
}

/**
 * Split an amount evenly across `parts` payers.
 * Each payer is billed the same rounded share.
 */
export function splitEvenly(amount, parts) {
  const share = round2(amount / parts);
  return Array.from({ length: parts }, () => share);
}

export function sum(amounts) {
  return round2(amounts.reduce((total, amount) => total + amount, 0));
}
