/* 截圖列（.reel）：手指或觸控板左右滑、左右按鈕翻頁、點圖放大。
   首頁與 /fansmask/ 共用。沒有 JS 時也能左右捲動。 */
(() => {
  const LANG = (document.documentElement.lang || 'en').slice(0, 2);
  const SEP = LANG === 'zh' || LANG === 'ja' ? '：' : ': ';
  const L = {
    zh: ['上一張', '下一張', '放大圖片', '關閉'],
    ja: ['前へ', '次へ', '拡大', '閉じる'],
    ko: ['이전', '다음', '크게 보기', '닫기'],
    th: ['ก่อนหน้า', 'ถัดไป', 'ขยายภาพ', 'ปิด'],
    en: ['Previous', 'Next', 'Enlarge', 'Close'],
  }[LANG] || ['Previous', 'Next', 'Enlarge', 'Close'];

  const arrow = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const btn = (cls, label, html) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.setAttribute('aria-label', label); b.innerHTML = html; return b; };

  /* ---------- 放大檢視 ---------- */
  let box, boxImg, list = [], at = 0;
  function makeBox() {
    box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.hidden = true;
    boxImg = document.createElement('img');
    boxImg.alt = '';
    const prev = btn('lb-btn lb-prev', L[0], arrow(0));
    const next = btn('lb-btn lb-next', L[1], arrow(1));
    const close = btn('lb-btn lb-close', L[3], '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>');
    box.append(boxImg, prev, next, close);
    prev.onclick = () => show(at - 1);
    next.onclick = () => show(at + 1);
    close.onclick = hide;
    box.addEventListener('click', e => { if (e.target === box) hide(); });
    let x0 = null;
    box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) show(at + (dx < 0 ? 1 : -1));
    });
    document.addEventListener('keydown', e => {
      if (box.hidden) return;
      if (e.key === 'Escape') hide();
      else if (e.key === 'ArrowRight') show(at + 1);
      else if (e.key === 'ArrowLeft') show(at - 1);
    });
    document.body.appendChild(box);
  }
  let opener = null;
  function show(i) {
    at = (i + list.length) % list.length;
    boxImg.src = list[at].currentSrc || list[at].src;
    boxImg.alt = list[at].alt;
  }
  function open(imgs, i, from) {
    if (!box) makeBox();
    list = imgs; opener = from;
    show(i);
    box.hidden = false;
    document.documentElement.classList.add('lb-open');
    box.querySelector('.lb-close').focus();
  }
  function hide() {
    box.hidden = true;
    document.documentElement.classList.remove('lb-open');
    if (opener) opener.focus();
  }

  /* ---------- 截圖列 ---------- */
  document.querySelectorAll('.reel').forEach(reel => {
    const track = reel.querySelector('.reel-track');
    if (!track) return;
    const imgs = Array.from(track.querySelectorAll('img'));
    reel.classList.add('reel-js');

    const prev = btn('reel-btn reel-prev', L[0], arrow(0));
    const next = btn('reel-btn reel-next', L[1], arrow(1));
    reel.append(prev, next);
    const page = d => track.scrollBy({ left: d * track.clientWidth * 0.8, behavior: 'smooth' });
    prev.onclick = () => page(-1);
    next.onclick = () => page(1);
    const sync = () => {
      const max = track.scrollWidth - track.clientWidth - 2;
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max;
    };
    track.addEventListener('scroll', sync, { passive: true });
    addEventListener('resize', sync);
    sync();

    imgs.forEach((img, i) => {
      img.tabIndex = 0;
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', `${L[2]}${img.alt ? SEP + img.alt : ''}`);
      img.addEventListener('click', () => open(imgs, i, img));
      img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(imgs, i, img); } });
    });
  });
})();
