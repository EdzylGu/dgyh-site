/* =========================================================
   登高一呼 DGYH — interactions
   純原生 JS，無外部套件
   ========================================================= */
(() => {
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SYMBOLS = '!<>-_\\/[]{}—=+*^?#______';
const rnd = s => s[Math.floor(Math.random() * s.length)];
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------------------------------------------------------
   Pixel icons
   --------------------------------------------------------- */
const PIX = {
  stack: [
    '................',
    '.....######.....',
    '..############..',
    '################',
    '..############..',
    '.....######.....',
    '................',
    '.....######.....',
    '..############..',
    '################',
    '..############..',
    '.....######.....',
    '................',
    '.....######.....',
    '..############..',
    '################'],
  star: [
    '.......##.......',
    '.......##.......',
    '......####......',
    '......####......',
    '################',
    '.##############.',
    '...##########...',
    '....########....',
    '....########....',
    '...##########...',
    '...####..####...',
    '..####....####..',
    '..###......###..',
    '.##..........##.',
    '................',
    '................'],
  net: [
    '##............##',
    '##............##',
    '..#..........#..',
    '...#........#...',
    '....#......#....',
    '.....######.....',
    '.....######.....',
    '.....######.....',
    '.....######.....',
    '.....######.....',
    '....#......#....',
    '...#........#...',
    '..#..........#..',
    '##............##',
    '##............##',
    '................'],
  frame: [
    '................',
    '....########....',
    '...##########...',
    '..##........##..',
    '.##..........##.',
    '.##..........##.',
    '.##..........##.',
    '.##..........##.',
    '.##..........##.',
    '.##..........##.',
    '.##..........##.',
    '.##..........##.',
    '..##........##..',
    '...##########...',
    '....########....',
    '................'],
  layers: [
    '................',
    '.#########......',
    '.#.......#......',
    '.#..#########...',
    '.#..#.......#...',
    '.#..#..#########',
    '.#..#..#.......#',
    '.####..#.......#',
    '....#..#.......#',
    '....####.......#',
    '.......#.......#',
    '.......#.......#',
    '.......#########',
    '................',
    '................',
    '................'],
  people: [
    '................',
    '..##........##..',
    '.####......####.',
    '.####......####.',
    '..##........##..',
    '.......##.......',
    '.####.####.####.',
    '######.##.######',
    '######....######',
    '######.##.######',
    '......####......',
    '.....######.....',
    '.....######.....',
    '....########....',
    '....########....',
    '................'],
  target: [
    '.....######.....',
    '...##......##...',
    '..#..........#..',
    '.#....####....#.',
    '.#...#....#...#.',
    '#...#......#...#',
    '#...#..##..#...#',
    '#...#..##..#...#',
    '#...#......#...#',
    '.#...#....#...#.',
    '.#....####....#.',
    '..#..........#..',
    '...##......##...',
    '.....######.....',
    '................',
    '................'],
  code: [
    '################',
    '#..............#',
    '################',
    '#..............#',
    '#.#............#',
    '#..#...........#',
    '#...#..........#',
    '#..#...........#',
    '#.#....#####...#',
    '#..............#',
    '#..............#',
    '################',
    '................',
    '................',
    '................',
    '................'],
  loop: [
    '.....######.....',
    '...##......##...',
    '..#..........#..',
    '.#............#.',
    '.#............#.',
    '#..............#',
    '#..............#',
    '#........######.',
    '#.........####..',
    '.#.........##...',
    '.#..............',
    '..#.............',
    '...##......##...',
    '.....######.....',
    '................',
    '................'],
};
// mosaic face (checker inside a circle), generated
PIX.mask = Array.from({length:16}, (_, y) => Array.from({length:16}, (_, x) => {
  const d = Math.hypot(x - 7.5, y - 7.5);
  return d < 7.6 && ((Math.floor(x / 2) + Math.floor(y / 2)) % 2 === 0 || d > 6.4) ? '#' : '.';
}).join(''));

function pixelSVG(name){
  const rows = PIX[name]; if (!rows) return '';
  let r = '';
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length){
      if (row[x] === '#'){ let w = 1; while (row[x + w] === '#') w++; r += `<rect x="${x}" y="${y}" width="${w}" height="1"/>`; x += w; }
      else x++;
    }
  });
  return `<svg class="px" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
}
$$('[data-pixel]').forEach(el => { el.innerHTML = pixelSVG(el.dataset.pixel); });

/* ---------------------------------------------------------
   Preloader: blue pixel blocks dissolve
   --------------------------------------------------------- */
const pre = $('.preloader');
async function runPreloader(){
  if (!pre) return;
  if (reduce){ pre.remove(); return; }
  const size = innerWidth < 768 ? 80 : 120;
  const cols = Math.ceil(innerWidth / size), rows = Math.ceil(innerHeight / size);
  pre.style.gridTemplateColumns = `repeat(${cols},1fr)`;
  pre.style.gridTemplateRows = `repeat(${rows},1fr)`;
  const cells = [];
  for (let i = 0; i < cols * rows; i++){ const c = document.createElement('i'); pre.appendChild(c); cells.push(c); }
  pre.style.background = 'transparent';
  await Promise.race([document.fonts ? document.fonts.ready : sleep(0), sleep(900)]);
  await sleep(250);
  const total = 750;
  cells.forEach(c => {
    const t = Math.random() * total;
    setTimeout(() => {
      c.classList.add(['l1', 'l2', 'l3'][Math.floor(Math.random() * 3)]);
      setTimeout(() => c.classList.add('off'), 60 + Math.random() * 90);
    }, t);
  });
  await sleep(total + 200);
  pre.remove();
}

/* ---------------------------------------------------------
   Scramble-in headings  [data-scramble]
   --------------------------------------------------------- */
const CJK = /[　-〿㐀-鿿＀-￯⺀-⿿「」『』]/;
const CJK_PUNCT = /[，。、？！：；」』）》．,.!?:;’”]/;

function splitChars(el){
  el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
  const chars = [];
  const walk = (node, parent) => {
    if (node.nodeType === 1 && node.matches('[data-scramble="skip"]')){ parent.appendChild(node); return; }
    if (node.nodeType === 1){
      if (node.tagName === 'BR'){ parent.appendChild(node.cloneNode()); return; }
      const clone = node.cloneNode(false); parent.appendChild(clone);
      [...node.childNodes].forEach(c => walk(c, clone));
      return;
    }
    if (node.nodeType !== 3) return;
    const text = node.textContent;
    let group = null, groupType = null;
    for (const ch of text){
      if (/\s/.test(ch)){
        if (ch === '\n'){ group = null; continue; }
        const sp = document.createElement('span'); sp.className = 'sc-ch'; sp.textContent = ' ';
        parent.appendChild(sp); chars.push({span: sp, char: ' '}); group = null; continue;
      }
      const isCJK = CJK.test(ch);
      const attach = CJK_PUNCT.test(ch) && group;
      if (!attach && (isCJK || !group || groupType !== 'latin')){
        group = document.createElement('span'); group.className = 'sc-w'; parent.appendChild(group);
        groupType = isCJK ? 'cjk' : 'latin';
      }
      const sp = document.createElement('span'); sp.className = 'sc-ch'; sp.textContent = ch;
      group.appendChild(sp); chars.push({span: sp, char: ch});
      if (isCJK) groupType = 'cjk';
    }
  };
  const frag = document.createDocumentFragment();
  [...el.childNodes].forEach(c => walk(c, frag));
  el.textContent = ''; el.appendChild(frag);
  return chars;
}

function prepScramble(el){
  el.style.minHeight = el.getBoundingClientRect().height + 'px';
  const chars = splitChars(el);
  chars.forEach(c => { c.w = c.span.getBoundingClientRect().width; });
  chars.forEach(c => { c.span.style.width = '0px'; c.span.style.opacity = '0'; c.span.style.overflow = 'hidden'; });
  el._chars = chars;
}

function playScramble(el){
  const chars = el._chars; if (!chars || el._played) return; el._played = true;
  const stagger = parseFloat(el.dataset.stagger) || .035;
  const dur = 420;
  chars.forEach((c, i) => {
    setTimeout(() => {
      c.span.style.transition = 'width .12s ease-out, opacity .12s ease-out';
      c.span.style.width = c.w + 'px'; c.span.style.opacity = '1';
      if (c.char === ' ') return;
      const start = performance.now();
      const tick = () => {
        const t = performance.now() - start;
        if (t >= dur){ c.span.textContent = c.char; return; }
        c.span.textContent = t > dur * .7 && Math.random() < .5 ? c.char : rnd(SYMBOLS);
        setTimeout(tick, 45);
      };
      tick();
    }, i * stagger * 1000);
  });
  setTimeout(() => {
    chars.forEach(c => { c.span.style.width = ''; c.span.style.overflow = ''; c.span.style.transition = ''; c.span.textContent = c.char; });
    el.style.minHeight = '';
  }, chars.length * stagger * 1000 + dur + 200);
}

/* ---------------------------------------------------------
   Typewriter  [data-typewriter]
   --------------------------------------------------------- */
function typewriter(el){
  const words = (el.dataset.words || '').split(',').map(w => w.trim()).filter(Boolean);
  if (!words.length) return;
  const TYPE = 70, HOLD = 1400, BLINK = 400, BLINKS = 2;
  let wi = 0, ci = 0;
  el.textContent = '';
  const text = document.createTextNode('');
  const cur = document.createElement('span'); cur.className = 'tw-cursor';
  const curCh = document.createElement('span'); cur.appendChild(curCh);
  el.append(text, cur);
  if (reduce){ text.textContent = words[0]; cur.style.opacity = '0'; return; }
  cur.style.opacity = '0';
  const typing = w => { text.textContent = w.slice(0, ci - 1); curCh.textContent = w[ci - 1] || ' '; cur.style.opacity = '1'; };
  const done = w => { text.textContent = w; curCh.textContent = ' '; cur.style.opacity = '1'; };
  const blinkClear = n => {
    if (n <= 0){
      text.textContent = ''; curCh.textContent = ' '; cur.style.opacity = '0';
      ci = 0; wi = (wi + 1) % words.length; setTimeout(type, 260); return;
    }
    cur.style.opacity = '0';
    setTimeout(() => { cur.style.opacity = '1'; setTimeout(() => blinkClear(n - 1), BLINK); }, BLINK);
  };
  function type(){
    const w = words[wi]; ci++;
    if (ci > [...w].length){ done(w); setTimeout(() => blinkClear(BLINKS), HOLD); return; }
    typing(w); setTimeout(type, TYPE);
  }
  setTimeout(type, parseInt(el.dataset.delay) || 0);
}

/* ---------------------------------------------------------
   Hover scramble on buttons / nav
   --------------------------------------------------------- */
$$('[data-hover-scramble]').forEach(el => {
  const t = $('[data-hs]', el) || el;
  const orig = t.textContent;
  let raf = 0;
  el.addEventListener('mouseenter', () => {
    if (reduce) return;
    cancelAnimationFrame(raf);
    t.style.minWidth = t.getBoundingClientRect().width + 'px';
    const start = performance.now(), D = 520, chars = [...orig];
    let last = 0;
    const step = now => {
      const p = Math.min(1, (now - start) / D);
      if (now - last > 40 || p === 1){
        last = now;
        const n = Math.floor(p * chars.length);
        t.textContent = chars.map((c, i) => i < n || c === ' ' ? c : rnd(SYMBOLS)).join('');
      }
      if (p < 1) raf = requestAnimationFrame(step); else { t.textContent = orig; t.style.minWidth = ''; }
    };
    raf = requestAnimationFrame(step);
  });
});

/* ---------------------------------------------------------
   Reveal on scroll
   --------------------------------------------------------- */
const groups = new Map();
$$('[data-reveal]').forEach(el => {
  const p = el.parentElement; const i = groups.get(p) || 0; groups.set(p, i + 1);
  el.style.setProperty('--d', (i * .08).toFixed(2) + 's');
});
const onceIO = (els, cb, opts = {threshold: .15}) => {
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting){ cb(e.target); io.unobserve(e.target); }
  }), opts);
  els.forEach(el => io.observe(el));
};
onceIO($$('[data-reveal]'), el => el.classList.add('in'), {threshold: .12, rootMargin: '0px 0px -40px 0px'});

/* ---------------------------------------------------------
   Nav: active link, mobile toggle
   --------------------------------------------------------- */
const navLinks = $$('.navlink');
const navMap = {top: '#top', about: '#about', numbers: '#about', products: '#products', how: '#products', features: '#products', tewkr: '#products', founder: '#founder', pricing: '#founder', milestones: '#milestones', story: '#milestones', faq: '#faq', contact: '#faq'};
const spySections = ['top', ...Object.keys(navMap).filter(k => k !== 'top')].map(id => id === 'top' ? $('.hero') : document.getElementById(id)).filter(Boolean);
let lastActive = '';
function spy(){
  let cur = 'top';
  const line = innerHeight * .35;
  spySections.forEach(s => { if (s.getBoundingClientRect().top <= line) cur = s.id || 'top'; });
  const href = navMap[cur] || '#top';
  if (href === lastActive) return; lastActive = href;
  navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === href));
}
addEventListener('scroll', spy, {passive: true}); spy();

const toggle = $('.nav-toggle'), menu = $('#navMenu');
toggle?.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', open); menu.classList.toggle('open', open);
});
navLinks.forEach(a => a.addEventListener('click', () => { toggle?.setAttribute('aria-expanded', 'false'); menu?.classList.remove('open'); }));

/* ---------------------------------------------------------
   Dark grid canvas with hover trail
   --------------------------------------------------------- */
function gridCanvas(canvas){
  const ctx = canvas.getContext('2d');
  const host = canvas.parentElement;
  const CELL = 48;
  let w, h, dpr, cols, rows, ox, cells = new Map(), mouse = null, running = false, visible = false, raf = 0;
  const resize = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    w = host.clientWidth; h = host.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ox = ((w / 2) % CELL) - CELL; cols = Math.ceil(w / CELL) + 2; rows = Math.ceil(h / CELL) + 1;
    draw();
  };
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    cells.forEach((v, k) => {
      const [cx, cy] = k.split(',').map(Number);
      ctx.fillStyle = v.blue ? `rgba(0,85,255,${v.a * .85})` : `rgba(255,255,255,${v.a * .1})`;
      ctx.fillRect(ox + cx * CELL, cy * CELL, CELL, CELL);
    });
    ctx.strokeStyle = 'rgba(255,255,255,.13)'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= cols; i++){ const x = Math.round(ox + i * CELL) + .5; ctx.moveTo(x, 0); ctx.lineTo(x, h); }
    for (let j = 0; j <= rows; j++){ const y = j * CELL + .5; ctx.moveTo(0, y); ctx.lineTo(w, y); }
    ctx.stroke();
  };
  const loop = () => {
    let alive = false;
    cells.forEach((v, k) => { v.a *= v.blue ? .93 : .955; if (v.a < .02) cells.delete(k); else alive = true; });
    if (!reduce && visible && Math.random() < .05){
      cells.set(`${Math.floor(Math.random() * cols)},${Math.floor(Math.random() * rows)}`, {a: .6, blue: Math.random() < .35});
      alive = true;
    }
    draw();
    if ((alive || mouse) && visible){ raf = requestAnimationFrame(loop); } else running = false;
  };
  const kick = () => { if (!running && visible){ running = true; raf = requestAnimationFrame(loop); } };
  host.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    const cx = Math.floor((e.clientX - r.left - ox) / CELL), cy = Math.floor((e.clientY - r.top) / CELL);
    mouse = {cx, cy};
    cells.set(`${cx},${cy}`, {a: 1, blue: false});
    kick();
  });
  host.addEventListener('pointerleave', () => { mouse = null; });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); }).observe(host);
  addEventListener('resize', resize);
  resize();
  setInterval(() => { if (visible && !reduce) kick(); }, 1200);
}
$$('.hero-grid').forEach(gridCanvas);

/* ---------------------------------------------------------
   02 Chart (decorative sound wave) + toggle + count up
   --------------------------------------------------------- */
const barsEl = $('.chart-bars');
if (barsEl){
  const N = innerWidth < 768 ? 80 : 160;
  let v = .55; const base = [];
  for (let i = 0; i < N; i++){
    v += (Math.random() - .47) * .08; v = Math.max(.3, Math.min(.85, v));
    const trend = .16 * (i / N);
    base.push(Math.min(.97, v * .78 + trend + Math.sin(i / 6) * .04));
  }
  barsEl.innerHTML = base.map((_, i) => `<span class="bar" style="--bd:${(i * 4)}ms"></span>`).join('');
  const bars = $$('.bar', barsEl);
  let wind = 1, shown = false;
  const apply = () => bars.forEach((b, i) => {
    const hgt = wind ? base[i] : base[i] * .32 + Math.random() * .05;
    b.style.transform = shown ? `scaleY(${hgt.toFixed(3)})` : 'scaleY(0)';
    b.style.background = wind ? '' : '#9a9a9a';
  });
  onceIO([barsEl], () => { shown = true; apply(); setTimeout(() => bars.forEach(b => b.style.setProperty('--bd', '0ms')), 1600); }, {threshold: .2});
  $$('.perf-toggle').forEach(btn => btn.addEventListener('click', () => {
    wind = +btn.dataset.wind;
    $$('.perf-toggle').forEach(b => { const on = b === btn; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on); });
    apply();
  }));
}
onceIO($$('[data-count]'), el => {
  const to = +el.dataset.count, suf = el.dataset.suffix || '';
  if (reduce) return;
  const start = performance.now(), D = 1400;
  const step = now => {
    const p = Math.min(1, (now - start) / D), e = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(to * e).toLocaleString('en-US') + suf;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}, {threshold: .6});

/* ---------------------------------------------------------
   03 Products tabs + diagram
   --------------------------------------------------------- */
const DIAGRAMS = [
  {core: 'W', left: ['城市', ['台北', '東京', '首爾', '曼谷']], right: ['場所', ['酒吧', '夜店', '咖啡館', '書店']], out: ['WOM MAP', ['地圖', '活動', '提醒']]},
  {core: 'mask', left: ['輸入', ['影片', '照片', '側臉', '遠處小臉']], right: ['處理', ['偵測', '追蹤', '打碼', '補漏格']], out: ['輸出', ['MP4', 'MOV', '相簿']]},
  {core: 'T', left: ['來源', ['Hahow', 'PressPlay', 'Udemy', '知識衛星']], right: ['評分', ['難度', '深度', '實用', 'CP 值']], out: ['決策', ['比價', '降價', '排課']]},
];
const diagram = $('.cap-diagram');
let hotTimer = 0;
function renderDiagram(i){
  if (!diagram) return;
  const d = DIAGRAMS[i];
  const core = d.core.length === 1 ? `<span style="font:400 54px/1 var(--pixel);color:#fff">${d.core}</span>` : pixelSVG(d.core);
  const box = (cls, [label, items]) => `<div class="dg-box ${cls}"><div class="dg-label">${label}</div>${items.map((t, k) => `<div class="dg-item" style="transition-delay:${k * 70}ms">${t}</div>`).join('')}</div>`;
  diagram.innerHTML = `
    ${box('l', d.left)}
    <div class="dg-mid" style="grid-row:1/3;grid-column:2;display:flex;flex-direction:column;align-items:center">
      <div class="dg-core">${core}</div>
      <div style="flex:1;width:6px;position:relative;margin-bottom:-1px"><div class="dg-wire" style="height:100%;top:0"></div></div>
    </div>
    ${box('r', d.right)}
    <div class="dg-bottom" style="grid-row:3"><div class="dg-label">${d.out[0]}</div><div class="dg-outs">${d.out[1].map((t, k) => (k ? '<i></i>' : '') + `<div class="dg-out">${t}</div>`).join('')}</div></div>`;
  requestAnimationFrame(() => requestAnimationFrame(() => diagram.classList.add('dg-in')));
  diagram.classList.remove('dg-in');
  clearInterval(hotTimer);
  let k = 0;
  const lefts = $$('.dg-box.l .dg-item', diagram), rights = $$('.dg-box.r .dg-item', diagram), outs = $$('.dg-out', diagram);
  const hot = () => {
    [...lefts, ...rights, ...outs].forEach(x => x.classList.remove('hot'));
    lefts[k % lefts.length]?.classList.add('hot');
    rights[(k + 1) % rights.length]?.classList.add('hot');
    outs[k % outs.length]?.classList.add('hot');
    k++;
  };
  hot(); if (!reduce) hotTimer = setInterval(hot, 900);
}
function autoTabs(tabs, onSelect, interval, root){
  let idx = 0, timer = 0, inView = false;
  const select = (i, user) => {
    idx = i;
    tabs.forEach((t, k) => { t.classList.toggle('is-active', k === i); t.setAttribute('aria-selected', k === i); });
    onSelect(i, user);
    restart();
  };
  const restart = () => { clearTimeout(timer); if (inView && !reduce) timer = setTimeout(() => select((idx + 1) % tabs.length), interval); };
  tabs.forEach((t, k) => t.addEventListener('click', () => select(k, true)));
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; restart(); }, {threshold: .25}).observe(root);
  return select;
}
const capTabs = $$('.cap-tab');
if (capTabs.length){
  renderDiagram(0);
  autoTabs(capTabs, i => renderDiagram(i), 6500, $('#products'));
}

/* ---------------------------------------------------------
   04 How it works: sequential progress
   --------------------------------------------------------- */
const hiwCards = $$('.hiw-card');
if (hiwCards.length){
  const T = 2600; let step = -1, timer = 0, active = false;
  hiwCards.forEach(c => c.style.setProperty('--hiw-t', T + 'ms'));
  const go = i => {
    clearTimeout(timer); step = i;
    hiwCards.forEach((c, k) => {
      c.classList.remove('run');
      c.classList.toggle('on', k <= i);
      c.classList.toggle('done', k < i);
    });
    if (i >= hiwCards.length){ timer = setTimeout(() => { hiwCards.forEach(c => c.classList.remove('on', 'done', 'run')); timer = setTimeout(() => active && go(0), 600); }, 1800); return; }
    const card = hiwCards[i];
    void card.offsetWidth;
    if (reduce){ card.classList.add('done'); timer = setTimeout(() => active && go(i + 1), 1500); return; }
    card.classList.add('run');
    timer = setTimeout(() => { card.classList.remove('run'); card.classList.add('done'); if (active) go(i + 1); }, T);
  };
  hiwCards.forEach((c, k) => c.addEventListener('click', () => go(k)));
  new IntersectionObserver(([e]) => {
    active = e.isIntersecting;
    if (active && step < 0) go(0);
    else if (active && !timer) go(Math.max(0, step));
  }, {threshold: .35}).observe($('.hiw'));
}

/* ---------------------------------------------------------
   05 Code window tabs
   --------------------------------------------------------- */
const C = (cls, t) => `<span class="tk-${cls}">${t}</span>`;
const CODE = [
  {file: 'wom.js', html:
`${C('c', '// WOM — 亞洲同學玩樂地圖')}
${C('k', 'const')} wom = {
  site: ${C('s', '"wom.com.tw"')},
  app: ${C('s', '"iPhone · iOS 15+"')},
  cities: [${C('s', '"台北"')}, ${C('s', '"高雄"')}, ${C('s', '"東京"')}, ${C('s', '"大阪"')},
           ${C('s', '"沖繩"')}, ${C('s', '"首爾"')}, ${C('s', '"曼谷"')}, ${C('s', '"芭達雅"')}],
};

${C('c', '// 找活動、看附近、挑對場')}
wom.${C('f', 'events')}({ by: [${C('s', '"日期"')}, ${C('s', '"城市"')}, ${C('s', '"主題"')}], tickets: ${C('n', 'true')} });
wom.${C('f', 'nearby')}(me.location);   ${C('c', '// 周邊場所與今晚活動')}
wom.${C('f', 'venues')}({ rank: ${C('n', 'true')}, reviews: ${C('n', 'true')} });

${C('c', '// 社群共筆：留言、投稿、檢舉')}
wom.${C('f', 'remind')}(event, { before: ${C('s', '"3h"')} }); ${C('c', '// App')}

${C('k', 'if')} (you.${C('a', 'want')} === ${C('s', '"Body of Water"')}) {
  wom.${C('f', 'shop')}();
}`},
  {file: 'fansmask.swift', html:
`${C('c', '// FansMask — 10 年片師調教的自動追蹤打碼')}
${C('k', 'let')} fm = ${C('f', 'FansMask')}(device: ${C('s', '"iPhone / iPad"')}, ios: ${C('n', '18')})

fm.${C('f', 'detectFaces')}(in: video)      ${C('c', '// 側臉、遠處小臉也抓得到')}
fm.${C('f', 'track')}(style: .${C('a', 'mosaic')}, shape: .${C('a', 'circle')})
fm.${C('f', 'adjust')}(drag: ${C('n', 'true')}, scale: ${C('n', 'true')}, follow: ${C('n', 'true')})

${C('c', '// 剪輯手感參考 Final Cut Pro')}
fm.${C('f', 'edit')}([.${C('a', 'split')}, .${C('a', 'speed')}, .${C('a', 'volume')}, .${C('a', 'fade')}, .${C('a', 'crop')}, .${C('a', 'text')}])

${C('c', '// 輸出前檢查：標出漏打的影格，一鍵補上')}
${C('k', 'if')} fm.${C('f', 'missedFrames')}().count > ${C('n', '0')} { fm.${C('f', 'fixAll')}() }
fm.${C('f', 'export')}(format: .${C('a', 'mp4')}, fps: ${C('n', '60')})

${C('c', '// 全程在手機本機處理，不上傳任何伺服器')}`},
  {file: 'tewkr.py', html:
`${C('c', '# Tewkr 推課 — 買課、選課前，先看真實評價')}
${C('k', 'from')} tewkr ${C('k', 'import')} Courses, Campus

${C('c', '# 一次搜尋 30+ 個課程平台')}
results = Courses.${C('f', 'search')}(${C('s', '"Python"')}, platforms=[${C('s', '"Hahow"')}, ${C('s', '"PressPlay"')}, ${C('s', '"Udemy"')}])

${C('c', '# 拆開來的評分，不只一個總分')}
course.rating   ${C('c', '# 難度 · 內容深度 · 實用程度 · CP 值')}

${C('c', '# 價格歷史與降價通知')}
course.${C('f', 'watch')}(on_price_drop=notify)

${C('c', '# 大學選課前')}
Campus.reviews    ${C('c', '# 17,000+ 則學生修課評論')}
Campus.${C('f', 'schedule')}(my_courses)  ${C('c', '# 提早發現衝堂')}
Campus.${C('f', 'gpa')}(grades)`},
];
const codeBody = $('.code-body'), codeEl = $('.code-body code'), codeFile = $('.code-file'), ilFill = $('.il-fill');
const installItems = $$('.install-item');
if (codeEl && installItems.length){
  const INT = 7000;
  const showCode = i => {
    codeEl.innerHTML = CODE[i].html; codeFile.textContent = CODE[i].file;
    codeBody.classList.remove('typing'); void codeBody.offsetWidth; codeBody.classList.add('typing');
    if (ilFill){ ilFill.style.transition = 'none'; ilFill.style.height = '0'; void ilFill.offsetWidth; if (!reduce){ ilFill.style.transition = `height ${INT}ms linear`; ilFill.style.height = '100%'; } }
  };
  showCode(0);
  autoTabs(installItems, showCode, INT, $('#features'));
}

/* ---------------------------------------------------------
   07 Slider buttons
   --------------------------------------------------------- */
const slider = $('.slider');
$$('.slider-btn').forEach(b => b.addEventListener('click', () => {
  const card = $('.t-card', slider);
  slider.scrollBy({left: +b.dataset.dir * (card.getBoundingClientRect().width + 8), behavior: reduce ? 'auto' : 'smooth'});
}));

/* ---------------------------------------------------------
   11 FAQ accordion
   --------------------------------------------------------- */
$$('.faq-item').forEach(item => {
  const q = $('.faq-q', item);
  q.addEventListener('click', () => {
    const open = !item.classList.contains('open');
    $$('.faq-item.open').forEach(o => { o.classList.remove('open'); $('.faq-q', o).setAttribute('aria-expanded', 'false'); });
    item.classList.toggle('open', open); q.setAttribute('aria-expanded', open);
  });
});

/* ---------------------------------------------------------
   Marquee
   --------------------------------------------------------- */
$$('.marquee-track').forEach(t => {
  const unit = '//          [#登高而招]   &   [#順風而呼]          ';
  const half = unit.repeat(8);
  t.innerHTML = `<span>${half}</span><span>${half}</span>`;
});

/* ---------------------------------------------------------
   10 Pixel sound-wave canvas
   --------------------------------------------------------- */
$$('.wave-canvas').forEach(cv => {
  const ctx = cv.getContext('2d'); let visible = false, t = 0;
  const draw = () => {
    const w = cv.clientWidth, h = cv.clientHeight, P = 8;
    if (cv.width !== w || cv.height !== h){ cv.width = w; cv.height = h; }
    ctx.fillStyle = '#141414'; ctx.fillRect(0, 0, w, h);
    const cols = Math.floor(w / P), mid = Math.floor(h / P / 2);
    for (let x = 0; x < cols; x++){
      const d = Math.abs(x - cols / 2) / (cols / 2);
      const amp = Math.max(1, Math.round((Math.sin(x * .55 + t) * .5 + .5) * (1 - d * .8) * (mid - 2) * (.6 + .4 * Math.sin(t * .7 + x * .13))));
      for (let y = -amp; y <= amp; y++){
        ctx.fillStyle = Math.abs(y) === amp ? '#99bbff' : '#0055ff';
        ctx.fillRect(x * P + 1, (mid + y) * P + 1, P - 2, P - 2);
      }
    }
    if (!reduce) t += .05;
    if (visible && !reduce) setTimeout(() => requestAnimationFrame(draw), 60);
  };
  new IntersectionObserver(([e]) => { const was = visible; visible = e.isIntersecting; if (visible && !was) draw(); }).observe(cv);
  draw();
});

/* ---------------------------------------------------------
   Boot: prep headings → preloader → play
   --------------------------------------------------------- */
async function boot(){
  const heads = $$('[data-scramble]:not([data-scramble="skip"])');
  if (document.fonts) await Promise.race([document.fonts.ready, sleep(1200)]);
  if (!reduce) heads.forEach(prepScramble);
  await runPreloader();
  $$('[data-typewriter]').forEach(typewriter);
  if (!reduce) onceIO(heads, playScramble, {threshold: 0, rootMargin: '0px 0px -20% 0px'});
}
boot();

})();
