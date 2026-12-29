// Copies the text recognition files into public/ocr, so the app serves them
// itself and reading a photo needs no third-party site. Runs before dev and build.

import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const target = join(root, "public", "ocr");

const packageDir = (name) => dirname(require.resolve(`${name}/package.json`));

// tesseract.js picks one of the three engine builds to suit the device.
const files = [
  join(packageDir("tesseract.js"), "dist", "worker.min.js"),
  ...["", "-simd", "-relaxedsimd"].map((build) =>
    join(packageDir("tesseract.js-core"), `tesseract-core${build}-lstm.wasm.js`),
  ),
  ...["eng", "chi_sim"].map((language) =>
    join(
      packageDir(`@tesseract.js-data/${language}`),
      "4.0.0_best_int",
      `${language}.traineddata.gz`,
    ),
  ),
];

mkdirSync(target, { recursive: true });
for (const file of files) copyFileSync(file, join(target, basename(file)));
console.log(`Copied ${files.length} text recognition files to public/ocr`);
