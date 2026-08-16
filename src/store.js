// In-memory stand-in for the orders table. Reads and writes are async so the
// store behaves like the real database driver.

const rows = new Map();

function tick() {
  return new Promise((resolve) => setImmediate(resolve));
}

export function reset() {
  rows.clear();
}

export async function insert(order) {
  await tick();
  rows.set(order.id, { ...order });
  return { ...order };
}

export async function read(id) {
  await tick();
  const row = rows.get(id);
  return row ? { ...row } : null;
}

export async function update(id, patch) {
  await tick();
  const row = rows.get(id);
  rows.set(id, { ...row, ...patch });
  return { ...rows.get(id) };
}
