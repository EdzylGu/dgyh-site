#!/usr/bin/env node
/* =========================================================
   登高一呼 DGYH — 靜態多語系產生器
   用法：node tools/build.mjs
   讀 src/index.html（繁中原稿）與 src/i18n.js（其他語言），
   產生 index.html、zh-hans/、en/、ja/、ko/、th/、sitemap.xml、robots.txt。
   不需要安裝任何套件。
   ========================================================= */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { buildFansMask, FM_PATHS } from './fansmask.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://dgyh.tw';
const TODAY = new Date().toISOString().slice(0, 10);

const LANGS = {
  'zh-Hant': { path: '/', html: 'zh-Hant-TW', og: 'zh_TW', fonts: '' },
  'zh-Hans': { path: '/zh-hans/', html: 'zh-Hans', og: 'zh_CN', fonts: '&family=Noto+Sans+SC:wght@400;500;700&family=Noto+Serif+SC:wght@500' },
  en: { path: '/en/', html: 'en', og: 'en_US', fonts: '' },
  ja: { path: '/ja/', html: 'ja', og: 'ja_JP', fonts: '&family=Noto+Sans+JP:wght@400;500;700&family=Noto+Serif+JP:wght@500' },
  ko: { path: '/ko/', html: 'ko', og: 'ko_KR', fonts: '&family=Noto+Sans+KR:wght@400;500;700&family=Noto+Serif+KR:wght@500' },
  th: { path: '/th/', html: 'th', og: 'th_TH', fonts: '&family=Noto+Sans+Thai:wght@400;500;700&family=Noto+Serif+Thai:wght@500' },
};

const sandbox = { window: {} };
vm.runInNewContext(readFileSync(join(ROOT, 'src/i18n.js'), 'utf8'), sandbox);
const DICT = sandbox.window.DGYH_I18N;
const TEMPLATE = readFileSync(join(ROOT, 'src/index.html'), 'utf8');

const escText = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = s => escText(s).replace(/"/g, '&quot;');

/* 找出 <tag ...> 對應的 </tag>（處理同名巢狀） */
function closeIndex(html, tag, from) {
  const re = new RegExp(`<(/?)${tag}(?=[\\s>/])[^>]*>`, 'gi');
  re.lastIndex = from;
  let depth = 1, m;
  while ((m = re.exec(html))) {
    if (m[1]) { if (--depth === 0) return m.index; } else if (!m[0].endsWith('/>')) depth++;
  }
  throw new Error(`unclosed <${tag}> at ${from}`);
}

/* 依字典替換 data-i18n / data-i18n-html / data-i18n-attr */
function translate(html, d, lang) {
  const missing = [];
  const get = k => { if (d[k] === undefined) { missing.push(k); return null; } return d[k]; };
  // attributes
  html = html.replace(/<[a-z][^>]*\sdata-i18n-attr="([^"]+)"[^>]*>/gi, tagStr => {
    const spec = tagStr.match(/data-i18n-attr="([^"]+)"/)[1];
    for (const p of spec.split(',')) {
      const [attr, key] = p.split(':'); const v = get(key); if (v === null) continue;
      tagStr = tagStr.replace(new RegExp(`(\\s${attr}=")[^"]*(")`), (_, a, b) => a + escAttr(v) + b);
    }
    return tagStr;
  });
  // element contents (process from the end so indexes stay valid)
  const open = /<([a-z][a-z0-9]*)\b[^>]*\sdata-i18n(-html)?="([^"]+)"[^>]*>/gi;
  const hits = []; let m;
  while ((m = open.exec(html))) hits.push({ tag: m[1], isHtml: !!m[2], key: m[3], start: m.index + m[0].length });
  for (const h of hits.reverse()) {
    const end = closeIndex(html, h.tag, h.start);
    const v = get(h.key); if (v === null) continue;
    html = html.slice(0, h.start) + (h.isHtml ? v : escText(v)) + html.slice(end);
  }
  if (missing.length) throw new Error(`${lang}: missing keys ${[...new Set(missing)].join(', ')}`);
  return html;
}

const SERVICES = {
  'zh-Hant': ['品牌官網與形象網站', 'App 設計與開發', '網站系統與管理後台', 'AI 功能導入'],
};

function jsonLd(lang, d) {
  const L = LANGS[lang];
  const svc = ['st.s1.t', 'st.s2.t', 'st.s3.t', 'st.s4.t'].map((k, i) => (d[k] !== undefined ? d[k] : SERVICES['zh-Hant'][i]));
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization', '@id': `${SITE}/#org`,
        name: '登高一呼有限公司', alternateName: ['DENG GAO YI HU LIMITED', 'Deng Gao Yi Hu', 'DGYH'],
        legalName: '登高一呼有限公司', taxID: '60713941', foundingDate: '2025-03-27',
        url: `${SITE}/`, logo: `${SITE}/assets/logo-icon.webp`, image: `${SITE}/assets/og.jpg`,
        email: 'support@tewkr.com',
        sameAs: ['https://www.threads.net/@edzyl_gu'],
        address: { '@type': 'PostalAddress', postalCode: '105', addressRegion: '臺北市', addressLocality: '松山區', streetAddress: '南京東路四段75號4樓之1', addressCountry: 'TW' },
        contactPoint: [
          { '@type': 'ContactPoint', contactType: 'sales', email: 'studio@tewkr.com', availableLanguage: ['zh-Hant', 'en'] },
          { '@type': 'ContactPoint', contactType: 'partnerships', email: 'partner@tewkr.com', availableLanguage: ['zh-Hant', 'en'] },
          { '@type': 'ContactPoint', contactType: 'customer support', email: 'support@tewkr.com', availableLanguage: ['zh-Hant', 'en'] },
        ],
        makesOffer: svc.map(name => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name, provider: { '@id': `${SITE}/#org` }, areaServed: 'Worldwide' } })),
        owns: [
          { '@type': 'SoftwareApplication', name: 'Tewkr推課', operatingSystem: 'iOS 15+', applicationCategory: 'EducationalApplication', url: 'https://tewkr.com', offers: { '@type': 'Offer', price: '0', priceCurrency: 'TWD' }, installUrl: 'https://apps.apple.com/tw/app/tewkr%E6%8E%A8%E8%AA%B2/id6845394897' },
          { '@type': 'SoftwareApplication', name: 'FansMask', operatingSystem: 'iOS 18+', url: `${SITE}/fansmask/`, applicationCategory: 'MultimediaApplication', offers: { '@type': 'Offer', price: '0', priceCurrency: 'TWD' }, installUrl: 'https://apps.apple.com/tw/app/fansmask/id6845822093' },
          { '@type': 'SoftwareApplication', name: 'WOM', operatingSystem: 'iOS 15+', applicationCategory: 'TravelApplication', url: 'https://wom.com.tw', offers: { '@type': 'Offer', price: '30', priceCurrency: 'TWD' }, installUrl: 'https://apps.apple.com/tw/app/wom/id6845482024' },
        ],
      },
      {
        '@type': 'WebPage', '@id': `${SITE}${L.path}#webpage`, url: `${SITE}${L.path}`,
        name: d._title, description: d._desc, inLanguage: lang, about: { '@id': `${SITE}/#org` },
        isPartOf: { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: '登高一呼', publisher: { '@id': `${SITE}/#org` } },
      },
    ],
  };
  return `<script type="application/ld+json">\n${JSON.stringify(data)}\n</script>`;
}

function head(lang, d) {
  const L = LANGS[lang];
  const url = SITE + L.path;
  const alts = Object.entries(LANGS).map(([k, v]) => `<link rel="alternate" hreflang="${k}" href="${SITE}${v.path}">`);
  alts.push(`<link rel="alternate" hreflang="x-default" href="${SITE}/">`);
  const ogAlt = Object.entries(LANGS).filter(([k]) => k !== lang).map(([, v]) => `<meta property="og:locale:alternate" content="${v.og}">`);
  // 舊網址 ?lang=xx 與「上次選的語言」導向對應頁面（在畫面出現前處理）
  const redirect = `<script>(function(){var P=${JSON.stringify(Object.fromEntries(Object.entries(LANGS).map(([k, v]) => [k, v.path])))},c=${JSON.stringify(lang)},w=null;try{w=new URLSearchParams(location.search).get('lang');if(!P[w])w=null;if(!w&&c==='zh-Hant'){var s=localStorage.getItem('dgyh-lang');if(P[s])w=s;}}catch(e){}if(w&&w!==c)location.replace(P[w]+location.hash);else if(location.search.indexOf('lang=')>-1)history.replaceState(null,'',location.pathname+location.hash);})();</script>`;
  return [
    `<title>${escText(d._title)}</title>`,
    `<meta name="description" content="${escAttr(d._desc)}">`,
    `<link rel="canonical" href="${url}">`,
    ...alts,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="登高一呼 Deng Gao Yi Hu">`,
    `<meta property="og:title" content="${escAttr(d._title)}">`,
    `<meta property="og:description" content="${escAttr(d._desc)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:locale" content="${L.og}">`,
    ...ogAlt,
    `<meta property="og:image" content="${SITE}/assets/og.jpg">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${escAttr(d._title)}">`,
    `<meta name="twitter:description" content="${escAttr(d._desc)}">`,
    `<meta name="twitter:image" content="${SITE}/assets/og.jpg">`,
    `<meta name="theme-color" content="#f2f0ea">`,
    `<link rel="icon" type="image/png" href="/assets/favicon.png">`,
    `<link rel="apple-touch-icon" href="/assets/logo-icon.webp">`,
    redirect,
  ].join('\n');
}

function build(lang) {
  const L = LANGS[lang];
  const d = { ...(lang === 'zh-Hant' ? {} : DICT[lang]), ...DICT[lang] };
  let html = lang === 'zh-Hant' ? TEMPLATE : translate(TEMPLATE, d, lang);
  html = html
    .replace('<html lang="zh-Hant-TW" data-lang="zh-Hant">', `<html lang="${L.html}" data-lang="${lang}">`)
    .replace('<!--@HEAD-->', head(lang, d))
    .replace('<!--@JSONLD-->', jsonLd(lang, d))
    .replace('@LANGLABEL', escText(d._label))
    .replaceAll('@FMPAGE', FM_PATHS[lang] || FM_PATHS['zh-Hant'])
    .replace(`hreflang="${lang}" lang="${lang}" data-lang="${lang}">`, `hreflang="${lang}" lang="${lang}" data-lang="${lang}" aria-current="true">`)
    .replace('family=Noto+Serif+TC:wght@500', 'family=Noto+Serif+TC:wght@500' + L.fonts)
    .replace(/(\s(?:src|href))="assets\//g, '$1="/assets/');
  if (/@HEAD|@JSONLD|@LANGLABEL|@FMPAGE/.test(html)) throw new Error(`${lang}: placeholder left`);
  const out = join(ROOT, L.path, 'index.html');
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, `<!-- 此檔由 tools/build.mjs 產生，請改 src/index.html 或 src/i18n.js -->\n` + html);
  return out;
}

for (const lang of Object.keys(LANGS)) console.log('built', build(lang).replace(ROOT, ''));

const fmUrls = buildFansMask(ROOT);
const urls = Object.values(LANGS).map(v => `${SITE}${v.path}`);
const links = Object.entries(LANGS).map(([k, v]) => `    <xhtml:link rel="alternate" hreflang="${k}" href="${SITE}${v.path}"/>`)
  .concat(`    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/"/>`).join('\n');
writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.map(u => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${TODAY}</lastmod>\n${links}\n  </url>`).join('\n')}
${fmUrls.map(u => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${TODAY}</lastmod>\n${u.alternates ? Object.entries(u.alternates).map(([k, p]) => `    <xhtml:link rel="alternate" hreflang="${k}" href="${SITE}${p}"/>`).concat(`    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${u.alternates['zh-Hant']}"/>`).join('\n') + '\n' : ''}  </url>`).join('\n')}
</urlset>
`);
writeFileSync(join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /src/\nDisallow: /tools/\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log('built /sitemap.xml /robots.txt');
