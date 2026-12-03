import fs from 'node:fs';
import path from 'node:path';

const PILLARS = [
  { route: '/vpn/', distFile: 'dist/vpn/index.html', required: true, minChars: 10000 },
  { route: '/airports/', distFile: 'dist/airports/index.html', required: true, minChars: 10000 },
  { route: '/brands/', distFile: 'dist/brands/index.html', required: true, minChars: 10000 },
  { route: '/reviews/', distFile: 'dist/reviews/index.html', required: true, minChars: 10000 },
  { route: '/pricing/', distFile: 'dist/pricing/index.html', required: true, minChars: 10000 },
  { route: '/clients/', distFile: 'dist/clients/index.html', required: true, minChars: 10000 },
  { route: '/wiki/', distFile: 'dist/wiki/index.html', required: true, minChars: 10000 },
  { route: '/diagnostics/', distFile: 'dist/diagnostics/index.html', required: true, minChars: 10000 },
  { route: '/tools/', distFile: 'dist/tools/index.html', required: false, minChars: 0, exemptReason: '纯交互消费决策计算器与筛选工具页' },
];

function extractPillarBody(html) {
  const startMatch = html.match(/<div[^>]*data-pillar-body[^>]*>/i);
  if (!startMatch) return '';
  const startIdx = startMatch.index + startMatch[0].length;
  // Walk nested <div> tags to find matching closing </div>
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
  // Remove scripts, styles, tables, pre/code, headings (h1-h4), buttons, nav, aside
  clean = clean.replace(/<script[\s\S]*?<\/script>/gi, ' ');
  clean = clean.replace(/<style[\s\S]*?<\/style>/gi, ' ');
  clean = clean.replace(/<table[\s\S]*?<\/table>/gi, ' ');
  clean = clean.replace(/<pre[\s\S]*?<\/pre>/gi, ' ');
  clean = clean.replace(/<code[\s\S]*?<\/code>/gi, ' ');
  clean = clean.replace(/<h[1-6][^>]*>[\s\S]*?<\/h[1-6]>/gi, ' ');
  clean = clean.replace(/<nav[\s\S]*?<\/nav>/gi, ' ');
  clean = clean.replace(/<aside[\s\S]*?<\/aside>/gi, ' ');
  clean = clean.replace(/<button[\s\S]*?<\/button>/gi, ' ');
  // Strip remaining HTML tags
  clean = clean.replace(/<[^>]+>/g, ' ');
  return clean;
}

function countHanChars(text) {
  const matches = text.match(/\p{Script=Han}/gu);
  return matches ? matches.length : 0;
}

const results = [];
let allRequiredPassed = true;

for (const p of PILLARS) {
  const fullPath = path.resolve(p.distFile);
  if (!fs.existsSync(fullPath)) {
    results.push({ ...p, hanChars: 0, status: 'missing_dist' });
    if (p.required) allRequiredPassed = false;
    continue;
  }
  const html = fs.readFileSync(fullPath, 'utf8');
  const body = extractPillarBody(html);
  const proseText = stripNonProse(body);
  const hanChars = countHanChars(proseText);
  const passed = !p.required || hanChars >= p.minChars;
  if (!passed) allRequiredPassed = false;
  results.push({
    route: p.route,
    required: p.required,
    minChars: p.minChars,
    hanChars,
    deficit: p.required ? Math.max(0, p.minChars - hanChars) : 0,
    passed,
    exemptReason: p.exemptReason ?? null,
  });
}

console.table(results.map(({ route, required, hanChars, minChars, deficit, passed }) => ({
  route,
  required,
  hanChars,
  minChars,
  deficit,
  passed,
})));

fs.mkdirSync(path.resolve('reports'), { recursive: true });
fs.writeFileSync(
  path.resolve('reports/pillar-audit-latest.json'),
  JSON.stringify({ checkedAt: new Date().toISOString(), allRequiredPassed, results }, null, 2)
);

if (!allRequiredPassed && process.argv.includes('--strict')) {
  console.error('Strict pillar audit FAILED: one or more required pillar pages have < 10,000 Han characters.');
  process.exit(1);
}
