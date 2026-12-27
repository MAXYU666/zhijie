import fs from 'node:fs/promises';
import path from 'node:path';
import subsetFont from 'subset-font';

const OUT = 'public/fonts';
const CACHE = '.fonts-cache';
const RANGES_URL = 'https://fonts.googleapis.com/css2?family=Noto+Sans+SC&display=swap';
const RANGES_FILE = '.fonts-cache/ranges.json';

const SRC = {
  400: 'https://cdn.jsdelivr.net/gh/IKKI2000/harmonyos-fonts/fonts/HarmonyOS_Sans_SC/HarmonyOS_Sans_SC_Regular.woff2',
  500: 'https://cdn.jsdelivr.net/gh/IKKI2000/harmonyos-fonts/fonts/HarmonyOS_Sans_SC/HarmonyOS_Sans_SC_Medium.woff2',
};

await fs.mkdir(CACHE, { recursive: true });

/**
 * 切片用的 unicode-range 取自 Google Fonts 的思源黑体 CSS：它按使用频率
 * 把汉字分成 100 多块，浏览器只会下载页面真正用到的那几块。
 * 首次运行会把清单缓存到 .fonts-cache/ranges.json，之后离线可重跑。
 */
let ranges;
try {
  ranges = JSON.parse(await fs.readFile(RANGES_FILE, 'utf8'));
  if (!Array.isArray(ranges) || ranges.length < 10) throw new Error('cache empty');
} catch {
  const css = await (
    await fetch(RANGES_URL, {
      // 不带浏览器 UA 的话，Google Fonts 只会返回一整包字体、没有切片
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36',
      },
    })
  ).text();
  ranges = [...css.matchAll(/unicode-range:\s*([^;]+);/g)].map((m) => m[1].trim());
  if (ranges.length < 10) throw new Error('没能取到切片清单，检查网络或 RANGES_URL');
  await fs.writeFile(RANGES_FILE, JSON.stringify(ranges));
}
console.log('chunks:', ranges.length);

function parseRanges(str) {
  const out = [];
  for (const part of str.split(',')) {
    const t = part.trim().replace(/^U\+/i, '');
    if (t.includes('?')) continue;
    const [a, b] = t.split('-');
    const lo = parseInt(a, 16);
    const hi = b ? parseInt(b, 16) : lo;
    if (Number.isFinite(lo)) out.push([lo, hi]);
  }
  return out;
}

function charsOf(str) {
  let s = '';
  for (const [lo, hi] of parseRanges(str)) {
    for (let c = lo; c <= hi; c++) {
      if (c >= 0xd800 && c <= 0xdfff) continue;
      s += String.fromCodePoint(c);
    }
  }
  return s;
}

const cache = {};
async function source(weight) {
  if (cache[weight]) return cache[weight];
  await fs.mkdir(CACHE, { recursive: true });
  const file = path.join(CACHE, `hs-${weight}.woff2`);
  try {
    cache[weight] = await fs.readFile(file);
  } catch {
    const res = await fetch(SRC[weight]);
    if (!res.ok) throw new Error(`download ${weight} failed: ${res.status}`);
    cache[weight] = Buffer.from(await res.arrayBuffer());
    await fs.writeFile(file, cache[weight]);
  }
  return cache[weight];
}

await fs.mkdir(OUT, { recursive: true });

const faces = [];
let total = 0;
for (const weight of [400, 500]) {
  const buf = await source(weight);
  console.log(`weight ${weight} source ${Math.round(buf.length / 1024)}KB`);
  for (let i = 0; i < ranges.length; i++) {
    const text = charsOf(ranges[i]);
    const out = await subsetFont(buf, text, { targetFormat: 'woff2' });
    const name = `hs-${weight}-${i}.woff2`;
    await fs.writeFile(path.join(OUT, name), out);
    total += out.length;
    faces.push(
      `@font-face{font-family:"HarmonyOS Sans";font-style:normal;font-weight:${weight};font-display:swap;src:url("./${name}") format("woff2");unicode-range:${ranges[i]};}`
    );
  }
}

await fs.writeFile(
  path.join(OUT, 'harmony.css'),
  `/* HarmonyOS Sans (Sliced by Unicode range) — free for commercial use, Huawei */\n` + faces.join('\n') + '\n',
  'utf8'
);
console.log('total slices', faces.length, 'KB', Math.round(total / 1024));
