import fs from 'node:fs';
import path from 'node:path';

const SECONDARY_TOPICS = [
  { id: 'vpn-tuijian', pillar: '/vpn/', route: '/vpn/vpn-tuijian/', distFile: 'dist/vpn/vpn-tuijian/index.html', required: true, minChars: 10000 },
  { id: 'vpn-vs-jichang', pillar: '/vpn/', route: '/vpn/vpn-vs-jichang/', distFile: 'dist/vpn/vpn-vs-jichang/index.html', required: true, minChars: 10000 },
  { id: 'mianfei-vpn', pillar: '/vpn/', route: '/vpn/mianfei-vpn/', distFile: 'dist/vpn/mianfei-vpn/index.html', required: true, minChars: 10000 },
  { id: 'xingjiabi', pillar: '/airports/', route: '/airports/xingjiabi/', distFile: 'dist/airports/xingjiabi/index.html', required: true, minChars: 10000 },
  { id: 'ai-unlock', pillar: '/airports/', route: '/airports/ai-unlock/', distFile: 'dist/airports/ai-unlock/index.html', required: true, minChars: 10000 },
  { id: 'pricing-monthly', pillar: '/pricing/', route: '/pricing/monthly/', distFile: 'dist/pricing/monthly/index.html', required: true, minChars: 10000 },
  { id: 'pricing-annual', pillar: '/pricing/', route: '/pricing/annual/', distFile: 'dist/pricing/annual/index.html', required: true, minChars: 10000 },
  { id: 'pricing-onetime', pillar: '/pricing/', route: '/pricing/onetime/', distFile: 'dist/pricing/onetime/index.html', required: true, minChars: 10000 },
  { id: 'iepl-vs-iplc', pillar: '/wiki/', route: '/wiki/iepl-vs-iplc/', distFile: 'dist/wiki/iepl-vs-iplc/index.html', required: true, minChars: 10000 },
  { id: 'vless-vs-trojan', pillar: '/wiki/', route: '/wiki/vless-vs-trojan/', distFile: 'dist/wiki/vless-vs-trojan/index.html', required: true, minChars: 10000 },
  { id: 'network-metrics', pillar: '/wiki/', route: '/wiki/network-metrics/', distFile: 'dist/wiki/network-metrics/index.html', required: true, minChars: 10000 },
  { id: 'subscription-failed', pillar: '/diagnostics/', route: '/diagnostics/subscription-failed/', distFile: 'dist/diagnostics/subscription-failed/index.html', required: true, minChars: 10000 },
  { id: 'ai-region-block', pillar: '/diagnostics/', route: '/diagnostics/ai-region-block/', distFile: 'dist/diagnostics/ai-region-block/index.html', required: true, minChars: 10000 },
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

const results = [];
let allPassed = true;

for (const t of SECONDARY_TOPICS) {
  const fullPath = path.resolve(t.distFile);
  if (!fs.existsSync(fullPath)) {
    results.push({ ...t, rawHan: 0, effectiveHan: 0, deficit: t.minChars, passed: false, status: 'missing_dist' });
    allPassed = false;
    continue;
  }
  const html = fs.readFileSync(fullPath, 'utf8');
  const body = extractTopicContainer(html);
  const prose = stripNonProse(body);
  const effectiveHan = countHanChars(prose);
  const passed = !t.required || effectiveHan >= t.minChars;
  if (!passed) allPassed = false;
  results.push({
    id: t.id,
    pillar: t.pillar,
    route: t.route,
    effectiveHan,
    minChars: t.minChars,
    deficit: Math.max(0, t.minChars - effectiveHan),
    passed,
  });
}

console.table(results.map(({ route, pillar, effectiveHan, minChars, deficit, passed }) => ({
  route,
  pillar,
  effectiveHan,
  minChars,
  deficit,
  passed,
})));

fs.mkdirSync(path.resolve('reports'), { recursive: true });
fs.writeFileSync(
  path.resolve('reports/secondary-content-count.json'),
  JSON.stringify({ checkedAt: new Date().toISOString(), allPassed, results }, null, 2)
);

if (!allPassed && process.argv.includes('--strict')) {
  console.error('Strict secondary audit FAILED: one or more secondary topic hubs have < 10,000 Han characters.');
  process.exit(1);
}
