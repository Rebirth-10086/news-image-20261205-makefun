// Entry runner — "The World in One Image", 5 December 2026 (make.fun).
//
// What this program does, in order:
//   1. loads entry.png from its own folder,
//   2. proves the picture is inside the contest limits (byte size, real
//      format, pixel dimensions, not truncated),
//   3. copies it untouched into the output folder and says what it did.
//
// The output folder is $MAKEFUN_OUTPUT_DIR if the environment provides
// one, and /output otherwise. A picture that fails any proof stops the
// program with exit code 1 before anything is copied.

import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ownFolder = dirname(fileURLToPath(import.meta.url));
const picturePath = join(ownFolder, "entry.png");
const outFolder = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const BYTE_LIMIT = 1048576;
const SIDE_LIMIT = 1024;

function stop(reason: string): never {
  console.error(`entry refused: ${reason}`);
  process.exit(1);
}

const u16be = (buf: Uint8Array, at: number): number => (buf[at] << 8) | buf[at + 1];
const u32be = (buf: Uint8Array, at: number): number =>
  buf[at] * 16777216 + buf[at + 1] * 65536 + buf[at + 2] * 256 + buf[at + 3];

// Format sniffing trusts the leading bytes only: the eight-byte PNG
// signature, or the JPEG SOI pair FF D8 followed by another FF.
function sniffFormat(buf: Uint8Array): "png" | "jpeg" | null {
  const pngMagic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (buf.length >= 8 && pngMagic.every((byte, i) => buf[i] === byte)) return "png";
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpeg";
  return null;
}

// A PNG declares its canvas in the IHDR chunk: width and height sit at
// fixed offsets 16 and 20, each a big-endian 32-bit integer.
function pngCanvas(buf: Uint8Array): [number, number] {
  if (buf.length < 24) stop("png header is cut short");
  return [u32be(buf, 16), u32be(buf, 20)];
}

// A JPEG is a walk of segments. Each begins with FF and a marker byte;
// most then carry a 16-bit length that counts its own two bytes too.
// The first Start Of Frame segment met on the walk holds the canvas:
// one precision byte, then height, then width.
function jpegCanvas(buf: Uint8Array): [number, number] {
  let at = 2;
  while (at + 9 <= buf.length) {
    if (buf[at] !== 0xff) stop(`jpeg segment at byte ${at} lacks its 0xFF lead`);
    const marker = buf[at + 1];
    const standalone = marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9);
    if (standalone) {
      at += 2;
      continue;
    }
    const segLen = u16be(buf, at + 2);
    if (segLen < 2) stop(`jpeg segment at byte ${at} claims length ${segLen}`);
    const frameHeader =
      marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (frameHeader) return [u16be(buf, at + 7), u16be(buf, at + 5)];
    at += 2 + segLen;
  }
  stop("jpeg holds no frame header segment");
}

// Headers alone can survive a truncated transfer, so the tail of the
// file is checked as well: PNGs close with an IEND chunk (its type bytes
// sit four bytes before the final CRC), JPEGs with the FF D9 marker.
function tailIsWhole(buf: Uint8Array, format: "png" | "jpeg"): boolean {
  if (format === "jpeg") {
    return buf[buf.length - 2] === 0xff && buf[buf.length - 1] === 0xd9;
  }
  const t = buf.length - 8;
  return buf[t] === 0x49 && buf[t + 1] === 0x45 && buf[t + 2] === 0x4e && buf[t + 3] === 0x44;
}

let raw: Buffer;
try {
  raw = readFileSync(picturePath);
} catch {
  stop(`no readable picture at ${picturePath}`);
}

if (raw.length > BYTE_LIMIT) stop(`${raw.length} bytes exceeds the ${BYTE_LIMIT} byte limit`);
const format = sniffFormat(raw);
if (format === null) stop("leading bytes match neither png nor jpeg");
if (!tailIsWhole(raw, format)) stop(`${format} ending marker is missing (truncated file?)`);

const [width, height] = format === "png" ? pngCanvas(raw) : jpegCanvas(raw);
if (width < 1 || height < 1 || width > SIDE_LIMIT || height > SIDE_LIMIT) {
  stop(`canvas ${width}x${height} is outside 1..${SIDE_LIMIT} on a side`);
}

mkdirSync(outFolder, { recursive: true });
const writtenTo = join(outFolder, "entry.png");
copyFileSync(picturePath, writtenTo);
// The digest lets anyone confirm the graded bytes are the bytes this
// program validated, without re-running the whole inspection.
const digest = createHash("sha256").update(raw).digest("hex");
console.log(`copied ${format} ${width}x${height} (${raw.length} bytes, sha256 ${digest}) to ${writtenTo}`);
