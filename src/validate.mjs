#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

export const SAFE_BYTE_RANGES = Object.freeze({
  photo: Object.freeze({ minBytes: 20_480, maxBytes: 49_999 }),
  signature: Object.freeze({ minBytes: 10_240, maxBytes: 20_000 }),
});

/**
 * Parse basic JPEG metadata (dimensions from SOF marker and DPI from JFIF APP0)
 * without external dependencies.
 */
export function inspectJpeg(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length < 4) {
    throw new Error("Input must be a non-empty Uint8Array.");
  }
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) {
    throw new Error("Not a valid JPEG file (missing SOI marker 0xFFD8).");
  }

  let offset = 2;
  let width = null;
  let height = null;
  let dpi = null;

  while (offset < bytes.length) {
    if (bytes[offset++] !== 0xff) break;
    while (offset < bytes.length && bytes[offset] === 0xff) offset++;
    if (offset >= bytes.length) break;

    const marker = bytes[offset++];
    if (marker === 0xd9 || marker === 0xda) break; // EOI or SOS
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    if (offset + 2 > bytes.length) break;

    const length = (bytes[offset] << 8) | bytes[offset + 1];
    const dataStart = offset + 2;
    if (length < 2 || offset + length > bytes.length) break;

    // JFIF APP0 DPI
    if (
      marker === 0xe0 &&
      length >= 16 &&
      bytes[dataStart] === 0x4a &&
      bytes[dataStart + 1] === 0x46 &&
      bytes[dataStart + 2] === 0x49 &&
      bytes[dataStart + 3] === 0x46 &&
      bytes[dataStart + 4] === 0x00 &&
      bytes[dataStart + 7] === 1
    ) {
      dpi = {
        x: (bytes[dataStart + 8] << 8) | bytes[dataStart + 9],
        y: (bytes[dataStart + 10] << 8) | bytes[dataStart + 11],
      };
    }

    // SOF0 / SOF1 / SOF2 frame dimensions
    if (
      (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) &&
      length >= 7
    ) {
      height = (bytes[dataStart + 1] << 8) | bytes[dataStart + 2];
      width = (bytes[dataStart + 3] << 8) | bytes[dataStart + 4];
    }

    offset += length;
  }

  return {
    bytes: bytes.length,
    decimalKb: Number((bytes.length / 1000).toFixed(2)),
    binaryKib: Number((bytes.length / 1024).toFixed(2)),
    width,
    height,
    dpi,
  };
}

/**
 * Validate a JPEG buffer against TNPSC photo or signature safe byte bounds.
 */
export function validateTnpscJpeg(bytes, type = "signature") {
  if (type !== "photo" && type !== "signature") {
    throw new Error(`Unsupported type "${type}". Use "photo" or "signature".`);
  }
  const meta = inspectJpeg(bytes);
  const range = SAFE_BYTE_RANGES[type];
  const issues = [];

  if (meta.bytes < range.minBytes) {
    issues.push(
      `File size ${meta.bytes} B is below the binary-safe floor (${range.minBytes} B).`
    );
  }
  if (meta.bytes > range.maxBytes) {
    issues.push(
      `File size ${meta.bytes} B exceeds the decimal-safe ceiling (${range.maxBytes} B).`
    );
  }
  if (meta.width === null || meta.height === null) {
    issues.push("Could not read JPEG pixel dimensions.");
  }

  return {
    type,
    ok: issues.length === 0,
    ...meta,
    safeRange: range,
    issues,
  };
}

const isCli =
  process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];

if (isCli) {
  const filePath = process.argv[2];
  const typeFlagIdx = process.argv.indexOf("--type");
  const type = typeFlagIdx !== -1 ? process.argv[typeFlagIdx + 1] : "signature";

  if (!filePath) {
    console.error("Usage: node src/validate.mjs <file.jpg> --type <photo|signature>");
    process.exit(1);
  }

  const buffer = await readFile(filePath);
  const report = validateTnpscJpeg(new Uint8Array(buffer), type);
  console.log(JSON.stringify(report, null, 2));
  process.exit(report.ok ? 0 : 2);
}
