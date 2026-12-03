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
if (!fs.existsSync(distDir)) {
  console.error('dist/ not found. Run npm run build first.');
  process.exit(1);
}

const htmlFiles = walkHtml(distDir);
const titles = new Map<string, string>();
const issues: string[] = [];
const routes: string[] = ['route,title,has_canonical,has_h1'];

for (const file of htmlFiles) {
  const rel = '/' + path.relative(distDir, file).replace(/\\/g, '/').replace(/index\.html$/, '');
  const html = fs.readFileSync(file, 'utf8');
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const descMatch = html.match(/<meta name="description" content="([^"]*)"/i);
  const canonMatch = html.match(/<link rel="canonical" href="([^"]*)"/i);
  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);

  const title = titleMatch?.[1]?.trim() ?? '';
  if (!title) issues.push(`Missing <title>: ${rel}`);
  if (!descMatch?.[1]) issues.push(`Missing meta description: ${rel}`);
  if (!canonMatch?.[1]) issues.push(`Missing canonical: ${rel}`);
  if (!h1Match) issues.push(`Missing <h1>: ${rel}`);

  if (title && titles.has(title) && !rel.includes('404')) {
    issues.push(`Duplicate title "${title}" on ${rel} and ${titles.get(title)}`);
  } else if (title) {
    titles.set(title, rel);
  }

  routes.push(`"${rel}","${title.replace(/"/g, '""')}",${Boolean(canonMatch)},${Boolean(h1Match)}`);
}

const hasSitemap = fs.existsSync(path.join(distDir, 'sitemap-index.xml'));
const hasRobots = fs.existsSync(path.join(distDir, 'robots.txt'));
const hasRss = fs.existsSync(path.join(distDir, 'rss.xml'));
const hasHtaccess = fs.existsSync(path.join(distDir, '.htaccess'));

if (!hasSitemap) issues.push('Missing dist/sitemap-index.xml');
if (!hasRobots) issues.push('Missing dist/robots.txt');
if (!hasRss) issues.push('Missing dist/rss.xml');
if (!hasHtaccess) issues.push('Missing dist/.htaccess');

const audit = {
  checkedAt: new Date().toISOString(),
  totalHtmlPages: htmlFiles.length,
  hasSitemap,
  hasRobots,
  hasRss,
  hasHtaccess,
  issues,
  passed: issues.length === 0,
};

fs.mkdirSync(path.resolve('reports/qa'), { recursive: true });
fs.writeFileSync(path.resolve('reports/qa/seo-audit.json'), JSON.stringify(audit, null, 2));
fs.writeFileSync(path.resolve('reports/qa/route-inventory.csv'), routes.join('\n'));

if (issues.length > 0) {
  console.error('SEO audit issues:', issues);
  process.exit(1);
}
console.log(`SEO audit PASSED: ${htmlFiles.length} HTML pages, sitemap/robots/rss/.htaccess verified.`);
