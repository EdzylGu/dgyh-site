// FansMask ad landing pages: dgyh.tw/go/<slug>
//
// Whitelisted slugs get a 200 landing page whose button links to that slug's
// App Store campaign link. Meta's "traffic" objective rejects ads that end up
// on apps.apple.com, so there is no automatic redirect: only the button goes there.
// Unknown slugs 302 to the FansMask section of the main site.
//
// To add a creative, add one line to LINKS, then run `npx wrangler deploy` here.
//
// Funnel counting (landing page → App Store): every page view and every tap on
// 「前往 App Store 下載」 (POST /go/<slug>/click, sent with navigator.sendBeacon)
// is one row in the D1 table go_events: time, slug, view/click and a browser
// bucket worked out from the User-Agent (fb / ig / safari / other). No IP, no
// User-Agent string, no cookies. Link-preview crawlers are not counted.
// Numbers: ./stats.sh (see the README section in CLAUDE.md).

const LINKS = {
  fb_gym:   'https://apps.apple.com/app/apple-store/id6845822093?pt=129965170&ct=fb_gym&mt=8',
  fb_skate: 'https://apps.apple.com/app/apple-store/id6845822093?pt=129965170&ct=fb_skate&mt=8',
  fb_party: 'https://apps.apple.com/app/apple-store/id6845822093?pt=129965170&ct=fb_party&mt=8',
  fb_boss:  'https://apps.apple.com/app/apple-store/id6845822093?pt=129965170&ct=fb_boss&mt=8',
};

const FALLBACK = 'https://dgyh.tw/#fansmask';
const SITE = 'https://dgyh.tw';

const HEADERS = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex',
};

export default {
  fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    // "/go/fb_gym" and "/go/fb_gym/" both match; the query string (?fbclid=...) is ignored.
    let slug = pathname.replace(/^\/go\/?/, '').replace(/\/+$/, '').toLowerCase();

    // POST /go/<slug>/click: the button's beacon. Always 204, even for unknown slugs,
    // so nothing about the whitelist leaks and the page never waits on it.
    if (slug.endsWith('/click')) {
      slug = slug.slice(0, -'/click'.length);
      if (request.method === 'POST' && Object.hasOwn(LINKS, slug)) {
        record(env, ctx, slug, 'click', request);
      }
      return new Response(null, { status: 204, headers: HEADERS });
    }

    if (!Object.hasOwn(LINKS, slug)) {
      return new Response(null, { status: 302, headers: { ...HEADERS, Location: FALLBACK } });
    }

    if (request.method === 'GET') record(env, ctx, slug, 'view', request);

    return new Response(page(slug, LINKS[slug]), {
      status: 200,
      headers: { ...HEADERS, 'Content-Type': 'text/html; charset=utf-8' },
    });
  },
};

// Which browser, from the User-Agent only. Instagram's in-app browser is checked
// first: its User-Agent can carry Facebook's markers too.
function browserOf(ua) {
  if (/Instagram/i.test(ua)) return 'ig';
  if (/FBAN|FBAV|FB_IAB|FBIOS|\[FB/i.test(ua)) return 'fb';
  if (/Safari/i.test(ua) && /Version\//.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|Chrome|Chromium|Android/i.test(ua)) return 'safari';
  return 'other';
}

// Link previews (Facebook, Messenger, LINE, Slack…) fetch the page without a person behind it.
const CRAWLER = /facebookexternalhit|facebookcatalog|meta-externalagent|bot|crawler|spider|preview|curl\/|wget|python-requests|Slackbot|Twitterbot|LinkedInBot|WhatsApp|TelegramBot|Discordbot/i;

// Written after the response is sent (waitUntil): a slow or failed write never holds up
// the page or the jump to the App Store. Without the D1 binding nothing is counted.
function record(env, ctx, code, kind, request) {
  const ua = request.headers.get('User-Agent') || '';
  if (!env.DB || (kind === 'view' && CRAWLER.test(ua))) return;
  const write = env.DB
    .prepare('INSERT INTO go_events (ts, code, kind, browser) VALUES (?, ?, ?, ?)')
    .bind(Date.now(), code, kind, browserOf(ua))
    .run()
    .catch((e) => console.error('go_events insert failed', e));
  ctx.waitUntil(write);
}

const TITLE = 'FansMask｜一鍵自動打碼，影片不會上傳到雲端';
const DESC = '臉跑到哪、馬賽克跟到哪。全程在手機本機處理，免登入，1 分鐘內的影片免費。';

function page(slug, store) {
  return `<!DOCTYPE html>
<html lang="zh-Hant-TW">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${TITLE}</title>
<meta name="description" content="${DESC}">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#121211">
<meta property="og:type" content="website">
<meta property="og:site_name" content="FansMask">
<meta property="og:locale" content="zh_TW">
<meta property="og:url" content="${SITE}/go/${slug}">
<meta property="og:title" content="${TITLE}">
<meta property="og:description" content="${DESC}">
<meta property="og:image" content="${SITE}/assets/og-fansmask.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="FansMask App 畫面：臉部自動打上馬賽克">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/apps/fansmask-icon.webp" type="image/webp">
<link rel="apple-touch-icon" href="/assets/apps/fansmask-icon.webp">
<link rel="preload" as="image" href="/assets/apps/fansmask-0.webp">
<style>
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:#121211;color:#f2f0ea;font:400 16px/1.6 -apple-system,BlinkMacSystemFont,"PingFang TC","Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
a{color:inherit}
main{max-width:520px;margin:0 auto;padding:calc(28px + env(safe-area-inset-top)) 22px 0}
.brand{display:flex;align-items:center;gap:14px}
.brand img{width:64px;height:64px;border-radius:15px;box-shadow:0 0 0 1px rgba(255,255,255,.08)}
.brand b{display:block;font-size:20px;font-weight:700;letter-spacing:-.01em;line-height:1.2}
.brand small{display:block;font-size:13px;color:#a7a397}
h1{margin:30px 0 0;font-size:clamp(30px,9vw,42px);line-height:1.22;font-weight:700;letter-spacing:-.02em}
h1 em{font-style:normal;color:#ffc21a}
ul{list-style:none;margin:26px 0 0;padding:0;border-top:1px solid #34322e}
li{display:flex;align-items:center;gap:14px;padding:15px 0;border-bottom:1px solid #34322e;font-size:17px;font-weight:500}
li svg{flex:none;width:26px;height:26px}
.cta{position:sticky;bottom:0;margin:0 -22px;padding:18px 22px calc(18px + env(safe-area-inset-bottom));background:linear-gradient(rgba(18,18,17,0),#121211 26%)}
.btn{display:flex;align-items:center;justify-content:center;gap:12px;height:62px;border-radius:14px;background:#ffc21a;color:#111110;font-size:18px;font-weight:700;text-decoration:none;letter-spacing:.01em;box-shadow:0 10px 30px -10px rgba(255,194,26,.55);transition:transform .15s}
.btn:active{transform:scale(.98)}
.btn svg{width:24px;height:24px}
.note{margin:10px 0 0;text-align:center;font-size:13px;color:#a7a397}
.shots{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:22px 0 0}
.shots img{display:block;width:100%;height:auto;border-radius:16px;background:#1c1b19}
footer{max-width:520px;margin:0 auto;padding:34px 22px calc(34px + env(safe-area-inset-bottom));font-size:12px;line-height:1.8;color:#7d7a71}
footer a{color:#a7a397}
</style>
</head>
<body>
<main>
 <div class="brand">
  <img src="/assets/apps/fansmask-icon.webp" alt="FansMask App 圖示" width="64" height="64">
  <span><b>FansMask</b><small>影片自動打碼・iPhone App</small></span>
 </div>

 <h1>一鍵自動打碼，<br><em>影片不會上傳到雲端</em></h1>

 <ul>
  <li>${CHECK}臉跑到哪、馬賽克跟到哪</li>
  <li>${CHECK}全程手機本機處理，免登入</li>
  <li>${CHECK}1 分鐘內影片免費</li>
 </ul>

 <div class="cta">
  <a class="btn" href="${store}">${APPLE}前往 App Store 下載</a>
  <p class="note">免費下載・支援 iPhone</p>
 </div>

 <div class="shots">
  <img src="/assets/apps/fansmask-0.webp" alt="按一下，臉自動打碼" width="600" height="1304">
  <img src="/assets/apps/fansmask-2.webp" alt="影片絕不上傳，純本機編輯" width="600" height="1304" loading="lazy">
 </div>
</main>
<footer>
 FansMask 由登高一呼有限公司開發（台北）<br>
 客服：<a href="mailto:support@tewkr.com">support@tewkr.com</a>・<a href="${SITE}/">dgyh.tw</a>
</footer>
<script>
// Count the tap, then let the link go to the App Store as it always has: no
// preventDefault, no waiting. A failed or missing sendBeacon changes nothing.
document.querySelector('.btn').addEventListener('click', function () {
  try { navigator.sendBeacon && navigator.sendBeacon('/go/${slug}/click'); } catch (e) {}
});
</script>
</body>
</html>`;
}

const CHECK = '<svg viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="13" fill="#ffc21a"/><path d="m7.5 13.4 3.6 3.6 7.4-7.6" fill="none" stroke="#111110" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const APPLE = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M16.37 12.6c-.02-2.13 1.74-3.15 1.82-3.2-.99-1.45-2.53-1.65-3.08-1.67-1.31-.13-2.56.77-3.22.77-.67 0-1.69-.75-2.78-.73-1.43.02-2.75.83-3.48 2.11-1.49 2.58-.38 6.4 1.07 8.49.71 1.02 1.55 2.17 2.66 2.13 1.07-.04 1.47-.69 2.76-.69 1.29 0 1.65.69 2.78.67 1.15-.02 1.88-1.04 2.58-2.07.81-1.19 1.15-2.34 1.17-2.4-.03-.01-2.24-.86-2.26-3.41zM14.25 6.34c.59-.71.99-1.71.88-2.7-.85.03-1.88.57-2.49 1.28-.55.63-1.03 1.64-.9 2.61.95.07 1.92-.48 2.51-1.19z"/></svg>';
