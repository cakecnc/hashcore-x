import assert from "node:assert/strict";
import { test } from "node:test";
import { inspectFileHeader } from "../lib/recovery/file-inspection";

test("identifies ZIP and its first-entry encryption flag without reading contents", () => {
  const header = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00, 0x01, 0x00]);
  const result = inspectFileHeader(header, "private.zip");
  assert.equal(result.format, "ZIP");
  assert.equal(result.zipFirstEntryEncrypted, true);
  assert.match(result.warning ?? "", /첫 번째 ZIP 항목/);
});

test("does not claim unencrypted file from a ZIP first entry without flag", () => {
  const header = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00, 0x00, 0x00]);
  const result = inspectFileHeader(header, "example.docx");
  assert.equal(result.format, "ZIP");
  assert.equal(result.zipFirstEntryEncrypted, false);
  assert.match(result.warning ?? "", /다른 항목/);
});

test("recognizes common archive and document signatures", () => {
  assert.equal(inspectFileHeader(new Uint8Array([0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c]), "a.7z").format, "7z");
  assert.equal(inspectFileHeader(new Uint8Array([0x52, 0x61, 0x72, 0x21, 0x1a, 0x07, 0x01, 0x00]), "a.rar").format, "RAR5");
  assert.equal(inspectFileHeader(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]), "a.pdf").format, "PDF");
  assert.equal(inspectFileHeader(new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]), "a.xls").format, "OLE");
});

test("does not trust file extension as format proof", () => {
  const result = inspectFileHeader(new Uint8Array([1, 2, 3, 4, 5]), "misleading.zip");
  assert.equal(result.format, "UNKNOWN");
  assert.match(result.warning ?? "", /확장자만으로/);
});
