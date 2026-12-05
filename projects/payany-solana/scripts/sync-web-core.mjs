import { mkdirSync, readdirSync, copyFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = join(root, "core");
const dstDir = join(root, "web", "core");

mkdirSync(dstDir, { recursive: true });
const files = readdirSync(srcDir).filter((f) => f.endsWith(".mjs"));
for (const file of files) {
  copyFileSync(join(srcDir, file), join(dstDir, file));
}
console.log(`Synced ${files.length} ESM modules from core/ -> web/core/: ${files.join(", ")}`);
