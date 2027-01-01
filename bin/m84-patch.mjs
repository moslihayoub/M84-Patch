#!/usr/bin/env node
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const VERSION = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, '..', 'package.json'), 'utf8')).version;
const CDN_URL = 'https://m84patch.vercel.app/m84-patch.js';
const HTML_TAG = `<script src="${CDN_URL}" defer data-m84-patch-cdn></script>`;
const JSX_SNIPPET = `{process.env.NODE_ENV === 'development' && <script src="${CDN_URL}" defer data-m84-patch-cdn />}`;

const CANDIDATES = [
  'index.html',
  'public/index.html',
  'src/app/layout.tsx',
  'src/app/layout.jsx',
  'app/layout.tsx',
  'app/layout.jsx',
  'src/pages/_document.tsx',
  'pages/_document.tsx'
];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2'
};

function printHelp() {
  console.log(`
M84 Patch CLI v${VERSION} — Visual UI Editor for AI Coders (CLI, 1-Line Script, Chrome MV3 & AI Skill)

Usage:
  npx m84-patch [init] [--file <path>]   Inject dev-only 1-line M84 Patch script into your project
  npx m84-patch remove [--file <path>]   Remove M84 Patch script from your project
  npx m84-patch serve [dir] [--port N]   Serve any local folder with M84 Patch auto-injected
  npx m84-patch --help                   Show this help
  npx m84-patch --version                Show version

1-Line CDN Script (manual paste):
  ${HTML_TAG}

Docs & Playground: https://m84patch.vercel.app
`);
}

function getFlag(args, name) {
  const idx = args.indexOf(name);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : null;
}

function findTargetFile(explicit) {
  if (explicit) {
    const abs = path.resolve(process.cwd(), explicit);
    if (!fs.existsSync(abs)) {
      console.error(`Error: file not found: ${explicit}`);
      process.exit(1);
    }
    return abs;
  }
  for (const rel of CANDIDATES) {
    const abs = path.resolve(process.cwd(), rel);
    if (fs.existsSync(abs)) return abs;
  }
  return null;
}

function cmdInit(args) {
  const target = findTargetFile(getFlag(args, '--file'));
  if (!target) {
    console.log('No standard entry file detected (index.html, app/layout.tsx, etc.).');
    console.log('\nPaste this 1 line inside <head> or before </body>:\n');
    console.log(`  ${HTML_TAG}\n`);
    console.log('Or run: npx m84-patch serve .   (zero file edits)');
    return;
  }
  const rel = path.relative(process.cwd(), target);
  const raw = fs.readFileSync(target, 'utf8');
  if (raw.includes('data-m84-patch-cdn') || raw.includes(CDN_URL)) {
    console.log(`Already installed in ${rel}. Press Alt+E (or Alt+Shift+M) on localhost to open M84 Patch.`);
    return;
  }
  const isJsx = /\.(tsx|jsx)$/i.test(target);
  const snippet = isJsx ? `        ${JSX_SNIPPET}\n` : `  ${HTML_TAG}\n`;
  let next = raw;
  if (/<\/body>/i.test(raw)) {
    next = raw.replace(/<\/body>/i, m => `${snippet}${m}`);
  } else if (/<\/head>/i.test(raw)) {
    next = raw.replace(/<\/head>/i, m => `${snippet}${m}`);
  } else {
    console.error(`Could not find </body> or </head> in ${rel}. Paste manually:\n  ${isJsx ? JSX_SNIPPET : HTML_TAG}`);
    process.exit(1);
  }
  fs.writeFileSync(target, next, 'utf8');
  console.log(`✓ M84 Patch v${VERSION} injected into ${rel}`);
  console.log('  Open your dev server and press Alt+E (or click the right-edge tab).');
  console.log('  Run "npx m84-patch remove" anytime to remove it.');
}

function cmdRemove(args) {
  const target = findTargetFile(getFlag(args, '--file'));
  if (!target) {
    console.log('No entry file found. Use --file <path> to specify one.');
    return;
  }
  const rel = path.relative(process.cwd(), target);
  const raw = fs.readFileSync(target, 'utf8');
  const next = raw
    .replace(/[ \t]*\{process\.env\.NODE_ENV === 'development' && <script[^>]*data-m84-patch-cdn[^>]*\/>\}\r?\n?/g, '')
    .replace(/[ \t]*<script[^>]*data-m84-patch-cdn[^>]*><\/script>\r?\n?/g, '');
  if (next === raw) {
    console.log(`No M84 Patch CDN script found in ${rel}.`);
    return;
  }
  fs.writeFileSync(target, next, 'utf8');
  console.log(`✓ Removed M84 Patch script from ${rel}`);
}

function cmdServe(args) {
  const port = parseInt(getFlag(args, '--port') || '4173', 10) || 4173;
  const positional = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--port');
  const rootDir = path.resolve(process.cwd(), positional[0] || '.');
  const localBundle = path.resolve(import.meta.dirname, '..', 'docs', 'm84-patch.js');
  const hasLocalBundle = fs.existsSync(localBundle);

  const server = http.createServer((req, res) => {
    let reqPath;
    try {
      reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
    } catch {
      res.writeHead(400); res.end('Bad request'); return;
    }
    if (reqPath === '/__m84-patch.js' && hasLocalBundle) {
      res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'no-cache' });
      fs.createReadStream(localBundle).pipe(res);
      return;
    }
    let filePath = path.resolve(rootDir, '.' + (reqPath.endsWith('/') ? reqPath + 'index.html' : reqPath));
    const inside = path.relative(rootDir, filePath);
    if (inside === '..' || inside.startsWith('..' + path.sep) || path.isAbsolute(inside)) {
      res.writeHead(403); res.end('Forbidden'); return;
    }
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      const idx = path.join(filePath, 'index.html');
      if (fs.existsSync(idx)) filePath = idx;
      else { res.writeHead(404); res.end('Not found'); return; }
    }
    const ext = path.extname(filePath).toLowerCase();
    if (ext === '.html') {
      let html = fs.readFileSync(filePath, 'utf8');
      const src = hasLocalBundle ? '/__m84-patch.js' : CDN_URL;
      const tag = `<script src="${src}" defer data-m84-patch-cdn></script>`;
      if (!html.includes('data-m84-patch')) {
        html = /<\/body>/i.test(html) ? html.replace(/<\/body>/i, `${tag}\n</body>`) : html + `\n${tag}`;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
      res.end(html);
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });

  server.listen(port, '127.0.0.1', () => {
    console.log(`\nM84 Patch v${VERSION} local server running (auto-injected):\n`);
    console.log(`  URL : http://localhost:${port}`);
    console.log(`  Dir : ${rootDir}`);
    console.log(`  Tip : Press Alt+E to toggle M84 Patch. Ctrl+C to stop.\n`);
  });
}

const argv = process.argv.slice(2);
const cmd = argv[0];
if (cmd === '--help' || cmd === '-h' || cmd === 'help') printHelp();
else if (cmd === '--version' || cmd === '-v') console.log(VERSION);
else if (cmd === 'remove' || cmd === 'rm' || cmd === 'uninstall') cmdRemove(argv.slice(1));
else if (cmd === 'serve' || cmd === 'preview') cmdServe(argv.slice(1));
else if (!cmd || cmd === 'init' || cmd.startsWith('--')) cmdInit(cmd === 'init' ? argv.slice(1) : argv);
else {
  console.error(`Unknown command: ${cmd}`);
  printHelp();
  process.exit(1);
}
