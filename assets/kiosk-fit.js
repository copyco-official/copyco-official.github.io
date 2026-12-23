/* 副本商行｜保險：直式展場畫面若仍有一點放不下，整頁等比微縮到剛好一頁，按鈕一定看得到。
   商品頁、完整人物副本、品牌理念、資料加工是長內容，不處理。 */
(function () {
  var sc = document.getElementById('screen'), mq = matchMedia('(orientation:portrait) and (min-width:701px) and (min-height:501px)');
  if (!sc) return;
  function fit() {
    var w = sc.firstElementChild;
    if (!w || !w.classList.contains('wrap')) return;
    w.style.zoom = ''; w.style.removeProperty('--z');
    if (!mq.matches || w.querySelector('.pdp,.dossier,.pub-shop')) return;
    var pad = parseFloat(getComputedStyle(sc).paddingTop) || 0, z = 1;
    for (var i = 0; i < 6 && sc.scrollHeight > sc.clientHeight + 1 && z > 0.7; i++) {
      z = Math.max(0.7, Math.floor(z * (sc.clientHeight - pad) / (sc.scrollHeight - pad) * 1000 - 2) / 1000);
      w.style.zoom = z; w.style.setProperty('--z', z);
    }
  }
  var t1, t2;
  function queue() { cancelAnimationFrame(t1); clearTimeout(t2); t1 = requestAnimationFrame(function () { t1 = requestAnimationFrame(fit); }); t2 = setTimeout(fit, 400); }
  new MutationObserver(function () { fit(); queue(); }).observe(sc, { childList: true }); // 換頁當下就先縮好再畫出來，不會先大後小跳一下
  addEventListener('resize', queue);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(queue);
  queue();
})();
