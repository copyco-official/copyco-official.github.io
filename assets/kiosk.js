// 副本商行 展場購物（電腦螢幕優先）。伺服器為狀態權威；前端只渲染與回報可觀察事件。
(() => {
  const { t, L, esc, $, $$, tb, b2 } = CC;
  const qs = new URLSearchParams(location.search);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (qs.get('terminalKey')) { CC.store.set('cc.terminalKey', qs.get('terminalKey')); history.replaceState(null, '', location.pathname); }
  const terminalKey = () => CC.store.get('cc.terminalKey') || 'dev-terminal-key';
  const SID = 'cc.kiosk.sid';
  const ss = { get() { try { return sessionStorage.getItem(SID); } catch { return null; } }, set(v) { try { sessionStorage.setItem(SID, v); } catch {} }, del() { try { sessionStorage.removeItem(SID); } catch {} } };

  const fresh = () => ({
    sv: null, offset: 0, sub: 'idle', doneSub: 'summary', tags: [], notice: { maxPct: 0, bottom: false, seen: new Set() },
    scan: { buf: '', last: 0, locked: false, state: '', code: null }, reco: null, terms: null, reveal: null, copy: null,
    print: { job: null, html: null, started: false }, learnIdx: 0, timers: {}, busy: false, videoStart: 0, img: 'front', view: ['about', 'process'].includes(qs.get('view')) ? qs.get('view') : 'shop',
  });
  let st = fresh();
  st.offline = false;
  st.mockBranch = CC.store.get('cc.mockBranch') || 'normal';

  // ---------- API ----------
  async function api(method, path, body) {
    const r = await fetch(path, { method, cache: 'no-store', headers: { 'Content-Type': 'application/json', 'X-Terminal-Key': terminalKey() }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    if (j && j.serverNow) st.offset = j.serverNow - Date.now();
    if (!r.ok) { const e = new Error(j.error || 'http_' + r.status); e.status = r.status; e.body = j; throw e; }
    return j;
  }
  const sapi = (m, p, b) => api(m, `/api/kiosk/s/${st.sv.sessionId}${p}`, b);
  const now = () => Date.now() + st.offset;
  // 讀取中：用品牌小人的方塊依序點亮，取代原本的轉圈
  const loader = (cls = '') => `<span class="cc-load ${cls}" role="img" aria-label="loading">${Man.mosaic([], 'ldm').replace(/data-c="(\d+)"/g, (m, c) => `${m} style="--i:${(c * 29) % 53}"`)}</span>`;
  async function act(fn) { if (st.busy) return; st.busy = true; try { await fn(); } catch (e) { onErr(e); } finally { st.busy = false; } }
  function onErr(e) {
    if (e.status === 410 && e.body?.view) return ended(e.body.view);
    if (e.status === 409 && e.body?.view) return accept(e.body.view);
    console.warn(e); toast(t('k.error'));
  }
  function toast(m) { const el = document.createElement('div'); el.className = 'toast'; el.textContent = m; ($('.close-c.show') || document.body).append(el); setTimeout(() => el.remove(), 3200); }
  function accept(sv) {
    if (st.sub === 'idle') return; // 已經跳走重來，晚到的回覆不理
    st.sv = sv; if (sv.lang !== CC.getLang()) CC.setLang(sv.lang, false);
    if (sv.status === 'ended') return ended(sv);
    if (st.view !== 'shop') return header();
    render();
  }

  // ---------- 共用片段 ----------
  const packSvg = () => Man.scene('pack', 'ph');
  const pimg = (src) => (src ? `<img src="${esc(src)}" alt="">` : packSvg());
  const pname = (p) => L(p.name) || p.productId;
  // 標準字：有正式 SVG 才用圖，缺檔時顯示文字（不用行內事件，符合 CSP）
  // 中英擇一顯示：繁中為「副本商行」、英文為「Copy Co.」；有正式標準字 SVG 時用圖
  const brandName = () => (CC.getLang() === 'en' ? 'Copy Co.' : '副本商行');
  // 標準字：中文版 logo-{w|k}.svg，英文版 logo-en-{w|k}.svg
  const logo = (v) => (CC.getLang() === 'en' ? `<img src="media/brand/logo-en-${v}.svg" alt="Copy Co.">` : window.__logo ? `<img src="media/brand/logo-${v}.svg" alt="${brandName()}">` : `<span>${brandName()}</span>`);

  // ---------- 頁首 ----------
  // 品牌網站導覽：品牌理念｜資料加工｜商品選購；購物進行中切到別頁，回來從頭開始
  const NAV = [['about', 'k.nav.about'], ['process', 'k.nav.process'], ['shop', 'k.nav.shop']];
  const HD = { duration: 600, easing: 'cubic-bezier(.22,1,.36,1)' };
  // 「離開」消失：留一個替身往右滑出去，三個選項一起滑回原位
  function leaveGhost(b) {
    const g = b.cloneNode(true), a = [b, ...$$('*', b)], c = [g, ...$$('*', g)], r = b.getBoundingClientRect(), h = $('#hd').getBoundingClientRect();
    a.forEach((el, i) => { const s = getComputedStyle(el); ['display', 'color', 'font-family', 'font-size', 'font-weight', 'font-stretch', 'letter-spacing', 'line-height', 'text-align', 'margin'].forEach((p) => c[i].style.setProperty(p, p === 'color' ? '#fff' : s.getPropertyValue(p), 'important')); });
    g.removeAttribute('id'); g.className = 'lv-g'; g.inert = true; g.setAttribute('aria-hidden', 'true');
    g.style.cssText += `;position:absolute;left:${r.left - h.left}px;top:${r.top - h.top}px;width:${r.width}px;height:${r.height}px;padding:0;border:0;background:none`;
    g._out = innerWidth - r.left; return g;
  }
  function slideOut(g, navR) {
    const nav = $('#hd .nav'); $('#hd').append(g);
    requestAnimationFrame(() => {
      if (!g.isConnected) return;
      nav.animate([{ transform: `translateX(${navR - nav.getBoundingClientRect().right}px)` }, { transform: 'none' }], { ...HD, fill: 'backwards' });
      g.animate([{ transform: 'none' }, { transform: `translateX(${g._out}px)` }], { ...HD, fill: 'forwards' }).onfinish = () => g.remove();
    });
  }
  // 「離開」出現：從右邊滑進來，同時把三個選項往內推（之後重畫頂欄不會重播）
  function slideLeave(navR) {
    const nav = $('#hd .nav'), b = $('#leaveBtn'); if (!nav || !b || reduce) return;
    requestAnimationFrame(() => {
      if (!b.isConnected) return;
      const dx = navR - nav.getBoundingClientRect().right, out = innerWidth - b.getBoundingClientRect().left;
      const o = { ...HD, fill: 'backwards' };
      nav.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], o);
      b.animate([{ transform: `translateX(${out}px)` }, { transform: 'none' }], o);
    });
  }
  // 購物進行中要離開（上方選單、標誌、「離開」）：先問一次。樣式和優惠彈窗同一套
  const closeAsk = () => { const w = $('#ask'); if (w) w.remove(); };
  function askLeave(run) {
    if (st.view !== 'shop' || st.sub !== 'session' || st.sv?.stage === 'video') return run(); // 還沒開始填任何東西就不用問
    let w = $('#ask');
    if (!w) {
      const bought = !!st.sv?.transaction;
      w = document.createElement('div'); w.id = 'ask'; w.className = 'modal'; w.setAttribute('role', 'alertdialog'); w.setAttribute('aria-labelledby', 'askT');
      w.innerHTML = `<div class="sheet"><h2 id="askT">${b2('要離開嗎？', 'Leaving already?')}</h2>
        <p class="body">${bought ? b2('離開後，這份人物副本就會關閉。', 'This copy will close once you leave.') : b2('現在離開，剛才的選購進度會全部清除。', 'Leave now and your progress will be cleared.')}</p>
        <div class="acts"><button class="btn" type="button" id="askStay">${bought ? b2('繼續看', 'Keep reading') : b2('繼續選購', 'Keep shopping')}</button><button class="link" type="button" id="askGo">${b2('離開', 'Leave')}</button></div></div>`;
      document.body.append(w);
      if (w.showPopover) { w.popover = 'manual'; w.showPopover(); } // 蓋在結尾畫面與優惠彈窗上面
      w.onclick = (e) => { if (e.target === w) closeAsk(); }; // 點旁邊的黑底＝繼續
      $('#askStay').onclick = closeAsk;
    }
    $('#askGo').onclick = () => { closeAsk(); run(); };
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAsk(); });
  // 換頁時選單的顏色：離開的那一項由綠淡回白，新的那一項淡成綠（滑鼠點的本來就是綠的，看不出變化）
  function fadeNav(was, from) {
    if (!was || was === st.view || reduce) return;
    const fade = (v, a, b) => $(`#hd .nav [data-v="${v}"]`)?.animate([{ color: a }, { color: b }], 150);
    fade(was, '#00D200', '#fff'); fade(st.view, from, '#00D200');
  }
  function header() {
    const hd = $('#hd'); hd.hidden = false;
    const inShop = st.view === 'shop', showLeave = inShop && st.sub === 'session'; // 「離開」只在商品選購、按了開始購物之後才有
    if (!showLeave) closeAsk();
    const nav0 = $('.nav', hd), old = $('#leaveBtn'), navR = nav0 ? nav0.getBoundingClientRect().right : 0;
    const ghost = old && !showLeave && !reduce ? leaveGhost(old) : null;
    const was = $('.nav [aria-current]', hd)?.dataset.v, nb = $(`.nav [data-v="${st.view}"]`, hd), from = nb ? getComputedStyle(nb).color : '#fff';
    hd.className = 'hd';
    hd.innerHTML = `<button class="brand" id="home" type="button">${logo('g')}</button>
      <nav class="nav">${NAV.map(([v, k]) => `<button type="button" data-v="${v}" ${st.view === v ? 'aria-current="page"' : ''}><span>${tb(k)}</span></button>`).join('')}</nav>
      <div class="acts">${showLeave ? `<button class="tbtn" id="leaveBtn" type="button"><span>${tb('k.leave')}</span></button>` : ''}</div>`;
    $$('.nav button', hd).forEach((b) => (b.onclick = () => { if (b.dataset.v !== st.view) askLeave(() => go(b.dataset.v)); }));
    $('#home').onclick = () => askLeave(goHome);
    fadeNav(was, from);
    if ($('#leaveBtn')) { $('#leaveBtn').onclick = () => askLeave(leave); if (navR && !old) slideLeave(navR); } else if (ghost) slideOut(ghost, navR);
  }
  // 點標誌：不管在哪一頁都回到主頁。已結帳但收據還沒印出時，先把收據印完
  async function goHome() {
    if (st.sub === 'lock' || (st.sv?.transaction && st.sub === 'session' && !resolved())) return leave();
    if (st.sub === 'session') await sapi('POST', '/exit').catch(() => {});
    reset();
  }
  // 從商品選購跳去別頁：這次的進度直接結束，回來從「開始購物」重新開始。收據正在準備送印時，等送出再清
  let quitting = null;
  async function quit() {
    const s0 = st;
    for (let n = 0; n < 40 && st === s0 && st.print.phase === 'prepare'; n++) await new Promise((r) => setTimeout(r, 150));
    if (st !== s0) return;
    if (st.sub === 'session') sapi('POST', '/exit').catch(() => {});
    wipe(st.view);
  }
  async function go(view) {
    if (st.view === view) return;
    st.view = view;
    $$('.simscan').forEach((x) => x.remove());
    if (view !== 'shop' && st.sub !== 'idle') quitting = quit();
    if (view === 'shop' && quitting) { await quitting; if (st.view !== 'shop') return; }
    render();
    if (view === 'shop') focusSink();
  }

  // ---------- 主渲染 ----------
  // 足跡紀錄器：從開始互動到結束，畫面右上一直顯示「正在收集您的足跡」筆數與停留時間；每次點擊、打字、捲動都算
  const fp = { n: 0, t0: 0, iv: null };
  function fpBar() {
    let el = $('#fpBar');
    const live = st.view === 'shop' && st.sub === 'session' && !publicWeb() && !st.sv?.transaction; // 交易完成後不再計時
    if (live && !fp.t0) { fp.t0 = Date.now(); fp.n = 3 + Math.floor(Math.random() * 6); } // 按下「開始購物」就開始算時間
    const on = live && st.sv?.stage !== 'video'; // 品牌影片時先不顯示，到入會須知才出現（不會把首頁往下擠）
    document.body.classList.toggle('fp-on', on);
    if (!on) { if (el) el.hidden = true; return; }
    if (!el) { el = document.createElement('div'); el.id = 'fpBar'; el.setAttribute('aria-hidden', 'true'); document.body.append(el);
      el.innerHTML = `<i></i><span class="l">${b2('正在收集您的足跡⋯⋯', 'Collecting your footprints…')}</span><em id="fpT">00:00</em>`; }
    el.hidden = false;
    const show = () => {
      const s = Math.floor((Date.now() - fp.t0) / 1000);
      const n = $('#fpN'), tt = $('#fpT'); if (n) n.textContent = fp.n; if (tt) tt.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    };
    show(); // 一出現就是正確的時間，不會先閃 00:00
    if (!fp.iv) fp.iv = setInterval(() => {
      if (!fp.t0) return; fp.n += Math.random() < .6 ? 1 : 0;
      show();
    }, 1000);
  }
  ['pointerdown', 'keydown', 'wheel', 'touchmove', 'input'].forEach((ev) => document.addEventListener(ev, () => { if (fp.t0) fp.n += 1 + Math.floor(Math.random() * 3); }, { passive: true }));
  function render() {
    clearInterval(st.timers.tick); clearInterval(st.timers.rv); clearTimeout(st.timers.film); clearTimeout(st.timers.auto);
    header(); fpBar();
    field('k');
    const sc = $('#screen');
    if (st.view !== 'shop') { $('#modal').hidden = true; sc.scrollTop = 0; return KBrand[st.view](sc, { go }); }
    if (publicWeb()) return renderPublicShop(sc);
    if (st.sub === 'idle') return renderIdle(sc);
    if (st.sub === 'ended') return renderEnd(sc);
    if (st.sub === 'lock') return renderLock(sc);
    ({ video: renderVideo, realnotice: renderReal, notice: renderTerms, tags: renderTags, pick: renderScan, scan: renderScan, preview: renderPdp, offers: renderOffers, learn: renderLearn, confirm: renderCheckout, done: renderDone }[st.sv.stage])(sc);
  }
  // 版面底色：k＝大面積黑、g＝大面積螢光綠（一個步驟只用一種底）
  const field = (f) => { document.body.dataset.field = f; };
  const page = (sc, html) => { sc.innerHTML = `<div class="wrap">${html}</div>`; sc.scrollTop = 0; };

  // 1 待機：只有「開始購物」；右上角自由切換中英
  // 公開網站（GitHub Pages）：只能看品牌理念、商品製程；商品選購只列型錄與試閱版，完整人物檔案須在實體門市完成交易
  const publicWeb = () => !(window.CC_SITE?.store && CC_SITE.store()) && (qs.get('public') === '1' || (/\.github\.io$/.test(location.hostname) && qs.get('dev') !== '1'));
  function renderPublicShop(sc) {
    $('#modal').hidden = true;
    const D = window.CCDossierData || {};
    const ids = Object.keys(D);
    const own = window.CC_SITE?.owned ? CC_SITE.owned() : [], ownSet = new Set(own.map((x) => x.pid));
    page(sc, `<section class="pub-shop">
      <h1 class="h1">${b2('商品選購', 'Shop')}</h1>
      <div class="pub-own"><h2>${b2('已選購', 'Already purchased')}</h2>
        ${own.length ? `<ul class="pub-mine">${own.map((x) => { const d = D[x.pid] || {}; return `<li><a href="lookup.html?p=${encodeURIComponent(x.pid)}&k=${CC_SITE.key(x.pid)}" target="_top"><img src="media/products/${esc(x.pid)}.svg" alt=""><div class="m"><span class="pid">${esc(x.pid)}</span><b>${esc(d.name || x.pid)}</b><small>序號 Serial　${esc(x.code)}</small></div><span class="go">${b2('看完整副本', 'View full copy')}</span></a></li>`; }).join('')}</ul>` : ''}
        <p class="pub-lead">${own.length ? b2('還有其他收據？輸入序號加入。', 'Another receipt? Add its serial.') : b2('輸入收據上的 5 碼序號，閱覽完整人物副本。', 'Enter the 5-character serial on your receipt to view the full copy.')}</p>
        <form class="pub-form" id="pubSerial" autocomplete="off"><input id="pubCode" inputmode="text" maxlength="5" placeholder="XXXXX" autocapitalize="characters" aria-label="序號 Serial">
          <button class="btn" type="submit">${b2('查看', 'View')}</button></form>
        <p class="pub-msg" id="pubMsg" role="alert"></p></div>
      <h2 class="pub-h2">${b2('尚未選購', 'Not purchased yet')}</h2>
      <p class="pub-lead">${b2('A 系列在學人物副本．每款 NT$199．點選即可看試閱版', 'A Series student person copies · NT$199 each · Tap to preview')}</p>
      <ul class="pub-grid">${ids.map((id) => { const d = D[id] || {}; return `<li><a href="${ownSet.has(id) ? `lookup.html?p=${encodeURIComponent(id)}&k=${CC_SITE.key(id)}` : `preview.html?p=${encodeURIComponent(id)}`}" target="_top">
        <div class="pimg"><img src="media/products/${esc(id)}.svg" alt=""></div>
        <div class="pub-meta"><span class="pid">${esc(id)}</span><b>${esc(d.name || id)}</b><span class="role">${esc(d.role || '')}</span>
        <span class="tags">${(d.tags || []).map((x) => `<span class="tag">#${esc(x)}</span>`).join('')}</span>
        <span class="go">${ownSet.has(id) ? b2('已購買．看完整副本', 'Owned · View full copy') : b2('看試閱版', 'View preview')}</span></div></a></li>`; }).join('')}</ul>
      <p class="pub-note">${b2('完整人物副本僅於實體門市販售，完成交易後即可閱覽全部內容。', 'Full person copies are sold in store only. Complete files unlock after purchase.')}</p>
      ${window.CC_SITE?.disclaimer ? `<p class="fine">${esc(CC_SITE.disclaimer.zh)}<br>${esc(CC_SITE.disclaimer.en)}</p>` : ''}
    </section>`);
    const inp = $('#pubCode', sc);
    inp.oninput = () => { inp.value = inp.value.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 5); $('#pubMsg', sc).textContent = ''; };
    $('#pubSerial', sc).onsubmit = (e) => {
      e.preventDefault();
      const pid = window.CC_SITE?.findSerial(inp.value);
      if (!pid) { $('#pubMsg', sc).innerHTML = b2('查無此序號，請確認收據上的序號。', 'Serial not found. Please check your receipt.'); return; }
      CC_SITE.addOwned(pid, inp.value.toUpperCase());
      top.location.href = `lookup.html?p=${encodeURIComponent(pid)}&k=${CC_SITE.key(pid)}`;
    };
  }
  function renderIdle(sc) {
    $('#modal').hidden = true;
    // 待機：黑底、大型綠色小人連續往右滑；整個畫面都可以按
    sc.innerHTML = `<section class="idle" id="poster">
      <div class="track" aria-hidden="true"><div class="lane">${Array.from({ length: 12 }, () => Man.svg('stand', 'runner')).join('')}</div></div>
      ${st.offline ? `<p class="off">${esc(t('k.offline'))}</p>` : `<button class="enter" id="start" type="button"><span aria-label="${esc(t('k.idle.start'))}">${[...t('k.idle.start')].map((c, i) => `<i aria-hidden="true" style="--n:${[0, 2, 1, 3][i % 4] + Math.floor(i / 4) * 1.5};--fd:${[3.7, 5.3, 4.1, 6.2][i % 4]}s;--fo:${[-0.6, -2.9, -1.7, -4.3][i % 4]}s">${c === ' ' ? '&nbsp;' : esc(c)}</i>`).join('')}</span><small class="en" lang="en">Start Shopping</small></button>`}</section>`;
    // 滑鼠靠近「開始購物」：字像接觸不良的燈一樣逐字亮起，游標換成綠色箭頭；觸控則在按下時亮起
    const idle = $('#poster'), word = $('#start');
    const near = (e) => { const r = word.getBoundingClientRect(), m = phone() ? 40 : 110; idle.classList.toggle('near', e.clientX > r.left - m && e.clientX < r.right + m && e.clientY > r.top - m && e.clientY < r.bottom + m); };
    idle.onpointermove = (e) => { if (e.pointerType === 'mouse') near(e); };
    idle.onpointerleave = (e) => { if (e.pointerType === 'mouse') idle.classList.remove('near'); };
    let entering = false;
    idle.onclick = async () => { if (entering) return; entering = true; if (!reduce && !idle.classList.contains('near')) { idle.classList.add('near'); await new Promise((r) => setTimeout(r, 620)); } await enter(); entering = false; };
    const enter = () => act(async () => {
      const lang = CC.getLang();
      st = { ...fresh(), mockBranch: st.mockBranch, offline: st.offline }; fp.t0 = 0; fp.n = 0; { const fb = $('#fpBar'); if (fb) fb.hidden = true; document.body.classList.remove('fp-on'); }
      const sv = await api('POST', '/api/kiosk/sessions', { lang });
      ss.set(sv.sessionId); st.sub = 'session'; accept(sv);
    });
  }

  // 2 品牌影片
  async function renderVideo(sc) {
    const secs = Math.max(30, st.sv.timing.videoSeconds || 0); // 保險時間；intro.html 播完（27 秒）會自己通知
    const has = await fetch('media/brand-film.mp4', { method: 'HEAD' }).then((r) => r.ok && /video/i.test(r.headers.get('content-type') || '')).catch(() => false); // 有些主機找不到檔案也回 200（給網頁），要確認真的是影片
    if (st.sv?.stage !== 'video' || st.view !== 'shop') return;
    // 沒有拍好的影片時，直接播網站裡的 30 秒商行介紹動畫（intro.html，與平板循環播放的同一支）
    sc.innerHTML = `<section class="dark film-s film-c">${has ? `<div class="film"><video src="media/brand-film.mp4" autoplay playsinline></video></div>` : `<iframe class="intro-f" src="intro.html" title="${CC.getLang() === 'en' ? 'Copy Co. introduction' : '副本商行介紹影片'}" style="width:100%;height:100%;border:0;display:block;background:#000;pointer-events:none"></iframe>`}
      <button class="skip" id="skip" type="button" hidden><span>${tb('k.skip')}</span></button></section>`;
    const done = () => { if (st.sv?.stage === 'video') act(async () => { const v = await sapi('POST', '/video-done'); smooth(() => accept(v)); }); };
    if (!st.videoStart) st.videoStart = Date.now();
    clearTimeout(st.timers.video);
    // 有拍好的影片（media/brand-film.mp4）時播到影片結束為止，不受動畫秒數限制；120 秒是保險
    // 展場另有平板循環播放完整影片，這裡最多只播 10 秒；「略過」第 3 秒出現
    st.timers.video = setTimeout(done, Math.max(0, secs * 1000 - (Date.now() - st.videoStart))); // 完整播完（約 27 秒，播完會自己通知），不再 10 秒就切掉
    setTimeout(() => { const k = $('#skip'); if (k) k.hidden = false; }, Math.max(0, 3000 - (Date.now() - st.videoStart)));

    const v = $('video', sc); if (v) { v.onended = done; v.onerror = () => { const f = $('.film', sc); if (f) f.outerHTML = `<iframe class="intro-f" src="intro.html" title="副本商行介紹影片" style="width:100%;height:100%;border:0;display:block;background:#000;pointer-events:none"></iframe>`; }; } // 影片壞掉就改播介紹動畫
    $('#skip').onclick = done;
  }
  // intro.html 播完會通知（目前 27 秒），不用等滿 30 秒
  addEventListener('message', (e) => { if (e.data && e.data.ccIntroDone && st.sv?.stage === 'video' && $('.intro-f') && $('#skip')) $('#skip').click(); });

  // 3 真實資料使用告知
  function renderReal(sc) {
    if (st.agreed) return renderNick(sc);
    page(sc, `<div class="narrow"><h1 class="h1">${tb('k.real.title')}</h1>
      <ul class="notice-list">${[1, 2, 3, 4].map((i) => `<li>${Man.scene(['shop', 'scan', 'receiptOnly', 'leave'][i - 1])}<span>${tb('k.real.' + i)}</span></li>`).join('')}</ul>
      <button class="btn wide" id="go" type="button">${tb('k.real.go')}</button></div>`);
    $('#go').onclick = () => { st.agreed = true; render(); };
  }

  // 會員暱稱：只收英文字母、第一個字大寫其餘小寫，用 CC Sans 顯示。只放在記憶體（st.nick）供收據列印，不送到後端，體驗結束即清除
  const NICK_MAX = 10;
  const capNick = (s) => s.slice(0, 1).toUpperCase() + s.slice(1).toLowerCase(); // 只有第一個字母大寫
  const nickKb = () => { const up = !st.nick; $$('#kb button:not(.del)').forEach((b) => { const v = up ? b.dataset.c : b.dataset.c.toLowerCase(); if (b.textContent !== v) b.textContent = v; }); }; // 鍵盤跟著換：第一個字大寫，之後小寫
  function renderNick(sc) {
    st.nick = st.nick || '';
    page(sc, `<div class="narrow nick"><h1 class="h1">${b2('第一次來到副本商行？', 'First time at Copy Co.?')}</h1><p class="lead">${b2('親愛的新會員，我們該如何稱呼您？', 'Dear new member, what shall we call you?')}</p>
      <div class="nk" id="nk" role="status" aria-live="polite"></div>
      <div class="kb" id="kb">${['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map((r, i) => `<div>${[...r].map((c) => `<button type="button" data-c="${c}">${c}</button>`).join('')}${i === 2 ? `<button type="button" class="del" data-c="del">${b2('刪除', 'Delete')}</button>` : ''}</div>`).join('')}</div>
      <button class="btn wide" id="go" type="button">${b2('加入會員', 'Join')}</button></div>`);
    $$('#kb button').forEach((b) => (b.onclick = () => nickKey(b.dataset.c)));
    $('#go').onclick = () => act(async () => accept(await sapi('POST', '/realnotice-ok')));
    nickKey('');
  }
  function nickKey(c) {
    if (c === 'del') st.nick = st.nick.slice(0, -1);
    else if (/^[A-Z]$/.test(c) && st.nick.length < NICK_MAX) st.nick = capNick(st.nick + c);
    nickKb();
    $('#nk').innerHTML = `<span>${esc(st.nick)}</span><i></i>`;
    const n = $('#nk'); n.style.fontSize = ''; if (n.scrollWidth > n.clientWidth) n.style.fontSize = `${(parseFloat(getComputedStyle(n).fontSize) * n.clientWidth * 0.97) / n.scrollWidth}px`; // 太寬的名字自動縮小
    $('#go').disabled = !st.nick;
  }
  document.addEventListener('keydown', (e) => { // 現場若有實體鍵盤也能打
    if (!$('#kb') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[a-z]$/i.test(e.key)) nickKey(e.key.toUpperCase()); else if (e.key === 'Backspace') nickKey('del'); else if (e.key === 'Enter' && st.nick && e.target.tagName !== 'BUTTON') $('#go').click(); else return;
    e.preventDefault();
  });

  // 4 交易須知：記錄捲動與逐條可視
  async function renderTerms(sc) {
    if (!st.terms || st.terms.lang !== CC.getLang()) st.terms = await (await fetch(`/api/public/terms/current?lang=${CC.getLang()}`)).json();
    const d = st.terms.document;
    page(sc, `<div class="narrow"><h1 class="h1">${tb('k.terms.title')}</h1>
      <div class="doc one" id="doc">${CC.renderTerms(d, { showIds: false }).replace('<div class="terms"><h2', '<div class="terms"><section class="tintro"><h2').replace('</p><section class="clause"', '</p></section><section class="clause"')}</div>
      <p class="cl-n" id="cln" aria-hidden="true"></p>
      <p class="skim">${b2('好多字要看？要不直接勾選「已詳閱」吧，像平常一樣。', 'So many words? Just tick “I’ve read it,” like you always do.')}</p>
      <label class="agree"><input type="checkbox" id="chk"><span>${b2(d.confirm, CC.termsEn()?.confirm)}</span></label>
      <button class="btn wide" id="go" type="button" disabled>${tb('k.terms.go')}</button></div>`);
    const box = $('#doc');
    const measure = () => {
      st.notice.maxPct = Math.max(st.notice.maxPct, Math.min(100, Math.round(((box.scrollTop + box.clientHeight) / box.scrollHeight) * 100)));
      if (box.scrollTop + box.clientHeight >= box.scrollHeight - 4) st.notice.bottom = true;
    };
    box.addEventListener('scroll', measure, { passive: true }); measure();
    const cls = $$('.clause', box), cln = $('#cln');
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { st.notice.seen.add(e.target.dataset.cid); const k = cls.indexOf(e.target); if (k >= 0 && cln) cln.textContent = `${k + 1} / ${cls.length}`; } }), { root: box, threshold: 0.6 });
    if (cln) cln.textContent = `1 / ${cls.length}`;
    $$('.clause', box).forEach((c) => io.observe(c));
    // 框高＝最長一條的高度（不留多餘空白）；條文自動一條接一條跳，跑完綠燈閃一下提示勾選
    const pages = [$('.tintro', box), ...cls].filter(Boolean);
    const fitBox = () => { box.style.removeProperty('--dh'); const pad = 56; const h = Math.max(...pages.map((p) => { p.style.minHeight = '0'; const v = p.scrollHeight; p.style.minHeight = ''; return v; })); box.style.setProperty('--dh', `${Math.ceil(h)}px`); };
    fitBox();
    let k = 0, stopped = false;
    // v107 字型與字級套用後高度會變：重新量一次，並讓目前這一條留在原位
    const refit = () => { if (!box.isConnected) return; fitBox(); if (!stopped && pages[k]) box.scrollTop = pages[k].offsetTop - pages[0].offsetTop; };
    requestAnimationFrame(() => requestAnimationFrame(refit)); setTimeout(refit, 350);
    if (document.fonts?.ready) document.fonts.ready.then(() => requestAnimationFrame(refit));
    const cue = () => { const a = $('.agree'); if (!a) return; a.classList.remove('cue'); void a.offsetWidth; a.classList.add('cue'); };
    let idleT = 0;
    const stop = () => { stopped = true; clearInterval(st.timers.tick); clearTimeout(idleT); };
    // 自動跳的期間整段關掉吸附（Safari 在吸附開著時，程式捲動會被拉回原條，看起來就像不會跳）
    const start = () => { clearInterval(st.timers.tick); box.classList.add('autoplay'); box.style.scrollSnapType = 'none'; st.timers.tick = setInterval(() => {
      if (stopped || !box.isConnected) return stop();
      k++;
      if (k >= pages.length) { stop(); cue(); return; }
      // 自己捲到下一條：先關掉吸附，用動畫捲過去（Safari／Chrome 都一樣順，不會被彈回原位）
      box.style.scrollSnapType = 'none';
      const from = box.scrollTop, to = pages[k].offsetTop - pages[0].offsetTop, t0 = performance.now(), D = reduce ? 1 : 420;
      const ease = (x) => 1 - Math.pow(1 - x, 3);
      const go = (now) => { const p = Math.min(1, (now - t0) / D); box.scrollTop = from + (to - from) * ease(p); if (p < 1) requestAnimationFrame(go); else measure(); };
      requestAnimationFrame(go);
    }, 1000); };
    start();
    // 使用者自己滑動或點條文：先停下，2.5 秒沒再碰就從目前這一條繼續自動跳
    const pause = () => { box.classList.remove('autoplay'); box.style.scrollSnapType = ''; clearInterval(st.timers.tick); clearTimeout(idleT); if (stopped) return; idleT = setTimeout(() => { if (stopped || !box.isConnected) return; const top = box.scrollTop + 10; k = pages.reduce((b, pg, i) => (pg.offsetTop - pages[0].offsetTop <= top ? i : b), 0); start(); }, 2500); };
    ['wheel', 'pointerdown', 'touchstart', 'keydown'].forEach((ev) => box.addEventListener(ev, pause, { passive: true }));
    $('#chk').onchange = (e) => { $('#go').disabled = !e.target.checked; if (e.target.checked) stop(); };
    $('#go').onclick = () => act(async () => { stop(); io.disconnect(); accept(await sapi('POST', '/consent', { consent: true, termsVersion: st.terms.version, maxScrollPct: st.notice.maxPct, reachedBottom: st.notice.bottom, seenClauseIds: [...st.notice.seen] })); });
  }

  // 每一項習慣固定對應小人身上的一格
  const litTags = () => { const all = window.__cfg.tags.tags; return st.tags.map((k) => all.findIndex((x) => x.key === k)).filter((i) => i >= 0); };
  // 5 三個生活標籤
  function renderTags(sc) {
    const all = window.__cfg.tags.tags;
    // 7 類（依 68 項的排列順序）：點分類只顯示那一類，方便快速找到自己
    const GROUPS = [['手機帳號與網路', 'Phone & accounts', 13], ['飲食與消費', 'Food & spending', 8], ['購物與居家生活', 'Shopping & home', 11], ['交通出遊與理財', 'Travel & money', 7], ['社群與人際互動', 'Social', 11], ['工作學習與 AI', 'Work, study & AI', 9], ['娛樂健康與作息', 'Fun & health', 9]];
    const grpOf = []; GROUPS.forEach(([, , n], g) => { for (let k = 0; k < n; k++) grpOf.push(g); });
    if (st.tagGrp == null) st.tagGrp = -1;
    page(sc, `<div class="tag-top"><div><h1 class="h1">${tb('k.tags.title')}</h1><p class="lead">${tb('k.tags.sub')}</p><p class="count" id="cnt">已選 <b id="cntN">0</b> 項<small class="en" lang="en"><span id="cntE">0</span> selected</small></p><p class="cm-n" id="cmN"><span class="cm-a">選 3 項就能配對，還差 <i id="cmL">3</i> 項<small class="en" lang="en">Pick 3 to match — <i id="cmLe">3</i> to go</small></span><span class="cm-b">可以配對了！選越多，副本越像您。<small class="en" lang="en">Ready to match! The more you pick, the more it looks like you.</small></span></p></div><div class="tag-man">${Man.svg('stand', 'tagman')}</div></div>
      <div class="chips many">${all.map((x, i) => `<button type="button" class="chip" data-k="${esc(x.key)}" data-g="${grpOf[i] ?? 6}" aria-pressed="${st.tags.includes(x.key)}"><span>${b2(CC.tagLabel(x), x.en)}</span></button>`).join('')}</div>
      <div class="bar"><button class="btn wide" id="go" type="button">${tb('k.tags.go')}</button></div>`);
    const lit = () => litTags();
    // 只改數字與狀態，不重寫整段文字：字不會閃、版面不會跳
    const setTxt = (id, v) => { const e = $(id); if (e && e.textContent !== String(v)) e.textContent = v; };
    const sync = () => { const n0 = st.tags.length; setTxt('#cntN', n0); setTxt('#cntE', n0); setTxt('#cmL', Math.max(0, 3 - n0)); setTxt('#cmLe', Math.max(0, 3 - n0)); $('#go').disabled = st.tags.length < 3; $$('.chip').forEach((b) => { const v = String(st.tags.includes(b.dataset.k)); if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v); });
      const ok = st.tags.length >= 3; if ($('#cmN').classList.contains('cm-ok') !== ok) $('#cmN').classList.toggle('cm-ok', ok); };
    $$('.chip').forEach((b) => (b.onclick = () => { const k = b.dataset.k; if (st.tags.includes(k)) st.tags = st.tags.filter((x) => x !== k); else st.tags.push(k); sync(); }));
    sync();
    $('#go').onclick = () => act(async () => { const r = await sapi('POST', '/tags', { tags: st.tags }); st.reco = null; accept(r); });
  }

  // 7 掃描：專用輸入集中接收、Enter 結尾、只在掃描階段觸發
  const scanning = () => st.view === 'shop' && st.sub === 'session' && st.sv?.stage === 'scan' && $('#staff').hidden;
  const touch = () => matchMedia('(pointer:coarse)').matches || phone(); // 手機沒有掃描器，不取得輸入焦點，內建鍵盤才不會跳出來
  const focusSink = () => { if (scanning() && !touch()) $('#scanSink').focus({ preventScroll: true }); };
  // 條碼槍＝鍵盤輸入。全形數字也收；有 Enter／Tab 就送出，沒有的話收滿 20 碼停 150ms 也送出
  const scanKey = (key) => {
    if (!scanning()) return false;
    const n = performance.now();
    if (n - st.scan.last > 800) st.scan.buf = '';
    st.scan.last = n;
    clearTimeout(st.timers.scanIdle);
    if (key === 'Enter' || key === 'Tab') { const c = st.scan.buf; st.scan.buf = ''; if (c) onScan(c); return true; }
    if (key.length !== 1) return false;
    const ch = key.replace(/[０-９]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 0xFEE0));
    st.scan.buf += ch;
    if (/^[0-9]{20}$/.test(st.scan.buf)) st.timers.scanIdle = setTimeout(() => { const c = st.scan.buf; st.scan.buf = ''; if (c) onScan(c); }, 150);
    return true;
  };
  document.addEventListener('keydown', (e) => {
    if (!scanning() || (e.target.closest && e.target.closest('.simscan,.staff'))) return;
    if (scanKey(e.key)) e.preventDefault();
  }, true);
  // 外層 index.html 收到的按鍵（焦點不在這個畫面時）也轉進來
  addEventListener('message', (e) => { if (e.data && e.data.ccKey) scanKey(e.data.ccKey); });
  $('#scanSink').addEventListener('blur', () => setTimeout(focusSink, 50));
  document.addEventListener('submit', (e) => { if (scanning()) e.preventDefault(); }, true);

  async function onScan(code) {
    if (st.scan.locked) return;
    if (!/^[0-9]{20}$/.test(code)) return scanState('k.scan.bad', 'err');
    st.scan.locked = true; st.scan.code = code; scanState('k.scan.reading', 'busy');
    try {
      const sv = await sapi('POST', '/scan', { barcode: code });
      setTimeout(() => { st.scan.locked = false; st.scan.state = ''; st.img = 'front'; accept(sv); }, reduce ? 0 : 500);
    } catch (e) {
      st.scan.locked = false;
      if (e.status === 422) return scanState('k.scan.bad', 'err');
      if (e.message === 'unknown_barcode') return scanState('k.scan.unknown', 'err');
      if (e.message === 'not_published') return scanState('k.scan.unpublished', 'err');
      if (e.status === 410) return onErr(e);
      scanState('k.scan.fail', 'err', true);
    }
  }
  function scanState(key, cls, retry) {
    st.scan.state = key; st.scan.cls = cls; st.scan.retry = retry;
    const el = $('#scanState'); if (!el) return;
    el.className = 'scanstate ' + (cls || '');
    el.innerHTML = cls === 'busy' ? loader() : key ? `${esc(t(key))}${retry ? ` <button class="link" id="retry" type="button">${esc(t('k.retry'))}</button>` : ''}` : '';
    if ($('#retry')) $('#retry').onclick = () => onScan(st.scan.code);
  }
  async function renderScan(sc) {
    if (!st.reco) st.reco = await sapi('GET', '/recommendation').catch(() => null);
    if (st.sv.stage !== 'scan') return;
    const r = st.reco;
    const p = r && r.pick ? r.product : null;
    field('k');
    page(sc, `<div class="scanstage"><div><h1 class="h1">${tb('k.scan.title')}</h1><p class="lead">${tb('k.scan.sub')}</p>
      <div class="scanstate" id="scanState" role="status" aria-live="polite"></div></div>
      <div class="scanart">${backCardSvg()}<div class="beam"></div></div></div>
      ${p ? `<div class="reco"><div class="pimg">${pimg(p.images?.front)}</div>
        <div><p class="muted">${tb('k.reco.title')}</p><div class="nm">${esc(pname(p))}</div><div class="muted">${esc(p.productId)}</div>
        ${r.common.length ? `<p class="lbl">${tb('k.reco.common')}</p><div class="tags">${r.common.map((x) => `<span class="tag on">${esc(CC.tagLabel(x))}</span>`).join('')}</div>` : ''}
        <p class="muted note">${tb('k.reco.note')}</p></div></div>${true ? `<button class="btn wide ghost" id="pickReco" type="button">${b2('貨架上找不到？本店直接幫您掃', 'Can’t find it on the shelf? We’ll scan it for you')}</button>` : ''}` : ''}`);
    if ($('#pickReco')) $('#pickReco').onclick = async () => { $('#pickReco').disabled = true; const x = (await api('GET', '/api/kiosk/products')).find((q) => q.productId === p.productId); if (x) typeScan(x.barcode); };
    if (st.scan.state) scanState(st.scan.state, st.scan.cls, st.scan.retry);
    focusSink();
  }
  const backCardSvg = () => `<svg class="bars" viewBox="0 0 435 200" preserveAspectRatio="none" fill="#fff" aria-hidden="true">${CCReceipt.bars(200)}</svg>`;

  const phone = () => matchMedia('(max-width:700px),(max-height:500px)').matches;
  // 沒有條碼槍時（用網址開的修改／預覽環境，或加 ?dev=1）：推薦的人物可以直接點選。展場用 START 啟動檔（file://）開，不會出現。
  const noScanner = () => qs.get('dev') === '1' || (location.protocol !== 'file:' && !(window.CC_SITE?.store && CC_SITE.store()));
  const typeScan = (code) => { for (const ch of `${code}`) document.dispatchEvent(new KeyboardEvent('keydown', { key: ch, bubbles: true })); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); };
  // 8 商品頁（部分預覽 P1／P2）
  function previewSpecs(p) {
    const pv = L(p.preview) || {};
    const kv = (rows) => (rows && rows.length ? `<div class="kv">${rows.map(([k, v]) => `<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}</div>` : `<p class="empty">${esc(t('common.pending'))}</p>`);
    // 一份連貫的檔案：寫到一半被像素遮住，越往下越模糊
    const rows = window.CCTeaser?.[p.productId];
    const px = (x) => x.split(/(\{\d+\})/).map((y) => (/^\{/.test(y) ? CCPixel(+y.slice(1, -1)) : esc(y))).join('');
    if (!rows) return `<div class="specs"><div class="spec">${kv([...(pv.p1?.basics || []), ...(pv.p2?.stats || [])])}</div></div>`;
    return `<section class="tz" aria-label="${esc(t('k.pdp.locked'))}"><dl>${rows.map(([a, b]) => `<div><dt>${px(a)}${window.CCEN?.[a] ? `<small class="en" lang="en">${esc(CCEN[a])}</small>` : ''}</dt><dd>${px(b)}</dd></div>`).join('')}</dl><div class="fog" aria-hidden="true"></div><p class="tz-l">${tb('k.pdp.locked')}</p></section>`;
  }
  // 共用商品資訊（2026.12.17 共用設定）
  function infoSpecs(p) {
    const c = CCInfo.get();
    const E = CCInfo.all.en, row = ([a, b], [x, y]) => `<div><span>${b2(a, x)}</span><b>${b2(b, y)}</b></div>`;
    const comp = (p.composition || []).filter((x) => x && x.count > 0 && x.cat < 10);
    return `<div class="specs info">
      <div class="spec"><h3>${esc(c.infoTitle)} <em>${esc(CCInfo.all.en.infoTitle)}</em></h3><div class="kv">${[[c.productLbl, c.product], [c.priceLbl, c.price], c.maker, c.service, c.hours].map((x, n) => row(x, [[E.productLbl, E.product], [E.priceLbl, ''], [E.maker[0], ''], [E.service[0], ''], [E.hours[0], '']][n])).join('')}</div></div>
      <div class="spec"><h3>${esc(c.ingTitle)} <em>${esc(CCInfo.all.en.ingTitle)}</em></h3><ul class="ing2">${c.ing.map((x, n) => `<li>${esc(x)}<em>${esc(CCInfo.all.en.ing[n])}</em></li>`).join('')}</ul></div>
      ${comp.length ? `<div class="spec"><h3>${esc(c.compTitle)} <em>${esc(CCInfo.all.en.compTitle)}</em></h3><div class="comp">${comp.map((x) => `<div>${CCInfo.icon(x.cat)}<b>${esc(CCInfo.all['zh-TW'].comp[x.cat])}</b><em>${esc(CCInfo.all.en.comp[x.cat])}</em><span>${x.count}・${x.pct}%</span></div>`).join('')}</div></div>` : ''}
      <div class="spec"><h3>${esc(c.labelTitle)} <em>${esc(E.labelTitle)}</em></h3><div class="kv lab">${c.labels.map((x, n) => row(x, E.labels[n])).join('')}</div></div>
      <div class="spec warn"><h3><svg viewBox="727.6 276.3 9.2 8.3" class="wtri" aria-hidden="true"><path fill="#00D200" d="M731.5,276.86l-3.68,6.37c-.32.55.08,1.24.72,1.24h7.36c.64,0,1.030-.69.72-1.24l-3.69-6.37C732.61,276.3,731.82,276.3,731.5,276.86Z"/><rect fill="#000" x="731.81" y="278.62" width=".61" height="3.41"/><rect fill="#000" x="731.81" y="282.8" width=".61" height=".61"/></svg>${esc(c.warnTitle || '商品注意事項')} <em>WARNING</em></h3><ul>${c.warn.map((x, n) => `<li>${b2(x, E.warn[n])}</li>`).join('')}</ul></div></div>`;
  }
  function renderPdp(sc, { behind = false } = {}) {
    const p = st.sv.product;
    const imgs = [['front', p.images?.front], ['figure', p.images?.figure]].filter(([, s]) => s);
    const cur = imgs.find(([k]) => k === st.img)?.[1] || imgs[0]?.[1];
    page(sc, `<div class="pdp"><div class="gallery"><div class="main" id="fig">${window.CCFigure?.[p.productId] || pimg(cur)}</div>
      ${imgs.length > 1 ? `<div class="thumbs">${imgs.map(([k, s]) => `<button type="button" data-i="${k}" aria-pressed="${s === cur}"><img src="${esc(s)}" alt=""></button>`).join('')}</div>` : ''}</div>
      <div><div class="series">${esc(L(p.seriesName) || '')}　${esc(p.productId)}</div>
      <h1 class="name">${esc(pname(p))}</h1>
      <div class="price">NT$${p.price ?? 199}</div>
      ${(p.mainTags || []).length ? `<div class="mtags">${p.mainTags.map((x) => `<span>#${esc(L(x))}</span>`).join('')}</div>` : ''}
      ${L(p.summary) ? `<p class="sum">${b2(L(p.summary), p.summary.en)}</p>` : ''}
      <div class="cta"><button class="btn" id="buy" type="button">${tb('k.pdp.buy')}</button><button class="btn ghost" id="rescan" type="button">${tb('k.pdp.rescan')}</button></div>
      ${(p.tags || []).length ? `<div class="tags">${p.tags.map((x) => `<span class="tag">${esc(CC.tagLabel(x))}</span>`).join('')}</div>` : ''}
      ${previewSpecs(p)}${infoSpecs(p)}</div></div>`);
    $$('.thumbs button').forEach((b) => (b.onclick = () => { st.img = b.dataset.i; renderPdp(sc); }));
    if (behind) return;
    $('#buy').onclick = () => act(async () => accept(await sapi('POST', '/buy')));
    $('#rescan').onclick = rescan;
  }
  function rescan() { st.scan = { buf: '', last: 0, locked: false, state: '' }; $('#modal').hidden = true; act(async () => accept(await sapi('POST', '/rescan'))); }

  // 9 優惠：商品頁上的彈窗，依各自分支
  function renderOffers(sc) {
    if (!$('.pdp', sc)) renderPdp(sc, { behind: true });
    // 隱藏優惠已在畫面上（或正在套用）：背景每 4 秒同步不再重畫，避免畫面跳兩次、箭頭要按的按鈕被換掉
    if ((st.secret === true && $('#modal .sheet.ph-secret')) || (st.secret === 'done' && $('#modal .sheet.ph-done'))) return;
    const o = st.sv.offer;
    const c = window.__cfg.offers[o.offerKey][CC.getLang()], e = window.__cfg.offers[o.offerKey].en;
    const m = $('#modal'); m.hidden = false;
    let inner;
    if (o.phase === 'form') {
      inner = `<h2>${b2(c.form.title, e.form.title)}</h2><div class="form">${c.form.fields.map((f, i) => `<label>${b2(f, e.form.fields[i])}<input id="f${i}" autocomplete="off" spellcheck="false"></label>`).join('')}</div>
        <div class="acts"><button class="btn" type="button" id="fsub">${b2(c.form.submit, e.form.submit)}</button><button class="link" type="button" id="dec">${b2(c.form.abandon, e.form.abandon)}</button></div>`;
    } else {
      const r = o.phase === 'retry' ? c.retry : null, w = r ? c.retry : c, v = r ? e.retry : e;
      inner = `${o.deadline ? `<i class="tbar"><i id="ring"></i></i>` : ''}${o.deadline ? '<div class="cd" id="secs"></div>' : ''}<h2>${b2(w.title, v.title)}</h2><p class="body">${b2(w.body, v.body)}</p>
        <div class="acts"><button class="btn ${r ? 'green' : ''}" type="button" id="acc">${b2(w.accept, v.accept)}</button><button class="link" type="button" id="dec">${b2(w.decline, v.decline)}</button></div>
        <p class="cond">${b2(c.condition, e.condition)}</p>`;
    }
    // 拒絕滿 5 次後：跳出一個前面沒出現過的「隱藏優惠」，只有「要」
    if (st.secret === true) inner = `<span class="sec-tag">${b2('隱藏優惠', 'Secret deal')}</span><h2>${b2('足跡換折扣', 'Trade footprints for a discount')}</h2><p class="body">${b2('授權本店蒐集您接下來 1 年的數位足跡，您不會知道本店將如何取得；但恭喜今天這份副本您可享折扣。', 'Let us collect your digital footprints for the next year. You won’t know how we get them, but congratulations: you get a discount on this copy today.')}</p>
        <div class="acts"><button class="btn green" type="button" id="acc">${b2('我要授權', 'I authorize')}</button></div>
        <p class="cond">${b2('授權期滿自動續約，取消請親臨門市辦理。', 'Renews automatically. To cancel, visit a store in person.')}</p>`;
    m.innerHTML = `<div class="sheet ph-${st.secret === true ? 'secret' : o.phase}" role="dialog" aria-modal="true" data-offer="${st.secret === true ? 'secret' : o.offerKey}" data-phase="${st.secret === true ? 'main' : o.phase}">${inner}</div>`;
    const round = o.round;
    let sent = false;
    const send = (action) => { if (sent) return; sent = true; act(async () => {
      const v = await sapi('POST', '/offer', { round, action });
      if (v.outcome === 'accepted') {
        // A／B／C：先顯示約 2 秒模擬成功，再進入反問；D 立即警示
        clearInterval(st.timers.tick);
        m.innerHTML = `<div class="sheet ph-done" role="status">${Man.kv('cheer')}<h2>${st.secret ? b2('授權成功！折扣已套用。', 'Authorized! Discount applied.') : b2(c.success || '', e.success)}</h2></div>`;
        await new Promise((res) => setTimeout(res, reduce ? 800 : 2000));
      }
      if (v.stage !== 'offers') m.hidden = true;
      accept(v);
    }).finally(() => { sent = false; }); };
    // 隱藏優惠：按下後直接在背後套用一個折扣（跳過需要填表的免費優惠），不再多跳一個畫面
    const secretAccept = () => { if (sent) return; sent = true; st.secret = 'done'; act(async () => {
      let v = st.sv;
      for (let n = 0; n < 8 && v.stage === 'offers' && v.offer; n++) {
        const of = v.offer;
        v = await sapi('POST', '/offer', { round: of.round, action: of.offerKey === 'free' ? 'decline' : 'accept' });
        if (v.outcome === 'accepted') break;
      }
      clearInterval(st.timers.tick);
      m.innerHTML = `<div class="sheet ph-done" role="status">${Man.kv('cheer')}<h2>${b2('授權成功！折扣已套用。', 'Authorized! Discount applied.')}</h2></div>`;
      await new Promise((res) => setTimeout(res, reduce ? 800 : 2000));
      if (v.stage !== 'offers') m.hidden = true;
      accept(v);
    }).finally(() => { sent = false; }); };
    if ($('#acc')) $('#acc').onclick = () => { if (st.secret === true) return secretAccept(); send('accept'); };
    // 拒絕第 5 次：滿版警告，之後只能選一個（拒絕鍵收起來）
    // （按鈕的 CSS 會蓋過 hidden，所以直接拿掉，之後的每個優惠都只剩「要」）
    if ((st.decN || 0) >= 5 && $('#dec')) $('#dec').remove();
    // 拒絕滿 5 次：游標計時只在換到新的優惠畫面時重來（每 4 秒的同步重畫不會把它一直往後延）
    const ak = st.secret === true ? 'secret' : `${o.offerKey}|${o.phase}|${o.round}`;
    if ((st.decN || 0) >= 5) { if (st.autoKey !== ak) { st.autoKey = ak; setTimeout(() => autoPick(m, send), 0); } } else clearTimeout(st.timers.auto);
    if ($('#dec')) $('#dec').onclick = () => { st.decN = (st.decN || 0) + 1; if (st.decN === 5) return mustPick(() => { clearInterval(st.timers.tick); st.secret = true; renderOffers(sc); }); send('decline'); };
    if (o.phase === 'form' && st.secret !== true) {
      const kb = document.createElement('div'); kb.className = 'okb'; kb.setAttribute('role', 'group');
      kb.innerHTML = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map((r, i) => `<div>${[...r].map((c) => `<button type="button" data-c="${c}">${c}</button>`).join('')}${i === 3 ? `<button type="button" class="del" data-c="del">${b2('刪除', 'Delete')}</button>` : ''}</div>`).join('');
      $('.form', m).after(kb);
      let fld = $('#f0', m);
      $$('.form input', m).forEach((x) => x.addEventListener('focus', () => { fld = x; }));
      $$('button', kb).forEach((b) => (b.onclick = () => { const c = b.dataset.c; fld.value = c === 'del' ? fld.value.slice(0, -1) : fld.value + c; fld.dispatchEvent(new Event('input', { bubbles: true })); }));
    }
    if (o.phase === 'form' && st.secret !== true) {
      // 真的打進字才攔截（點欄位、還沒輸入都不跳警示）：只看有沒有字，內容立刻清掉，不保存、不送出
      const ins = $$('.form input', m);
      const typed = () => ins.some((x) => x.value !== '');
      const intercept = (e) => { if (e.isComposing || !typed()) return; ins.forEach((x) => (x.value = '')); send('input'); };
      ins.forEach((inp) => { inp.addEventListener('input', intercept); inp.addEventListener('compositionend', intercept); });
      $('#fsub').onclick = () => { if (typed()) intercept({}); else if (!touch()) $('#f0').focus(); };
      if (!touch()) $('#f0').focus();
    }
    if (o.deadline && st.secret !== true) {
      const total = (o.phase === 'retry' ? 5 : 10) * 1000;
      const ring = $('#ring');
      const tick = () => {
        const left = Math.max(0, o.deadline - now());
        ring.style.transform = `scaleX(${left / total})`;
        $('#secs').textContent = Math.ceil(left / 1000);
        if (left <= 0) { clearInterval(st.timers.tick); if ((st.decN || 0) < 5) send('timeout'); } // 拒絕滿 5 次後，倒數到 0 也不放行，只能按「要」
      };
      tick(); st.timers.tick = setInterval(tick, 100);
    }
  }

  // 拒絕 5 次：滿版、震懾，副本商行的口吻
  function mustPick(then) {
    const w = document.createElement('div'); w.className = 'must'; w.setAttribute('role', 'alertdialog');
    w.innerHTML = `<div class="must-in"><p class="m1">${b2('五次了。', 'Five times.')}</p><p class="m2">${b2('本店的優惠，沒有人能全部拒絕。', 'No one walks past every offer in this store.')}</p><p class="m3">${b2('選不出來？本店幫您選。', 'Can’t decide? We’ll choose for you.')}</p></div>`;
    document.body.append(w);
    // 不用按：約 2.8 秒後自己收起，直接跳出下一個優惠（沒有「不要」可按）
    let gone = false;
    const close = () => { if (gone) return; gone = true; w.remove(); if ($('#dec')) $('#dec').remove(); if (then) then(); };
    setTimeout(close, reduce ? 1500 : 4000); w.onclick = close; // 警告停久一點
  }

  // 拒絕滿 5 次後：客人遲遲不按，副本商行的游標自己移過去幫他按「要」
  function autoPick(m, send) {
    clearTimeout(st.timers.auto);
    st.timers.auto = setTimeout(() => {
      const form = $('#f0', m), tgt = form || $('#acc', m);
      if (!tgt || !tgt.isConnected || m.hidden) return;
      const r = tgt.getBoundingClientRect();
      const cur = document.createElement('div'); cur.className = 'ccur slow'; cur.setAttribute('aria-hidden', 'true');
      cur.innerHTML = `<svg viewBox="0 0 60 80"><path d="M4 4V68L21 53L32 78L44 73L33 49H56Z" fill="#00D200" stroke="#000" stroke-width="4" stroke-linejoin="round"/></svg><span>${form ? b2('本店幫您填', 'We’ll fill it in for you') : b2('本店幫您按', 'We’ll tap it for you')}</span>`;
      cur.style.left = `${innerWidth * 0.82}px`; cur.style.top = `${innerHeight * 0.9}px`;
      document.body.append(cur);
      const x = r.left + r.width * 0.55, y = r.top + r.height * 0.55;
      requestAnimationFrame(() => requestAnimationFrame(() => { cur.style.left = `${x}px`; cur.style.top = `${y}px`; }));
      setTimeout(() => {
        const now = () => (tgt.isConnected ? tgt : (form ? $('#f0', m) : $('#acc', m)));
        const t1 = now(); if (!t1) return cur.remove();
        cur.classList.add('press'); t1.classList.add('ccur-hit');
        setTimeout(() => {
          cur.remove();
          const t2 = now(); if (!t2) return;
          if (form) { t2.value = 'A'; t2.dispatchEvent(new Event('input', { bubbles: true })); } else t2.click();
        }, 700);
      }, reduce ? 300 : 1800);
    }, reduce ? 1500 : 2500); // 優惠先讓人看清楚 2.5 秒，游標再慢慢移過去（1.8 秒），按下停 0.7 秒
  }

  // 10 優惠反問 → 日常情境 → 風險 → 研究與案例（有查證內容才顯示）
  function renderLearn(sc) {
    $('#modal').hidden = true;
    const o = st.sv.offer;
    const lang = CC.getLang();
    const c = window.__cfg.offers[o.accepted][lang].learn;
    const com = window.__cfg.offers.__common?.[lang] || window.__cfg.common?.[lang];
    const ce = window.__cfg.offers[o.accepted].en.learn, me = window.__cfg.offers.__common?.en || window.__cfg.common?.en;
    const cases = [...(c.cases || []), ...((com && com.cases) || [])];
    const slides = [];
    slides.push(`${Man.kv('stop-man')}<p class="q">${b2(c.question, ce.question)}</p>${o.accepted === 'free' && c.intercept ? `<p class="s muted" style="margin-top:28px">${b2(c.intercept, ce.intercept)}</p>` : ''}`);
    // 為了 5 分鐘內走完：日常情境頁拿掉，本店小訣竅併到反問頁
    slides[0] += `<p class="s" style="margin-top:32px">${b2(c.scenario, ce.scenario)}</p>`;
    // 隱藏優惠（拒絕 5 次後本店幫您按的那一個）：不跳警示，直接是「加入成功」，用它自己的說法
    if (st.secret === 'done') slides[0] = `${Man.kv('cheer')}<p class="q">授權成功！<br>您接下來一年的個資，都會被我們拿來盈利。<small class="en" lang="en">Authorized! For the next year, your personal data is ours to profit from.</small></p><p class="s" style="margin-top:32px">數位足跡分成「主動足跡」與「被動足跡」，<br>有時無需您自己同意，資料也會悄悄流出去。<small class="en" lang="en">Digital footprints come in two kinds: active and passive. Sometimes your data slips out without your consent.</small></p>`;
    if (com && false) { // 為了 4 分半內走完：解說頁 2 頁減成 1 頁（拿掉「副本熱門用途」）
      slides.push(`<p class="lbl">${b2(com.riskTitle, me.riskTitle)}</p><div class="risks one" id="risks">${com.risks.map(([a, b], n) => `<div>${Man.kv('risk-man')}<b>${b2(a, me.risks[n][0])}</b><span>${b2(b, me.risks[n][1])}</span></div>`).join('')}</div>
        <p class="muted" style="margin-top:24px">${b2(com.riskNote, me.riskNote)}</p>`);
    }
    if (cases.length) slides.push(`<p class="lbl">${tb('k.learn.cases')}</p><div class="cases">${cases.map((x) => `<div class="case"><h3>${esc(x.title)}</h3><p>${esc(x.body)}</p><small>${esc(x.source || '')}</small></div>`).join('')}</div>`);
    const i = Math.min(st.learnIdx, slides.length - 1);
    const last = i === slides.length - 1;
    field('k');
    sc.innerHTML = `<section class="learn"><div class="slide">${slides[i]}</div>
      <div class="nav"><div class="dots">${slides.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
      <button class="btn wide" id="next" type="button">${tb(last ? 'k.learn.go' : 'k.learn.next')}</button></div></section>`;
    sc.scrollTop = 0;
    // 第一頁（反問）出現時：全螢幕警示彈出——綠黑閃爍、警示三角重擊、警示膠帶橫掃，接著反問文字震動彈入
    const akey = `${CC.store.get(SID) || ''}|${o.accepted}|${o.round ?? ''}`;
    if (i === 0 && st.alarmKey !== akey && st.secret !== 'done') {
      st.alarmKey = akey;
      const L = $('.learn', sc); L.classList.add('alarmed');
      // 警示三角形：設計師提供的版本（綠底、白色內框、白色驚嘆號）
      const tri = '<svg viewBox="976 302 179 164" aria-hidden="true"><path fill="#00D200" d="M1057.9,316.23l-71.57,123.96c-4.57,7.92,1.14,17.81,10.28,17.81h143.14c9.14,0,14.86-9.89,10.29-17.81l-71.57-123.96C1073.9,308.31,1062.47,308.31,1057.9,316.23Z"/><path fill="none" stroke="#fff" stroke-width="4" stroke-miterlimit="10" d="M1063.52,322.46l-67.4,118.37c-2.04,3.57.55,8.02,4.66,8.02h134.81c4.11,0,6.69-4.45,4.66-8.02l-67.4-118.37C1070.79,318.84,1065.58,318.84,1063.52,322.46Z"/><path fill="#fff" d="M1068.16,436.82q-4.28,0-7.17-2.76t-2.9-6.68,2.92-6.67,7.15-2.71,7.17,2.71,2.95,6.67-2.93,6.68T1068.16,436.82ZM1061.74,411.79l-2.29-51.16h17.47l-2.35,51.16H1061.74Z"/></svg>';
      const al = document.createElement('div');
      al.className = 'alarm'; al.setAttribute('aria-hidden', 'true');
      al.innerHTML = `<div class="al-flash"></div><div class="al-in">${tri}</div>`;
      document.body.append(al);
      setTimeout(() => al.remove(), reduce ? 600 : 2100);
    }
    // 副本熱門用途：一次只出現一張，自動換下一張（約 2.4 秒），停在最後一張
    const rk = $('#risks', sc);
    if (rk) {
      const cards = [...rk.children]; let j = 0;
      const show = () => cards.forEach((c, n) => c.classList.toggle('on', n === j));
      rk.insertAdjacentHTML('afterend', `<p class="rk-n" id="rkn" aria-hidden="true">${cards.map((_, n) => `<i class="${n === 0 ? 'on' : ''}"></i>`).join('')}</p>`);
      const dots = () => $$('#rkn i', sc).forEach((d, n) => d.classList.toggle('on', n === j));
      show(); clearInterval(st.timers.tick);
      st.timers.tick = setInterval(() => { if (!rk.isConnected) return clearInterval(st.timers.tick); j = (j + 1) % cards.length; show(); dots(); }, reduce ? 1200 : 2400); // 輪播：一張一張循環
    }
    $('#next').onclick = () => { if (!last) { st.learnIdx++; return renderLearn(sc); } act(async () => { st.learnIdx = 0; accept(await sapi('POST', '/learn-done')); }); };
  }

  // 11 結帳：傳單五元券（空白／0／1／2）→ 驚喜優惠、紙券、新客招待 → 實付 0
  const VOUCHER = 5;
  const parseV = (v) => { const x = String(v ?? '').trim(); if (x === '') return 0; return /^[0-2]$/.test(x) ? Number(x) : null; };
  function priceView(offer, n) { // 僅供畫面即時顯示；金額以伺服器結帳結果為準
    const disc = { friend: 50, code: 100, lottery: 0, free: 199 }[offer];
    const used = offer === 'free' ? 0 : n;
    const vd = Math.min(used * VOUCHER, 199 - disc);
    return { list: 199, offer, offerDiscount: disc, voucherUsed: used, voucherDiscount: vd, newCustomerTreat: Math.max(0, 199 - disc - vd), paid: 0 };
  }
  function renderCheckout(sc) {
    const p = st.sv.product; const offer = st.sv.offer.accepted;
    const isFree = offer === 'free';
    // 結帳畫面寫成收據：品名、人物、數量、金額一行一行列出來
    page(sc, `<div class="narrow co-r"><h1 class="h1">${tb('k.co.title')}</h1>
      <div class="rcpt" id="sum"></div>
      <button class="btn wide" id="pay" type="button">${tb('k.co.pay')}</button><div id="payMsg" role="status" class="muted co-msg">${st.offline ? esc(t('k.offline')) : ''}</div></div>`);
    const draw = () => {
      const n = isFree ? 0 : parseV(st.voucher);
      const pr = priceView(offer, n ?? 0);
      const sd = Math.max(pr.offerDiscount, 100); // 隱藏優惠「足跡換折扣」：畫面上折 NT$100，其餘由首購招待補足（收據只印折抵總額，金額一致）
      const row = (a, b, cls = '') => `<div class="rr ${cls}"><span>${a}</span><b>${b}</b></div>`;
      $('#sum').innerHTML = `<div class="rh"><img class="rlogo" src="media/brand/logo-row-w.svg" alt="Copy Co. 副本商行"><small>${b2('消費明細', 'Receipt')}</small></div>
        <div class="ri"><div><b>${b2('個人數位足跡全套組', 'Complete Personal Digital Footprint Set')}</b><span class="rid">${esc(p.productId)}　${esc(pname(p))}　× 1</span></div><b>NT$${pr.list}</b></div>
        ${row(tb('k.co.sub'), `NT$${pr.list}`)}
        ${isFree ? row(b2('免單活動', 'Free order'), `−NT$${pr.offerDiscount}`, 'minus') : st.secret === 'done' ? row(b2('足跡換折扣', 'Footprint discount'), `−NT$${sd}`, 'minus') : row(tb('k.co.offer'), `−NT$${pr.offerDiscount}`, 'minus')}
        ${pr.voucherUsed ? row(`${esc(t('k.co.voucher'))} × ${pr.voucherUsed}`, `−NT$${pr.voucherDiscount}`, 'minus') : ''}
        ${isFree ? '' : row(tb('k.co.treat'), `−NT$${st.secret === 'done' ? Math.max(0, pr.list - sd - pr.voucherDiscount) : pr.newCustomerTreat}`, 'minus')}
        <div class="rt"><span>${tb('k.co.total')}</span><b>NT$0</b></div>
        <p class="rn">${isFree ? b2('本筆由免單活動全額折抵，本次應付 NT$0。', 'This order is fully covered by the free-order deal. You pay NT$0.') : tb('k.co.note')}</p>`;
      $('#pay').disabled = n === null || st.offline;
      $('#pay').onclick = checkout;
    };
    draw();
  }
  async function checkout() {
    const b = $('#pay'); b.disabled = true; b.innerHTML = loader('sm');
    try { st.doneSub = 'receipt'; accept(await sapi('POST', '/checkout', { flyerVouchers: st.sv.offer.accepted === 'free' ? '' : (st.voucher ?? '') })); }
    catch (e) {
      if (e.status && e.status < 500 && e.status !== 409) { b.disabled = false; return onErr(e); }
      try { const sv = await sapi('GET', ''); if (sv.transaction) return accept(sv); } catch {} // 回應遺失：以恢復鍵重取同一交易
      $('#payMsg').textContent = t('k.co.offline'); b.disabled = false; b.textContent = t('k.co.pay');
    }
  }

  // 12 結帳後：操作足跡 → 條款畫記 → 解鎖 P1／P2（同時自動列印）
  function renderDone(sc) { ({ receipt: renderPaper, summary: renderSummary, reveal: renderReveal, copy: renderCopy }[st.doneSub])(sc); }
  // 確認結帳後：收據從上方綠色出紙口由上往下一行一行印出來，實體收據機同時列印
  function renderPaper(sc) {
    field('k');
    sc.innerHTML = `<section class="pout"><i class="pslot"></i><div class="pwin" id="pwin"></div><p class="prompt" id="pst" role="status">${tb('receipt.print')}</p></section>`;
    st.paperDone = false;
    if (!st.print.started) startPrint('initial', { early: 'checkout' }); else paperState();
  }
  function paperState() {
    const win = $('#pwin'); if (!win) return;
    if (st.print.html && !win.firstChild) {
      const mm = 96 / 25.4, w = (window.CC_SITE?.paperMm || 58) * mm, h = (CCReceipt.heightMm(window.CC_SITE?.paperMm) + 4) * mm;
      const s = Math.min((win.clientHeight - 12) / h, (win.clientWidth * 0.86) / w);
      win.innerHTML = `<div class="paper" style="width:${w * s}px;height:${h * s}px"><iframe title="receipt" scrolling="no" style="width:${w}px;height:${h}px;transform:scale(${s})"></iframe></div>`;
      const f = $('iframe', win), p = $('.paper', win);
      f.onload = () => p.classList.add('go'); f.srcdoc = st.print.html;
      const end = () => { st.paperDone = true; paperState(); };
      if (reduce) end(); else p.addEventListener('animationend', end, { once: true });
    }
    const x = st.print.job?.status, bad = ['not_sent', 'paused', 'unknown'].includes(x);
    // 印完停一下下就自動換頁（不再顯示「請領取收據」與「下一步」）
    $('#pst').innerHTML = bad && st.paperDone ? tb('receipt.paused') : tb('receipt.print');
    if (st.paperDone && !bad && !st.timers.paper) st.timers.paper = setTimeout(() => { st.timers.paper = 0; if (st.doneSub === 'receipt' && $('#pwin')) { st.doneSub = 'summary'; smooth(render); } }, reduce ? 200 : 700);
  }
  // 交易完成：會員暱稱、在本店停留的時間與足跡；再依他選的生活習慣，列出真實發生過的外洩案例與研究
  const RISK = [
    ['臉書 5.33 億筆資料外洩', '2021 年 4 月，資安公司 Hudson Rock 發現 106 國、5.33 億筆臉書用戶資料被免費貼上駭客論壇，台灣約 73 萬筆，含電話、生日、居住地。白話說：手機號碼一旦連上帳號，詐騙集團就知道該打給誰、怎麼稱呼您。', 'iThome，2021',
      'Facebook: 533 million records leaked', 'In April 2021, security firm Hudson Rock found 533 million Facebook users’ records from 106 countries posted free on a hacker forum, about 730,000 from Taiwan, with phone numbers, birthdays and locations. In plain words: once your number is tied to an account, scammers know whom to call and what to call you.', 'iThome, 2021'],
    ['解除分期付款詐騙', '刑事警察局統計，「解除分期付款」曾連續多年是受害件數最多的詐騙手法：歹徒駭入電商資料庫，拿到姓名、電話、訂單與付款方式，再假冒客服來電。白話說：對方說得出您買了什麼、花多少，您很難不信。', '內政部警政署刑事警察局',
      'The “cancel your instalments” scam', 'Taiwan’s Criminal Investigation Bureau reports this was the most common scam for years: criminals break into online shops’ databases for names, phone numbers, orders and payment methods, then call posing as customer service. In plain words: when the caller knows what you bought and what you paid, it is hard not to believe them.', 'Criminal Investigation Bureau, Taiwan'],
    ['1.8 億筆外送訂單外洩', '2021 年，印度達美樂約 1.8 億筆訂單外洩，被做成可以搜尋的網站：輸入手機號碼，就看得到姓名、地址和下單位置。白話說：每一次外送，都在替陌生人記下您住哪裡、幾點在家。', 'The Next Web，2021',
      '180 million delivery orders exposed', 'In 2021, about 180 million Domino’s India orders leaked and became a searchable site: type in a phone number and see the name, address and order location. In plain words: every delivery tells a stranger where you live and when you are home.', 'The Next Web, 2021'],
    ['4 個地點，認出 95% 的人', '2013 年，美國麻省理工學院等團隊在《Scientific Reports》分析 150 萬人、15 個月的手機位置紀錄，發現只要知道 4 個時間與地點，就能認出其中 95% 的人。白話說：就算拿掉名字，您的移動路線本身就是名字。', 'Scientific Reports，2013',
      'Four places single out 95% of people', 'In 2013, a team led by MIT analysed 15 months of phone location data from 1.5 million people in Scientific Reports and found four time-and-place points enough to identify 95% of them. In plain words: remove the name, and your route still says who you are.', 'Scientific Reports, 2013'],
    ['按讚就能猜出您是誰', '2013 年，英國劍橋大學與微軟研究院在《美國國家科學院院刊》分析 5.8 萬名美國臉書用戶，只看按讚紀錄，就推測出性傾向、政治立場與種族，準確率 85% 到 95%。白話說：您沒說出口的事，按讚已經替您說了。', 'PNAS，2013',
      'Your likes give you away', 'In 2013, the University of Cambridge and Microsoft Research studied 58,000 US Facebook users in PNAS and, from Likes alone, predicted sexual orientation, political views and ethnicity with 85–95% accuracy. In plain words: what you never said out loud, your likes already did.', 'PNAS, 2013'],
    ['匿名評分，也認得出人', '2008 年，美國德州大學奧斯汀分校的研究者，把 Netflix 公開的「匿名」觀影評分和 IMDb 上的公開評分比對，就認出用戶和他們看過的片。白話說：看過哪些片就足以認出您，也洩漏您的喜好與祕密。', 'Narayanan & Shmatikov，2008',
      'Anonymous ratings, named viewers', 'In 2008, researchers at the University of Texas at Austin matched Netflix’s “anonymised” film ratings with public IMDb ratings and identified users and what they had watched. In plain words: what you watch is enough to recognise you, and it gives away your tastes and secrets.', 'Narayanan & Shmatikov, 2008'],
    ['7 億筆職場資料被兜售', '2021 年 6 月，約 7 億筆 LinkedIn 用戶資料在網路論壇兜售，含姓名、電話、職稱與工作經歷，開價 5,000 美元。白話說：您的學歷和工作經歷，是假徵才、假獵頭最好用的開場白。', 'Fortune，2021',
      '700 million work profiles for sale', 'In June 2021, about 700 million LinkedIn users’ records with names, phone numbers, job titles and work history were offered on a forum for US$5,000. In plain words: your school and work history make the perfect opening line for fake recruiters.', 'Fortune, 2021'],
    ['經期 App 把資料分給廣告平台', '2021 年，美國聯邦貿易委員會指出，經期 App Flo 曾把用戶的經期、懷孕計畫等資料，分享給 Facebook 與 Google 的分析服務。白話說：您以為只寫給自己看的身體紀錄，可能成了廣告投放的依據。', '美國聯邦貿易委員會，2021',
      'A period app shared with ad platforms', 'In 2021, the US Federal Trade Commission found that the period app Flo had shared users’ period and pregnancy data with Facebook’s and Google’s analytics. In plain words: the body records you thought were just for you may decide which ads you see.', 'US Federal Trade Commission, 2021'],
    ['ChatGPT 對話被 Google 搜到', '2025 年 7 月，有人發現用戶透過「分享連結」公開的 ChatGPT 對話，被 Google 收錄，搜得到 7 萬多則，有人的電話、住址和履歷就在裡面。OpenAI 隨後移除這項功能。白話說：您跟 AI 說的心事，按錯一個選項，全世界都看得到。', 'iThome，2025',
      'ChatGPT chats turned up on Google', 'In July 2025, people found that ChatGPT conversations opened up through share links had been indexed by Google, more than 70,000 of them, some with phone numbers, home addresses and résumés. OpenAI then removed the feature. In plain words: one wrong tick, and what you told an AI is there for anyone to read.', 'iThome, 2025'],
  ];
  const STRAVA = ['跑步路線，洩漏軍事基地', '2018 年初，有人發現運動 App Strava 公開的全球熱點圖，畫出了士兵上傳的慢跑路線，讓多處軍事基地的位置和巡邏路線曝光。白話說：您常跑的路線，會畫出您住哪裡、幾點出門。', 'WIRED，2018',
    'Running routes exposed military bases', 'In early 2018, people noticed that the global heatmap published by the fitness app Strava traced soldiers’ jogging routes, revealing military bases and patrol paths. In plain words: your usual running route maps where you live and when you leave.', 'WIRED, 2018'];
  // 每一項習慣直接對應一則案例：改習慣時，在這裡把 key 放進對應的案例
  const CASES = [
    [RISK[0], 'same_password id_photo line_login birthday_id survey autofill rentals concert_tickets fb_groups fortune'],
    [RISK[1], 'einvoice group_buy saved_card private_items cart body_size second_hand unboxing installments transfer_note'],
    [RISK[2], 'bubble_tea points coffee late_snack table_booking saved_address room_number'],
    [RISK[3], 'wifi_free location_on navigation hotel youbike live_location boarding_pass hsr check_in'],
    [RISK[4], 'cookies quiz tag_friends likes ex_stalk dating polls short_video memes'],
    [RISK[5], 'second_account incognito shop_reviews close_friends anon_posts chat_screenshots loop_song mobile_game'],
    [RISK[6], 'school_bio pdf resume clock_in calendar'],
    [RISK[7], 'app_permissions sick_note symptoms clinic smartwatch period'],
    [STRAVA, 'running_route'],
    [RISK[8], 'ai_chat ai_transcribe ai_selfie'],
  ];
  function riskPicks() {
    const all = window.__cfg.tags.tags, by = new Map();
    st.tags.forEach((k) => { const x = all.find((y) => y.key === k), c = CASES.find(([, ks]) => ks.split(' ').includes(k.replace('tag.', ''))); if (!x || !c) return; if (!by.has(c)) by.set(c, []); by.get(c).push(x); });
    return [...by.entries()].sort((a, b) => b[1].length - a[1].length).slice(0, 2).map(([c, tags]) => ({ tags, c: c[0] })); // 為了 4 分半內走完：案例 3 則減成 2 則
  }
  function renderSummary(sc) {
    const secs = fp.t0 ? Math.floor((Date.now() - fp.t0) / 1000) : (st.sv.transaction.summary?.dwellSeconds || 0);
    field('k');
    page(sc, `<div class="narrow sm"><h1 class="h1"><span class="sm-nick">${esc(st.nick || '')}</span><span class="sm-done">交易完成。<small class="en" lang="en">Purchase complete.</small></span></h1>
      <div class="sm-st"><div><span>${b2('您在本店停留', 'Time in store')}</span><b class="sm-sec"><span id="secs" style="display:inline;color:inherit;font-size:inherit;font-variant-numeric:tabular-nums">0</span><small>${b2('秒', 'seconds')}</small></b></div></div>
      <p class="sm-l">${b2('和您習慣相同的人，資料曾經這樣外流。', 'People with your habits have had their data leaked like this.')}</p>
      <div class="sm-c">${riskPicks().map(({ tags, c }) => `<div class="rk"><p class="rk-t">${b2('您選了', 'You picked')}　${tags.slice(0, 2).map((x) => `<em>${esc(CC.tagLabel(x))}</em>`).join('')}</p><h3>${b2(c[0], c[3])}</h3><p>${b2(c[1], c[4])}</p><small>${/[\u4e00-\u9fff]/.test(c[2]) ? b2(c[2], c[5]) : esc(c[5])}</small></div>`).join('')}</div>
      <p class="sm-r">副本商行溫馨提醒：<br>往後記得多加留意自己產生的數位足跡與資料去向，<nobr>別輕易把自己賣掉了。</nobr><small class="en" lang="en">A friendly reminder from Copy Co.: keep an eye on the footprints you leave and where your data goes. Don’t sell yourself so easily.</small></p><p class="sm-r sm-r2">否則，下個上架販售的，<nobr class="sm-you">就是您。</nobr><small class="en" lang="en">Otherwise, the next one on our shelves is <b>you</b>.</small></p>
      <button class="btn wide" id="go" type="button">${tb('k.done.go')}</button></div>`);
    // 停留秒數：從 0 快速數到實際秒數
    const sEl = $('#secs', sc);
    if (sEl) { if (reduce || !secs) sEl.textContent = secs; else { const t0 = performance.now(), D = Math.min(1800, 600 + secs * 4); const step = (t) => { if (!sEl.isConnected) return; const q = Math.min(1, (t - t0) / D); sEl.textContent = Math.round(secs * (1 - Math.pow(1 - q, 3))); if (q < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); } }
    $('#go').onclick = () => act(async () => { st.reveal = await sapi('GET', `/reveal?lang=${CC.getLang()}`); st.doneSub = 'reveal'; render(); });
  }
  // 收據 QR：網址帶上客人自己輸入的暱稱（只有英文字母），掃了之後查詢頁會說「哈囉，ANN！歡迎回來」
  function nickQr() {
    try {
      if (!window.qrcode || !window.CC_SITE) return '';
      const n = String(st.nick || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 16);
      const q = qrcode(0, 'M'); q.addData(`${CC_SITE.base()}/lookup.html${n ? `?n=${n}` : ''}`); q.make();
      return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
    } catch { return ''; }
  }
  function renderReveal(sc) {
    const r = st.reveal;
    // 黑色幽默：拿須知全文的正常閱讀時間，對照他實際停留的秒數
    const plain = (r.document.clauses || []).map((c) => c.title + c.segments.map((x) => x.text).join('')).join('') + (r.document.intro || '');
    const zhChars = plain.replace(/[^\u4e00-\u9fff]/g, '').length, enWords = ((CC.termsEn()?.clauses || []).map((c) => c.segments.map((x) => x.text).join(' ')).join(' ').match(/\S+/g) || []).length;
    const need = Math.max(1, Math.round(zhChars / 400)), dwell = r.summary?.dwellSeconds ?? 0;
    const read = Math.min(100, Math.round((dwell / (need * 60)) * 100));
    const speed = b2(`須知全文約 ${zhChars} 字，正常閱讀約需 ${need} 分鐘；您在交易須知停留了 ${dwell} 秒，${read >= 100 ? '時間是夠了，但本店不保證您有讀進去。' : `大約夠讀完 ${read}%。`}`,
      `The terms run about ${enWords} words, roughly ${need} min to read. You spent ${dwell} seconds on them — ${read >= 100 ? 'long enough, though we make no promise you took any of it in.' : `enough for about ${read}% of it.`}`);
    page(sc, `<div class="reveal"><aside><p class="prompt">${tb(r.promptKey)}</p><p class="rv-speed">${speed}</p>
      <div class="stack"><button class="btn wait" id="go" type="button">${tb('k.rv.go')}</button></div></aside>
      <div class="doc" id="doc">${CC.renderTerms(r.document, { fragments: r.fragments, showIds: false })}</div></div>`);
    const box = $('#doc'); const terms = $('.terms', box);
    // 可視範圍未觸及才如實指出；已觸及時詢問是否記得（不判斷實際閱讀）
    const seen = r.summary && Array.isArray(r.summary.seenClauseIds) ? new Set(r.summary.seenClauseIds) : null;
    if (seen) r.revealedClauseIds.forEach((id) => { const el = $(`[data-cid="${id}"] p`, box); if (el) el.insertAdjacentHTML('afterend', `<span class="unseen ${seen.has(id) ? 'seen' : ''}">${tb(seen.has(id) ? 'k.rv.remember' : 'k.rv.unseen')}</span>`); });
    // 條款自己從頭滑到尾（不畫重點）。客人自己滑就停手，停 4 秒後從那裡接著滑；滑到底才開始跳新聞
    const go = $('#go'), room = () => box.scrollHeight - box.clientHeight;
    const dur = Math.max(3500, Math.min(8000, room() * 2.2)); // v134 捲動加快
    let raf = 0, idleT = 0, byHand = false, newsOn = false;
    const auto = () => {
      byHand = false; const from = box.scrollTop, len = Math.max(300, dur * (room() ? 1 - from / room() : 1)); let t0 = 0;
      const step = (ts) => {
        if (!box.isConnected) return;
        if (!t0) t0 = ts;
        const k = Math.min(1, (ts - t0) / len);
        box.scrollTop = from + (room() - from) * k;
        if (k < 1) raf = requestAnimationFrame(step); else startNews();
      };
      raf = requestAnimationFrame(step);
    };
    const halt = () => { cancelAnimationFrame(raf); clearTimeout(idleT); };
    const hand = () => { if (newsOn) return; halt(); byHand = true; idleT = setTimeout(auto, 4000); };
    // 真實外洩新聞一則則彈出蓋滿畫面；全部跳完，「解鎖」按鈕才出現，再由副本商行的游標過去按
    const showGo = () => {
      if (!go.isConnected) return;
      const layer = $('.newsl'); if (layer) { layer.removeAttribute('aria-hidden'); layer.append(go); } // 移到新聞那一層的正中央，換頁時會跟著一起收掉
      go.classList.remove('wait');
      const press = () => { if (!go.isConnected) return; if ($('#ask')) { setTimeout(press, 800); return; } CCNews.cursorClick(go, `${b2('買都買了，看看您買到了哪些個資', 'You bought it already. See what personal data you got.')}`, reduce); };
      if (window.CCNews) setTimeout(press, 700);
    };
    const startNews = () => { if (newsOn || !box.isConnected) return; newsOn = true; halt(); if (window.CCNews) CCNews.run(box, reduce, { wait: 500, onDone: showGo }); else showGo(); };
    ['wheel', 'pointerdown', 'touchmove'].forEach((n) => box.addEventListener(n, hand, { passive: true }));
    box.addEventListener('scroll', () => { if (!byHand) return; hand(); if (box.scrollTop >= room() - 4) startNews(); }, { passive: true });
    idleT = setTimeout(reduce ? startNews : auto, reduce ? 4000 : 400);
    go.onclick = () => act(async () => { halt(); st.copy = await sapi('GET', '/copy'); st.doneSub = 'copy'; render(); });
  }
  // 人物頁收尾：內容滑到底之後，「再往下一次」才觸發。整頁淡出到全黑 → 停一下 → 結尾語、英文依序由下往上揭露 → 停留後自動到「感謝光臨」。
  // 觸發後自己播完；往上滑會反向回到內容底部。秒數都在 T（毫秒）
  function finale(sc) {
    const sec = $('.close-c', sc); if (!sec) return;
    const T = { cover: 450, hold: 150, reveal: 650, gap: 150, out: 300, back: 100, stay: 2000 }; // stay：文字都出現後停多久，再自動往下
    const line = $('.closing', sec), en = $('.en', line), nb = $$('.nb', line);
    const rows = [nb.length ? nb : [line], nb.length && en ? [en] : []].filter((r) => r.length);
    const under = [...sec.parentElement.children].filter((x) => x !== sec); // 頂欄不鎖，結尾時一樣能按
    let state = 0, pin = 0, atT = 0, backT = 0, g = null, last = 0, low = 0, peak = 0, touch = null, stayT = 0; // state：0 內容、1 動畫中、2 結尾
    const bottom = () => sc.scrollHeight - sc.clientHeight - sc.scrollTop <= 2;
    const settled = (now) => { if (!bottom()) { atT = 0; return false; } if (!atT) atT = now; return now - atT >= 200; };
    const cover = (from, to, delay) => sec.animate([{ opacity: from }, { opacity: to }], { duration: T.cover, delay, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both' });
    // 遮罩固定在原位，字從遮罩下緣往上滑進來（上下多留 12%，筆畫不會被切到）
    const shut = reduce ? { opacity: 0 } : { transform: 'translateY(124%)', clipPath: 'inset(-12% -5% 112% -5%)' };
    const open = reduce ? { opacity: 1 } : { transform: 'translateY(0%)', clipPath: 'inset(-12% -5% -12% -5%)' };
    const done = (list) => Promise.all(list.map((a) => a.finished));
    const lock = (on) => under.forEach((x) => x && x.toggleAttribute('inert', on));
    // 停留後自動往下；有彈窗或工作人員面板開著就先等，連線失敗每 3 秒再試一次
    const stay = (ms) => { clearTimeout(stayT); stayT = setTimeout(() => { if (!sec.isConnected || state !== 2) return; if (!busy()) finish(); stay(3000); }, ms); };
    async function enter() {
      if (state) return; state = 1; pin = sc.scrollTop;
      sec.classList.add('show'); sec.inert = true; if (sec.showPopover) sec.showPopover(); lock(true);
      const list = [cover(0, 1, 0)];
      rows.forEach((r, i) => r.forEach((el) => list.push(el.animate([shut, open], { duration: T.reveal, delay: T.cover + T.hold + i * T.gap, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' }))));
      try { await done(list); } catch { return; }
      list.forEach((a) => a.cancel()); sec.inert = false; state = 2; stay(T.stay);
    }
    async function leaveUp() {
      if (state !== 2) return; clearTimeout(stayT); state = 1; sec.inert = true;
      const list = rows.flatMap((r) => r.map((el) => el.animate([open, shut], { duration: T.out, easing: 'cubic-bezier(.7,0,.84,0)', fill: 'both' })));
      list.push(cover(1, 0, T.out + T.back));
      try { await done(list); } catch { return; }
      if (sec.hidePopover && sec.isConnected) sec.hidePopover(); sec.classList.remove('show'); lock(false);
      list.forEach((a) => a.cancel()); state = 0; atT = backT = performance.now();
    }
    const busy = () => !!$('#ask') || !$('#modal').hidden || !$('#staff').hidden; // 有彈窗開著就不觸發
    const fire = (dir) => { if (dir > 0 && state === 0 && !busy()) enter(); else if (dir < 0 && state === 2) leaveUp(); };
    // 觸控板放手後還會自己滑一段（慣性）：同一次手勢只算一次，要停一下、換方向或重新出力才算新的一次
    const onWheel = (e) => {
      const now = performance.now(), d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1), a = Math.abs(d), dir = Math.sign(d);
      if (state && e.cancelable) e.preventDefault();
      if (!a) return;
      const ready = state === 0 && settled(now);
      if (!g || now - last > 180 || dir !== g.dir || a > low * 1.6 + 6) { g = { dir, at: now, sum: 0, ok: (state === 0 && dir > 0 && ready) || (state === 2 && dir < 0) }; low = a; }
      low = Math.min(low, a); last = now; g.sum += a; g.max = Math.max(g.max || 0, a);
      peak = ready ? Math.max(peak, a) : 0;
      if (ready && dir > 0 && now - atT > 450 && a >= 40 && a >= peak * 0.9) g.ok = true; // 一般滾輪連續轉不停也能進
      if (state === 0 && backT && g.at < backT && (now - backT < 500 || a < g.max * 0.8) && e.cancelable) e.preventDefault(); // 剛回來：剩下的慣性不帶動內容
      if (g.ok && g.sum >= 12) { g.ok = false; fire(dir); }
    };
    const onTouch = (e) => {
      if (e.type === 'touchstart') { touch = e.touches.length === 1 ? { y: e.touches[0].clientY, s: state, ok: state === 2 || (state === 0 && settled(performance.now())) } : null; return; }
      if (state && e.cancelable) e.preventDefault();
      if (!touch || !touch.ok || touch.s !== state) return;
      const dy = touch.y - e.touches[0].clientY; if (Math.abs(dy) > 48) { touch.ok = false; fire(Math.sign(dy)); }
    };
    const onKey = (e) => {
      const dir = ['ArrowDown', 'PageDown', 'End', ' '].includes(e.key) ? 1 : ['ArrowUp', 'PageUp', 'Home'].includes(e.key) ? -1 : 0;
      if (!dir || (e.key === ' ' && e.target.closest?.('button,a,input,summary'))) return;
      if (state) e.preventDefault();
      if (!e.repeat && (state === 2 || (state === 0 && settled(performance.now())))) fire(dir);
    };
    const onScroll = () => { if (state) { if (Math.abs(sc.scrollTop - pin) > 1) sc.scrollTo({ top: pin, behavior: 'instant' }); } else settled(performance.now()); };
    const opt = { capture: true, passive: false }, evs = [['wheel', onWheel], ['touchstart', onTouch], ['touchmove', onTouch], ['keydown', onKey]];
    evs.forEach(([n, f]) => addEventListener(n, f, opt)); sc.addEventListener('scroll', onScroll, { passive: true });
    // 換到別的畫面時全部收乾淨
    const mo = new MutationObserver(() => { if (sec.isConnected) return; mo.disconnect(); clearTimeout(stayT); evs.forEach(([n, f]) => removeEventListener(n, f, opt)); sc.removeEventListener('scroll', onScroll); lock(false); });
    mo.observe(sc, { childList: true });
  }
  function renderCopy(sc) {
    const c = st.copy;
    if (!st.print.started) startPrint(); // 解鎖後自動列印收據
    page(sc, `<div class="dossier"><div>${c.fullPage ? '' : `<div class="muted">${esc(c.productId)}${c.copyNo ? `　${esc(c.copyNo)}` : ''}</div>
      <h1 class="h1" style="margin-top:6px">${esc(pname(c))}</h1>`}
      ${CCDossier.has(c.productId) ? '<div class="dsw" id="ds"></div>' : c.fullPage ? CC.fullCopy(c, { dark: true }) : CC.copySections(c)}
      <section class="close-c" popover="manual"><div class="fin"><p class="closing">${tb('brand.closing').replace(/^([^<]*?，)([^<]*?。)/, '<span class="nb">$1</span><span class="nb">$2</span>')}</p></div></section></div></div>`);
    if ($('#ds')) CCDossier.mount($('#ds'), c.productId);
    finale(sc);
    receiptCard();
  }

  // ---------- 列印 ----------
  function printer() {
    const mode = st.sv?.printMode || 'mock';
    if (window.CC_SITE?.printing()) return CCPrint.BrowserPrinter(); // 展場收據機
    if (mode === 'qz') return CCPrint.QzPrinter({ terminalKey, printerName: st.print.qzPrinter });
    if (mode === 'manual') return CCPrint.ManualPrinter();
    return CCPrint.MockPrinter(() => st.mockBranch, () => receiptCard());
  }
  async function startPrint(kind = 'initial', extra = {}) {
    st.print.started = true; st.print.phase = 'prepare'; receiptCard();
    try {
      const info = await sapi('GET', '/print');
      const dr = await sapi('GET', '/digital-receipt');
      st.print.html = CCReceipt.html({ ...st.sv.transaction, qrSvg: nickQr() || dr.qrSvg, name: st.nick }, { paperMm: window.CC_SITE?.paperMm }); st.print.job = info.job; st.print.qzPrinter = info.qzPrinter;
      if (kind === 'initial' && info.job.attempts.length) { st.print.phase = null; return receiptCard(); }
      const a = await sapi('POST', '/print/attempts', { kind, ...extra });
      st.print.job = a.job; st.print.phase = null; receiptCard();
      printer().print({ html: st.print.html, jobRef: `CC-${st.sv.transaction.customerNumber}-${a.attemptId}` }, async (status, errorClass) => {
        try { st.print.job = (await sapi('POST', `/print/attempts/${a.attemptId}`, { status, errorClass })).job; } catch (e) { console.warn(e); }
        receiptCard();
      });
    } catch (e) { st.print.phase = null; onErr(e); }
  }
  const STATUS = {
    prepare: ['s-busy', 'receipt.prepare'], pending: ['s-busy', 'receipt.prepare'], submitting: ['s-busy', 'receipt.print'], sent: ['s-busy', 'receipt.sent'],
    confirmed: ['s-ok', 'receipt.collect'], paused: ['s-bad', 'receipt.paused'], not_sent: ['s-bad', 'receipt.paused'], unknown: ['s-bad', 'print.waitStaff'], staff_handover: ['', 'staff.assistance'],
  };
  const resolved = () => ['confirmed', 'staff_handover'].includes(st.print.job?.status);
  function receiptCard() {
    paperState();
    const el = $('#rcard'); if (!el) return;
    const s = st.print.phase === 'prepare' ? 'prepare' : st.print.job?.status || 'pending';
    const [cls, key] = STATUS[s] || STATUS.pending;
    const showSlip = st.sv?.printMode === 'mock' && st.print.html && ['sent', 'confirmed', 'paused', 'unknown'].includes(s);
    el.innerHTML = `<div class="rstate ${cls}"><span class="dot"></span><span>${tb(key)}</span></div>
      ${['paused', 'unknown'].includes(s) ? `<p class="err">${esc(t('staff.assistance'))}</p>` : ''}
      ${showSlip ? `<div class="slip"><iframe title="receipt" id="slip"></iframe></div>` : ''}
      ${s === 'not_sent' ? `<button class="btn ghost" id="rRetry" type="button">${esc(t('k.retry'))}</button>` : ''}
      <button class="btn ghost" id="rDigital" type="button">${tb('receipt.digital')}</button>
      <button class="btn" id="rFinish" type="button" ${resolved() ? '' : 'disabled'}>${tb('k.rc.finish')}</button>`;
    if (showSlip) $('#slip').srcdoc = st.print.html;
    if ($('#rRetry')) $('#rRetry').onclick = () => startPrint('retry');
    $('#rDigital').onclick = digital;
    $('#rFinish').onclick = finish;
  }
  async function digital() {
    try {
      const d = await sapi('GET', '/digital-receipt');
      const m = $('#modal'); m.hidden = false;
      m.innerHTML = `<div class="sheet"><h2>${tb('receipt.digital')}</h2>
        <div class="qr">${nickQr() || d.qrSvg}</div>
        <p class="code" data-code>${esc(window.CC_SITE?.serial && st.sv?.transaction?.productId ? CC_SITE.serial(st.sv.transaction.productId, `${st.sv.transaction.completedAt}|${CCReceipt.serialOf(d.customerNumber)}`) : CCReceipt.serialOf(d.customerNumber))}</p>
        <div class="acts"><button class="btn" type="button" id="close">${tb('common.back')}</button></div></div>`;
      $('#close').onclick = () => { m.hidden = true; m.innerHTML = ''; };
    } catch (e) { onErr(e); }
  }
  function finish() { act(async () => { try { ended(await sapi('POST', '/finish')); } catch (e) { if (e.message === 'print_unresolved') lock(); else throw e; } }); }

  // ---------- 離開、結束、重置 ----------
  async function leave() {
    if (st.sv?.transaction && !st.print.started) { st.copy = st.copy || (await sapi('GET', '/copy').catch(() => null)); startPrint('initial', { early: 'exit' }); st.doneSub = st.copy ? 'copy' : 'summary'; return render(); }
    if (st.sv?.transaction && !resolved()) return lock();
    $('#modal').hidden = true;
    await act(async () => ended(await sapi('POST', '/exit')));
  }
  // 換頁時柔和交疊：完成體驗 → 感謝光臨 → 首頁（不支援的瀏覽器直接換頁）
  function smooth(draw) {
    if (reduce || !document.startViewTransition) return draw();
    const v = document.startViewTransition(draw);
    [v.ready, v.finished, v.updateCallbackDone].forEach((x) => x.catch(() => {}));
  }
  function ended(sv) {
    if (st.sub === 'idle') return; // 已經跳走重來
    st.sv = sv;
    const job = sv.printJob || st.print.job;
    if (sv.transaction && job && !['confirmed', 'staff_handover'].includes(job.status)) { st.print.job = job; return lock(); }
    st.sub = 'ended'; st.view = 'shop'; smooth(render);
    clearTimeout(st.timers.end); st.timers.end = setTimeout(reset, 7000);
  }
  // 不再停在「請洽工作人員」頁：收據狀態不明時也直接到感謝光臨，幾秒後回首頁
  function lock() { $('#modal').hidden = true; st.sub = 'ended'; st.view = 'shop'; smooth(render); clearTimeout(st.timers.end); st.timers.end = setTimeout(reset, 7000); }
  function renderLock(sc) {
    sc.innerHTML = `<section class="dark"><div><p class="slogan">${esc(t('finish.waitReceipt'))}</p><div class="mark m2">${esc(t('staff.assistance'))}</div>
      <div class="start"><button class="btn" id="open" type="button">${esc(t('staff.title'))}</button></div></div></section>`;
    $('#open').onclick = openStaff;
  }
  function renderEnd(sc) {
    $('#modal').hidden = true;
    sc.innerHTML = `<section class="dark bye bye-c">${Man.crowd(9, 3, { skip: 13 })}<div class="mark">${tb('k.end.title').replace('，', '，<br>')}</div><p class="slogan">${tb('k.end.sub')}</p></section>`;
  }
  // 清掉目前這位客人的進度（不重畫）；view 有給就留在那一頁
  function wipe(view) {
    ss.del(); Object.values(st.timers).forEach((x) => { clearTimeout(x); clearInterval(x); });
    st = { ...fresh(), mockBranch: st.mockBranch, offline: st.offline }; fp.t0 = 0; fp.n = 0; { const fb = $('#fpBar'); if (fb) fb.hidden = true; document.body.classList.remove('fp-on'); }
    if (view) st.view = view;
    $$('.simscan').forEach((x) => x.remove()); $('#modal').hidden = true; $('#modal').innerHTML = '';
  }
  function reset() { wipe(); CC.setLang('zh-TW', false); smooth(render); }

  // ---------- 無操作與心跳 ----------
  let lastInput = Date.now(), lastPing = 0;
  ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach((ev) => document.addEventListener(ev, () => {
    lastInput = Date.now();
    if (st.sub === 'session' && Date.now() - lastPing > 15000) { lastPing = Date.now(); sapi('POST', '/ping').then((v) => { st.offset = v.serverNow - Date.now(); }).catch(onErr); }
  }, { capture: true, passive: true }));
  setInterval(async () => {
    if (st.sub !== 'session' || st.busy) return; // 動作進行中（如優惠成功提示）不打斷
    if (st.sv.timing.idleResetSeconds > 0 && Date.now() - lastInput >= st.sv.timing.idleResetSeconds * 1000) {
      if (st.sv.transaction && !st.print.started) startPrint('initial', { early: 'idle' });
      if (st.sv.transaction && !resolved()) return lock();
      return reset();
    }
    const s0 = st;
    try {
      const sv = await sapi('GET', '');
      if (st !== s0) return; // 這期間已經換一位客人或重來
      if (sv.status === 'ended') ended(sv);
      else if (sv.stage !== st.sv.stage || (sv.offer && st.sv.offer && (sv.offer.round !== st.sv.offer.round || sv.offer.phase !== st.sv.offer.phase))) accept(sv);
    } catch (e) { onErr(e); }
  }, 4000);

  // ---------- 網路：斷線時暫停新交易 ----------
  async function checkNet() {
    const ok = await fetch('/api/kiosk/health', { cache: 'no-store', headers: { 'X-Terminal-Key': terminalKey() } }).then((r) => r.ok).catch(() => false);
    if (ok === !st.offline) return;
    st.offline = !ok;
    if (st.sub === 'idle' || st.sv?.stage === 'confirm') render();
  }
  setInterval(checkNet, 5000);

  // ---------- 工作人員 ----------
  async function pinOk() {
    if (st.pin && Date.now() - st.pinAt < 120000) return st.pin;
    const pin = prompt(t('staff.pin')); if (!pin) return null;
    try { await api('POST', '/api/kiosk/staff/check', { pin }); st.pin = pin; st.pinAt = Date.now(); return pin; } catch { toast('PIN ✗'); return null; }
  }
  async function openStaff() {
    const pin = await pinOk(); if (!pin) return;
    const panel = $('#staff'); panel.hidden = false;
    const health = await printer().health().catch((e) => ({ error: String(e) }));
    const hasTx = !!st.sv?.transaction; const stage = st.sv?.stage;
    const prods = await api('GET', '/api/kiosk/products').catch(() => []);
    panel.innerHTML = `<div class="panel"><h2>${esc(t('staff.title'))}</h2><p class="mono">${esc(st.sv?.printMode || '')}｜${esc(JSON.stringify(health))}${st.sv?.isTest ? '｜TEST' : ''}</p>
      ${stage === 'scan' && st.sub === 'session' ? `<div class="grp"><b>${esc(t('kiosk.scan.staff'))}</b><input id="mBar" placeholder="${esc(t('staff.manualBarcode'))}" inputmode="numeric" maxlength="20" style="width:300px"> <button class="btn" id="mBarGo" type="button">${esc(t('staff.submit'))}</button><br>
        <select id="mPick">${prods.map((p) => `<option>${p.productId}</option>`).join('')}</select> <button class="btn" id="mPickGo" type="button">${esc(t('staff.pickProduct'))}</button></div>` : ''}
      ${hasTx && !st.print.started ? `<div class="grp"><button class="btn" id="sEarly" type="button">${esc(t('staff.earlyPrint'))}</button></div>` : ''}
      ${hasTx && st.print.started ? `<div class="grp"><b>${esc(st.print.job?.status || '')}</b><button class="btn" id="sConfirm" type="button">${esc(t('staff.confirmPaper'))}</button>
        <label><input type="checkbox" id="sTray"> ${esc(t('staff.checkTray'))}</label> <button class="btn ghost" id="sReprint" type="button">${esc(t('receipt.reprint'))}</button>
        <button class="btn ghost" id="sHand" type="button">${esc(t('staff.handover'))}</button></div>` : ''}
      <div class="grp"><b>${esc(t('staff.printerBranch'))}</b><select id="sBranch">${['normal', 'paper', 'unknown', 'offline'].map((b) => `<option value="${b}" ${b === st.mockBranch ? 'selected' : ''}>${esc(t('print.' + b))}</option>`).join('')}</select>
        <button class="btn ghost" id="sTest" type="button">${esc(t('k.staff.testPrint'))}</button>
</div>
      <div class="grp"><button class="btn" id="sReset" type="button">${esc(t('staff.reset'))}</button><button class="btn ghost" id="sClose" type="button">${tb('common.back')}</button></div></div>`;
    const close = () => { panel.hidden = true; panel.innerHTML = ''; focusSink(); };
    const after = () => { if (st.sub === 'lock') { if (st.sv.status === 'ended') return ended({ ...st.sv, printJob: st.print.job }); st.sub = 'session'; } render(); };
    $('#sClose').onclick = close;
    $('#sBranch').onchange = (e) => { st.mockBranch = e.target.value; CC.store.set('cc.mockBranch', st.mockBranch); };
    $('#sTest').onclick = () => printer().print({ html: `<html><body style="font:12px sans-serif;width:48mm;margin:0">Copy Co. TEST PRINT<br>${new Date().toLocaleString()}<br>48mm ────────────</body></html>`, jobRef: 'TEST' }, (s) => toast(`TEST ${s}`));
    if ($('#mBarGo')) $('#mBarGo').onclick = () => { const v = $('#mBar').value.trim(); close(); onScan(v); };
    if ($('#mPickGo')) $('#mPickGo').onclick = () => act(async () => { const sv = await sapi('POST', '/staff-pick', { pin, productId: $('#mPick').value }); close(); accept(sv); });
    if ($('#sEarly')) $('#sEarly').onclick = () => { close(); startPrint('initial', { early: 'staff', pin }); render(); };
    if ($('#sConfirm')) $('#sConfirm').onclick = () => act(async () => { st.print.job = (await sapi('POST', '/print/staff-confirm', { pin })).job; close(); after(); });
    if ($('#sHand')) $('#sHand').onclick = () => act(async () => { st.print.job = (await sapi('POST', '/print/handover', { pin })).job; close(); after(); });
    if ($('#sReprint')) $('#sReprint').onclick = () => { if (!$('#sTray').checked) return toast(t('staff.checkTray')); close(); startPrint('reprint', { pin, trayChecked: true }); };
    $('#sReset').onclick = () => act(async () => { if (st.sv) await sapi('POST', '/staff-reset', { pin }).catch(() => {}); close(); reset(); });
  }
  $('#staffBtn').onclick = openStaff;

  // ---------- 啟動：恢復鍵 ----------
  (async () => {
    window.__cfg = await CC.load();
    const exists = (u) => fetch(u, { method: 'HEAD' }).then((r) => r.ok).catch(() => false);
    window.__logo = { w: await exists('media/brand/logo-w.svg'), k: await exists('media/brand/logo-k.svg') };
    CC.setLang('zh-TW', false);
    const sid = ss.get();
    if (sid) {
      try {
        const sv = await api('GET', `/api/kiosk/s/${sid}`);
        st.sub = 'session';
        if (sv.printJob) { st.print.started = sv.printJob.attempts.length > 0; st.print.job = sv.printJob; }
        if (sv.status === 'ended') return ended(sv);
        if (sv.stage === 'done' && st.print.started) {
          // 已送印：回到人物副本與收據，不重印
          st.sv = sv;
          st.copy = await sapi('GET', '/copy').catch(() => null);
          if (st.copy) { st.doneSub = 'copy'; st.print.html = (await sapi('GET', '/print').catch(() => ({}))).receiptHtml; }
        }
        return accept(sv);
      } catch { ss.del(); }
    }
    render();
  })();
})();
