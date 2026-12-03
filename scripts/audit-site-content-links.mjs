import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const reportsDir = path.resolve('reports');
fs.mkdirSync(reportsDir, { recursive: true });

const strict = process.argv.includes('--strict');

function walkHtml(dir) {
  const out = [];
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

function fileToRoute(file) {
  const rel = path.relative(distDir, file).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel === '404.html') return '/404.html';
  return '/' + rel.replace(/index\.html$/, '');
}

function normalizeInternalHref(rawHref, sourceRoute) {
  if (!rawHref) return null;
  if (rawHref.startsWith('mailto:') || rawHref.startsWith('tel:') || rawHref.startsWith('javascript:')) return null;
  if (rawHref.startsWith('http://') || rawHref.startsWith('https://')) {
    if (!rawHref.startsWith('https://fanqiangvpn.biz')) return { external: true, rawHref };
    rawHref = rawHref.slice('https://fanqiangvpn.biz'.length) || '/';
  }
  const [withoutHash, fragment = ''] = rawHref.split('#');
  const [pathname] = withoutHash.split('?');
  if (!pathname && fragment) {
    return { external: false, resolvedUrl: sourceRoute, fragment, isSamePageHash: true };
  }
  if (!pathname) return null;
  if (pathname.startsWith('/pagefind/') || pathname === '/favicon.svg' || pathname === '/rss.xml' || pathname === '/sitemap-index.xml' || pathname === '/sitemap-0.xml') {
    return null;
  }
  let resolved = pathname;
  if (!resolved.startsWith('/')) {
    resolved = path.posix.resolve(sourceRoute, resolved);
  }
  if (!resolved.endsWith('/') && !resolved.endsWith('.html')) {
    resolved += '/';
  }
  return { external: false, resolvedUrl: resolved, fragment, isSamePageHash: false };
}

function extractTitle(html) {
  const m = html.match(/<title>([\s\S]*?)<\/title>/i);
  return m ? m[1].replace(/\s+/g, ' ').trim() : '';
}

function extractH1(html) {
  const m = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  return m ? m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : '';
}

function extractCanonical(html) {
  const m = html.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i);
  return m ? m[1].trim() : '';
}

function extractIds(html) {
  const ids = new Set();
  for (const m of html.matchAll(/\bid=["']([^"']+)["']/gi)) {
    ids.add(m[1]);
  }
  return ids;
}

function extractTopicContainer(html) {
  const startMatch = html.match(/<div[^>]*data-topic-content[^>]*>/i);
  if (!startMatch) return '';
  const startIdx = startMatch.index + startMatch[0].length;
  let depth = 1;
  let pos = startIdx;
  const tagRegex = /<\/?div\b[^>]*>/gi;
  tagRegex.lastIndex = startIdx;
  let match;
  while ((match = tagRegex.exec(html)) !== null) {
    if (match[0].startsWith('</')) {
      depth--;
      if (depth === 0) {
        pos = match.index;
        break;
      }
    } else if (!match[0].endsWith('/>')) {
      depth++;
    }
  }
  return html.slice(startIdx, pos);
}

function stripNonProse(fragment) {
  return fragment
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<table[\s\S]*?<\/table>/gi, ' ')
    .replace(/<pre[\s\S]*?<\/pre>/gi, ' ')
    .replace(/<code[\s\S]*?<\/code>/gi, ' ')
    .replace(/<h[1-6][^>]*>[\s\S]*?<\/h[1-6]>/gi, ' ')
    .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<aside[\s\S]*?<\/aside>/gi, ' ')
    .replace(/<button[\s\S]*?<\/button>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
}

function countHanChars(text) {
  const m = text.match(/\p{Script=Han}/gu);
  return m ? m.length : 0;
}

function measureEffectiveHan(html) {
  const container = extractTopicContainer(html);
  if (!container) {
    const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
    const raw = mainMatch ? stripNonProse(mainMatch[1]) : stripNonProse(html);
    return { hasTopicContainer: false, effectiveHan: countHanChars(raw) };
  }
  const pMatches = [...container.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)];
  const liMatches = [...container.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)];
  const seen = new Set();
  const kept = [];
  for (const m of [...pMatches, ...liMatches]) {
    const plain = stripNonProse(m[1]).replace(/\s+/g, ' ').trim();
    if (!plain || seen.has(plain)) continue;
    seen.add(plain);
    kept.push(plain);
  }
  return {
    hasTopicContainer: true,
    effectiveHan: kept.length > 0 ? countHanChars(kept.join('\n')) : countHanChars(stripNonProse(container)),
  };
}

function classifyPageType(route) {
  if (route === '/') return 'home';
  if (route === '/404.html') return 'error';
  if (route === '/search/' || route === '/tools/' || route === '/sitemap/') return 'utility';
  if (route === '/about/' || route === '/methodology/') return 'trust_or_methodology';
  if (route.startsWith('/brands/') && route !== '/brands/') return 'brand_entity';
  if (route.startsWith('/clients/') && route !== '/clients/') return 'client_entity';
  if (route.startsWith('/reviews/') && route !== '/reviews/') return 'brand_review';
  if (route.startsWith('/compare/') && route !== '/compare/') return 'brand_comparison';
  if (['/vpn/', '/airports/', '/brands/', '/reviews/', '/pricing/', '/clients/', '/wiki/', '/diagnostics/'].includes(route)) return 'pillar_or_hub';
  if (route === '/compare/') return 'hub';
  return 'topic_or_article';
}

function classifyPlacement(html, linkIdx) {
  const before = html.slice(Math.max(0, linkIdx - 1200), linkIdx);
  if (/<header\b[^>]*>(?![\s\S]*<\/header>)/i.test(before)) return 'nav';
  if (/<footer\b[^>]*>(?![\s\S]*<\/footer>)/i.test(before)) return 'footer';
  if (/aria-label=["']breadcrumb["']|class=["'][^"']*breadcrumb/i.test(before)) return 'breadcrumb';
  if (/class=["'][^"']*related|data-related/i.test(before)) return 'related';
  if (/data-topic-content/i.test(before) && !/<\/article>/i.test(before)) return 'content';
  return 'body_or_card';
}

function csvEscape(v) {
  const s = String(v ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

const htmlFiles = walkHtml(distDir);
const pages = new Map();

for (const file of htmlFiles) {
  const route = fileToRoute(file);
  const html = fs.readFileSync(file, 'utf8');
  const { hasTopicContainer, effectiveHan } = measureEffectiveHan(html);
  const pageType = classifyPageType(route);
  const minHan = ['brand_review', 'brand_comparison', 'pillar_or_hub', 'topic_or_article'].includes(pageType) ? 10000 : 0;
  pages.set(route, {
    route,
    file: path.relative(distDir, file).replace(/\\/g, '/'),
    pageType,
    title: extractTitle(html),
    h1: extractH1(html),
    canonical: extractCanonical(html),
    ids: extractIds(html),
    hasTopicContainer,
    effectiveHan,
    minHan,
    html,
    inboundAll: new Set(),
    inboundContentOrHub: new Set(),
    outboundAll: new Set(),
    depth: route === '/' ? 0 : Infinity,
  });
}

const edges = [];
const brokenLinks = [];
const brokenFragments = [];

for (const [sourceRoute, page] of pages.entries()) {
  const cleanHtml = page.html.replace(/<script[\s\S]*?<\/script>/gi, (m) => ' '.repeat(m.length));
  for (const m of cleanHtml.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const attrs = m[1];
    const hrefMatch = attrs.match(/\bhref=["']([^"']+)["']/i);
    if (!hrefMatch) continue;
    const rawHref = hrefMatch[1];
    const anchorText = m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    const relMatch = attrs.match(/\brel=["']([^"']+)["']/i);
    const rel = relMatch ? relMatch[1] : '';
    const placement = classifyPlacement(cleanHtml, m.index);
    const norm = normalizeInternalHref(rawHref, sourceRoute);
    if (!norm) continue;
    if (norm.external) {
      edges.push({
        sourceRoute,
        targetRoute: rawHref,
        rawHref,
        fragment: '',
        anchorText,
        linkType: 'external',
        placement,
        rel,
        status: 'external',
      });
      continue;
    }
    const targetPage = pages.get(norm.resolvedUrl);
    let status = 'ok';
    if (!targetPage) {
      status = 'broken_target';
      brokenLinks.push(`${sourceRoute} -> ${rawHref} (${anchorText})`);
    } else if (norm.fragment && !targetPage.ids.has(decodeURIComponent(norm.fragment)) && !targetPage.ids.has(norm.fragment)) {
      status = 'broken_fragment';
      brokenFragments.push(`${sourceRoute} -> ${rawHref}`);
    }

    if (targetPage && !norm.isSamePageHash && status === 'ok') {
      page.outboundAll.add(norm.resolvedUrl);
      targetPage.inboundAll.add(sourceRoute);
      if (placement !== 'nav' && placement !== 'footer') {
        targetPage.inboundContentOrHub.add(sourceRoute);
      }
    }

    edges.push({
      sourceRoute,
      targetRoute: norm.resolvedUrl,
      rawHref,
      fragment: norm.fragment,
      anchorText,
      linkType: 'internal',
      placement,
      rel,
      status,
    });
  }
}

// BFS click depth from /
const queue = ['/'];
while (queue.length > 0) {
  const cur = queue.shift();
  const curPage = pages.get(cur);
  if (!curPage) continue;
  for (const next of curPage.outboundAll) {
    const np = pages.get(next);
    if (np && np.depth > curPage.depth + 1) {
      np.depth = curPage.depth + 1;
      queue.push(next);
    }
  }
}

const indexablePages = [...pages.values()].filter((p) => p.route !== '/404.html');
const orphans = indexablePages.filter((p) => p.route !== '/' && p.inboundAll.size === 0);
const noSemanticInbound = indexablePages.filter((p) => p.route !== '/' && p.inboundContentOrHub.size === 0);
const unreachable = indexablePages.filter((p) => !Number.isFinite(p.depth));
const depthOver3 = indexablePages.filter((p) => Number.isFinite(p.depth) && p.depth > 3);

// Write CSVs
const invHeader = 'route,pageType,title,h1,canonical,effectiveHan,minHan,inboundAll,inboundContentOrHub,outboundAll,clickDepth\n';
const invRows = [...pages.values()].map((p) =>
  [
    p.route,
    p.pageType,
    p.title,
    p.h1,
    p.canonical,
    p.effectiveHan,
    p.minHan,
    p.inboundAll.size,
    p.inboundContentOrHub.size,
    p.outboundAll.size,
    Number.isFinite(p.depth) ? p.depth : 'unreachable',
  ]
    .map(csvEscape)
    .join(',')
);
fs.writeFileSync(path.join(reportsDir, 'site-url-inventory.csv'), invHeader + invRows.join('\n'), 'utf8');

const edgeHeader = 'sourceRoute,targetRoute,rawHref,fragment,anchorText,linkType,placement,rel,status\n';
const edgeRows = edges.map((e) =>
  [e.sourceRoute, e.targetRoute, e.rawHref, e.fragment, e.anchorText, e.linkType, e.placement, e.rel, e.status]
    .map(csvEscape)
    .join(',')
);
fs.writeFileSync(path.join(reportsDir, 'internal-link-edges.csv'), edgeHeader + edgeRows.join('\n'), 'utf8');

const depthHeader = 'route,pageType,hasTopicContainer,effectiveHan,minHan,hanDeficit,depthStatus\n';
const depthRows = [...pages.values()].map((p) => {
  const deficit = Math.max(0, p.minHan - p.effectiveHan);
  const status = p.minHan === 0 ? 'exempt_utility_or_entity' : deficit === 0 ? 'passed' : 'deficit';
  return [p.route, p.pageType, p.hasTopicContainer, p.effectiveHan, p.minHan, deficit, status].map(csvEscape).join(',');
});
fs.writeFileSync(path.join(reportsDir, 'site-content-depth-audit.csv'), depthHeader + depthRows.join('\n'), 'utf8');

const depthDeficits = [...pages.values()].filter((p) => p.minHan > 0 && p.effectiveHan < p.minHan);
const summary = {
  totalPages: pages.size,
  indexableCandidates: indexablePages.length,
  internalEdges: edges.filter((e) => e.linkType === 'internal').length,
  externalEdges: edges.filter((e) => e.linkType === 'external').length,
  brokenLinks: brokenLinks.length,
  brokenFragments: brokenFragments.length,
  orphans: orphans.map((p) => p.route),
  noSemanticInbound: noSemanticInbound.map((p) => p.route),
  unreachable: unreachable.map((p) => p.route),
  depthOver3: depthOver3.map((p) => ({ route: p.route, depth: p.depth })),
  depthDeficits: depthDeficits.map((p) => ({ route: p.route, effectiveHan: p.effectiveHan, minHan: p.minHan })),
};

console.log(JSON.stringify(summary, null, 2));
if (strict && (brokenLinks.length > 0 || brokenFragments.length > 0 || orphans.length > 0 || unreachable.length > 0 || depthDeficits.length > 0)) {
  console.error('Strict site content-links audit FAILED.');
  process.exit(1);
}
