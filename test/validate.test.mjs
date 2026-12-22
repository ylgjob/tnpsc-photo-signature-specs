import test from "node:test";
import assert from "node:assert/strict";
import { inspectJpeg, validateTnpscJpeg } from "../src/validate.mjs";

function makeMinimalJpeg({ width, height, dpi, targetBytes }) {
  const header = [
    0xff, 0xd8,
    // JFIF APP0 (length 16)
    0xff, 0xe0, 0x00, 0x10,
    0x4a, 0x46, 0x49, 0x46, 0x00,
    0x01, 0x01, 0x01,
    (dpi >> 8) & 0xff, dpi & 0xff,
    (dpi >> 8) & 0xff, dpi & 0xff,
    0x00, 0x00,
    // SOF0 (length 11)
    0xff, 0xc0, 0x00, 0x0b, 0x08,
    (height >> 8) & 0xff, height & 0xff,
    (width >> 8) & 0xff, width & 0xff,
    0x01, 0x01, 0x11, 0x00,
    // SOS
    0xff, 0xda, 0x00, 0x08, 0x01, 0x01, 0x00, 0x00, 0x3f, 0x00,
  ];
  const padLen = Math.max(0, targetBytes - header.length - 2);
  const out = new Uint8Array(header.length + padLen + 2);
  out.set(header, 0);
  out[out.length - 2] = 0xff;
  out[out.length - 1] = 0xd9;
  return out;
}

test("inspectJpeg reads dimensions and 200 DPI", () => {
  const jpg = makeMinimalJpeg({ width: 400, height: 133, dpi: 200, targetBytes: 15_000 });
  const meta = inspectJpeg(jpg);
  assert.equal(meta.width, 400);
  assert.equal(meta.height, 133);
  assert.deepEqual(meta.dpi, { x: 200, y: 200 });
  assert.equal(meta.bytes, 15_000);
});

test("validateTnpscJpeg passes a signature inside the 1000/1024 intersection", () => {
  const jpg = makeMinimalJpeg({ width: 400, height: 133, dpi: 200, targetBytes: 15_000 });
  const result = validateTnpscJpeg(jpg, "signature");
  assert.equal(result.ok, true);
  assert.equal(result.issues.length, 0);
});

test("validateTnpscJpeg flags a signature in the 20,001–20,480 B ambiguity zone", () => {
  const jpg = makeMinimalJpeg({ width: 400, height: 133, dpi: 200, targetBytes: 20_200 });
  const result = validateTnpscJpeg(jpg, "signature");
  assert.equal(result.ok, false);
  assert.match(result.issues[0], /decimal-safe ceiling/);
});

test("validateTnpscJpeg passes a 35 KB photo", () => {
  const jpg = makeMinimalJpeg({ width: 276, height: 354, dpi: 200, targetBytes: 35_000 });
  const result = validateTnpscJpeg(jpg, "photo");
  assert.equal(result.ok, true);
});
