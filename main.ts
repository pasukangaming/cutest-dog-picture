// Cutest Dog Picture Showdown — make.fun bounty entry.
//
// This program does NOT draw anything at grade time. The picture was
// generated beforehand (dog.png, shipped in this repo) and this entrypoint
// simply copies it to the output path the grader expects:
//   $MAKEFUN_OUTPUT_DIR/entry.png   (default: /output/entry.png)
//
// The grader sandbox has no fonts and no network, so copying a pre-drawn
// image is the only reliable way to deliver the picture.

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SOURCE_NAME = "dog.png";
const MAX_BYTES = 1_048_576; // kit gate: at most 1 MiB

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, SOURCE_NAME);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = join(outDir, "entry.png");

if (!existsSync(source)) {
  console.error(`missing source image: ${source}`);
  process.exit(1);
}

// Gate guard: refuse to ship an image the scorer would reject.
const sourceBytes = statSync(source).size;
if (sourceBytes > MAX_BYTES) {
  console.error(`source image too large: ${sourceBytes} bytes (gate is ${MAX_BYTES})`);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);

// The copied file must be a whole PNG: check its signature bytes.
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const copied = readFileSync(target);
if (!copied.subarray(0, 8).equals(PNG_SIGNATURE)) {
  console.error(`${target} is not a valid PNG (bad signature)`);
  process.exit(1);
}

// The copy must be byte-identical to the source image.
const original = readFileSync(source);
if (!copied.equals(original)) {
  console.error(`${target} differs from ${source} after copy`);
  process.exit(1);
}

const bytes = statSync(target).size;
console.log(`wrote ${target} (${bytes} bytes, verified byte-identical to ${SOURCE_NAME})`);
