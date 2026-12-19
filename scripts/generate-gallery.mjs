import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import sharp from "sharp";
import { images } from "../config/images.ts";

const root = fileURLToPath(new URL("../", import.meta.url));
const publicPath = (url) => path.join(root, "public", url.slice(1));
const directory = publicPath(images.galleryFolder);
const output = path.join(root, "config/generated");
const names = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
const formats = new Map([
  [".jpg", "jpeg"], [".jpeg", "jpeg"], [".png", "png"], [".webp", "webp"], [".avif", "heif"],
]);

await mkdir(directory, { recursive: true });
await mkdir(output, { recursive: true });

const files = (await readdir(directory, { withFileTypes: true }))
  .filter((entry) => entry.isFile() && !entry.name.startsWith(".") && formats.has(path.extname(entry.name).toLowerCase()))
  .map((entry) => entry.name)
  .sort((a, b) => names.compare(a, b) || (a < b ? -1 : 1));

const gallery = [];
for (const filename of files) {
  try {
    const image = sharp(path.join(directory, filename));
    const metadata = await image.metadata();
    const { width, height } = metadata.autoOrient;
    if (!width || !height || formats.get(path.extname(filename).toLowerCase()) !== metadata.format ||
        (metadata.format === "heif" && metadata.compression !== "av1")) {
      throw new Error("The image format does not match the extension");
    }
    // Decode the full image so damaged files with valid headers are also skipped.
    await image.stats();
    gallery.push({ filename, src: `${images.galleryFolder}/${encodeURIComponent(filename)}`, width, height });
  } catch {
    console.warn(`Gallery skipped invalid image: ${JSON.stringify(filename)}`);
  }
}

const placeholder = await readFile(publicPath(images.artwork.storyPlaceholder));
const storyPlaceholders = [];
const sizes = {};
for (const [key, url] of Object.entries({ venue: images.venue, ...images.story })) {
  const contents = await readFile(publicPath(url));
  const { width, height } = (await sharp(contents).metadata()).autoOrient;
  sizes[key] = { width, height };
  if (key in images.story && contents.equals(placeholder)) storyPlaceholders.push(key);
}

const encounterPortraits = { upeksha: null, sam: null };
for (const [person, url] of Object.entries(images.firstEncounter)) {
  try {
    const { autoOrient, format } = await sharp(await readFile(publicPath(url))).metadata();
    if (format !== "webp" || !autoOrient.width || !autoOrient.height) {
      throw new Error("Expected a WebP portrait");
    }
    encounterPortraits[person] = autoOrient;
  } catch (error) {
    if (error?.code !== "ENOENT") console.warn(`First Encounter skipped unreadable portrait: ${url}`);
  }
}

await sharp(publicPath(images.hero)).autoOrient()
  .resize(1200, 630, { fit: "cover", position: "centre" })
  .jpeg({ quality: 83, mozjpeg: true })
  .toFile(publicPath(images.sharing));

await writeFile(path.join(output, "photos.json"), JSON.stringify({ gallery, storyPlaceholders, sizes, encounterPortraits }, null, 2) + "\n");
console.log(`Gallery catalogued ${gallery.length} image(s).`);
