// 展場設定：只需要改這一個檔
window.CC_SITE = {
  // 收據 QR 會連到「這個網址 + /lookup.html」。網站放上 GitHub Pages 後把網址填在這裡，例如 'https://帳號.github.io/專案'
  // 留空時會用目前開啟的網址；在展場電腦本機開啟（localhost）時觀眾手機連不到，所以正式展出前一定要填。
  siteUrl: 'https://copyco-official.github.io',
  // 列印：'auto'＝用展場啟動檔開啟時真的送到收據機，其他情況只模擬；'on'＝一律列印；'off'＝一律模擬
  printer: 'auto',
  // 收據紙寬（mm）：58 或 80
  paperMm: 58,
  // 評論區：Google Apps Script「網頁應用程式」網址（https://script.google.com/macros/s/……/exec）。
  // 照「評論區設定步驟.md」部署後貼在這裡；留空時，評論只存在送出的那支手機上，別人看不到。
  reviewsApi: 'https://script.google.com/macros/s/AKfycbzxLykYAOkQkGSpHiWH0pC1ryWc0KB7-JQ6AnGDNwWjewZxfEUUid8GryoNspaHXWbj/exec',
};
window.CC_SITE.base = () => (window.CC_SITE.siteUrl || location.href.replace(/[^/]*([?#].*)?$/, '')).replace(/\/+$/, '');
// 門市模式：展場螢幕直接開 https://copyco-official.github.io/store/ 就是完整體驗（可結帳、印收據、用條碼槍）；一般網址仍是公開版（只看品牌理念、製程、試閱）
window.CC_SITE.store = () => { try { if (/[?&]store=1\b/.test(location.search)) sessionStorage.setItem('cc.store', '1'); return sessionStorage.getItem('cc.store') === '1' || /[?&]store=1\b/.test(location.search); } catch { return /[?&]store=1\b/.test(location.search); } };
window.CC_SITE.printing = () => { const p = window.CC_SITE.printer; return p === 'on' || (p === 'auto' && (location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || window.CC_SITE.store())); };
// 收據查詢碼：只有掃收據 QR（網址帶 k）才能看完整人物副本；同一款商品的查詢碼固定
window.CC_SITE.key = (pid) => { let h = 2166136261; for (const c of `${pid}|copyco-receipt-2026`) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36).toUpperCase().padStart(6, '0').slice(-6); };
// 收據序號：5 碼英數混合（看起來隨機），內含商品編號與檢查碼，可反查是哪一款商品；同一筆交易的收據與螢幕顯示相同
window.CC_SITE.SERIAL_ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // 去掉易混淆的 0 O 1 I
(() => {
  const S = window.CC_SITE, A = S.SERIAL_ABC, M = (1 << 25) - 1, MASK = 0x15C3A9B;
  const fnv = (str) => { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
  const rotl = (v, k) => ((v << k) | (v >>> (25 - k))) & M, rotr = (v, k) => ((v >>> k) | (v << (25 - k))) & M;
  S.serial = (pid, seed) => {
    const idx = (parseInt(String(pid).slice(-3), 10) || 1) - 1, r = fnv(`${seed}`) & 4095, chk = fnv(`cc|${idx}|${r}`) & 255;
    let v = rotl(((idx & 31) | (r << 5) | (chk << 17)) ^ MASK, 11), out = '';
    for (let k = 0; k < 5; k++) { out = A[v & 31] + out; v >>>= 5; }
    return out;
  };
  S.findSerial = (code) => {
    const c = String(code || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); if (c.length !== 5) return null;
    let v = 0; for (const ch of c) { const n = A.indexOf(ch); if (n < 0) return null; v = (v << 5) | n; }
    v = rotr(v, 11) ^ MASK; const idx = v & 31, r = (v >>> 5) & 4095, chk = (v >>> 17) & 255;
    if (idx > 19 || chk !== (fnv(`cc|${idx}|${r}`) & 255)) return null;
    return `CC-A${String(idx + 1).padStart(3, '0')}`;
  };
})();
window.CC_SITE.disclaimer = { zh: '副本商行為虛構品牌，本站所售人物副本及相關資料皆由 AI 生成並經設計團隊編修，不涉及任何真實個人資訊。文中提及之品牌、平台與服務均與本品牌無關，亦不代表其有資料外洩之情事。本站為視覺傳達設計專題作品，旨在提升大眾對個人資料外洩的認知與警覺。', en: 'Copy Co. is a fictional brand. All person copies and related data are AI-generated and edited by the design team; no real personal information is involved. Brands, platforms and services mentioned are not affiliated with us and are not implied to have leaked any data. This is a visual communication design project created to raise public awareness of data leaks.' };
// 已購買的副本（同一支手機輸入過的序號）：存在這台裝置的瀏覽器，買很多個也能一次列出
window.CC_SITE.owned = () => { try { return JSON.parse(localStorage.getItem('cc.owned') || '[]').filter((x) => x && x.pid && x.code); } catch { return []; } };
window.CC_SITE.addOwned = (pid, code) => { try { const L = window.CC_SITE.owned().filter((x) => x.code !== code); L.unshift({ pid, code, at: Date.now() }); localStorage.setItem('cc.owned', JSON.stringify(L.slice(0, 50))); } catch {} };
