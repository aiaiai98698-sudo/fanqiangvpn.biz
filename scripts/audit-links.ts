import fs from 'node:fs';
import path from 'node:path';

function walkHtml(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'pagefind') continue;
      out.push(...walkHtml(full));
    } else if (entry.name.endsWith('.html')) {
      out.push(full);
    }
  }
  return out;
}

const distDir = path.resolve('dist');
const htmlFiles = walkHtml(distDir);
const broken: string[] = [];

for (const file of htmlFiles) {
  const rawHtml = fs.readFileSync(file, 'utf8');
  const html = rawHtml.replace(/<script[\s\S]*?<\/script>/gi, '');
  const hrefMatches = html.matchAll(/href="(\/[^"#?]*)/g);
  for (const m of hrefMatches) {
    const target = m[1];
    if (target.startsWith('/pagefind/') || target === '/favicon.svg' || target === '/rss.xml' || target === '/sitemap-index.xml') continue;
    const candidateFile = path.join(distDir, target.replace(/^\//, ''), 'index.html');
    const directFile = path.join(distDir, target.replace(/^\//, ''));
    if (!fs.existsSync(candidateFile) && !fs.existsSync(directFile)) {
      broken.push(`${path.relative(distDir, file)} -> ${target}`);
    }
  }
}

if (broken.length > 0) {
  console.error('Broken internal links found:', broken.slice(0, 20));
  process.exit(1);
}
console.log(`Internal links audit PASSED across ${htmlFiles.length} pages (0 broken internal links).`);
