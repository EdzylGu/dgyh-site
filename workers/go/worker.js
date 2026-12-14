// FansMask ad links: dgyh.tw/go/<slug> -> App Store campaign link (302).
// To add a creative, add one line to LINKS. Unknown slugs go to the FansMask section.

const LINKS = {
  fb_gym:   'https://apps.apple.com/app/apple-store/id6845822093?pt=129965170&ct=fb_gym&mt=8',
  fb_skate: 'https://apps.apple.com/app/apple-store/id6845822093?pt=129965170&ct=fb_skate&mt=8',
  fb_party: 'https://apps.apple.com/app/apple-store/id6845822093?pt=129965170&ct=fb_party&mt=8',
  fb_boss:  'https://apps.apple.com/app/apple-store/id6845822093?pt=129965170&ct=fb_boss&mt=8',
};

const FALLBACK = 'https://dgyh.tw/#fansmask';

export default {
  fetch(request) {
    const { pathname } = new URL(request.url);
    // "/go/fb_gym" and "/go/fb_gym/" both match; the query string (?fbclid=...) is ignored.
    const slug = pathname.replace(/^\/go\/?/, '').replace(/\/+$/, '').toLowerCase();
    const target = Object.hasOwn(LINKS, slug) ? LINKS[slug] : FALLBACK;
    return new Response(null, {
      status: 302,
      headers: {
        Location: target,
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex',
      },
    });
  },
};
