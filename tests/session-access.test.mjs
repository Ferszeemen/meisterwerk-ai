import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { loadProjectModule } from "./helpers/load-project-module.mjs";
import { fakeSupabase } from "./helpers/fake-supabase.mjs";

const request = (ip) => new Request("https://demo.example.test/api/orders", {
  headers: ip === undefined ? {} : { "x-demo-client-ip": ip },
});
const person = {
  id: "00000000-0000-4000-8000-000000000001",
  email: "Max@Example.DE", email_confirmed_at: "2026-01-01T00:00:00Z",
};
const session = {
  id: "session-a", user_id: person.id, verified_email: "max@example.de",
  created_at: "2026-11-01T10:00:00Z", expires_at: "2099-01-01T00:00:00Z",
};

async function withEnv(values, run) {
  const old = Object.fromEntries(Object.keys(values).map(key => [key, process.env[key]]));
  Object.assign(process.env, values);
  try { return await run(); }
  finally {
    for (const [key, value] of Object.entries(old)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

function authFixture(user = person, adminResponse = { data: null, error: null }) {
  const db = fakeSupabase({ tables: { admin_users: adminResponse } });
  const { authorizeDemoUser } = loadProjectModule("lib/server/demo/auth.ts", {
    "@/lib/supabase/server": { createClient: async () => ({
      auth: { getUser: async () => ({ data: { user }, error: null }) },
    }) },
    "@/lib/supabase/admin": { createAdminClient: () => db.client },
  });
  return { authorizeDemoUser, ...db };
}

test("anonymous, unverified and owner identities never reach the admin lookup", async () => {
  await withEnv({ DEMO_TRUSTED_IP_HEADER: "x-demo-client-ip", DEMO_IP_HASH_SECRET: "s".repeat(32),
    OWNER_AUTH_USER_ID: person.id }, async () => {
    const anonymous = authFixture(null);
    assert.equal((await anonymous.authorizeDemoUser(request("127.0.0.1"))).status, 401);
    assert.equal(anonymous.queries.length, 0);
    const unverified = authFixture({ ...person, email_confirmed_at: null });
    assert.equal((await unverified.authorizeDemoUser(request("127.0.0.1"))).reason, "email_not_verified");
    assert.equal(unverified.queries.length, 0);
    const owner = authFixture(person);
    assert.equal((await owner.authorizeDemoUser(request("127.0.0.1"))).reason, "owner_account");
    assert.equal(owner.queries.length, 0);
  });
});

test("server hashes the trusted IP and normalizes verified email", async () => {
  await withEnv({ DEMO_TRUSTED_IP_HEADER: "x-demo-client-ip", DEMO_IP_HASH_SECRET: "h".repeat(32),
    OWNER_AUTH_USER_ID: "other" }, async () => {
    const db = authFixture();
    const result = await db.authorizeDemoUser(request("2001:DB8::1"));
    assert.equal(result.ok, true);
    assert.equal(result.verifiedEmail, "max@example.de");
    assert.equal(result.ipHash, createHmac("sha256", "h".repeat(32))
      .update("2001:db8::1").digest("hex"));
    assert.deepEqual(db.queries[0].filters, [["eq", "user_id", person.id]]);
  });
});

test("spoofable or missing reverse-proxy IP is rejected (no header fallback in production)", async (t) => {
  t.mock.method(console, "error", () => {});
  await withEnv({ DEMO_TRUSTED_IP_HEADER: "x-demo-client-ip", DEMO_IP_HASH_SECRET: "h".repeat(32),
    NODE_ENV: "production", OWNER_AUTH_USER_ID: "other" }, async () => {
    for (const ip of [undefined, "1.2.3.4, 5.6.7.8", "localhost", "1.2.3.4 injected",
      "x".repeat(129)]) {
      const db = authFixture();
      const result = await db.authorizeDemoUser(request(ip));
      assert.deepEqual({ status: result.status, reason: result.reason },
        { status: 503, reason: "demo_not_configured" });
      assert.equal(db.queries.length, 0);
    }
  });
});

test("admin role lookup errors fail closed; admin users are excluded", async (t) => {
  t.mock.method(console, "error", () => {});
  await withEnv({ DEMO_TRUSTED_IP_HEADER: "x-demo-client-ip", DEMO_IP_HASH_SECRET: "h".repeat(32),
    OWNER_AUTH_USER_ID: "other" }, async () => {
    assert.equal((await authFixture(person, { data: { user_id: person.id }, error: null })
      .authorizeDemoUser(request("127.0.0.1"))).reason, "owner_account");
    assert.equal((await authFixture(person, { data: null, error: { code: "DB_DOWN" } })
      .authorizeDemoUser(request("127.0.0.1"))).reason, "authorization_unavailable");
  });
});

function sessionFixture({ auth = { ok: true, userId: person.id, verifiedEmail: "max@example.de", ipHash: "hash" },
  settings = { data: { config: { enabled: true } }, error: null },
  lookup = { data: session, error: null } } = {}) {
  const db = fakeSupabase({ tables: { demo_settings: settings, demo_sessions: lookup } });
  const { requireDemoSession } = loadProjectModule("lib/server/demo/require-session.ts", {
    "@/lib/server/demo/auth": { authorizeDemoUser: async () => auth },
    "@/lib/supabase/admin": { createAdminClient: () => db.client },
  });
  return { requireDemoSession, ...db };
}

test("every privileged request loads only the latest active unexpired session for the user", async () => {
  const db = sessionFixture();
  const result = await db.requireDemoSession(request());
  assert.equal(result.ok, true);
  assert.equal(result.session.id, "session-a");
  assert.equal(result.session.ipHash, "hash");
  assert.deepEqual(db.queries[1].filters.slice(0, 2), [
    ["eq", "user_id", person.id], ["eq", "status", "active"],
  ]);
  assert.ok(db.queries[1].filters.some(([op, field]) => op === "gt" && field === "expires_at"));
  assert.deepEqual(db.queries[1].order, ["created_at", { ascending: false }]);
  assert.equal(db.queries[1].limit, 1);
});

test("inactive, disabled, mismatched-email and failed lookups deny access", async (t) => {
  t.mock.method(console, "error", () => {});
  const scenarios = [
    [{ auth: { ok: false, status: 401, reason: "not_authenticated" } }, 401, "not_authenticated", 0],
    [{ settings: { data: { config: { enabled: false } }, error: null } }, 503, "demo_disabled", 1],
    [{ settings: { data: null, error: { code: "down" } } }, 503, "demo_unavailable", 1],
    [{ lookup: { data: null, error: null } }, 403, "session_inactive", 2],
    [{ lookup: { data: null, error: { code: "down" } } }, 503, "session_lookup_failed", 2],
    [{ lookup: { data: { ...session, verified_email: "changed@example.de" }, error: null } },
      403, "email_changed", 2],
  ];
  for (const [options, status, reason, count] of scenarios) {
    const fixture = sessionFixture(options);
    const result = await fixture.requireDemoSession(request());
    assert.equal(result.ok, false);
    assert.equal(result.status, status);
    assert.equal(result.reason, reason);
    assert.equal(fixture.queries.length, count);
  }
});

test("order ownership requires both an existing UUID and the active session ID", async () => {
  const validId = "00000000-0000-4000-8000-000000000002";
  const db = fakeSupabase({ tables: { orders: { data: { id: validId }, error: null } } });
  const { ownsDemoOrder } = loadProjectModule("lib/server/demo/ownership.ts", {
    "@/lib/supabase/admin": { createAdminClient: () => db.client },
  });
  assert.equal(await ownsDemoOrder("not-a-uuid", "session-a"), false);
  assert.equal(db.queries.length, 0);
  assert.equal(await ownsDemoOrder(validId, "session-a"), true);
  assert.deepEqual(db.queries[0].filters, [
    ["eq", "id", validId], ["eq", "demo_session_id", "session-a"],
  ]);
  const missing = fakeSupabase({ tables: { orders: { data: null, error: null } } });
  const missingFn = loadProjectModule("lib/server/demo/ownership.ts", {
    "@/lib/supabase/admin": { createAdminClient: () => missing.client },
  }).ownsDemoOrder;
  assert.equal(await missingFn(validId, "other-session"), false);
});
