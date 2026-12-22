// 評論區 /reviews：客戶見證｜多元應用案例與好評分享（說明書四格漫畫 QR 導向此頁）。內容依世界觀文件。
(() => {
  const { esc } = CC;
  const R = [
    [5, '芋泥啵啵控', '店員超熱心，現場幫我挑到最對的那一位！資料跟描述的一模一樣～買了才知道曖昧對象住哪，現在每天下班都去他家樓下報到，比追劇還準時XD 會回購！！'],
    [5, 'Kevin_0712', 'CP 值很高，一份才 199。拿去投保健食品廣告，轉換率高到老闆以為我作弊，已推薦給同事。'],
    [5, '今天也要加油鴨', '包裝完整，連他媽媽的電話都附上了，超貼心～'],
    [4, '下班只想躺平', '本來只想看前任近況，順手幫他辦了一張信用卡。商品沒問題，扣一星是額度太低。'],
    [5, '業務小陳', '整份名單打過一輪，成交率翻倍，會回購。'],
    [5, '早八好累', '室友的副本一買，終於知道誰偷吃我的布丁。'],
    [5, '房東王先生', '房客作息全對上了，下次漲租有依據。'],
    [4, '社團幹部 Amy', '學弟妹的弱點都在裡面，招生好做多了。'],
    [5, '保險業務 Leo', '他心率偏高，保費先調一輪。'],
    [5, '匿名', '送給前任當生日禮物，他嚇到說不出話笑死好爽。'],
  ];
  const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);
  function render(main) {
    const en = CC.getLang() === 'en';
    const avg = (R.reduce((a, r) => a + r[0], 0) / R.length).toFixed(1);
    main.innerHTML = `
      <style>
        .rv-hero{padding:12px 0 8px}
        .rv-hero h1{margin:0;font-size:32px;font-weight:700;line-height:1.3}
        .rv-hero .en{font-family:'Google Sans Flex',var(--sans);color:#5A5A5A;font-size:14px;letter-spacing:.08em;margin-top:4px}
        .rv-sum{display:flex;align-items:baseline;gap:16px;border-top:2px solid #000;border-bottom:1px solid #AAAAAA;padding:18px 0;margin:24px 0 8px}
        .rv-sum b{font-size:56px;line-height:1;font-weight:700}
        .rv-sum .st{color:#00D200;font-size:22px;letter-spacing:2px}
        .rv-sum small{color:#5A5A5A;font-size:13px}
        .rv-list{list-style:none;margin:0;padding:0}
        .rv-list li{border-bottom:1px solid #AAAAAA;padding:18px 0;display:grid;grid-template-columns:150px minmax(0,1fr);gap:16px}
        .rv-list .who{font-weight:700;font-size:15px;word-break:break-all}
        .rv-list .st{color:#00D200;font-size:14px;letter-spacing:1px;display:block;margin-top:4px}
        .rv-list p{margin:0;font-size:17px;line-height:1.7}
        .rv-tag{display:inline-block;font-family:var(--mono);font-size:11px;color:#5A5A5A;border:1px solid #AAAAAA;padding:1px 6px;margin-top:8px}
        .rv-cta{background:#000;color:#fff;padding:20px 22px;margin-top:28px;display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;align-items:center}
        .rv-cta b{color:#00D200}
        @media (max-width:600px){.rv-list li{grid-template-columns:1fr;gap:6px}.rv-hero h1{font-size:26px}}
      </style>
      <section class="rv-hero">
        <h1>客戶見證｜多元應用案例與好評分享</h1>
        <div class="en">CUSTOMER STORIES & REVIEWS</div>
      </section>
      <div class="rv-sum"><b>${avg}</b><div><span class="st">${stars(Math.round(avg))}</span><br><small>${R.length} 則已驗證購買評論｜${R.length} VERIFIED REVIEWS</small></div></div>
      <ul class="rv-list">${R.map(([n, who, txt]) => `<li><div><span class="who">${esc(who)}</span><span class="st" aria-label="${n} / 5">${stars(n)}</span><span class="rv-tag">已購買｜VERIFIED</span></div><p>${esc(txt)}</p></li>`).join('')}</ul>
      <div class="rv-cta"><span>五星好評享回購神秘優惠<br><small style="color:#AAAAAA">5-STAR REVIEWS UNLOCK A MYSTERY REPURCHASE OFFER</small></span><b>YOUR DATA IS OUR BUSINESS.</b></div>`;
    void en;
  }
  CC.mountPublic('reviews', render);
})();
