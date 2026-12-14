/* =========================================================
   登高一呼 DGYH — site interactions ("Contour")
   ========================================================= */
(() => {
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const onceIO = (els, fn, opts = { threshold: 0.18, rootMargin: '0px 0px -6% 0px' }) => {
  if (!('IntersectionObserver' in window)) { els.forEach(fn); return; }
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); }
  }), opts);
  els.forEach(el => io.observe(el));
};

/* ---------------- i18n runtime ---------------- */
const DICT = window.DGYH_I18N || {};
const LANGS = ['zh-Hant', 'zh-Hans', 'en', 'ja', 'ko', 'th'];
const HTML_LANG = { 'zh-Hant': 'zh-Hant-TW', 'zh-Hans': 'zh-Hans', en: 'en', ja: 'ja', ko: 'ko', th: 'th' };
const FONTS = {
  'zh-Hans': 'Noto+Sans+SC:wght@400;500;700&family=Noto+Serif+SC:wght@500',
  ja: 'Noto+Sans+JP:wght@400;500;700&family=Noto+Serif+JP:wght@500',
  ko: 'Noto+Sans+KR:wght@400;500;700&family=Noto+Serif+KR:wght@500',
  th: 'Noto+Sans+Thai:wght@400;500;700&family=Noto+Serif+Thai:wght@500',
};
const base = { _label: '繁中', _title: document.title, _desc: ($('meta[name=description]') || {}).content || '' };
let cur = 'zh-Hant';
const t = k => {
  if (cur !== 'zh-Hant') { const d = DICT[cur]; if (d && d[k] !== undefined) return d[k]; }
  return base[k] !== undefined ? base[k] : '';
};

const setRoll = (el, text) => {
  const e = esc(text);
  el.innerHTML = `<i>${e}</i><i aria-hidden="true">${e}</i>`;
};
const renderSplit = el => {
  const lines = t(el.dataset.key).split(/<br\s*\/?>/i);
  el.innerHTML = lines.map((l, i) => `<span class="ln"><span style="--i:${i}">${l}</span></span>`).join('');
};

// capture zh-Hant from the DOM
$$('[data-i18n]').forEach(el => { base[el.dataset.i18n] = el.textContent; });
$$('[data-i18n-html]').forEach(el => { base[el.dataset.i18nHtml] = el.innerHTML.trim(); });
$$('[data-i18n-attr]').forEach(el => el.dataset.i18nAttr.split(',').forEach(p => {
  const [attr, key] = p.split(':'); base[key] = el.getAttribute(attr) || '';
}));
// split headings remember their key
$$('[data-split]').forEach(el => {
  const src = $('[data-i18n-html]', el);
  if (src) el.dataset.key = src.dataset.i18nHtml;
});
// buttons without an icon get symmetric padding
$$('.btn').forEach(b => { if (!$('.btn-ico', b)) b.classList.add('no-ico'); });

const loadedFonts = new Set();
const loadFont = lang => {
  if (!FONTS[lang] || loadedFonts.has(lang)) return;
  loadedFonts.add(lang);
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = `https://fonts.googleapis.com/css2?family=${FONTS[lang]}&display=swap`;
  document.head.appendChild(l);
};

const applyLang = (lang, first) => {
  cur = LANGS.includes(lang) ? lang : 'zh-Hant';
  loadFont(cur);
  document.documentElement.lang = HTML_LANG[cur];
  document.title = t('_title');
  const md = $('meta[name=description]'); if (md) md.content = t('_desc');

  $$('[data-i18n]').forEach(el => {
    const v = t(el.dataset.i18n);
    if (el.classList.contains('roll')) setRoll(el, v); else el.textContent = v;
  });
  $$('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
  $$('[data-i18n-attr]').forEach(el => el.dataset.i18nAttr.split(',').forEach(p => {
    const [attr, key] = p.split(':'); el.setAttribute(attr, t(key));
  }));
  $$('[data-split]').forEach(el => { if (el.dataset.key) renderSplit(el); });
  $$('.roll:not([data-i18n])').forEach(el => { if (!$('i', el)) setRoll(el, el.textContent); });

  const lc = $('.lang-cur'); if (lc) lc.textContent = t('_label');
  $$('.lang-list li').forEach(li => li.setAttribute('aria-selected', li.dataset.lang === cur ? 'true' : 'false'));
  if (!first) document.dispatchEvent(new CustomEvent('langchange'));
};

const detect = () => {
  const q = new URLSearchParams(location.search).get('lang');
  if (q && LANGS.includes(q)) return q;
  try { const s = localStorage.getItem('dgyh-lang'); if (s && LANGS.includes(s)) return s; } catch (e) {}
  for (const n of (navigator.languages || [navigator.language || 'en'])) {
    const l = n.toLowerCase();
    if (l.startsWith('zh')) return /hans|cn|sg|my/.test(l) ? 'zh-Hans' : 'zh-Hant';
    if (l.startsWith('ja')) return 'ja';
    if (l.startsWith('ko')) return 'ko';
    if (l.startsWith('th')) return 'th';
    if (l.startsWith('en')) return 'en';
  }
  return 'en';
};
applyLang(detect(), true);

/* language menu */
const lang = $('.lang'), langBtn = $('.lang-btn');
if (lang && langBtn) {
  const close = () => { lang.classList.remove('open'); langBtn.setAttribute('aria-expanded', 'false'); };
  langBtn.addEventListener('click', e => {
    e.stopPropagation();
    const open = !lang.classList.contains('open');
    lang.classList.toggle('open', open);
    langBtn.setAttribute('aria-expanded', open);
    if (open) { const s = $('.lang-list li[aria-selected=true]') || $('.lang-list li'); s && s.focus(); }
  });
  $$('.lang-list li').forEach(li => {
    li.tabIndex = 0;
    const pick = () => {
      const l = li.dataset.lang;
      try { localStorage.setItem('dgyh-lang', l); } catch (e) {}
      const u = new URL(location.href); u.searchParams.set('lang', l); history.replaceState(null, '', u);
      applyLang(l);
      $$('[data-split]').forEach(el => el.classList.add('in'));
      close(); langBtn.focus();
    };
    li.addEventListener('click', pick);
    li.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); }
      if (e.key === 'ArrowDown') { e.preventDefault(); (li.nextElementSibling || li).focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); (li.previousElementSibling || li).focus(); }
    });
  });
  document.addEventListener('click', e => { if (!lang.contains(e.target)) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}

/* ---------------- nav ---------------- */
const nav = $('#nav'), menu = $('#menu'), burger = $('.burger');
if (burger && menu) {
  burger.addEventListener('click', () => {
    const open = !menu.classList.contains('open');
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
  });
  $$('a', menu).forEach(a => a.addEventListener('click', () => {
    menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false');
  }));
}
// active link
if ('IntersectionObserver' in window && menu) {
  const links = new Map($$('a', menu).map(a => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(a => a.classList.remove('on'));
    const a = links.get(e.target.id); if (a) a.classList.add('on');
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((a, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
}

/* ---------------- altimeter + scroll ---------------- */
const alt = $('.altimeter'), altMark = $('.alt-mark'), altVal = $('.alt-val b');
const parallax = $$('[data-parallax]');
const darks = $$('.dark');
let lastY = scrollY, ticking = false;
const onScroll = () => {
  ticking = false;
  const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
  if (nav) {
    nav.classList.toggle('scrolled', y > 10);
    const menuOpen = menu && menu.classList.contains('open');
    const langOpen = lang && lang.classList.contains('open');
    if (!menuOpen && !langOpen) nav.classList.toggle('hide', y > 640 && y > lastY + 2);
    if (y < lastY - 2) nav.classList.remove('hide');
  }
  lastY = y;
  if (nav) {
    const probe = 36;
    nav.classList.toggle('on-dark', darks.some(d => { const r = d.getBoundingClientRect(); return r.top <= probe && r.bottom >= probe; }));
  }
  if (alt) {
    const p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    alt.classList.toggle('show', y > innerHeight * 0.5);
    altMark.style.bottom = (p * 100) + '%';
    altVal.textContent = String(Math.round(p * 3000)).padStart(4, '0');
  }
  if (!reduce) parallax.forEach(el => {
    const r = el.parentElement.getBoundingClientRect();
    const off = (r.top + r.height / 2) - innerHeight / 2;
    el.style.transform = `translate3d(0,${(off * parseFloat(el.dataset.parallax)).toFixed(1)}px,0)`;
  });
};
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', onScroll);
onScroll();

/* ---------------- reveals ---------------- */
[['.hero-eyebrow', 0.05], ['.hero-lead', 0.5], ['.hero-btns', 0.62], ['.hero-foot', 0.8]].forEach(([s, d]) => {
  const el = $(s); if (el) { el.setAttribute('data-reveal', ''); el.style.setProperty('--d', d + 's'); }
});
$$('[data-reveal]').forEach(el => {
  if (el.style.getPropertyValue('--d')) return;
  const sibs = Array.from(el.parentElement.children).filter(c => c.hasAttribute('data-reveal'));
  const i = sibs.indexOf(el);
  if (i > 0) el.style.setProperty('--d', Math.min(i, 5) * 0.08 + 's');
});
onceIO($$('[data-reveal]'), el => el.classList.add('in'));
onceIO($$('[data-split]'), el => el.classList.add('in'), { threshold: 0.2 });

/* count-up */
onceIO($$('[data-count]'), el => {
  const n = +el.dataset.count, suf = el.dataset.suffix || '';
  if (reduce) return;
  const t0 = performance.now(), dur = 1600;
  const step = now => {
    const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 4);
    el.textContent = Math.round(n * e).toLocaleString('en-US') + suf;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}, { threshold: 0.6 });

/* ---------------- buttons ---------------- */
const setOrigin = (b, e) => {
  const r = b.getBoundingClientRect();
  b.style.setProperty('--mx', (e.clientX - r.left) + 'px');
  b.style.setProperty('--my', (e.clientY - r.top) + 'px');
};
$$('.btn').forEach(b => {
  b.addEventListener('pointerenter', e => setOrigin(b, e));
  b.addEventListener('pointerleave', e => setOrigin(b, e));
});
if (fine && !reduce) $$('[data-magnet]').forEach(b => {
  b.style.transition = 'color .3s, box-shadow .3s, transform .5s cubic-bezier(.2,.75,.1,1)';
  b.addEventListener('pointermove', e => {
    const r = b.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    b.style.transform = `translate(${dx * 0.18}px,${dy * 0.3}px)`;
  });
  b.addEventListener('pointerleave', () => { b.style.transform = ''; });
});

/* ---------------- Tewkr feature switcher ---------------- */
const feats = $$('.feat'), shots = $$('.phone img');
if (feats.length) {
  const DUR = 6000;
  let idx = 0, timer = null, auto = !reduce, visible = false;
  const show = (i, fromUser) => {
    idx = i;
    feats.forEach((f, k) => {
      const on = k === i;
      f.classList.toggle('is-on', on);
      f.setAttribute('aria-selected', on);
      $('.feat-bar', f).classList.remove('run', 'full');
    });
    const shot = +feats[i].dataset.shot;
    shots.forEach((s, k) => s.classList.toggle('is-on', k === shot));
    const bar = $('.feat-bar', feats[i]);
    if (fromUser) auto = false;
    clearTimeout(timer); timer = null;
    if (auto && visible) {
      void bar.offsetWidth;
      bar.style.setProperty('--feat-t', DUR + 'ms');
      bar.classList.add('run');
      timer = setTimeout(() => show((idx + 1) % feats.length), DUR);
    } else bar.classList.add('full');
  };
  feats.forEach((f, i) => f.addEventListener('click', () => show(i, true)));
  show(0);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(es => es.forEach(e => {
      visible = e.isIntersecting;
      if (visible && auto && !timer) show(idx);
      if (!visible) { clearTimeout(timer); timer = null; }
    }), { threshold: 0.35 }).observe($('.tw-stage'));
  }
}

/* ---------------- reel (seamless loop) ---------------- */
const track = $('.reel-track');
if (track) $$('img', track).forEach(img => {
  const c = img.cloneNode(true); c.alt = ''; c.setAttribute('aria-hidden', 'true'); track.appendChild(c);
});

/* ---------------- FAQ ---------------- */
$$('.qa').forEach(qa => {
  const q = $('.q', qa);
  q.addEventListener('click', () => {
    const open = !qa.classList.contains('open');
    qa.classList.toggle('open', open);
    q.setAttribute('aria-expanded', open);
  });
});

/* ---------------- journey profile ---------------- */
const prof = $('.profile'), pline = $('.profile-line');
if (prof && pline) {
  const L = pline.getTotalLength();
  const pts = [];
  for (let i = 0; i <= 400; i++) pts.push(pline.getPointAtLength(L * i / 400));
  $$('.profile-pts li', prof).forEach((li, k) => {
    const x = parseFloat(li.style.getPropertyValue('--x')) * 10;
    let best = pts[0];
    for (const p of pts) if (Math.abs(p.x - x) < Math.abs(best.x - x)) best = p;
    li.style.setProperty('--y', (best.y / 300).toFixed(4));
    li.style.setProperty('--k', k);
  });
  onceIO([prof], el => el.classList.add('in'), { threshold: 0.3 });
}

/* =========================================================
   Terrain — topographic contours (marching squares)
   主峰固定；游標是一座跟著走的小山；點一下「喊一聲」產生漣漪。
   ========================================================= */
function Terrain(canvas, opt) {
  const ctx = canvas.getContext('2d');
  const host = canvas.parentElement;
  let W = 0, H = 0, dpr = 1, cell = 14, cols = 0, rows = 0, F = null;
  let running = false, raf = 0, intro = reduce ? 1 : 0;
  const t0 = performance.now();
  const m = { x: opt.cursor[0], y: opt.cursor[1], tx: opt.cursor[0], ty: opt.cursor[1], on: 0, ton: 0 };
  const ripples = [];
  const LV = opt.levels;

  const field = time => {
    const a = W / H, s = time * 0.001;
    const peaks = opt.peaks;
    const mx = m.x * a, my = m.y, mon = m.on;
    for (let j = 0; j < rows; j++) {
      const v = (j * cell) / H;
      for (let i = 0; i < cols; i++) {
        const X = (i * cell) / H;
        let h = 0;
        for (let k = 0; k < peaks.length; k++) {
          const p = peaks[k], dx = X - p[0] * a, dy = v - p[1];
          h += p[2] * Math.exp(-(dx * dx + dy * dy) / p[3]);
        }
        h += 0.07 * Math.sin(3.1 * X + s * 0.18) * Math.cos(2.6 * v - s * 0.12)
           + 0.045 * Math.sin(5.2 * X - 4.3 * v + s * 0.25)
           + 0.025 * Math.cos(9.1 * X + 7.7 * v - s * 0.3);
        if (mon > 0.001) {
          const dx = X - mx, dy = v - my;
          h += 0.42 * mon * Math.exp(-(dx * dx + dy * dy) / 0.012);
        }
        for (let k = 0; k < ripples.length; k++) {
          const r = ripples[k], dx = X - r.x * a, dy = v - r.y;
          const d = Math.sqrt(dx * dx + dy * dy), dd = d - r.age * 0.42;
          h += r.amp * (1 - r.age / r.life) * Math.exp(-(dd * dd) / 0.0025);
        }
        F[j * cols + i] = h;
      }
    }
  };

  const draw = () => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const shown = LV.n * intro;
    for (let l = 0; l < LV.n; l++) {
      if (l > shown) break;
      const fade = Math.min(1, shown - l);
      const iso = LV.min + l * LV.step;
      const major = l % 4 === 0;
      const hot = l >= LV.n - opt.hot;
      ctx.beginPath();
      for (let j = 0; j < rows - 1; j++) {
        const y0 = j * cell, y1 = y0 + cell;
        for (let i = 0; i < cols - 1; i++) {
          const o = j * cols + i;
          const a = F[o], b = F[o + 1], c = F[o + cols + 1], d = F[o + cols];
          let idx = 0;
          if (a > iso) idx |= 8;
          if (b > iso) idx |= 4;
          if (c > iso) idx |= 2;
          if (d > iso) idx |= 1;
          if (idx === 0 || idx === 15) continue;
          const x0 = i * cell, x1 = x0 + cell;
          const tX = x0 + cell * (iso - a) / (b - a), rY = y0 + cell * (iso - b) / (c - b);
          const bX = x0 + cell * (iso - d) / (c - d), lY = y0 + cell * (iso - a) / (d - a);
          switch (idx) {
            case 1: case 14: ctx.moveTo(x0, lY); ctx.lineTo(bX, y1); break;
            case 2: case 13: ctx.moveTo(bX, y1); ctx.lineTo(x1, rY); break;
            case 3: case 12: ctx.moveTo(x0, lY); ctx.lineTo(x1, rY); break;
            case 4: case 11: ctx.moveTo(tX, y0); ctx.lineTo(x1, rY); break;
            case 5: ctx.moveTo(x0, lY); ctx.lineTo(tX, y0); ctx.moveTo(bX, y1); ctx.lineTo(x1, rY); break;
            case 6: case 9: ctx.moveTo(tX, y0); ctx.lineTo(bX, y1); break;
            case 7: case 8: ctx.moveTo(x0, lY); ctx.lineTo(tX, y0); break;
            case 10: ctx.moveTo(tX, y0); ctx.lineTo(x1, rY); ctx.moveTo(x0, lY); ctx.lineTo(bX, y1); break;
          }
        }
      }
      ctx.lineWidth = major ? 1.15 : 0.7;
      ctx.strokeStyle = hot ? opt.hotColor(fade) : opt.color((major ? opt.aMajor : opt.aMinor) * fade);
      ctx.stroke();
    }

    // summit marker
    if (opt.summit && intro > 0.85) {
      const a = Math.min(1, (intro - 0.85) / 0.15);
      const sx = opt.peaks[0][0] * W, sy = opt.peaks[0][1] * H;
      ctx.fillStyle = opt.hotColor(a);
      ctx.beginPath(); ctx.moveTo(sx, sy - 6); ctx.lineTo(sx + 5.5, sy + 4); ctx.lineTo(sx - 5.5, sy + 4); ctx.closePath(); ctx.fill();
      ctx.font = '500 10.5px "Geist Mono", ui-monospace, monospace';
      ctx.fillStyle = opt.color(0.75 * a);
      ctx.fillText(opt.summit, sx + 12, sy + 4);
    }
    // cursor readout
    if (m.on > 0.05 && fine) {
      const cx = m.x * W, cy = m.y * H;
      const i = Math.min(cols - 1, Math.max(0, Math.round(cx / cell)));
      const j = Math.min(rows - 1, Math.max(0, Math.round(cy / cell)));
      const h = F[j * cols + i] || 0;
      ctx.globalAlpha = m.on;
      ctx.strokeStyle = opt.hotColor(1); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 8, cy); ctx.lineTo(cx + 22, cy); ctx.stroke();
      ctx.font = '500 10.5px "Geist Mono", ui-monospace, monospace';
      ctx.fillStyle = opt.color(0.85);
      ctx.fillText(String(Math.max(0, Math.round(h * 2200))).padStart(4, '0') + ' M', cx + 26, cy + 3.5);
      ctx.globalAlpha = 1;
    }
  };

  let last = performance.now();
  const frame = now => {
    const dt = Math.min(64, now - last); last = now;
    if (!reduce) {
      intro = Math.min(1, intro + dt / 1900);
      m.x += (m.tx - m.x) * 0.07; m.y += (m.ty - m.y) * 0.07; m.on += (m.ton - m.on) * 0.06;
      for (let k = ripples.length - 1; k >= 0; k--) {
        ripples[k].age += dt / 1000;
        if (ripples[k].age > ripples[k].life) ripples.splice(k, 1);
      }
    }
    field(reduce ? 0 : now - t0);
    draw();
    if (running) raf = requestAnimationFrame(frame);
  };
  const start = () => { if (running || reduce) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    cell = W < 700 ? 11 : 14;
    cols = Math.ceil(W / cell) + 2; rows = Math.ceil(H / cell) + 2;
    F = new Float32Array(cols * rows);
    if (!running) { field(performance.now() - t0); draw(); }
  };

  const pos = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / W, (e.clientY - r.top) / H]; };
  host.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const [x, y] = pos(e); m.tx = x; m.ty = y; m.ton = 1;
  });
  host.addEventListener('pointerleave', () => { m.ton = 0; });
  host.addEventListener('pointerdown', e => {
    if (e.target.closest('a,button')) return;
    const [x, y] = pos(e);
    ripples.push({ x, y, age: 0, life: 2.4, amp: 0.2 });
    if (ripples.length > 6) ripples.shift();
    if (reduce) { field(0); draw(); }
  });

  resize();
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  else addEventListener('resize', resize);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(es => es.forEach(e => (e.isIntersecting ? start() : stop()))).observe(canvas);
  } else start();
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
}

const ink = a => `rgba(17,17,16,${a.toFixed(3)})`;
const paper = a => `rgba(242,240,234,${a.toFixed(3)})`;
const sig = a => `rgba(255,91,31,${Math.min(1, a).toFixed(3)})`;
$$('canvas.terrain').forEach(c => {
  const dark = c.dataset.terrain === 'dark';
  const mobile = innerWidth < 700;
  Terrain(c, dark ? {
    peaks: [[0.8, 0.7, 1.0, 0.07], [0.98, 0.3, 0.55, 0.05], [0.5, 1.05, 0.5, 0.05]],
    cursor: [0.8, 0.6],
    levels: { min: 0.06, step: 0.064, n: 15 },
    hot: 2, color: paper, hotColor: sig, aMajor: 0.3, aMinor: 0.14, summit: '3,000 M',
  } : {
    peaks: mobile
      ? [[0.62, 0.3, 1.0, 0.06], [1.0, 0.08, 0.5, 0.04], [0.2, 0.12, 0.35, 0.03]]
      : [[0.72, 0.44, 1.0, 0.085], [0.97, 0.12, 0.55, 0.05], [0.5, 0.98, 0.45, 0.05], [0.25, 0.1, 0.25, 0.03]],
    cursor: [0.72, 0.44],
    levels: { min: 0.06, step: 0.062, n: 15 },
    hot: 2, color: ink, hotColor: sig, aMajor: 0.42, aMinor: 0.2, summit: '2,214 M',
  });
});

})();
