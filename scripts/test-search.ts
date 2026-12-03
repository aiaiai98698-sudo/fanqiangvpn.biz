import fs from 'node:fs';
import path from 'node:path';

const pfDir = path.resolve('dist/pagefind');
const checks = {
  pagefindDirExists: fs.existsSync(pfDir),
  hasUiJs: fs.existsSync(path.join(pfDir, 'pagefind-ui.js')),
  hasUiCss: fs.existsSync(path.join(pfDir, 'pagefind-ui.css')),
  hasCoreJs: fs.existsSync(path.join(pfDir, 'pagefind.js')),
  hasEntryJson: fs.existsSync(path.join(pfDir, 'pagefind-entry.json')),
};

let pageCount = 0;
if (checks.hasEntryJson) {
  const entry = JSON.parse(fs.readFileSync(path.join(pfDir, 'pagefind-entry.json'), 'utf8'));
  const firstLang = Object.values(entry.languages ?? {})[0] as { page_count?: number } | undefined;
  pageCount = firstLang?.page_count ?? 0;
}

const passed = Object.values(checks).every(Boolean) && pageCount > 0;
const report = { checkedAt: new Date().toISOString(), ...checks, indexedPages: pageCount, passed };

fs.mkdirSync(path.resolve('reports/qa'), { recursive: true });
fs.writeFileSync(path.resolve('reports/qa/search-results.json'), JSON.stringify(report, null, 2));

if (!passed) {
  console.error('Pagefind search test FAILED:', report);
  process.exit(1);
}
console.log(`Pagefind search test PASSED: ${pageCount} pages indexed.`);
