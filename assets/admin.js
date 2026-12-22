// 後台：管理員驗證後提供聚合統計、匯出、交易（不含序號）、商品發布、列印工作、條碼打樣
(() => {
  const main = document.getElementById('main');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const api = async (m, p, b) => {
    const r = await fetch(p, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined, credentials: 'same-origin' });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.error || r.status); e.status = r.status; e.body = j; throw e; }
    return j;
  };
  const fmt = (ms) => (ms ? new Intl.DateTimeFormat('zh-TW', { timeZone: 'Asia/Taipei', dateStyle: 'short', timeStyle: 'medium' }).format(new Date(ms)) : '');
  let includeTest = false;

  function login(msg) {
    main.innerHTML = `<h1>後台登入</h1>${msg ? `<div class="warn">${esc(msg)}</div>` : ''}
      <form id="lf" style="display:grid;gap:10px;max-width:360px"><input id="un" class="code" style="font-size:18px;letter-spacing:0" placeholder="帳號" autocomplete="username" required><input type="password" id="pw" class="code" style="font-size:18px;letter-spacing:0" placeholder="密碼" autocomplete="current-password" required><button class="btn">登入</button></form>`;
    document.getElementById('lf').onsubmit = async (e) => {
      e.preventDefault();
      try { await api('POST', '/api/admin/login', { username: document.getElementById('un').value, password: document.getElementById('pw').value }); load(); } catch (err) { login(err.status === 429 ? '嘗試次數過多，請 15 分鐘後再試' : '密碼錯誤'); }
    };
  }

  async function load() {
    let stats, txs, prods;
    try {
      [stats, txs, prods] = await Promise.all([api('GET', `/api/admin/stats?includeTest=${includeTest ? 1 : 0}`), api('GET', '/api/admin/transactions'), api('GET', '/api/admin/products')]);
    } catch (e) { if (e.status === 401) return login(); throw e; }
    const unresolved = txs.filter((t) => t.printJob && !['confirmed', 'staff_handover'].includes(t.printJob.status));
    const av = stats.averages;
    main.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><h1>營運後台</h1><button class="btn ghost" id="logout" type="button">登出</button></div>
      <p><label><input type="checkbox" id="inc" ${includeTest ? 'checked' : ''}> 包含測試資料</label>
      ｜<a href="/api/admin/export.csv?includeTest=${includeTest ? 1 : 0}">匯出聚合 CSV</a>
      ｜<button class="btn ghost" id="purge" style="min-height:32px;padding:4px 10px">清除測試資料</button></p>
      <h2>每日人次（Asia/Taipei）</h2>
      <table class="t"><tr><th>日期</th><th class="num">開始體驗</th><th class="num">交易成立</th><th class="num">完整體驗結束</th><th class="num">退出／逾時</th><th class="num">優惠拒絕輪</th><th class="num">優惠逾時輪</th><th class="num">手機查詢（成功／失敗）</th></tr>
      ${stats.daily.map((d) => `<tr><td>${d.date}</td><td class="num">${d.started}</td><td class="num">${d.transactions}</td><td class="num">${d.completed}</td><td class="num">${d.exitOrTimeout}</td><td class="num">${d.offerDeclineRounds}</td><td class="num">${d.offerTimeoutRounds}</td><td class="num">${d.lookupOk}／${d.lookupFail}</td></tr>`).join('') || '<tr><td colspan="8">尚無資料</td></tr>'}</table>
      <h2>平均值（標明分母）</h2>
      <table class="t">${Object.entries(av).map(([k, v]) => `<tr><td>${esc(k)}</td><td class="num">${v.value ?? '—'}</td><td>分母 ${v.denominator}（${esc(v.denominatorLabel)}）</td></tr>`).join('')}
      <tr><td>有拒絕或逾時的 session</td><td class="num">${stats.totals.sessionsWithDeclineOrTimeout}</td><td></td></tr>
      <tr><td>傳單五元券：實際使用張數</td><td class="num">${stats.totals.flyerVouchers.used}</td><td>折抵 NT$${stats.totals.flyerVouchers.discount}，使用交易 ${stats.totals.flyerVouchers.transactionsUsing} 筆</td></tr></table>
      <h2>未完成列印工作（${unresolved.length}）</h2>
      <table class="t"><tr><th>顧客編號</th><th>商品</th><th>狀態</th><th>錯誤</th><th>嘗試</th></tr>
      ${unresolved.map((t) => `<tr><td class="mono">${t.customerNumber}</td><td>${t.productId}</td><td>${t.printJob.status}</td><td>${esc(t.printJob.errorClass || '')}</td><td>${t.printJob.attempts.map((a) => `${a.kind}:${a.status}`).join(', ')}</td></tr>`).join('') || '<tr><td colspan="5">無</td></tr>'}</table>
      <h2>交易（最近 200 筆；不顯示交易序號）</h2>
      <table class="t"><tr><th>顧客編號</th><th>完成時間</th><th>商品</th><th>優惠</th><th>傳單券</th><th>實付</th><th>語言</th><th>列印</th><th>狀態</th><th></th></tr>
      ${txs.map((t) => `<tr><td class="mono">${t.customerNumber}${t.isTest ? ' <span class="pill">TEST</span>' : ''}</td><td>${fmt(t.completedAt)}</td><td>${t.productId}</td><td>${t.price.offer}</td><td class="num">${t.price.voucherUsed || 0}</td><td class="num">${t.price.paid}</td><td>${t.lang}</td><td>${t.printJob?.status || ''}</td>
        <td>${t.revokedAt ? '已撤銷' : t.purgedAt ? '已清除' : `到期 ${fmt(t.expiresAt)}`}</td><td>${t.revokedAt ? '' : `<button data-rev="${t.transactionId}" class="btn ghost" style="min-height:28px;padding:2px 8px;font-size:12px">移除並使序號失效</button>`}</td></tr>`).join('')}</table>
      <h2>商品（20 款）</h2>
      <table class="t"><tr><th>商品編號</th><th>條碼（文字）</th><th>路徑</th><th>建檔</th><th>發布</th><th></th></tr>
      ${prods.map((p) => `<tr><td class="mono">${p.productId}</td><td class="mono">${p.barcode}</td><td><a href="${p.path}">${p.path}</a></td><td>${p.sourceStatus}${p.hasName ? '' : '・缺名稱'}${p.publicApproval ? '' : '・未核准'}<br><span style="font-size:12px">照片：正面${p.images?.front ? '✓' : '✗'}／背面${p.images?.back ? '✓' : '✗'}</span></td><td>${p.publishStatus}</td>
        <td><button data-pub="${p.productId}" data-st="${p.publishStatus === 'published' ? 'draft' : 'published'}" class="btn ghost" style="min-height:28px;padding:2px 8px;font-size:12px">${p.publishStatus === 'published' ? '下架' : '發布'}</button></td></tr>`).join('')}</table>
      <h2>人物資料匯入</h2>
      <p style="font-size:13px">上傳 <code>products.json</code>（格式同 content/products.json）。條碼與既有對照不同、格式錯誤時整批拒絕；匯入不會改變上下架狀態。</p>
      <p><input type="file" id="impFile" accept="application/json,.json"> <button class="btn" id="impGo" type="button" style="min-height:36px;padding:6px 14px">匯入</button></p>
      <div id="impMsg" role="status"></div>
      <h2>條碼打樣（Code 128 / Set C）</h2>
      <p style="font-size:13px">向量稿；打樣起點寬 40–55 mm、高 12–15 mm，依實際掃描驗收調整。</p>
      <div class="grid">${prods.map((p) => `<div class="card" style="padding:10px"><div class="mono">${p.productId}</div><img src="/api/admin/barcodes.svg/${p.productId}" alt="${p.barcode}" style="width:100%;background:#fff"></div>`).join('')}</div>
      <h2>營運紀錄</h2><div id="ops"></div>`;
    document.getElementById('logout').onclick = async () => { await api('POST', '/api/admin/logout'); login('已登出'); };
    document.getElementById('impGo').onclick = async () => {
      const f = document.getElementById('impFile').files[0];
      const msg = document.getElementById('impMsg');
      if (!f) { msg.innerHTML = '<div class="warn">請先選擇檔案</div>'; return; }
      try {
        const data = JSON.parse(await f.text());
        const r = await api('POST', '/api/admin/import', { products: data.products || data });
        msg.innerHTML = `<div class="notice">已匯入 ${r.imported} 款</div>`;
        setTimeout(load, 800);
      } catch (e) {
        msg.innerHTML = `<div class="warn">匯入失敗：${esc(e.body?.errors ? e.body.errors.join('；') : e.message)}</div>`;
      }
    };
    document.getElementById('inc').onchange = (e) => { includeTest = e.target.checked; load(); };
    document.getElementById('purge').onclick = async () => { if (confirm('刪除所有測試交易與事件？')) { await api('POST', '/api/admin/purge-test'); load(); } };
    main.querySelectorAll('[data-rev]').forEach((b) => (b.onclick = async () => { if (confirm('撤銷此交易的手機查詢？')) { await api('POST', `/api/admin/transactions/${b.dataset.rev}/revoke`); load(); } }));
    main.querySelectorAll('[data-pub]').forEach((b) => (b.onclick = async () => {
      try { await api('POST', `/api/admin/products/${b.dataset.pub}/publish`, { status: b.dataset.st }); load(); }
      catch (e) { alert(`無法發布：${e.body?.missing ? '缺少 ' + e.body.missing.join('、') : e.message}（人物內容待建檔）`); }
    }));
    const ops = await api('GET', '/api/admin/ops-log');
    document.getElementById('ops').innerHTML = `<table class="t">${ops.map((o) => `<tr><td>${fmt(o.at)}</td><td>${esc(o.actor)}</td><td>${esc(o.action)}</td><td>${esc(o.target || '')}</td></tr>`).join('')}</table>`;
  }
  load();
})();
