import fs from 'node:fs';
import path from 'node:path';

function walkMarkdown(dir: string): string[] {
  const out: string[] = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkMarkdown(full));
    else if (entry.name.endsWith('.md') || entry.name.endsWith('.mdx')) out.push(full);
  }
  return out;
}

const files = walkMarkdown(path.resolve('src/content'));
const rows: string[] = ['file,chars_without_frontmatter,status'];

for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8');
  const body = raw.replace(/^---[\s\S]*?---/, '').replace(/[#*`|\-\[\]()>]/g, '').replace(/\s+/g, '');
  const rel = path.relative(process.cwd(), f).replace(/\\/g, '/');
  rows.push(`${rel},${body.length},${body.length >= 400 ? 'ok' : 'short'}`);
}

fs.mkdirSync(path.resolve('reports/qa'), { recursive: true });
fs.writeFileSync(path.resolve('reports/qa/content-quality.csv'), rows.join('\n'));
console.log(`Content audit complete: ${files.length} markdown articles checked.`);
