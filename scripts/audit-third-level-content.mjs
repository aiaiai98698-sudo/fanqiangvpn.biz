import fs from 'node:fs';
import path from 'node:path';

const THIRD_LEVEL_PAGES = [
  // 6 Brand Deep Reviews
  { id: 'review-guangsuyun', type: 'brand_review', route: '/reviews/guangsuyun/', distFile: 'dist/reviews/guangsuyun/index.html', required: true, minChars: 10000, targetChars: 20000 },
  { id: 'review-muguang', type: 'brand_review', route: '/reviews/muguang/', distFile: 'dist/reviews/muguang/index.html', required: true, minChars: 10000, targetChars: 12000 },
  { id: 'review-feimaoyun', type: 'brand_review', route: '/reviews/feimaoyun/', distFile: 'dist/reviews/feimaoyun/index.html', required: true, minChars: 10000, targetChars: 12000 },
  { id: 'review-weifeng', type: 'brand_review', route: '/reviews/weifeng/', distFile: 'dist/reviews/weifeng/index.html', required: true, minChars: 10000, targetChars: 12000 },
  { id: 'review-dalaoyun', type: 'brand_review', route: '/reviews/dalaoyun/', distFile: 'dist/reviews/dalaoyun/index.html', required: true, minChars: 10000, targetChars: 11000 },
  { id: 'review-xingdaomeng', type: 'brand_review', route: '/reviews/xingdaomeng/', distFile: 'dist/reviews/xingdaomeng/index.html', required: true, minChars: 10000, targetChars: 12000 },
  // 2 Brand Horizontal Comparisons (/compare/)
  { id: 'compare-guangsuyun-vs-muguang', type: 'brand_comparison', route: '/compare/guangsuyun-vs-muguang/', distFile: 'dist/compare/guangsuyun-vs-muguang/index.html', required: true, minChars: 10000, targetChars: 12000 },
  { id: 'compare-guangsuyun-vs-feimaoyun', type: 'brand_comparison', route: '/compare/guangsuyun-vs-feimaoyun/', distFile: 'dist/compare/guangsuyun-vs-feimaoyun/index.html', required: true, minChars: 10000, targetChars: 12000 },
  // 3 High-Value Level-3 Long-Tail Articles
  { id: 'l3-openwrt-soft-router', type: 'long_tail_guide', route: '/vpn/openwrt-soft-router/', distFile: 'dist/vpn/openwrt-soft-router/index.html', required: true, minChars: 10000, targetChars: 12000 },
  { id: 'l3-clash-verge-rev-vs-flclash', type: 'long_tail_guide', route: '/wiki/clash-verge-rev-vs-flclash/', distFile: 'dist/wiki/clash-verge-rev-vs-flclash/index.html', required: true, minChars: 10000, targetChars: 12000 },
  { id: 'l3-dns-leak-and-fake-ip', type: 'long_tail_guide', route: '/diagnostics/dns-leak-and-fake-ip/', distFile: 'dist/diagnostics/dns-leak-and-fake-ip/index.html', required: true, minChars: 10000, targetChars: 12000 },
];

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
  let clean = fragment;
  clean = clean.replace(/<script[\s\S]*?<\/script>/gi, ' ');
  clean = clean.replace(/<style[\s\S]*?<\/style>/gi, ' ');
  clean = clean.replace(/<table[\s\S]*?<\/table>/gi, ' ');
  clean = clean.replace(/<pre[\s\S]*?<\/pre>/gi, ' ');
  clean = clean.replace(/<code[\s\S]*?<\/code>/gi, ' ');
  clean = clean.replace(/<h[1-6][^>]*>[\s\S]*?<\/h[1-6]>/gi, ' ');
  clean = clean.replace(/<nav[\s\S]*?<\/nav>/gi, ' ');
  clean = clean.replace(/<aside[\s\S]*?<\/aside>/gi, ' ');
  clean = clean.replace(/<button[\s\S]*?<\/button>/gi, ' ');
  clean = clean.replace(/<[^>]+>/g, ' ');
  return clean;
}

function countHanChars(text) {
  const matches = text.match(/\p{Script=Han}/gu);
  return matches ? matches.length : 0;
}

function deduplicateParagraphs(fragment) {
  const pMatches = [...fragment.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)];
  if (pMatches.length === 0) return stripNonProse(fragment);
  const seen = new Set();
  const kept = [];
  for (const m of pMatches) {
    const plain = stripNonProse(m[1]).replace(/\s+/g, ' ').trim();
    if (!plain) continue;
    if (seen.has(plain)) continue;
    seen.add(plain);
    kept.push(plain);
  }
  const liMatches = [...fragment.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)];
  for (const m of liMatches) {
    const plain = stripNonProse(m[1]).replace(/\s+/g, ' ').trim();
    if (!plain) continue;
    if (seen.has(plain)) continue;
    seen.add(plain);
    kept.push(plain);
  }
  return kept.join(' ');
}

const strict = process.argv.includes('--strict');
const results = [];
let hasFailure = false;

for (const item of THIRD_LEVEL_PAGES) {
  const fullPath = path.resolve(item.distFile);
  if (!fs.existsSync(fullPath)) {
    results.push({
      id: item.id,
      type: item.type,
      route: item.route,
      effectiveHan: 0,
      minChars: item.minChars,
      deficit: item.minChars,
      passed: false,
      note: 'missing dist file',
    });
    hasFailure = true;
    continue;
  }

  const html = fs.readFileSync(fullPath, 'utf8');
  const container = extractTopicContainer(html);
  const dedupedText = deduplicateParagraphs(container);
  const effectiveHan = countHanChars(dedupedText);
  const deficit = Math.max(0, item.minChars - effectiveHan);
  const passed = !item.required || effectiveHan >= item.minChars;

  if (!passed) hasFailure = true;

  results.push({
    id: item.id,
    type: item.type,
    route: item.route,
    effectiveHan,
    minChars: item.minChars,
    deficit,
    passed,
  });
}

fs.mkdirSync(path.resolve('reports'), { recursive: true });
fs.writeFileSync(
  path.resolve('reports/third-level-content-audit.json'),
  JSON.stringify({ generatedAt: new Date().toISOString(), results }, null, 2),
  'utf8'
);

const csvRows = [
  'id,type,route,effectiveHan,minChars,deficit,passed',
  ...results.map((r) => `${r.id},${r.type},${r.route},${r.effectiveHan},${r.minChars},${r.deficit},${r.passed}`),
];
fs.writeFileSync(path.resolve('reports/third-level-content-length.csv'), csvRows.join('\n'), 'utf8');

console.table(results);

if (strict && hasFailure) {
  console.error('Strict third-level audit FAILED: one or more pages have < 10,000 Han characters or missing output.');
  process.exit(1);
}
