import test from "node:test";
import assert from "node:assert/strict";
import { loadProjectModule } from "./helpers/load-project-module.mjs";
const { mergeSelectedFiles, validateSelectedFiles } = loadProjectModule("lib/anfrage/file-selection.ts");
const file = (name, type = "image/png", size = 1, lastModified = 1) => ({ name, type, size, lastModified });
test("repeat selection appends unique photos and PDFs in selection order", () => {
  for (const [type, ext] of [["image/png", "png"], ["application/pdf", "pdf"]]) {
    const first = file("first." + ext, type);
    const second = file("second." + ext, type);
    const third = file("third." + ext, type);
    const current = [first, second];
    assert.deepEqual(mergeSelectedFiles(current, [{ ...first }, third, { ...third }]), [first, second, third]);
    assert.deepEqual(current, [first, second]);
    assert.equal(mergeSelectedFiles(current, [{ ...first, lastModified: 2 }]).length, 3);
  }
});
test("combined file count and byte limits apply to the entire selection", () => {
  const photos = Array.from({ length: 100 }, (_, i) => file(i + ".png"));
  const doc = file("plan.pdf", "application/pdf");
  assert.equal(validateSelectedFiles(photos.slice(0, 99), [doc]), null);
  assert.match(validateSelectedFiles(photos, [doc]), /100 Dateien/);
  const large = Array.from({ length: 19 }, (_, i) => file(i + ".png", "image/png", 10 * 1024 * 1024));
  assert.equal(validateSelectedFiles(large, [file("plan.pdf", "application/pdf", 10 * 1024 * 1024)]), null);
  assert.match(validateSelectedFiles(large, [file("plan.pdf", "application/pdf", 11 * 1024 * 1024)]), /200 MB/);
  assert.match(validateSelectedFiles([], Array.from({ length: 11 }, (_, i) => file(i + ".pdf", "application/pdf"))), /10 PDF/);
  assert.match(validateSelectedFiles([file("bad.svg", "image/svg+xml")], []), /JPG/);
});
