import test from "node:test";
import assert from "node:assert/strict";
import { loadProjectModule } from "./helpers/load-project-module.mjs";

function fixture(result = { processed: 2, failed: 1 }) {
  let calls = 0;
  const { POST } = loadProjectModule("app/api/internal/demo/cleanup/route.ts", {
    "@/lib/server/demo/cleanup": { processDemoCleanupJobs: async () => {
      calls++;
      if (result instanceof Error) throw result;
      return result;
    } },
  });
  const send = auth => POST(new Request("https://demo.example.test/internal/cleanup", {
    method: "POST", headers: auth === undefined ? {} : { authorization: auth },
  }));
  return { send, get calls() { return calls; } };
}

async function withSecret(secret, run) {
  const old = process.env.INTERNAL_API_SECRET;
  if (secret === null) delete process.env.INTERNAL_API_SECRET;
  else process.env.INTERNAL_API_SECRET = secret;
  try { await run(); }
  finally {
    if (old === undefined) delete process.env.INTERNAL_API_SECRET;
    else process.env.INTERNAL_API_SECRET = old;
  }
}

test("cleanup worker is unreachable without a strong matching bearer secret", async () => {
  for (const secret of [null, "short", "s".repeat(32)]) {
    await withSecret(secret, async () => {
      const f = fixture();
      for (const auth of [undefined, "Bearer wrong", "Bearer "+"s".repeat(31)+"x"]) {
        assert.equal((await f.send(auth)).status, 401);
      }
      assert.equal(f.calls, 0);
    });
  }
});

test("valid cleanup bearer executes once and response cannot be cached", async () => {
  await withSecret("s".repeat(32), async () => {
    const f = fixture();
    const result = await f.send("Bearer "+"s".repeat(32));
    assert.equal(result.status, 200);
    assert.equal(result.headers.get("Cache-Control"), "no-store");
    assert.deepEqual(await result.json(), { ok: true, processed: 2, failed: 1 });
    assert.equal(f.calls, 1);
  });
});

test("cleanup backend failures return 503 without leaking internal details", async (t) => {
  t.mock.method(console, "error", () => {});
  await withSecret("s".repeat(32), async () => {
    const f = fixture(new Error("database credentials unavailable"));
    const result = await f.send("Bearer "+"s".repeat(32));
    assert.equal(result.status, 503);
    assert.deepEqual(await result.json(), { ok: false });
    assert.equal(f.calls, 1);
  });
});
