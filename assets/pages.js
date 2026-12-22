// 公開站：型錄、單品預覽、Data Care、手機查詢
(() => {
  const { t, L, esc, $, orPending, pending, tagLabel } = CC;
  const page = document.body.dataset.page;

  const productCard = (p) => `<a class="card" href="${esc(p.path)}">
      <div class="img">${p.image ? `<img src="${esc(p.image)}" alt="">` : esc(t('common.pending'))}</div>
      <div class="meta"><div class="id">${esc(p.productId)}</div><div class="nm">${orPending(L(p.name))}</div>
      <div>${(p.tags || []).map((x) => `<span class="pill">${esc(tagLabel(x))}</span>`).join('')}</div></div></a>`;
  const draftCard = (p) => `<div class="card draft" aria-label="${esc(p.productId)} ${esc(t('public.catalog.draft'))}">
      <div class="img">${esc(t('public.catalog.draft'))}</div><div class="meta"><div class="id">${esc(p.productId)}</div></div></div>`;

  async function catalog(main) {
    const data = await (await fetch('/api/public/catalog')).json();
    main.innerHTML = `<div class="eyebrow">${esc(t('public.catalog.lead'))}</div>
      <h1>${esc(t('public.catalog.title'))}</h1>
      <p class="lead">${esc(t('brand.tagline'))}</p>
      ${data.published.length ? '' : `<div class="notice">${esc(t('public.catalog.empty'))}</div>`}
      <div class="grid">${data.published.map(productCard).join('')}${data.drafts.map(draftCard).join('')}</div>`;
  }

  async function product(main) {
    const id = (new URLSearchParams(location.search).get('id') || location.pathname.split('/').pop()).toUpperCase();
    const r = await fetch(`/api/public/products/${encodeURIComponent(id)}`);
    if (!r.ok) {
      const e = await r.json().catch(() => ({}));
      main.innerHTML = `<div class="eyebrow mono">${esc(id)}</div><h1>${esc(t(e.error === 'not_published' ? 'public.product.notPublished' : 'public.product.notFound'))}</h1><p><a class="btn ghost" href="/">${esc(t('public.nav.catalog'))}</a></p>`;
      return;
    }
    const p = await r.json();
    main.innerHTML = `<div class="eyebrow mono">${esc(p.productId)}・${esc(p.series)} ${esc(L(p.seriesName))}</div>
      <h1>${orPending(L(p.name))}</h1>
      <div style="display:grid;grid-template-columns:minmax(0,420px) 1fr;gap:28px;margin-top:20px" class="pv">
        <div class="pv-imgs">${['front', 'back'].map((side) => { const src = p.images && p.images[side]; return `<figure><div class="card"><div class="img">${src ? `<img src="${esc(src)}" alt="${esc(p.productId)} ${esc(t('public.product.' + side))}">` : esc(t('common.pending'))}</div></div><figcaption>${esc(t('public.product.' + side))}</figcaption></figure>`; }).join('')}</div>
        <div><div class="eyebrow">${esc(t('public.product.preview'))}</div><p>${orPending(L(p.summary))}</p>
          <p><b>${esc(t('public.product.tags'))}</b><br>${(p.tags || []).length ? p.tags.map((x) => `<span class="pill">${esc(tagLabel(x))}</span>`).join('') : pending()}</p>
          ${p.footprintCount != null ? `<p><b>${esc(t('public.product.footprints'))}</b> ${esc(p.footprintCount)}</p>` : ''}
          <div class="warn">${esc(t('kiosk.preview.restricted'))}<br><span class="mask">■■■■■■■■■■■■■■■■</span> <span class="mask">■■■■■■■■</span></div>
          <p class="notice">${esc(t('public.product.howToBuy'))}</p>
        </div></div>`;
  }

  async function edu(main) {
    const cfg = await CC.load();
    const e = cfg.education;
    main.innerHTML = `<div class="eyebrow">DATA CARE</div><h1>${esc(t('edu.title'))}</h1><p class="lead">${esc(t('edu.lead'))}</p>
      <div class="notice">${esc(t('common.review'))}：${esc(e.note)}</div>
      <h2>點 → 線 → 面</h2>
      ${e.chapters.map((c) => `<div class="copy-sec"><h3>${esc(L(c).title)}</h3><div>${esc(L(c).body)}</div></div>`).join('')}
      <h2>Data Care</h2>
      <div class="grid">${e.care.map((c) => `<div class="card" style="padding:14px"><b>${esc(L(c).title)}</b><div style="font-size:14px;margin-top:6px">${esc(L(c).body)}</div></div>`).join('')}</div>
      <h2>${CC.getLang() === 'en' ? 'Taiwan cases' : '臺灣案例'}</h2>
      ${e.cases.length ? '' : `<p>${pending()}</p><p class="lead" style="font-size:13px">${esc(e.caseCardTemplate.note)}</p>`}`;
  }

  // ---------- 手機查詢：序號只在 POST 本文，授權存 sessionStorage，網址不含序號 ----------
  const TOK = 'cc.lookupToken';
  const ss = {
    get() { try { return sessionStorage.getItem(TOK); } catch { return null; } },
    set(v) { try { sessionStorage.setItem(TOK, v); } catch {} },
    del() { try { sessionStorage.removeItem(TOK); } catch {} },
  };
  async function lookup(main) {
    const tok = ss.get();
    if (tok) {
      const r = await fetch(`/api/lookup/me?lang=${CC.getLang()}`, { headers: { Authorization: `Bearer ${tok}` }, cache: 'no-store' });
      if (r.ok) return renderLookup(main, await r.json());
      ss.del();
      return lookupForm(main, t('lookup.expiredSession'));
    }
    if (location.pathname === '/lookup/view') history.replaceState(null, '', '/lookup');
    lookupForm(main);
  }
  function lookupForm(main, msg) {
    main.innerHTML = `<div class="eyebrow">LOOKUP</div><h1>${esc(t('lookup.title'))}</h1><p class="lead">${esc(t('lookup.lead'))}</p>
      ${msg ? `<div class="warn" role="alert">${esc(msg)}</div>` : ''}
      <form id="lf" autocomplete="off" style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-top:20px">
        <label class="sr" for="code">${esc(t('rc.code'))}</label>
        <input id="code" class="code" name="code" inputmode="text" autocapitalize="characters" spellcheck="false" maxlength="20" placeholder="${esc(t('lookup.placeholder'))}" required>
        <button class="btn" type="submit">${esc(t('lookup.submit'))}</button></form>
      <div id="lmsg" role="status" aria-live="polite" style="margin-top:12px"></div>
      <p style="font-size:13px;color:#5A5A5A">${esc(t('lookup.noMember'))}</p>
      `;
    $('#lf').onsubmit = async (ev) => {
      ev.preventDefault();
      const btn = ev.submitter; btn.disabled = true;
      const r = await fetch('/api/lookup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: $('#code').value }), cache: 'no-store' }).catch(() => null);
      btn.disabled = false;
      if (r && r.ok) {
        ss.set((await r.json()).token);
        $('#code').value = '';
        history.replaceState(null, '', '/lookup/view');
        return lookup(main);
      }
      $('#lmsg').innerHTML = `<div class="warn">${esc(t(r && r.status === 429 ? 'lookup.limited' : 'lookup.fail'))}</div>`;
    };
  }
  async function renderLookup(main, d) {
    const tx = d.transaction;
    const p = tx.price;
    const when = new Intl.DateTimeFormat(CC.getLang(), { timeZone: 'Asia/Taipei', dateStyle: 'medium', timeStyle: 'short' }).format(new Date(tx.completedAt));
    const s = tx.summary;
    const yn = (b) => t(b ? 'kiosk.yes' : 'kiosk.no');
    main.innerHTML = `<h1>${esc(t('lookup.nth', { n: tx.customerNumber.replace('NO.', '') }))}</h1>
      <p>${esc(t('lookup.completed'))}：${esc(when)} (Asia/Taipei)${tx.isTest ? ' <span class="pill">TEST</span>' : ''}</p>
      <h2>${esc(t('lookup.details'))}</h2>
      <table class="t" style="max-width:520px">
        <tr><td>${esc(t('rc.product'))}</td><td class="num mono">${esc(tx.productId)} × 1</td></tr>
        <tr><td>${esc(t('rc.list'))}</td><td class="num">NT$${p.list}</td></tr>
        <tr><td>${esc(t('rc.offer'))}：${esc(t('offer.' + p.offer))}</td><td class="num">-NT$${p.offerDiscount}</td></tr>
        ${p.voucherUsed ? `<tr><td>${esc(t('rc.voucher'))} × ${p.voucherUsed}</td><td class="num">-NT$${p.voucherDiscount}</td></tr>` : ''}
        <tr><td>${esc(t('rc.treat'))}</td><td class="num">-NT$${p.newCustomerTreat}</td></tr>
        <tr class="total"><th>${esc(t('rc.paid'))}</th><th class="num">NT$${p.paid}</th></tr></table>
      <h2>${esc(t('kiosk.done.summary'))}</h2>
      <table class="t" style="max-width:520px">
        <tr><td>${esc(t('kiosk.done.dwell'))}</td><td class="num">${s.dwellSeconds} ${esc(t('common.seconds'))}</td></tr>
        <tr><td>${esc(t('kiosk.done.scroll'))}</td><td class="num">${s.maxScrollPct}%</td></tr>
        <tr><td>${esc(t('kiosk.done.bottom'))}</td><td class="num">${esc(yn(s.reachedBottom))}</td></tr>
        <tr><td>${esc(t('kiosk.done.tags'))}</td><td class="num">${s.tagsCount}</td></tr>
        <tr><td>${esc(t('kiosk.done.declines'))}</td><td class="num">${s.declines + s.timeouts}</td></tr>
        <tr><td>${esc(t('kiosk.done.accepted'))}</td><td class="num">${esc(t('offer.' + s.accepted))}</td></tr></table>
      <h2>${esc(t('lookup.terms'))}</h2>
      <p class="eyebrow">${esc(t('reveal.version'))} ${esc(d.terms.version)}${d.terms.reviewStatus === 'pending-review' ? `・${esc(t('common.review'))}` : ''}</p>
      <p><b>${esc(t(d.terms.promptKey))}</b></p>
      <div id="termsBox" style="border:1px solid #000;padding:16px;max-height:none"></div>
      <h2>${esc(t('copy.title'))}</h2>
      <div class="eyebrow mono">${esc(d.copy.productId)}</div><h1 style="font-size:24px">${orPending(L(d.copy.name))}</h1>
      ${CC.renderCopy(d.copy)}
      <p><button class="btn" id="logout" type="button">${esc(t('lookup.logout'))}</button></p>
`;
    const box = $('#termsBox');
    box.innerHTML = CC.renderTerms(d.terms.document, { fragments: d.terms.fragments });
    box.querySelectorAll('mark').forEach((m) => m.classList.add('hl'));
    d.terms.revealedClauseIds.forEach((id) => box.querySelector(`[data-cid="${id}"]`)?.classList.add('on'));
    $('#logout').onclick = async () => {
      await fetch('/api/lookup/logout', { method: 'POST', headers: { Authorization: `Bearer ${ss.get()}` } });
      ss.del(); history.replaceState(null, '', '/lookup'); lookup(main);
    };
  }

  const map = { catalog, product, edu, lookup };
  CC.mountPublic(page === 'product' ? 'catalog' : page, map[page]);
})();
