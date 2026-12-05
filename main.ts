// main.ts — make.fun entry runner for "The World in One Image — 5 December 2026".
//
// The competition image (entry.png, sitting next to this file) is validated
// against the contest gate and then copied byte-for-byte into the output
// directory. Validation covers size, format (by magic bytes), pixel
// dimensions parsed from the file itself, and overall well-formedness.
// Any failure aborts with a message on stderr and exit code 1, and nothing
// is written to the output directory.
//
// Run with:  node main.ts
// Output dir: $MAKEFUN_OUTPUT_DIR when set, otherwise /output.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// This file is executed directly by Node's type stripping, so there is no
// CommonJS wrapper and no __dirname. The script's own directory is recovered
// from import.meta.url instead, which works for a .ts module run this way.
const scriptDir: string = dirname(fileURLToPath(import.meta.url));

const MAX_BYTES = 1_048_576; // 1 MiB hard limit from the competition rules
const MAX_DIMENSION = 1024; // neither side may exceed 1024 pixels

const PNG_SIGNATURE: number[] = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

type ImageKind = "png" | "jpeg";

interface ImageInfo {
  kind: ImageKind;
  width: number;
  height: number;
}

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function detectKind(bytes: Uint8Array): ImageKind | null {
  const isPng =
    bytes.length >= PNG_SIGNATURE.length &&
    PNG_SIGNATURE.every((value, index) => bytes[index] === value);
  if (isPng) return "png";
  const isJpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (isJpeg) return "jpeg";
  return null;
}

function readU32BE(bytes: Uint8Array, offset: number): number {
  return (
    ((bytes[offset] << 24) | (bytes[offset + 1] << 16) | (bytes[offset + 2] << 8) | bytes[offset + 3]) >>>
    0
  );
}

function readU16BE(bytes: Uint8Array, offset: number): number {
  return (bytes[offset] << 8) | bytes[offset + 1];
}

// PNG layout: 8-byte signature, then the IHDR chunk whose data starts with
// width and height as big-endian uint32 at absolute offsets 16 and 20.
function pngDimensions(bytes: Uint8Array): { width: number; height: number } {
  if (bytes.length < 24) fail("PNG file is too short to contain an IHDR chunk");
  return { width: readU32BE(bytes, 16), height: readU32BE(bytes, 20) };
}

// JPEG files are a chain of segments: 0xFF, a marker byte, and (for most
// markers) a big-endian uint16 length that includes its own two bytes.
// Walk the chain until a Start Of Frame segment turns up; its payload is
// precision (1 byte), height (uint16), width (uint16).
function jpegDimensions(bytes: Uint8Array): { width: number; height: number } {
  let offset = 2; // skip the SOI marker (FF D8)
  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) fail(`JPEG segment at offset ${offset} does not start with 0xFF`);
    const marker = bytes[offset + 1];
    // Standalone markers carry no length field: TEM (01), RST0-7 (D0-D7),
    // SOI (D8) and EOI (D9).
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) {
      offset += 2;
      continue;
    }
    const segmentLength = readU16BE(bytes, offset + 2);
    if (segmentLength < 2) fail(`JPEG segment at offset ${offset} has an invalid length`);
    const isStartOfFrame =
      marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (isStartOfFrame) {
      if (offset + 9 > bytes.length) fail("JPEG Start Of Frame segment is truncated");
      const height = readU16BE(bytes, offset + 5);
      const width = readU16BE(bytes, offset + 7);
      return { width, height };
    }
    offset += 2 + segmentLength;
  }
  fail("no Start Of Frame segment found in JPEG data");
}

// A truncated download can still carry a valid header, so confirm the file
// actually ends where its format says it should. A PNG finishes with the
// IEND chunk: a zero length, the type bytes "IEND", and a CRC — meaning the
// four bytes at length-8 spell IEND. A JPEG finishes with the EOI marker
// FF D9 in its last two bytes.
function checkCompleteness(bytes: Uint8Array, kind: ImageKind): void {
  if (kind === "png") {
    const tail = bytes.subarray(bytes.length - 8, bytes.length - 4);
    const spellsIend =
      tail[0] === 0x49 && tail[1] === 0x45 && tail[2] === 0x4e && tail[3] === 0x44;
    if (!spellsIend) fail("PNG file does not end with the IEND chunk (truncated?)");
  } else {
    const last = bytes.length - 1;
    if (bytes[last - 1] !== 0xff || bytes[last] !== 0xd9) {
      fail("JPEG file does not end with the FF D9 end-of-image marker (truncated?)");
    }
  }
}

function inspect(bytes: Uint8Array): ImageInfo {
  if (bytes.length < 8) fail(`file is only ${bytes.length} bytes; too small to be an image`);
  if (bytes.length > MAX_BYTES) {
    fail(`file is ${bytes.length} bytes, over the ${MAX_BYTES}-byte limit`);
  }
  const kind = detectKind(bytes);
  if (kind === null) fail("unrecognised format: magic bytes are neither PNG nor JPEG");
  checkCompleteness(bytes, kind);
  const { width, height } = kind === "png" ? pngDimensions(bytes) : jpegDimensions(bytes);
  if (width < 1 || width > MAX_DIMENSION || height < 1 || height > MAX_DIMENSION) {
    fail(`dimensions ${width}x${height} are outside the allowed 1..${MAX_DIMENSION} range`);
  }
  return { kind, width, height };
}

function main(): void {
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const sourcePath = join(scriptDir, "entry.png");

  let bytes: Uint8Array;
  try {
    bytes = readFileSync(sourcePath);
  } catch {
    fail(`cannot read the entry image at ${sourcePath}`);
  }

  const info = inspect(bytes);

  mkdirSync(outputDir, { recursive: true });
  const targetPath = join(outputDir, "entry.png");
  writeFileSync(targetPath, bytes);
  console.log(
    `entry.png: ${info.kind}, ${info.width}x${info.height}, ${bytes.length} bytes -> ${targetPath}`,
  );
}

main();
