import test from "node:test";
import assert from "node:assert/strict";
import { loadProjectModule } from "./helpers/load-project-module.mjs";
import { fakeSupabase } from "./helpers/fake-supabase.mjs";

const ownerId = "00000000-0000-4000-8000-000000000099";
const settings = { enabled: true, session_hours: 24, seed_orders: 2,
  ai_global_24h: 100, private_config: "preserved" };

function fixture() {
  const db = fakeSupabase({ tables: { demo_settings: query => query.action === "read"
    ? { data: { config: settings }, error: null }
    : { data: null, error: null } } });
  const { saveOwnerSettings } = loadProjectModule("lib/server/owner/settings.ts", {
    "@/lib/supabase/admin": { createAdminClient: () => db.client },
  });
  return { save: patch => saveOwnerSettings(ownerId, patch), ...db };
}

test("owner can update documented limit boundaries and preserve unrelated settings", async () => {
  const db = fixture();
  assert.deepEqual(await db.save({ enabled: false, session_hours: 168,
    seed_orders: 0, ai_global_24h: 1000 }), { ok: true });
  const write = db.queries.find(q => q.action === "update");
  assert.deepEqual(write.value.config, {
    ...settings, enabled: false, session_hours: 168, seed_orders: 0, ai_global_24h: 1000,
  });
  assert.equal(write.value.updated_by, ownerId);
  assert.deepEqual(write.filters, [["eq", "id", true]]);
});

test("owner settings reject unknown keys, non-integers and out-of-range limits before touching DB", async () => {
  const db = fixture();
  for (const patch of [null, [], { admin_password: "hacked" },
    { session_hours: 0 }, { session_hours: 169 }, { session_hours: 1.5 },
    { seed_orders: -1 }, { seed_orders: 6 }, { enabled: "true" },
    { ai_global_24h: Infinity }, { ai_global_24h: NaN }]) {
    const result = await db.save(patch);
    assert.deepEqual(result, { ok: false, reason: "invalid_settings" });
  }
  assert.equal(db.queries.length, 0);
});

test("owner HTTP endpoint refuses non-owner calls before reading any request body", async () => {
  let invoked = false;
  const { PATCH } = loadProjectModule("app/api/owner/settings/route.ts", {
    "@/lib/server/owner/auth": { getOwner: async () => null },
    "@/lib/server/owner/settings": { saveOwnerSettings: async () => {
      invoked = true; return { ok: true };
    } },
  });
  const response = await PATCH(new Request("https://demo.example.test/api/owner/settings", {
    method: "PATCH", body: "not JSON",
  }));
  assert.equal(response.status, 403);
  assert.equal(invoked, false);
});
