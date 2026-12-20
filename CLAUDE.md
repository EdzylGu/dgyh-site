# dgyh.tw

Static site for 登高一呼有限公司, served by GitHub Pages from `main` (custom domain dgyh.tw).

## Editing content — read this first

The pages are **generated**. Do not edit these by hand; your changes will be overwritten:

- `index.html`, `zh-hans/`, `en/`, `ja/`, `ko/`, `th/`
- `sitemap.xml`, `robots.txt`

Edit the sources instead:

- `src/index.html`: page structure and the 繁體中文 copy (the source of truth).
- `src/i18n.js`: the other five languages, keyed by `data-i18n`, `data-i18n-html` and `data-i18n-attr` in the HTML. `_title` and `_desc` set each page's `<title>` and meta description; the `zh-Hant` entry holds only those.
- `assets/`: CSS, JS and images. These are shared by every language.

Then rebuild and commit the generated files with the sources:

```sh
node tools/build.mjs
```

The build fails if any language is missing a key. Every new `data-i18n` key needs a translation in all five languages in `src/i18n.js`.

## FansMask pages (/fansmask/)

`/fansmask/`, `/en/fansmask/`, `/ja/fansmask/` (product page: facts, features, how-to, FAQ, with MobileApplication, HowTo and FAQPage JSON-LD) and `/fansmask/blur-faces-iphone/` (繁中 tutorial) are generated from `tools/fansmask.mjs` by the same `node tools/build.mjs`, which also adds them to the sitemap. Their copy lives in that file, not in `src/`. Only real features and prices: no ratings or download counts. When FansMask's prices or features change, update `tools/fansmask.mjs`, `llms.txt` (hand-written, at the root, for AI crawlers) and the homepage section together.

## Rules

- Use 「同學」, never 同志/gay/LGBT wording.
- Contact inboxes: studio@tewkr.com (website and app projects), partner@tewkr.com (partnerships and press), support@tewkr.com (product support).

## Ad redirects (/go/…)

`dgyh.tw/go/<slug>` is served by a Cloudflare Worker, not by GitHub Pages. Whitelisted slugs get a 200 FansMask landing page whose button links to the App Store. Never auto-redirect them: Meta rejects traffic ads that land on apps.apple.com. Unknown slugs 302 to `/#fansmask`. The share image is `assets/og-fansmask.jpg`. The whitelist is `LINKS` in `workers/go/worker.js`; deploy it with `npx wrangler deploy` from `workers/go/`. Pushing to GitHub does not deploy the Worker.

### Funnel counts (landing page → App Store)

Each landing-page view and each tap on 「前往 App Store 下載」 (`POST /go/<slug>/click`, sent by `navigator.sendBeacon`; the link still jumps at once) is one row in the D1 database `dgyh-go`, table `go_events`: time, slug, view/click, and a browser bucket from the User-Agent (`fb`, `ig`, `safari`, `other`). No IP, no User-Agent string, no cookies; link-preview crawlers are not counted.

First deploy only: `npx wrangler d1 create dgyh-go`, put the id in `wrangler.toml`, `npx wrangler d1 migrations apply dgyh-go --remote`, then `npx wrangler deploy`.

Numbers (from `workers/go/`): `./stats.sh` (last 14 days per day and slug), `./stats.sh 30`, `./stats.sh 14 browser` (split by browser). Days are Taiwan time.
