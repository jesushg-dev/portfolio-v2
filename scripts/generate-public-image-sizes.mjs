/**
 * Records the size of the images in /public that content can reference, so
 * pages can reserve their space and social cards can declare them.
 */
import { readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const PUBLIC_DIR = path.resolve("public");
const FOLDERS = ["images", "previews", "projects"];
const OUTPUT = path.resolve("src/lib/images/public-image-sizes.json");
const IMAGE_RE = /\.(jpe?g|png|webp)$/i;

const files = [];
for (const folder of FOLDERS) {
  const entries = await readdir(path.join(PUBLIC_DIR, folder), {
    recursive: true,
  });
  for (const entry of entries) {
    if (IMAGE_RE.test(entry))
      files.push(path.posix.join(folder, entry.replaceAll("\\", "/")));
  }
}

const sizes = {};
for (const file of files.sort()) {
  const { width, height } = await sharp(path.join(PUBLIC_DIR, file)).metadata();
  sizes[`/${file}`] = [width, height];
}

await writeFile(OUTPUT, `${JSON.stringify(sizes, null, 2)}\n`);
console.log(`${files.length} images → ${path.relative(".", OUTPUT)}`);
