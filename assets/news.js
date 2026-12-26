/* 副本商行｜捫心自問頁（條款跑完後）的新聞視窗
   一則一則彈出，越來越快，從畫面下半部開始，最後蓋滿整個頁面。
   黑底與綠底兩款交錯。全部是真實事件或已發表的研究（2026-12 查證）。 */
(function () {
  // [標籤, 中文標題, 英文標題, 中文說明, 英文說明, 出處, 日期, 涉及筆數（人數）]
  // 視窗大小依筆數決定：越多越寬、字越大（對數比例）；沒有明確筆數的用中間尺寸
  const NEWS = [
    ['新聞', '酷澎個資外洩波及 3,755 萬人，遭韓國重罰逾 6,246 億韓元', 'Coupang leak hits 37.55 million; record KRW 624.6 billion fine',
      '韓國個資保護委員會認定基本安全管理不足；台灣也有逾 20 萬名用戶受影響。', 'Korea’s privacy regulator cited basic security failures; over 200,000 users in Taiwan were affected.', 'iThome', '2026.06', 37550000],
    ['新聞', '台灣 2,357 萬筆戶役政資料，在駭客論壇開價兜售', '23.57 million Taiwanese household records offered on a hacker forum',
      '含身分證字號、地址、配偶與家人；調查局證實是 2018 年 4 月以前的戶役政資料。', 'IDs, addresses, spouses and family; investigators confirmed records from before April 2018.', '台灣英文新聞', '2023.02', 23570000],
    ['新聞', 'SK Telecom 逾 2,300 萬名用戶 USIM 資料外洩', 'SK Telecom: USIM data of 23 million users leaked',
      '外洩內容包括電話號碼、IMSI 與 USIM 認證金鑰，被處 1,348 億韓元罰款。', 'Phone numbers, IMSI and USIM keys were exposed; fined KRW 134.8 billion.', 'Light Reading', '2025.08', 23000000],
    ['新聞', '23andMe 690 萬名客戶資料外洩', '23andMe: data of 6.9 million customers exposed',
      '駭客用別處外洩的帳密登入約 1.4 萬個帳號，再透過親屬比對功能拿到更多人的資料。', 'Reused passwords opened about 14,000 accounts; the relatives feature exposed millions more.', 'iThome', '2023.12', 6900000],
    ['新聞', '臉書 5.33 億筆用戶資料，被免費貼上駭客論壇', '533 million Facebook records posted free on a hacker forum',
      '涵蓋 106 國，台灣約 73 萬筆，含電話、生日與居住地。', '106 countries, about 730,000 in Taiwan, with phones, birthdays and locations.', 'iThome', '2021.04', 533000000],
    ['新聞', 'Ticketmaster 5.6 億名用戶資料遭兜售，開價 50 萬美元', 'Ticketmaster data on 560 million users offered for US$500,000',
      '駭客集團宣稱資料含姓名、地址、電話、訂單與部分付款卡資訊。', 'Hackers claimed names, addresses, phones, orders and partial card details.', 'iThome', '2024.05', 560000000],
    ['新聞', '劍橋分析不當取得 8,700 萬名臉書用戶個資', 'Cambridge Analytica harvested data on 87 million Facebook users',
      '一款性格測驗 App 只找了約 27 萬人作答，卻連他們朋友的資料一起拿走。', 'A quiz app taken by about 270,000 people also took their friends’ data.', 'iThome', '2018.04', 87000000],
    ['新聞', 'AT&T 7,300 萬筆用戶資料流上暗網', 'AT&T: data of 73 million account holders leaked to the dark web',
      '含姓名、生日、社會安全碼、電話與地址，760 萬名現有用戶的密碼被迫重設。', 'Names, birth dates, Social Security numbers, phones and addresses; 7.6 million passcodes reset.', 'NPR', '2024.03', 73000000],
    ['新聞', 'Optus 最多 980 萬名客戶資料外洩', 'Optus: up to 9.8 million customers’ data exposed',
      '含姓名、生日、電話、地址，部分客戶連駕照或護照號碼都外洩。', 'Names, birth dates, phones, addresses, and for some, licence or passport numbers.', 'iThome', '2022.09', 9800000],
    ['新聞', '印度達美樂 1.8 億筆訂單外洩，被做成搜尋網站', '180 million Domino’s India orders turned into a search site',
      '輸入手機號碼，就查得到姓名、地址與下單位置。', 'Type a phone number to see the name, address and order location.', 'The Next Web', '2021.05', 180000000],
    ['新聞', '約 7 億筆 LinkedIn 用戶資料遭兜售，開價 5,000 美元', 'Data on 700 million LinkedIn users offered for US$5,000',
      '含姓名、電話、職稱與工作經歷。', 'Names, phone numbers, job titles and work history.', 'Fortune', '2021.06', 700000000],
    ['新聞', '經期 App Flo 把健康資料分享給 Facebook、Google', 'Period app Flo shared health data with Facebook and Google',
      '美國聯邦貿易委員會指出，Flo 曾把用戶懷孕等資訊傳給分析服務。', 'The US FTC found Flo passed details such as pregnancy to analytics services.', 'FTC', '2021.01', null],
    ['新聞', '慢跑熱點圖，暴露多處軍事基地位置', 'Fitness heatmap exposed military bases',
      '士兵上傳的慢跑路線，畫出了基地輪廓與巡邏路線。', 'Soldiers’ jogging routes traced base outlines and patrol paths.', 'WIRED', '2018.01', null],
    ['新聞', '解除分期付款詐騙：歹徒手上有您的訂單', 'Instalment scams: callers already have your order',
      '歹徒駭入電商資料庫取得姓名、電話、訂單與付款方式，再假冒客服來電。', 'Criminals take names, phones, orders and payment methods from shops, then call as customer service.', '刑事警察局', '', null],
    ['研究', '4 個時間地點，就能認出 95% 的人', 'Four time-and-place points identify 95% of people',
      '分析 150 萬人、15 個月的手機位置紀錄。', 'From 15 months of phone location data on 1.5 million people.', 'Scientific Reports', '2013.03', 1500000],
    ['研究', '只看臉書按讚，就推測得出種族與政治立場', 'Facebook Likes alone predict ethnicity and politics',
      '5.8 萬名美國用戶，分辨種族準確率 95%、政黨 85%。', '58,000 US users: 95% accurate on ethnicity, 85% on party.', 'PNAS', '2013.03', 58000],
    ['研究', '「匿名」的 Netflix 評分，被比對出真實用戶', '“Anonymous” Netflix ratings matched to real users',
      '把公開的 IMDb 評分拿來比對，就認出用戶與他們看過的片。', 'Public IMDb ratings were enough to identify users and what they watched.', 'Narayanan & Shmatikov', '2008', 500000],
  ];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function run(anchor, reduce, opts = {}) {
    if (!anchor) return;
    document.querySelectorAll('.newsl').forEach((x) => x.remove());
    const layer = document.createElement('div');
    layer.className = 'newsl'; layer.setAttribute('aria-hidden', 'true');
    document.body.append(layer); document.body.classList.add('news-on');
    const order = NEWS.map((_, n) => n).sort(() => Math.random() - 0.5);
    const TOTAL = reduce ? 12 : 46;
    const ox = Math.random(), oy = Math.random();
    let k = 0, gap = 1100, tid = 0;
    const stop = () => { clearTimeout(tid); layer.remove(); mo.disconnect(); document.body.classList.remove('news-on'); };
    const mo = new MutationObserver(() => { if (!anchor.isConnected) stop(); });
    mo.observe(document.getElementById('screen') || document.body, { childList: true, subtree: true });
    function pop() {
      if (!anchor.isConnected) return stop();
      const [tag, zh, en, dz, de, src, d, n] = NEWS[order[k % order.length]];
      const sz = n ? Math.max(0, Math.min(1, (Math.log10(n) - 4.7) / (8.85 - 4.7))) : 0.5;
      const el = document.createElement('article');
      el.className = 'nw ' + (k % 2 ? 'nw-g' : 'nw-k');
      el.style.setProperty('--sz', sz.toFixed(3));
      const p = Math.min(1, k / (TOTAL * 0.55)); // 0 → 1：從下半部慢慢擴到整個畫面
      el.innerHTML = `<div class="nw-bar"><i></i><i></i><i></i><span>${esc(src)}</span></div>
        <div class="nw-in"><span class="nw-tag">${tag}<em>${tag === '研究' ? 'STUDY' : 'NEWS'}</em></span>
        <h3>${esc(zh)}<span>${esc(en)}</span></h3><p>${esc(dz)}<span>${esc(de)}</span></p>
        <small>${esc(src)}${d ? `｜${d}` : ''}</small></div>`;
      layer.append(el);
      // 位置打散：左右、上下都可以超出畫面被切掉；第一則完整出現，每四則有一則特別靠邊
      const w = el.offsetWidth, h = el.offsetHeight, vw = layer.clientWidth, vh = layer.clientHeight;
      const u = (ox + k * 0.7549) % 1, v = (oy + k * 0.5698) % 1, y0 = (1 - p) * 0.5 * vh; // 均勻又不成排的散佈
      let x = -w * 0.3 + u * (vw - w * 0.4);
      if (k % 4 === 2) x = u < 0.5 ? -w * (0.3 + 0.2 * Math.random()) : vw - w * (0.5 + 0.2 * Math.random());
      let y = y0 - h * 0.25 * p + v * (vh - y0 - h * 0.65 + h * 0.25 * p);
      if (!k) { x = (vw - w) * u; y = Math.min(y, vh - h - 24); }
      el.style.left = `${Math.round(x)}px`; el.style.top = `${Math.round(y)}px`;
      k++;
      if (k >= TOTAL) { if (opts.onDone) setTimeout(() => { if (anchor.isConnected) opts.onDone(); }, 700); return; }
      gap = Math.max(110, gap * 0.86);
      tid = setTimeout(pop, gap);
    }
    tid = setTimeout(pop, opts.wait ?? (reduce ? 400 : 1600));
  }
  // 副本商行的游標：自己移到按鈕上、按下去（旁邊一句話）
  function cursorClick(tgt, label, reduce) {
    if (!tgt || !tgt.isConnected) return;
    const r = tgt.getBoundingClientRect();
    const cur = document.createElement('div'); cur.className = 'ccur'; cur.setAttribute('aria-hidden', 'true');
    cur.innerHTML = `<svg viewBox="0 0 60 80"><path d="M4 4V68L21 53L32 78L44 73L33 49H56Z" fill="#00D200" stroke="#000" stroke-width="4" stroke-linejoin="round"/></svg><span>${label}</span>`;
    cur.style.left = `${innerWidth * 0.82}px`; cur.style.top = `${innerHeight * 0.92}px`;
    document.body.append(cur);
    const x = r.left + r.width * 0.55, y = r.top + r.height * 0.55;
    if (x > innerWidth * 0.5) cur.classList.add('flip'); // 靠右時字放在箭頭左邊，不超出畫面
    requestAnimationFrame(() => requestAnimationFrame(() => { cur.style.left = `${x}px`; cur.style.top = `${y}px`; }));
    setTimeout(() => {
      if (!tgt.isConnected) return cur.remove();
      cur.classList.add('press'); tgt.classList.add('ccur-hit');
      setTimeout(() => { cur.remove(); if (tgt.isConnected) tgt.click(); }, 420);
    }, reduce ? 300 : 1100);
  }
  // 客人的滑鼠游標換成副本商行的綠箭頭（和「幫您按」的游標同款、同大小）。
  // 網頁不能真的移動電腦的游標，所以幫按時：真游標先藏起來，綠箭頭從滑鼠目前的位置出發；按完後，滑鼠一動真游標才再出現
  (function () {
    const root = document.documentElement; let at = null;
    // 真游標的圖與大小（寬 16px）在 news.css；畫面被縮小顯示時，虛擬的那支要換算回來，兩支才一樣大
    const scale = () => { try { const f = window.frameElement; if (f) return f.getBoundingClientRect().width / innerWidth || 1; } catch {} return 1; };
    // 畫面被縮小顯示時（電腦上看直式版面），瀏覽器在畫面偏下、偏右處會把自訂游標換回系統游標。
    // 所以改成：系統游標整個藏起來（cc-draw），由外框頁畫一支綠箭頭跟著滑鼠走；外框頁碰不到時（單獨開 kiosk.html）才用 CSS 游標
    let arrow = null; try { if (window.frameElement) { const d = parent.document; arrow = d.createElement('div'); arrow.setAttribute('aria-hidden', 'true');
      arrow.style.cssText = 'position:fixed;left:0;top:0;width:16px;height:21px;z-index:2147483647;pointer-events:none;display:none;will-change:transform';
      arrow.innerHTML = '<svg width="16" height="21" viewBox="0 0 60 80" style="display:block"><path d="M4 4V68L21 53L32 78L44 73L33 49H56Z" fill="#00D200" stroke="#000" stroke-width="4" stroke-linejoin="round"/></svg>';
      d.body.append(arrow); } } catch { arrow = null; }
    const draw = () => {
      if (!arrow) return;
      const on = at && !root.classList.contains('cc-hide'); arrow.style.display = on ? 'block' : 'none'; if (!on) return;
      const f = window.frameElement.getBoundingClientRect(), k = f.width / innerWidth || 1;
      arrow.style.transform = `translate(${f.left + at.x * k - 1}px,${f.top + at.y * k - 1}px)`; root.classList.add('cc-draw');
    };
    addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { at = null; draw(); } }, { capture: true, passive: true });
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || (at && at.x === e.clientX && at.y === e.clientY)) return;
      at = { x: e.clientX, y: e.clientY };
      if (!document.querySelector('.ccur')) root.classList.remove('cc-hide');
      draw();
    }, { capture: true, passive: true });
    root.addEventListener('mouseleave', () => { at = null; draw(); });
    new MutationObserver((list) => list.forEach((m) => m.addedNodes.forEach((n) => {
      if (n.nodeType !== 1 || !n.classList.contains('ccur')) return;
      if (at) { n.style.left = `${at.x}px`; n.style.top = `${at.y}px`; n.style.width = `${16 / scale()}px`; }
      root.classList.add('cc-hide'); draw();
    }))).observe(document.body, { childList: true });
  })();
  window.CCNews = { run, cursorClick };
})();
