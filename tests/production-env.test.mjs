import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const checker = fileURLToPath(new URL("../scripts/check-production-env.mjs", import.meta.url));
const valid = {
  NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_example",
  SUPABASE_SECRET_KEY: "sb_secret_example",
  N8N_WEBHOOK_URL: "https://n8n.example.test/webhook/new_order",
  N8N_WEBHOOK_SECRET: "a".repeat(32),
  INTERNAL_API_SECRET: "a".repeat(32),
  OWNER_AUTH_USER_ID: "00000000-0000-4000-8000-000000000001",
  DEMO_IP_HASH_SECRET: "b".repeat(32),
  DEMO_TRUSTED_IP_HEADER: "x-meisterwerk-client-ip",
  APP_ORIGIN: "https://demo.example.test",
};

function check(overrides = {}) {
  return spawnSync(process.execPath, [checker], {
    encoding: "utf8",
    env: { ...valid, ...overrides },
  });
}

test("complete HTTPS production configuration passes", () => {
  const result = check();
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /check passed/);
});

test("missing trusted client-IP header is rejected before the app starts", () => {
  const result = check({ DEMO_TRUSTED_IP_HEADER: "" });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /DEMO_TRUSTED_IP_HEADER/);
});

test("malformed header and owner ID are rejected", () => {
  const result = check({ DEMO_TRUSTED_IP_HEADER: "x-real-ip, x-forwarded-for", OWNER_AUTH_USER_ID: "not-a-uuid" });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Invalid DEMO_TRUSTED_IP_HEADER/);
  assert.match(result.stderr, /Invalid OWNER_AUTH_USER_ID/);
});

test("weak internal and IP-hash secrets are rejected", () => {
  const result = check({ INTERNAL_API_SECRET: "short", DEMO_IP_HASH_SECRET: "too-short", N8N_WEBHOOK_SECRET: "tiny" });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /INTERNAL_API_SECRET/);
  assert.match(result.stderr, /DEMO_IP_HASH_SECRET/);
  assert.match(result.stderr, /N8N_WEBHOOK_SECRET/);
});

test("plain HTTP is rejected for external origins", () => {
  const result = check({ APP_ORIGIN: "http://example.test" });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /APP_ORIGIN/);
});
