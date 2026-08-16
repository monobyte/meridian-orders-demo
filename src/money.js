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
 * Whole cents are allocated exactly; the first ordered payers receive any
 * remainder cents.
 */
export function splitEvenly(amount, parts) {
  // Inputs that are not already two-decimal amounts retain the legacy path.
  if (round2(amount) !== amount) {
    const share = round2(amount / parts);
    return Array.from({ length: parts }, () => share);
  }

  const totalCents = Math.round(amount * 100);
  const shareCents = Math.trunc(totalCents / parts);
  const remainderCents = totalCents - (shareCents * parts);
  const remainderStep = Math.sign(remainderCents);

  return Array.from({ length: parts }, (_, index) => (
    (shareCents + (index < Math.abs(remainderCents) ? remainderStep : 0)) / 100
  ));
}

export function sum(amounts) {
  return round2(amounts.reduce((total, amount) => total + amount, 0));
}
