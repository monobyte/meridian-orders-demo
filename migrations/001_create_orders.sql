-- Orders and their payment state.

CREATE TABLE orders (
  id      TEXT PRIMARY KEY,
  total   REAL NOT NULL,
  paid    REAL NOT NULL DEFAULT 0,
  status  TEXT NOT NULL DEFAULT 'open'
);

CREATE INDEX orders_status_idx ON orders (status);
