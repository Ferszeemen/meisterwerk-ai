import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const workflow = JSON.parse(fs.readFileSync(
  new URL("../workflows/handwerker-ai_workflow.json", import.meta.url), "utf8"
));
const byName = (name) => {
  const node = workflow.nodes.find((item) => item.name === name);
  assert.ok(node, `Missing node ${name}`);
  return node;
};

test("n8n import is inactive and preserves every connection", () => {
  assert.equal(workflow.active, false);
  const names = workflow.nodes.map((node) => node.name);
  assert.equal(workflow.nodes.filter((node) => node.type !== "n8n-nodes-base.stickyNote").length, 47);
  assert.equal(new Set(names).size, names.length);
  for (const [from, data] of Object.entries(workflow.connections)) {
    assert.ok(names.includes(from), `unknown edge source ${from}`);
    for (const edges of data.main ?? []) for (const edge of edges ?? []) {
      assert.ok(names.includes(edge.node), `${from} targets missing ${edge.node}`);
    }
  }
});

test("Supabase HTTP requests use credential references, never literal API keys", () => {
  const requests = workflow.nodes.filter((node) =>
    node.type === "n8n-nodes-base.httpRequest" &&
    typeof node.parameters?.url === "string" &&
    /\.supabase\.co\//.test(node.parameters.url)
  );
  assert.equal(requests.length, 16);
  for (const node of requests) {
    assert.equal(node.parameters.authentication, "genericCredentialType", node.name);
    assert.equal(node.parameters.genericAuthType, "httpHeaderAuth", node.name);
    const credential = node.credentials?.httpHeaderAuth;
    assert.ok(credential?.id && credential?.name, node.name);
    assert.deepEqual(Object.keys(credential).sort(), ["id", "name"], node.name);
    assert.ok(!(node.parameters.headerParameters?.parameters ?? []).some(
      (header) => header.name?.toLowerCase() === "apikey"
    ), node.name);
  }
  assert.equal(new Set(requests.map((node) => node.credentials.httpHeaderAuth.id)).size, 1);
  assert.doesNotMatch(JSON.stringify(workflow), /sb_secret_[A-Za-z0-9_-]{8,}/);
});

test("AI completion and all failure paths target quota-aware RPC endpoints", () => {
  const rpc = {
    "Claim AI Processing": "demo_claim_auto_ai_processing",
    "Save Auto AI Result": "demo_save_auto_ai_result",
    "Photo Analysis Failed": "demo_fail_auto_ai_processing",
    "Estimate Analysis Failed": "demo_fail_auto_ai_processing",
    "Mark Photo Limit Exceeded": "demo_fail_auto_ai_processing",
    "Save Manual AI Result": "demo_save_manual_ai_result",
    "Finish Manual Photo Limit": "demo_finish_manual_ai_run",
    "Finish Manual Photo Error": "demo_finish_manual_ai_run",
    "Finish Manual Estimate Error": "demo_finish_manual_ai_run",
    "Claim Customer Email": "demo_claim_customer_email",
    "Claim Customer Email Manual": "demo_claim_customer_email",
    "Complete Email Delivery": "demo_complete_customer_email",
    "Fail Email Delivery": "demo_fail_customer_email",
  };
  for (const [name, routine] of Object.entries(rpc)) {
    const node = byName(name);
    assert.ok(node.parameters.url.endsWith(`/rpc/${routine}`), name);
  }
});

test("critical transformation errors reach failure-handling branches", () => {
  for (const name of ["Prepare Photos", "Get many rows", "Basic LLM Chain",
    "Prepare AI Input", "Parse AI Response", "Prepare AI Result", "Get Updated Order",
    "Prepare Customer Email"]) {
    assert.equal(byName(name).onError, "continueErrorOutput", name);
    assert.ok(workflow.connections[name].main[1]?.length, name);
  }
  assert.ok(byName("Fail Email Delivery").parameters.jsonBody.includes("Normalize Email Claim"));
});

test("JavaScript n8n nodes parse and email stays idempotent", () => {
  for (const node of workflow.nodes) if (node.type === "n8n-nodes-base.code") {
    assert.doesNotThrow(() => new Function(node.parameters.jsCode), node.name);
  }
  assert.ok(byName("Send Customer Email").parameters.headerParameters.parameters
    .some((header) => header.name === "Idempotency-Key"));
  assert.ok(byName("Get Updated Order").parameters.queryParameters.parameters
    .some((param) => param.name === "select" && param.value.includes("ai_estimate_min")));
});
