import test from "node:test";
import assert from "node:assert/strict";
import { loadProjectModule } from "./helpers/load-project-module.mjs";

const { validateOrderForm } = loadProjectModule("lib/form-validation/order.ts");
const { validateAdminOrderForm } = loadProjectModule("lib/form-validation/admin-order.ts");
const { validateFiles, isValidUUID, getExtension } = loadProjectModule(
  "lib/server/orders/intake-validation.ts",
);
const { validatePrepareAdminAttachmentUpload, validateConfirmAdminAttachmentUpload } =
  loadProjectModule("lib/server/admin/orders/attachments/upload/upload-validation.ts");

const validCustomer = {
  name: "Max Mustermann", phone: "+49 211 123456", email: "max@example.de",
  plz: "40210", location: "Düsseldorf", description: "Wasserhahn ist undicht.",
};
const validAdmin = {
  status: "in_progress", manualEstimateMin: "", manualEstimateMax: "",
  customerName: "Max", customerEmail: "", customerPhone: "", customerPlz: "",
  customerLocation: "", subject: "", description: "", adminNotes: "",
};
const file = (attachmentType, type, size = 1024, name = "file") =>
  ({ attachmentType, type, size, name });
const mb = 1024 * 1024;

test("public order: accepts trimmed valid fields and optional empty location", () => {
  assert.deepEqual(validateOrderForm({ ...validCustomer, location: "  ", name: " Max " }), {});
  assert.deepEqual(validateOrderForm(validCustomer), {});
});

test("public order: rejects bad email, postal code and short required fields", () => {
  const errors = validateOrderForm({
    ...validCustomer, name: "X", phone: "123", email: "a@@b", plz: "4021A",
    location: "AB", description: "short",
  });
  assert.deepEqual(Object.keys(errors).sort(),
    ["name", "phone", "email", "plz", "location", "description"].sort());
  assert.ok(validateOrderForm({ ...validCustomer, email: "" }).email);
});

test("public order: enforces exact length boundaries, not just non-empty values", () => {
  assert.deepEqual(validateOrderForm({
    ...validCustomer, name: "N".repeat(120), phone: "1".repeat(40),
    email: `${"a".repeat(249)}@b.de`, location: "L".repeat(120),
    description: "D".repeat(5000),
  }), {});
  const bad = validateOrderForm({
    ...validCustomer, name: "N".repeat(121), phone: "1".repeat(41),
    location: "L".repeat(121), description: "D".repeat(5001),
  });
  assert.deepEqual(Object.keys(bad).sort(), ["name", "phone", "location", "description"].sort());
});

test("admin editor: rejects invalid status, amounts and inverted price range", () => {
  assert.deepEqual(validateAdminOrderForm(validAdmin), {});
  assert.ok(validateAdminOrderForm({ ...validAdmin, status: "deleted" }).status);
  for (const amount of ["-1", "1.5", "1e3", "NaN", "9007199254740992"]) {
    assert.ok(validateAdminOrderForm({ ...validAdmin, manualEstimateMin: amount }).manualEstimateMin, amount);
  }
  assert.ok(validateAdminOrderForm({
    ...validAdmin, manualEstimateMin: "200", manualEstimateMax: "100",
  }).manualEstimateMin);
  assert.deepEqual(validateAdminOrderForm({
    ...validAdmin, manualEstimateMin: "0", manualEstimateMax: "100",
  }), {});
});

test("admin editor: checks maximum lengths and email without requiring optional fields", () => {
  assert.ok(validateAdminOrderForm({ ...validAdmin, customerName: "  " }).customerName);
  assert.ok(validateAdminOrderForm({ ...validAdmin, customerName: "n".repeat(201) }).customerName);
  assert.ok(validateAdminOrderForm({ ...validAdmin, adminNotes: "x".repeat(20_001) }).adminNotes);
  assert.ok(validateAdminOrderForm({ ...validAdmin, customerEmail: "not-an-email" }).customerEmail);
  assert.deepEqual(validateAdminOrderForm({ ...validAdmin, customerEmail: "max@example.de" }), {});
});

test("intake: accepts supported types case-insensitively and preserves file order", () => {
  const result = validateFiles([
    file("photo", "IMAGE/JPEG", 3, "  photo.jpg  "),
    file("photo", "image/png", 7, "photo.png"),
    file("document", "application/pdf", 9, "doc.pdf"),
  ]);
  assert.equal(result.ok, true);
  assert.deepEqual(result.files.map(({ name, type }) => [name, type]), [
    ["photo.jpg", "image/jpeg"], ["photo.png", "image/png"],
    ["doc.pdf", "application/pdf"],
  ]);
  assert.equal(getExtension("image/png"), "png");
  assert.equal(getExtension("application/pdf"), "pdf");
});

test("intake: rejects malformed metadata and mixed-up MIME categories", () => {
  for (const value of [null, {}, "abc"]) assert.equal(validateFiles(value).ok, false);
  for (const value of [null, {}, file("photo", "image/jpeg", 0),
    file("photo", "image/jpeg", 1.2), file("photo", "image/jpeg", Infinity),
    file("photo", "application/pdf"), file("document", "image/png"),
    file("document", "application/zip"), file("unknown", "image/png"),
    file("photo", "image/jpeg", 10, " "),
    file("photo", "image/jpeg", 10, "n".repeat(256))]) {
    assert.equal(validateFiles([value]).ok, false, JSON.stringify(value));
  }
});

test("intake: applies both per-file and per-order limits", () => {
  assert.equal(validateFiles([file("photo", "image/jpeg", 10 * mb)]).ok, true);
  assert.equal(validateFiles([file("document", "application/pdf", 20 * mb)]).ok, true);
  assert.equal(validateFiles([file("photo", "image/jpeg", 10 * mb + 1)]).ok, false);
  assert.equal(validateFiles([file("document", "application/pdf", 20 * mb + 1)]).ok, false);
  assert.equal(validateFiles(Array.from({ length: 101 }, (_, i) =>
    file("photo", "image/jpeg", 1, `p${i}`))).ok, false);
  assert.equal(validateFiles(Array.from({ length: 11 }, (_, i) =>
    file("document", "application/pdf", 1, `d${i}`))).ok, false);
  assert.equal(validateFiles(Array.from({ length: 51 }, (_, i) =>
    file("photo", "image/jpeg", 10 * mb, `p${i}`))).ok, false);
});

test("intake: idempotency keys are version-4 UUIDs", () => {
  assert.equal(isValidUUID("00000000-0000-4000-8000-000000000001"), true);
  assert.equal(isValidUUID("00000000-0000-1000-8000-000000000001"), false);
  assert.equal(isValidUUID("00000000-0000-4000-0000-000000000001"), false);
});

test("admin upload: accepts exact photo/PDF caps and rejects unknown types and sizes", () => {
  for (const [mimeType, sizeBytes, extension, attachmentType] of [
    ["image/jpeg", 10 * mb, "jpg", "photo"],
    ["image/png", 10 * mb, "png", "photo"],
    ["application/pdf", 20 * mb, "pdf", "document"],
  ]) {
    assert.deepEqual(validatePrepareAdminAttachmentUpload({
      fileName: "  test  ", mimeType, sizeBytes,
    }), { ok: true, data: { fileName: "test", mimeType, sizeBytes, attachmentType, extension } });
  }
  for (const body of [
    { fileName: "a", mimeType: "image/webp", sizeBytes: 1 },
    { fileName: "a", mimeType: "image/jpeg", sizeBytes: 10 * mb + 1 },
    { fileName: "a", mimeType: "application/pdf", sizeBytes: 20 * mb + 1 },
    { fileName: " ", mimeType: "image/png", sizeBytes: 1 },
    { fileName: "a", mimeType: "image/png", sizeBytes: NaN },
  ]) assert.equal(validatePrepareAdminAttachmentUpload(body).ok, false);
});

test("admin upload: confirmation binds attachment ID, extension, folder and MIME", () => {
  const orderId = "00000000-0000-4000-8000-000000000001";
  const attachmentId = "00000000-0000-4000-8000-000000000002";
  const valid = {
    attachmentId, storagePath: `${orderId}/${attachmentId}.jpg`,
    originalName: "one.jpg", mimeType: "image/jpeg", sizeBytes: 10,
    attachmentType: "photo",
  };
  assert.equal(validateConfirmAdminAttachmentUpload(orderId, valid).ok, true);
  for (const body of [
    { ...valid, storagePath: `another/${attachmentId}.jpg` },
    { ...valid, storagePath: `${orderId}/${attachmentId}.pdf` },
    { ...valid, attachmentType: "document" },
    { ...valid, sizeBytes: 0 },
  ]) assert.equal(validateConfirmAdminAttachmentUpload(orderId, body).ok, false);
});
