const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';
const PUBLIC_DIR = path.join(__dirname, 'public');
const THREE_BUILD_DIR = path.join(__dirname, 'node_modules', 'three', 'build');
const THREE_JSM_DIR = path.join(__dirname, 'node_modules', 'three', 'examples', 'jsm');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
};

function sendFile(res, filePath, isDownload = false) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.stat(filePath, (statErr, stats) => {
    if (statErr || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    const noCacheExts = new Set(['.html', '.css', '.js', '.mjs']);
    const headers = {
      'Content-Type': contentType,
      'Content-Length': stats.size,
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Cache-Control': noCacheExts.has(ext) ? 'no-cache, must-revalidate' : 'public, max-age=3600',
    };

    if (isDownload && ext === '.pdf') {
      headers['Content-Disposition'] = 'attachment; filename="Chinmay_Thanekar_Data_Engineer_Resume.pdf"';
    }

    res.writeHead(200, headers);
    const stream = fs.createReadStream(filePath);
    stream.on('error', () => {
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      }
      res.end('Internal Server Error');
    });
    stream.pipe(res);
  });
}

const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  let pathname = decodeURIComponent(parsedUrl.pathname);

  if (pathname === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ status: 'ok' }));
    return;
  }

  // Serve local Three.js addons (EffectComposer, UnrealBloomPass, etc.)
  if (pathname.startsWith('/vendor/three/addons/')) {
    const relPath = path.normalize(pathname.slice('/vendor/three/addons/'.length)).replace(/^(\.\.(\/|\\|$))+/, '');
    const resolvedAddon = path.join(THREE_JSM_DIR, relPath);
    if (!resolvedAddon.startsWith(THREE_JSM_DIR)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }
    sendFile(res, resolvedAddon);
    return;
  }

  // Serve local Three.js ES modules without external CDN dependency
  if (pathname.startsWith('/vendor/three/')) {
    const fileName = path.basename(pathname);
    const resolvedVendor = path.join(THREE_BUILD_DIR, fileName);
    if (!resolvedVendor.startsWith(THREE_BUILD_DIR)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }
    sendFile(res, resolvedVendor);
    return;
  }

  if (pathname === '/') {
    pathname = '/index.html';
  }

  const normalized = path.normalize(pathname).replace(/^(\.\.(\/|\\|$))+/, '');
  const resolvedPath = path.join(PUBLIC_DIR, normalized);

  if (!resolvedPath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  const isDownload = parsedUrl.searchParams.get('download') === '1';

  fs.access(resolvedPath, fs.constants.F_OK, (err) => {
    if (err) {
      if (!path.extname(pathname)) {
        sendFile(res, path.join(PUBLIC_DIR, 'index.html'));
        return;
      }
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }
    sendFile(res, resolvedPath, isDownload);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`It's Me server running at http://localhost:${PORT}`);
});
