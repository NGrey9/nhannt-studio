#!/usr/bin/env node
/**
 * Zero-dependency local static dev server for RangeForge LP.
 * Serves /web as root and mounts /engine at /engine so browser ESM imports work cleanly.
 */

import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const webDir = path.join(rootDir, 'web');
const engineDir = path.join(rootDir, 'engine');
const port = Number(process.env.PORT || 4173);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.pdf': 'application/pdf',
  '.mp4': 'video/mp4',
};

const server = http.createServer(async (req, res) => {
  try {
    const urlPath = (req.url || '/').split('?')[0];
    let filePath;
    if (urlPath.startsWith('/engine/')) {
      filePath = path.join(engineDir, urlPath.slice('/engine/'.length));
    } else {
      const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      filePath = path.join(webDir, rel);
    }

    const resolved = path.resolve(filePath);
    if (!resolved.startsWith(webDir) && !resolved.startsWith(engineDir)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    const data = await fs.readFile(resolved);
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`RangeForge LP running at http://127.0.0.1:${port}`);
});
