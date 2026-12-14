import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const route = readFileSync(new URL("../app/api/admin/orders/[id]/thumbnails/route.ts", import.meta.url), "utf8");
const generator = readFileSync(new URL("../lib/server/orders/thumbnails/generate-order-thumbnails.ts", import.meta.url), "utf8");

test("thumbnail endpoint checks order ownership before throttling requests", () => {
  const ownership = route.indexOf("ownsDemoOrder(orderId, auth.session.id)");
  const throttle = route.indexOf("recentRequests.get(requestKey)");
  assert.ok(ownership >= 0 && throttle > ownership);
  assert.match(route, /RETRY_COOLDOWN_MS = 60_000/);
  assert.match(route, /status: 429, headers: \{ "Retry-After": "60" \}/);
});

test("thumbnail generator shares and releases in-flight work per order", () => {
  assert.match(generator, /inFlight\.get\(orderId\)/);
  assert.match(generator, /inFlight\.set\(orderId, job\)/);
  assert.match(generator, /finally \{[\s\S]*?inFlight\.delete\(orderId\)/);
});
