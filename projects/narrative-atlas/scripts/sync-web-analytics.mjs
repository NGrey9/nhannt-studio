/**
 * Syncs pure ESM analytics modules into web/analytics/ so web/ is 100% standalone
 * when deployed to static hosts (e.g. GitHub Pages).
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT, 'analytics');
const DST_DIR = path.join(ROOT, 'web', 'analytics');

const FILES = [
  'coingecko-client.mjs',
  'survival-study.mjs',
  'narrative-rotation.mjs',
  'embed-builder.mjs',
];

async function main() {
  await fs.mkdir(DST_DIR, { recursive: true });
  for (const file of FILES) {
    await fs.copyFile(path.join(SRC_DIR, file), path.join(DST_DIR, file));
  }
  console.log(`Synced ${FILES.length} analytics modules -> web/analytics/`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
