import test from "node:test";
import assert from "node:assert/strict";
import { loadProjectModule } from "./helpers/load-project-module.mjs";
import { fakeSupabase } from "./helpers/fake-supabase.mjs";

const orderId = "00000000-0000-4000-8000-000000000011";

test("thumbnail API checks ownership before throttle, sends Retry-After, retries after cooldown", async (t) => {
  let now = 1_000_000;
  t.mock.method(Date, "now", () => now);
  let owned = true;
  let generated = 0;
  const { POST } = loadProjectModule("app/api/admin/orders/[id]/thumbnails/route.ts", {
    "@/lib/server/admin/authorize-admin-api": { authorizeAdminApi: async () => ({
      ok: true, session: { id: "session-a" },
    }) },
    "@/lib/server/demo/ownership": { ownsDemoOrder: async () => owned },
    "@/lib/server/orders/thumbnails/generate-order-thumbnails": {
      generateOrderThumbnails: async () => { generated++; return { generated: 1 }; },
    },
  });
  const send = () => POST(new Request("https://demo.example.test/thumbnails", {
    method: "POST",
  }), { params: Promise.resolve({ id: orderId }) });

  assert.equal((await send()).status, 200);
  const limited = await send();
  assert.equal(limited.status, 429);
  assert.equal(limited.headers.get("Retry-After"), "60");
  owned = false;
  assert.equal((await send()).status, 404);
  owned = true;
  now += 60_000;
  assert.equal((await send()).status, 200);
  assert.equal(generated, 2);
});

test("generator deduplicates concurrent work and releases key after success", async () => {
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  const db = fakeSupabase({ tables: { attachments: query => query.action === "read"
    ? { data: [
      { id: "a", storage_path: "p/a.jpg", thumbnail_path: null },
      { id: "b", storage_path: "p/b.jpg", thumbnail_path: "p/b-thumb.jpg" },
    ], error: null } : { data: null, error: null } } });
  let calls = 0;
  const { generateOrderThumbnails } = loadProjectModule(
    "lib/server/orders/thumbnails/generate-order-thumbnails.ts", {
      "@/lib/supabase/admin": { createAdminClient: () => db.client },
      "@/lib/server/orders/thumbnails/create-thumbnail": { createThumbnail: async () => {
        calls++; await gate; return { thumbnailPath: "p/a-thumb.jpg" };
      } },
    },
  );
  const first = generateOrderThumbnails(orderId);
  const second = generateOrderThumbnails(orderId);
  release();
  assert.deepEqual(await Promise.all([first, second]), [
    { total: 2, generated: 1, skipped: 1, failed: 0 },
    { total: 2, generated: 1, skipped: 1, failed: 0 },
  ]);
  assert.equal(calls, 1);
  assert.equal(db.queries.filter(q => q.action === "update").length, 1);
  assert.equal(db.queries.filter(q => q.action === "read").length, 1);
  await generateOrderThumbnails(orderId);
  assert.equal(calls, 2, "new request after completion can retry");
});
