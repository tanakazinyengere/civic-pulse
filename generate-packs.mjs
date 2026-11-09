import fs from 'node:fs';

const SOURCE = 'src/contexts/LanguageContext.tsx';
const OUTPUT = 'src/contexts/generatedPacks.ts';
const CACHE = '.packs-cache.json';

// Local language code -> Google Translate code. Several languages we offer are
// not covered by Google, so they borrow the closest mutually readable language.
const LANGUAGES = {
  sn: 'sn', nd: 'nr', ny: 'ny', to: 'nr', ve: 've', ts: 'ts', tn: 'tn',
  xh: 'xh', st: 'st', ndc: 'sn', kck: 'nr', ss: 'ss', nso: 'nso', zu: 'zu',
  fr: 'fr', pt: 'pt', sw: 'sw', am: 'am', ha: 'ha', yo: 'yo', ig: 'ig',
  rw: 'rw', so: 'so', mg: 'mg', wo: 'wo', ti: 'ti', ar: 'ar',
};

const PREFIXES = [
  'landing.', 'nav.', 'header.', 'menu.', 'map.', 'location.', 'status.',
  'category.', 'report.', 'issue.', 'profile.', 'settings.', 'leaderboard.',
  'missions.', 'stats.', 'civic.', 'level.', 'common.', 'auth.', 'tip.',
  'search.', 'reco.', 'notifications.', 'app.', 'hero.', 'feature', 'cookie.',
  'civie.', 'footer.', 'pricing.', 'preview.', 'onboarding.', 'splash.',
];
const EXTRA = new Set([
  'noResults', 'noResultsHint', 'map', 'list', 'comments', 'donate', 'back',
  'guest.mapOnly',
]);

function parseEnglish() {
  const lines = fs.readFileSync(SOURCE, 'utf8').split(/\r?\n/);
  const entries = {};
  let inside = false;
  let current = null;
  let buffer = [];

  const flush = () => {
    if (!current) return;
    // Drop trailing blank lines and section comments so `'value',` stays valid.
    while (buffer.length) {
      const last = buffer[buffer.length - 1].trim();
      if (!last || last.startsWith('//')) buffer.pop();
      else break;
    }
    const expr = buffer.join('\n').trim().replace(/,$/, '').trim();
    if (expr) {
      try {
        const value = new Function(`return (${expr});`)();
        if (typeof value === 'string') entries[current] = value;
      } catch {
        // Ignore anything we cannot evaluate safely.
      }
    }
    current = null;
    buffer = [];
  };

  for (const line of lines) {
    if (/^  en: \{$/.test(line)) { inside = true; continue; }
    if (inside && /^  \},$/.test(line)) { flush(); break; }
    if (!inside) continue;
    const match = line.match(/^\s+'([^']+)':\s*(.*)$/);
    if (match) {
      flush();
      current = match[1];
      buffer = [match[2]];
    } else if (current) {
      buffer.push(line);
    }
  }
  return entries;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function protect(value) {
  const tokens = [];
  const text = value.replace(/\{[^}]+\}/g, (match) => {
    const token = `PHTOKEN${tokens.length}X`;
    tokens.push([token, match]);
    return token;
  });
  return { text, tokens };
}

function restore(value, tokens) {
  let out = value;
  for (const [token, original] of tokens) out = out.split(token).join(original);
  return out;
}

// clients5 accepts repeated q= parameters and answers with one string per
// entry, which avoids the newline splitting the gtx endpoint needed.
async function translateBatch(values, code, attempt = 0) {
  const guarded = values.map(protect);
  const url =
    'https://clients5.google.com/translate_a/t?client=dict-chrome-ex' +
    `&sl=en&tl=${code}` +
    guarded.map((item) => `&q=${encodeURIComponent(item.text)}`).join('');

  try {
    const response = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const parts = Array.isArray(data) ? data : [data];
    if (parts.length !== values.length) throw new Error('Length mismatch');
    return parts.map((part, index) => {
      const text = typeof part === 'string' ? part : part?.[0] ?? '';
      return restore(text.trim(), guarded[index].tokens);
    });
  } catch (error) {
    if (attempt >= 5) throw error;
    await sleep(1500 * (attempt + 1));
    return translateBatch(values, code, attempt + 1);
  }
}

const entries = parseEnglish();
const keys = Object.keys(entries).filter(
  (key) => PREFIXES.some((prefix) => key.startsWith(prefix)) || EXTRA.has(key)
);

const cache = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, 'utf8')) : {};

// Translate every distinct Google code once, then copy it onto the local codes
// that share it. Stops us duplicating work for ndc/kck/to.
const groups = new Map();
for (const [code, googleCode] of Object.entries(LANGUAGES)) {
  if (!groups.has(googleCode)) groups.set(googleCode, []);
  groups.get(googleCode).push(code);
}

// Keep each request under the URL limit by grouping on payload size.
function buildBatches(pending) {
  const batches = [];
  let batch = [];
  let size = 0;
  for (const key of pending) {
    const length = entries[key].length + 12;
    if (batch.length >= 14 || (size + length > 1400 && batch.length > 0)) {
      batches.push(batch);
      batch = [];
      size = 0;
    }
    batch.push(key);
    size += length;
  }
  if (batch.length) batches.push(batch);
  return batches;
}

let done = 0;
let total = 0;
for (const [, localCodes] of groups) {
  const googleCode = LANGUAGES[localCodes[0]];
  const pack = cache[googleCode] || {};
  total += buildBatches(keys.filter((key) => !pack[key])).length;
}

async function translateGroup(googleCode, localCodes) {
  if (!cache[googleCode]) cache[googleCode] = {};
  const pack = cache[googleCode];
  const pending = keys.filter((key) => !pack[key]);

  for (const batch of buildBatches(pending)) {
    const values = batch.map((key) => entries[key]);
    try {
      const translated = await translateBatch(values, googleCode);
      batch.forEach((key, index) => {
        const value = translated[index];
        if (value && value.toLowerCase() !== values[index].toLowerCase()) pack[key] = value;
      });
    } catch (error) {
      console.warn(`\n${googleCode} batch failed: ${error.message}`);
    }

    fs.writeFileSync(CACHE, JSON.stringify(cache), 'utf8');
    done += 1;
    process.stdout.write(
      `${googleCode.padEnd(4)} ${String(Object.keys(pack).length).padStart(3)}/${keys.length}  ` +
      `${done}/${total} batches\r`
    );
    await sleep(350);
  }

  console.log(`\n${googleCode} -> ${localCodes.join(', ')}: ${Object.keys(pack).length}/${keys.length}`);
}

const groupList = [...groups.entries()];
let groupIndex = 0;
async function worker() {
  while (groupIndex < groupList.length) {
    const [googleCode, localCodes] = groupList[groupIndex];
    groupIndex += 1;
    await translateGroup(googleCode, localCodes);
  }
}

await Promise.all([worker(), worker(), worker()]);

const ordered = {};
for (const code of Object.keys(LANGUAGES)) {
  const googleCode = LANGUAGES[code];
  const pack = cache[googleCode] || {};
  ordered[code] = Object.fromEntries(
    Object.entries(pack)
      .filter(([key]) => keys.includes(key))
      .sort(([a], [b]) => a.localeCompare(b))
  );
}

const content =
  `// Generated by generate-packs.mjs. Do not edit by hand.\n` +
  `// Fills the deep dashboard, report, profile and settings copy that the\n` +
  `// hand-written packs do not cover yet. Hand-written strings always win.\n` +
  `export const generatedPacks: Record<string, Record<string, string>> = ` +
  JSON.stringify(ordered) +
  `;\n`;

fs.writeFileSync(OUTPUT, content, 'utf8');
console.log(`\nWrote ${OUTPUT} (${(content.length / 1024).toFixed(0)} KB)`);
for (const code of Object.keys(LANGUAGES)) {
  console.log(code, Object.keys(ordered[code]).length, '/', keys.length);
}
