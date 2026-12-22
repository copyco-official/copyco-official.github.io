// 共用：設定載入、雙語、DOM 小工具、條款與副本渲染。翻譯只影響顯示，不影響資料與流程。
window.CC = (() => {
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* 無痕或受限環境 */ } },
  };
  let cfg = null;
  let termsEn = null; // 交易須知英文版，逐條接在中文後面
  const lang = 'zh-TW'; // 只有一個版本：中文為主，需要的地方中英並列

  async function load() {
    if (!cfg) {
      const [a, b] = await Promise.all(['/api/public/config', '/api/public/terms/current?lang=en'].map((u) => fetch(u).then((r) => r.json())));
      cfg = a; termsEn = b.document;
    }
    return cfg;
  }
  const t = (key, vars) => {
    let s = (cfg?.i18n?.[lang]?.[key]) ?? (cfg?.i18n?.['zh-TW']?.[key]) ?? key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
    return s;
  };
  // 中英並列：中文在前，英文用小字接在後面
  const b2 = (zh, en) => `${esc(zh)}${en && en !== zh ? `<small class="en" lang="en">${esc(en)}</small>` : ''}`;
  const tb = (key, vars) => { let e = cfg?.i18n?.en?.[key]; if (e && vars) e = e.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? ''); return b2(t(key, vars), e); };
  const L = (obj) => (obj && (obj[lang] ?? null));
  const setLang = () => { document.documentElement.lang = lang; };
  const getLang = () => lang;

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const pending = () => `<span class="pending">${esc(t('common.pending'))}</span>`;
  const orPending = (v) => (v ? esc(v) : pending());
  const tagLabel = (tag) => (tag && (tag[lang] || tag.key)) || '';

  // 條款文件：fragments 為 {clauseId:[fid]}，hl=true 時加上畫記
  function renderTerms(doc, { fragments = {}, showIds = true } = {}) {
    const fids = new Set(Object.values(fragments).flat());
    const segs = (list) => list.map((s) => (s.fid && fids.has(s.fid) ? `<mark data-fid="${s.fid}">${esc(s.text)}</mark>` : esc(s.text))).join('');
    const en = (id) => termsEn?.clauses.find((x) => x.id === id);
    return `<div class="terms"><h2 style="margin-top:0">${b2(doc.title, termsEn?.title)}</h2><p>${b2(doc.intro, termsEn?.intro)}</p>` +
      doc.clauses.map((c) => { const e = en(c.id); return `<section class="clause" data-cid="${c.id}"><h3>${showIds ? `<span class="cid">${c.id}</span>` : ''}${b2(c.title, e?.title)}</h3><p>${segs(c.segments)}${e ? `<small class="en" lang="en">${segs(e.segments)}</small>` : ''}</p></section>`; }).join('') + `</div>`;
  }

  // 完整人物副本（P1 人物履歷／P2 副本分析報告）——展場解鎖與手機查詢共用
  function copySections(copy) {
    const p1 = L(copy.p1) || {};
    const p2 = L(copy.p2) || {};
    const none = `<p class="empty">${esc(t('common.pending'))}</p>`;
    const kv = (rows) => (rows && rows.length ? `<div class="kv">${rows.map(([k, v]) => `<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}</div>` : none);
    const list = (arr) => (arr && arr.length ? `<ul>${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : none);
    const tl = (p2.timeline || []).length
      ? `<table class="tl"><thead><tr><th>${esc(t('k.cp.time'))}</th><th>${esc(t('k.cp.platform'))}</th><th>${esc(t('k.cp.action'))}</th><th></th></tr></thead><tbody>${p2.timeline.map((e) => `<tr><td>${esc([e.date, e.time].filter(Boolean).join(' ') || '—')}</td><td>${esc(e.platform || '—')}</td><td>${esc(e.action || '—')}</td><td class="muted">${esc(e.eventId || '')}</td></tr>`).join('')}</tbody></table>`
      : none;
    return `<section class="sec"><h2>${esc(t('k.pdp.p1'))}</h2>
        <h3>${esc(t('k.cp.basics'))}</h3>${kv(p1.basics)}
        <h3>${esc(t('k.cp.background'))}</h3>${p1.background ? `<p>${esc(p1.background)}</p>` : none}
        <h3>${esc(t('k.cp.life'))}</h3>${list(p1.life)}
        <h3>${esc(t('k.cp.private'))}</h3>${list(p1.privateRecords)}</section>
      <section class="sec"><h2>${esc(t('k.pdp.p2'))}</h2>
        <h3>${esc(t('k.cp.stats'))}</h3>${kv(p2.stats)}
        <h3>${esc(t('k.cp.timeline'))}</h3>${tl}
        <div class="tri"><div><h3>${esc(t('k.cp.network'))}</h3>${list(p2.network)}</div><div><h3>${esc(t('k.cp.inf'))}</h3>${list(p2.inferences)}</div>
        <div><h3>${esc(t('k.cp.uses'))}</h3>${list(p2.commercialUses)}</div><div><h3>${esc(t('k.cp.unknown'))}</h3>${list(p2.unknowns)}</div></div></section>`;
  }
  // 展場黑底：圖表的黑白對調，壓在綠色上的字維持黑色
  function darkSvg(d) {
    const swap = { '#000': '#fff', '#000000': '#fff', black: '#fff', '#fff': '#000', '#ffffff': '#000', white: '#000', '#5a5a5a': '#aaa', '#eee': '#5a5a5a' };
    d.querySelectorAll('.wide svg').forEach((v) => {
      if (!v.getAttribute('fill')) v.setAttribute('fill', '#fff');
      // 足跡分級的小方格：黑色代表「重點」，黑底上改成黑格白框，語意不變
      v.querySelectorAll('rect').forEach((e) => { if (/^#000(000)?$/.test(e.getAttribute('fill') || '') && +e.getAttribute('width') <= 9) { e.setAttribute('fill', '#010101'); e.setAttribute('stroke', '#FFFFFE'); e.setAttribute('stroke-width', '.8'); } });
      // 壓在灰底長條上的字維持黑色
      const bars = [...v.querySelectorAll('rect')].filter((e) => /^#aaa(aaa)?$/i.test(e.getAttribute('fill') || '') && +e.getAttribute('width') > 9);
      v.querySelectorAll('text').forEach((e) => { const n = (o, k) => +o.getAttribute(k); if (bars.some((b) => n(e, 'x') >= n(b, 'x') && n(e, 'x') <= n(b, 'x') + n(b, 'width') && n(e, 'y') >= n(b, 'y') && n(e, 'y') <= n(b, 'y') + n(b, 'height'))) e.setAttribute('fill', '#010101'); });
      v.querySelectorAll('*').forEach((e) => ['fill', 'stroke'].forEach((a) => { const x = e.getAttribute(a); const y = x && swap[x.toLowerCase()]; if (y) e.setAttribute(a, y); }));
    });
  }
  // 團隊提供的完整網頁資訊（人物副本全文），以同站 iframe 顯示並換上品牌中文字型
  function fullCopy(copy, { dark = false } = {}) {
    const id = 'fc' + Math.random().toString(36).slice(2, 8);
    setTimeout(() => {
      const f = document.getElementById(id); if (!f) return;
      const fit = () => { try { const d = f.contentDocument; f.style.height = d.documentElement.scrollHeight + 'px'; } catch {} };
      f.addEventListener('load', () => {
        try {
          const d = f.contentDocument, s = d.createElement('style');
          const u = new URL('assets/ZevHeiTC-VF.woff2', location.href).href;
          s.textContent = ['Noto Sans TC', 'Noto Sans CJK TC'].map((n) => `@font-face{font-family:'${n}';src:url('${u}') format('woff2');font-weight:250 700}`).join('') + `@font-face{font-family:'Google Sans Flex';src:url('${new URL('assets/GoogleSansFlex-wdth.woff2', location.href).href}') format('woff2');font-weight:1 1000;font-stretch:25% 151%;unicode-range:U+0020-007E,U+00A0-00FF,U+2212}` + 'body{font-weight:350}';
          const ph = d.querySelector('img.photo'); if (ph && copy.productId) ph.src = new URL(`media/products/${copy.productId}.svg`, location.href).href;
          if (dark) { const l = d.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('assets/copy-dark.css', location.href).href; l.onload = () => { fit(); setTimeout(fit, 400); }; d.head.append(l); d.documentElement.classList.add('kiosk'); darkSvg(d); }
          d.head.append(s); d.fonts && d.fonts.ready.then(fit);
        } catch {}
        fit(); setTimeout(fit, 600);
      });
    });
    return `<iframe id="${id}" class="fullcopy" src="${esc(copy.fullPage)}" title="${esc(copy.productId)}" scrolling="no"></iframe>`;
  }
  const renderCopy = (copy) => (copy.fullPage ? fullCopy(copy) : copySections(copy));

  // 公開站頁首：主導覽四項；展場與後台入口不在公開導覽
  let logoOk = null;
  const logo = (variant) => (getLang() === 'en' ? `<img class="brandlogo" src="media/brand/logo-en-${variant}.svg" alt="Copy Co.">` : logoOk?.[variant] ? `<img class="brandlogo" src="media/brand/logo-${variant}.svg" alt="${esc(t('brand.name'))}">` : `<b>${esc(t('brand.name'))}</b>`);
  function header(active) {
    const h = document.createElement('div');
    const nav = [['/', 'catalog', 'public.nav.catalog'], ['/about', 'about', 'public.nav.about'], ['/lookup', 'lookup', 'public.nav.lookup'], ['/reviews', 'reviews', '']];
    h.innerHTML = `<header class="site-h"><a class="logo" href="/">${logo('w')}<span>Copy Co. Archive</span></a>
      <nav>${nav.map(([href, key, label]) => `<a href="${href}" ${active === key ? 'aria-current="page"' : ''}>${esc(label ? t(label) : (getLang() === 'en' ? 'Reviews' : '評論區'))}</a>`).join('')}</nav></header>
      <div class="simbar">${esc(t('sim.badge'))}｜${esc(t('sim.notice'))}</div>`;
    return h;
  }
  function footer() {
    const f = document.createElement('footer');
    f.className = 'footer';
    f.innerHTML = `<span>${esc(t('brand.name'))} Copy Co.｜${esc(t('brand.tagline'))}</span><span style="max-width:70ch">${esc(t('footer.creator'))}</span>`;
    return f;
  }
  async function mountPublic(active, render) {
    await load();
    if (!logoOk) { const ex = (u) => fetch(u, { method: 'HEAD' }).then((r) => r.ok).catch(() => false); logoOk = { w: await ex('media/brand/logo-w.svg'), k: await ex('media/brand/logo-k.svg') }; }
    setLang(lang, false);
    const draw = async () => {
      document.body.innerHTML = '';
      document.body.append(header(active));
      const main = document.createElement('main');
      main.className = 'wrap';
      main.id = 'main';
      document.body.append(main, footer());
      await render(main);
    };
    draw();
  }

  return { load, t, tb, b2, termsEn: () => termsEn, L, setLang, getLang, esc, $, $$, pending, orPending, tagLabel, renderTerms, renderCopy, copySections, fullCopy, mountPublic, store };
})();
