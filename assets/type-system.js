/* 副本商行 字體規範自動套用（規範 V1.0）
   掃描畫面上每一段文字：
   - 含中文 → 宙黑體；純英文／數字／符號 → Google Sans Flex（同一個文字塊不拆字型）
   - 字級剛好是規範級別 → 整套 token（大小、粗細、字寬、字距、行高）
   - 字級不在規範內 → 大小不動，採用「最接近的規範級別」的字寬與字重
   實際數值都在 type-tokens.css／type-system.css，這支只負責分類並貼上 data-t / data-ex / data-ink。 */
(function () {
  var ZH = [[24, 'tc-body'], [36, 'tc-h3'], [48, 'tc-h2'], [64, 'tc-h1']];
  var EN = [[16, 'en-translation'], [24, 'en-body'], [36, 'en-h3'], [48, 'en-h2'], [64, 'en-h1']];
  var CJK = /[\u3000-\u303f\u3400-\u9fff\uf900-\ufaff\uff00-\uffef]/;
  var SKIP = /mono|cc ?sans/i;
  var NOTAG = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEMPLATE: 1, CANVAS: 1, IMG: 1, VIDEO: 1, AUDIO: 1 };
  function nearest(tab, s) {
    var b = tab[0], bd = 1e9;
    for (var i = 0; i < tab.length; i++) { var d = Math.abs(s - tab[i][0]); if (d <= bd) { bd = d; b = tab[i]; } }
    return b;
  }
  function ownText(el) {
    var t = '';
    for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3) t += n.nodeValue;
    return t.trim();
  }
  function gray(c) {
    var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c); if (!m) return false;
    var r = +m[1], g = +m[2], b = +m[3];
    return Math.abs(r - g) < 14 && Math.abs(g - b) < 14 && r > 25 && r < 235;
  }
  var queued = false;
  function scan() {
    queued = false;
    var els = document.body.getElementsByTagName('*'), jobs = [], i, el, bgc = new Map();
    for (i = 0; i < els.length; i++) {
      el = els[i];
      if (NOTAG[el.tagName] || el.closest('svg')) continue;
      var form = el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA';
      var txt = ownText(el);
      if (!txt && !form) continue;
      var cs = getComputedStyle(el);
      if (SKIP.test(cs.fontFamily)) { jobs.push([el, null]); continue; }
      var zh = CJK.test(txt);
      // 手機版字級約為展場版的一半：分級時先乘 2，只套字重與字寬（字級不動）
      var mob = innerWidth <= 700 || innerHeight <= 500;
      var size = parseFloat(cs.fontSize) * (mob ? 2 : 1);
      var t = nearest(zh ? ZH : EN, size);
      jobs.push([el, { light: lightBg(el, bgc), id: t[1], ex: !mob && Math.abs(size - t[0]) < 0.6, ink: zh && gray(cs.color), tr: !zh && (el.classList.contains('en') || el.tagName === 'SMALL') }]);
    }
    for (i = 0; i < jobs.length; i++) {
      el = jobs[i][0]; var j = jobs[i][1];
      if (!j) { delete el.dataset.t; delete el.dataset.ex; delete el.dataset.ink; delete el.dataset.bg; continue; }
      // 只在值改變時才寫入，且同一級字的元素不再重算 ex（避免每次重掃都改屬性、畫面一直閃）
      var same = el.dataset.t === j.id;
      if (!same) el.dataset.t = j.id;
      var bg = j.light ? 'light' : null; if ((el.dataset.bg || null) !== bg) { if (bg) el.dataset.bg = bg; else delete el.dataset.bg; }
      if (!same) { if (j.ex) el.dataset.ex = '1'; else delete el.dataset.ex; }
      var ink = j.ink ? 'ink' : j.tr ? 'tr' : null; if ((el.dataset.ink || null) !== ink) { if (ink) el.dataset.ink = ink; else delete el.dataset.ink; }
    }
    fitDossier();
  }
  /* 往上找第一個不透明背景;綠/灰/白(亮度高)視為 light,文字一律不得用灰 */
  function lightBg(el, cache) {
    var chain = [], e = el, res = false;
    while (e && e.nodeType === 1) {
      if (cache.has(e)) { res = cache.get(e); break; }
      var m = getComputedStyle(e).backgroundColor.match(/[\d.]+/g);
      chain.push(e);
      if (m && (m.length < 4 || +m[3] > 0.5)) { res = (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) > 90; break; }
      e = e.parentElement;
    }
    chain.forEach(function (x) { cache.set(x, res); });
    return res;
  }
  /* 資訊揭露頁:過大的統計數字封頂;人物名稱縮到不超出版面 */
  function fitDossier() {
    if (!document.querySelector('.ds')) return;
    var big = document.querySelectorAll('.ds b, .ds strong'), i, e, fs;
    for (i = 0; i < big.length; i++) {
      e = big[i]; if (!e.offsetParent) continue;
      var cap = e.parentElement && e.parentElement.classList.contains('s0') ? 160 : 96;
      if (e.dataset.cap === '1') continue;
      fs = parseFloat(getComputedStyle(e).fontSize);
      if (fs > cap + 0.5) { e.style.setProperty('font-size', cap + 'px', 'important'); e.dataset.cap = '1'; }
    }
    var h = document.querySelector('.ds .d-cover h1');
    if (h && h.offsetParent && h.dataset.fw !== h.clientWidth + (document.fonts ? document.fonts.status : '')) { // 寬度沒變就不重算，避免捲動時名字一直縮放閃動
      var box = h.clientWidth, n = 0; h.dataset.fw = box + (document.fonts ? document.fonts.status : '');
      h.style.removeProperty('font-size');
      var base = parseFloat(getComputedStyle(h).fontSize);
      h.style.setProperty('font-size', base + 'px', 'important');
      while (n++ < 6 && h.scrollWidth > box + 1) {
        base = base * box / h.scrollWidth * 0.99;
        h.style.setProperty('font-size', base + 'px', 'important');
      }
    }
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(scan); } } // 在畫面繪製前套用字重字寬，避免先細後粗的閃動
  function start() {
    scan();
    new MutationObserver(function (ms) { for (var k = 0; k < ms.length; k++) { var t = ms[k].target; t = t.nodeType === 1 ? t : t.parentElement; if (!t || !t.closest || !t.closest('#fpBar,.ds .dm,#secs,.cd,#cln,.f3,#rkn')) return queue(); } }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'lang', 'hidden', 'aria-pressed', 'aria-current'] });
    window.addEventListener('resize', queue);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(queue);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
