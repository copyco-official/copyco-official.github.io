// 預覽版頁面墊片：把 /api/* 轉給外框頁的瀏覽器內後端；改寫站內連結；以頁內對話框取代 prompt/confirm/alert。
(() => {
  const backend = () => (window.parent && window.parent.__CCBackend) || window.__CCBackend;
  const origFetch = window.fetch.bind(window);
  window.fetch = async (input, init = {}) => {
    const url = typeof input === 'string' ? input : input.url;
    if (/^\/(api|media)\//.test(url)) {
      if (!backend()) await (window.__CCBackendLoading ||= new Promise((ok) => { const sc = document.createElement('script'); sc.src = 'backend.js'; sc.onload = sc.onerror = ok; document.head.append(sc); }));
      const r = await backend().handle((init.method || 'GET').toUpperCase(), url, init.headers || {}, init.body);
      const csv = typeof r.body === 'string';
      return new Response(csv ? r.body : JSON.stringify(r.body), { status: r.status, headers: { 'Content-Type': csv ? 'text/csv' : 'application/json' } });
    }
    return origFetch(input, init);
  };
  // 預覽中工作人員 PIN 與確認框自動通過（沙箱不允許原生對話框）
  window.prompt = () => '0000';
  window.confirm = () => true;
  window.alert = (m) => {
    const el = document.createElement('div');
    el.textContent = m;
    el.style.cssText = 'position:fixed;left:50%;top:16px;transform:translateX(-50%);background:#fff;color:#000;border:2px solid #000;padding:10px 16px;z-index:99;font:15px sans-serif';
    document.body.append(el); setTimeout(() => el.remove(), 3500);
  };
  try { history.replaceState = () => {}; } catch {}
  // 站內絕對路徑 → 預覽檔案
  const map = (href) => {
    if (href === '/') return 'catalog.html';
    let m;
    if ((m = /^\/products\/([a-z0-9-]+)$/i.exec(href))) return `product.html?id=${m[1]}`;
    if (/^\/(data-care|lookup|kiosk|admin|about|reviews)$/.test(href)) return href.slice(1) + '.html';
    if (href.startsWith('/api/admin/export')) return '#export';
    return null;
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href^="/"]');
    if (!a) return;
    const to = map(a.getAttribute('href'));
    if (!to) return;
    e.preventDefault();
    if (to === '#export') return window.alert('預覽版不提供下載；正式網站可匯出聚合 CSV。');
    location.href = to;
  }, true);
  // 後台條碼打樣圖 → 預先產生的 SVG 檔
  new MutationObserver(() => {
    for (const img of document.querySelectorAll('img[src^="/api/admin/barcodes.svg/"]')) img.src = 'barcodes/' + img.getAttribute('src').split('/').pop() + '.svg';
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
