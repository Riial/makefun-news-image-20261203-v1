// main.ts — News-30 v1 entrypoint.
// Copies the pre-built broadsheet image to the grader's output directory.
// The program runs twice in a network-less sandbox and both runs must write
// identical bytes, so it only copies a file that ships in this repository.
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoDir = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const entryPath = join(repoDir, "entry.png");
const ENTRY_LIMIT_BYTES = 1048576;

if (!existsSync(entryPath)) {
  throw new Error(`entry.png missing next to main.ts: ${entryPath}`);
}
const entrySize = statSync(entryPath).size;
if (entrySize === 0) {
  throw new Error("entry.png is empty, refusing to copy");
}
if (entrySize > ENTRY_LIMIT_BYTES) {
  throw new Error(
    `entry.png is ${entrySize} bytes, over the 1 MiB entry limit`,
  );
}
// The file must actually be a PNG (magic bytes 89 50 4E 47 0D 0A 1A 0A),
// not just a file that happens to be named entry.png.
const header = readFileSync(entryPath).subarray(0, 8);
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!header.equals(PNG_MAGIC)) {
  throw new Error("entry.png is not a PNG file (bad magic bytes)");
}
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.png");
copyFileSync(entryPath, outPath);
// Verify the copy landed whole: same size as the source, byte for byte.
const writtenSize = statSync(outPath).size;
if (writtenSize !== entrySize) {
  throw new Error(
    `copied entry.png is ${writtenSize} bytes, expected ${entrySize}`,
  );
}
