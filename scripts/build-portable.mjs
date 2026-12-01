import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const releaseDir = path.resolve(process.cwd(), 'release');
fs.mkdirSync(releaseDir, { recursive: true });

const indexPath = path.join(distDir, 'index.html');
if (!fs.existsSync(indexPath)) {
  throw new Error('dist/index.html not found. Run npm run build first.');
}

let html = fs.readFileSync(indexPath, 'utf8');

// Inline CSS files
html = html.replace(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/g, (match, href) => {
  const cleanHref = href.replace(/^\.\//, '').replace(/^\//, '');
  const cssPath = path.join(distDir, cleanHref);
  if (fs.existsSync(cssPath)) {
    const css = fs.readFileSync(cssPath, 'utf8');
    return `<style>${css}</style>`;
  }
  return match;
});

// Inline JS module scripts (avoid registerSW external link in portable single file)
html = html.replace(/<script[^>]+type="module"[^>]+src="([^"]+)"[^>]*><\/script>/g, (match, src) => {
  const cleanSrc = src.replace(/^\.\//, '').replace(/^\//, '');
  const jsPath = path.join(distDir, cleanSrc);
  if (fs.existsSync(jsPath)) {
    const js = fs.readFileSync(jsPath, 'utf8');
    return `<script type="module">${js}</script>`;
  }
  return match;
});

// Remove external sw register script & manifest link for standalone file:/// portability
html = html.replace(/<script[^>]+id="vite-plugin-pwa:register-sw"[^>]*><\/script>/g, '');
html = html.replace(/<link[^>]+rel="manifest"[^>]*>/g, '');

// Inline apple-touch-icon as base64 data URI
const iconPath = path.join(distDir, 'icons', 'apple-touch-icon.png');
if (fs.existsSync(iconPath)) {
  const b64 = fs.readFileSync(iconPath).toString('base64');
  html = html.replace(/href="\.\/icons\/apple-touch-icon\.png"/g, `href="data:image/png;base64,${b64}"`);
}

const outPath = path.join(releaseDir, '反方向的能-iOS增强单文件版.html');
fs.writeFileSync(outPath, html, 'utf8');
console.log('Built portable single-file HTML:', outPath, `(${Math.round(Buffer.byteLength(html) / 1024)} KB)`);
