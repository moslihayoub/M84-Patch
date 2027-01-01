#!/usr/bin/env node
// M84 Patch — minimal zero-dependency static file server for local QA.
// Serves the project root (so /docs, /demo, /dist, /chrome-ext are all reachable)
// on http://localhost:4173, matching the port used in STATUS.md's QA history.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT) || 4173;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.zip': 'application/zip',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

const server = http.createServer((req, res) => {
  try {
    let urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
    if (urlPath === '/') urlPath = '/docs/demo.html'; // land on the playground by default
    let filePath = path.join(ROOT, urlPath);
    if (!fs.existsSync(filePath)) {
      const docsFallback = path.join(ROOT, 'docs', urlPath);
      if (fs.existsSync(docsFallback)) filePath = docsFallback;
    }

    // Never serve outside the project root.
    const inside = path.relative(ROOT, filePath);
    if (inside === '..' || inside.startsWith('..' + path.sep) || path.isAbsolute(inside)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 Not Found: ' + urlPath);
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      res.end(data);
    });
  } catch (e) {
    res.writeHead(500);
    res.end('500 Internal Server Error: ' + (e && e.message));
  }
});

server.listen(PORT, () => {
  console.log(`\nM84 Patch — local server running:\n`);
  console.log(`  Playground (demo)  : http://localhost:${PORT}/docs/demo.html`);
  console.log(`  Playground (alt)   : http://localhost:${PORT}/demo/index.html`);
  console.log(`  Landing page       : http://localhost:${PORT}/docs/index.html`);
  console.log(`\nLeave this window open while you test. Close it (or Ctrl+C) to stop the server.\n`);
});
