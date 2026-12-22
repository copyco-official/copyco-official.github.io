// 展場設定：只需要改這一個檔
window.CC_SITE = {
  // 收據 QR 會連到「這個網址 + /lookup.html」。網站放上 GitHub Pages 後把網址填在這裡，例如 'https://帳號.github.io/專案'
  // 留空時會用目前開啟的網址；在展場電腦本機開啟（localhost）時觀眾手機連不到，所以正式展出前一定要填。
  siteUrl: 'https://copyco-official.github.io',
  // 列印：'auto'＝用展場啟動檔開啟時真的送到收據機，其他情況只模擬；'on'＝一律列印；'off'＝一律模擬
  printer: 'auto',
  // 收據紙寬（mm）：58 或 80
  paperMm: 58,
};
window.CC_SITE.base = () => (window.CC_SITE.siteUrl || location.href.replace(/[^/]*([?#].*)?$/, '')).replace(/\/+$/, '');
window.CC_SITE.printing = () => { const p = window.CC_SITE.printer; return p === 'on' || (p === 'auto' && (location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))); };
