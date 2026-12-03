import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const reportsDir = path.resolve('reports');
fs.mkdirSync(reportsDir, { recursive: true });
const strict = process.argv.includes('--strict');
const PRIMARY_DOMAIN = 'https://fanqiangvpn.biz';

function walkHtml(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === 'pagefind') continue;
      out.push(...walkHtml(p));
    } else if (e.name.endsWith('.html')) {
      out.push(p);
    }
  }
  return out;
}

const blockers = [];
const warnings = [];

// 1. Robots, Sitemap, RSS, .htaccess
const robotsPath = path.join(distDir, 'robots.txt');
const robotsTxt = fs.existsSync(robotsPath) ? fs.readFileSync(robotsPath, 'utf8') : '';
if (!robotsTxt) blockers.push('S: dist/robots.txt missing');
if (/Disallow:\s*\/\s*$/m.test(robotsTxt)) blockers.push('S: robots.txt blocks entire site');
if (!robotsTxt.includes(`${PRIMARY_DOMAIN}/sitemap-index.xml`)) {
  blockers.push('A: robots.txt missing production Sitemap declaration');
}

const htaccessPath = path.join(distDir, '.htaccess');
const htaccess = fs.existsSync(htaccessPath) ? fs.readFileSync(htaccessPath, 'utf8') : '';
if (!htaccess.includes('ErrorDocument 404 /404.html') || !htaccess.includes(PRIMARY_DOMAIN)) {
  blockers.push('A: dist/.htaccess missing 404 or HTTPS canonical redirect rule');
}

const sitemap0Path = path.join(distDir, 'sitemap-0.xml');
const sitemap0 = fs.existsSync(sitemap0Path) ? fs.readFileSync(sitemap0Path, 'utf8') : '';
const sitemapUrls = [...sitemap0.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
if (sitemapUrls.length === 0) blockers.push('S: dist/sitemap-0.xml empty or missing');
for (const u of sitemapUrls) {
  if (!u.startsWith(`${PRIMARY_DOMAIN}/`)) {
    blockers.push(`S: non-production domain in sitemap: ${u}`);
  }
  if (u.includes('/search/') || u.includes('/404')) {
    blockers.push(`A: noindex/error URL leaked into sitemap: ${u}`);
  }
}

const rssPath = path.join(distDir, 'rss.xml');
const rssXml = fs.existsSync(rssPath) ? fs.readFileSync(rssPath, 'utf8') : '';
if (!rssXml.includes(PRIMARY_DOMAIN)) warnings.push('B: dist/rss.xml missing or domain mismatch');

// 2. Per-HTML Head, Canonical, Schema, Placeholder Leak Checks
const htmlFiles = walkHtml(distDir);
const perUrl = [];
const forbiddenLeaks = ['jichangvpn.club', 'jichangcha', 'localhost:', 'YOUR_TOKEN', 'REPLACE_ME'];

for (const file of htmlFiles) {
  const rel = path.relative(distDir, file).replace(/\\/g, '/');
  const route = rel === 'index.html' ? '/' : rel === '404.html' ? '/404.html' : '/' + rel.replace(/index\.html$/, '');
  const html = fs.readFileSync(file, 'utf8');

  const titleMatches = [...html.matchAll(/<title>([\s\S]*?)<\/title>/gi)];
  const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i);
  const canMatches = [...html.matchAll(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/gi)];
  const h1Matches = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)];
  const ogTitle = /<meta[^>]*property=["']og:title["']/i.test(html);
  const twitterCard = /<meta[^>]*name=["']twitter:card["']/i.test(html);
  const noindex = /<meta[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html);

  const expectedCan = route === '/404.html' ? `${PRIMARY_DOMAIN}/404.html` : `${PRIMARY_DOMAIN}${route}`;
  const issues = [];
  if (titleMatches.length !== 1) issues.push('title_count');
  if (!descMatch || !descMatch[1].trim()) issues.push('missing_description');
  if (canMatches.length !== 1 || (route !== '/404.html' && canMatches[0][1] !== expectedCan)) {
    issues.push('canonical_mismatch');
  }
  if (h1Matches.length !== 1) issues.push(`h1_count_${h1Matches.length}`);
  if (!ogTitle || !twitterCard) issues.push('missing_social_meta');

  for (const m of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      JSON.parse(m[1]);
    } catch {
      issues.push('invalid_jsonld');
    }
  }

  for (const leak of forbiddenLeaks) {
    if (leak === 'localhost:') {
      const headHtml = html.match(/<head[\s\S]*?<\/head>/i)?.[0] ?? '';
      if (headHtml.includes('localhost:') || /(?:href|src)=["'][^"']*localhost:/i.test(html)) {
        issues.push('leak_localhost_in_head_or_url');
      }
    } else if (html.includes(leak)) {
      issues.push(`leak_${leak}`);
    }
  }

  if (issues.length > 0) {
    blockers.push(`A: ${route} -> ${issues.join(', ')}`);
  }

  perUrl.push({
    route,
    canonical: canMatches[0]?.[1] ?? null,
    noindex,
    inSitemap: sitemapUrls.includes(`${PRIMARY_DOMAIN}${route}`),
    issues,
  });
}

const report = {
  auditedAt: new Date().toISOString(),
  primaryDomain: PRIMARY_DOMAIN,
  totalHtmlPages: htmlFiles.length,
  sitemapUrlsCount: sitemapUrls.length,
  blockers,
  warnings,
  passed: blockers.length === 0,
  pages: perUrl,
};

fs.writeFileSync(path.join(reportsDir, 'prelaunch-seo-validation.json'), JSON.stringify(report, null, 2), 'utf8');
console.log(
  JSON.stringify(
    {
      totalHtmlPages: report.totalHtmlPages,
      sitemapUrlsCount: report.sitemapUrlsCount,
      blockersCount: blockers.length,
      warningsCount: warnings.length,
      passed: report.passed,
    },
    null,
    2
  )
);

if (strict && !report.passed) {
  console.error('Prelaunch SEO validation FAILED:', blockers.slice(0, 10));
  process.exit(1);
}
