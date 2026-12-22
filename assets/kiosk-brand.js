// 展場品牌網站：品牌理念／資料加工。商家口吻；必要真實告知保持清楚。文案為開發草稿，待團隊校閱。
window.KBrand = (() => {
  const { esc, b2, $, $$ } = CC;
  const lang = () => CC.getLang();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let anim = null;

  const ABOUT = {
    'zh-TW': {
      since: 'SINCE 2026.05.22',
      hero: 'YOUR DATA IS OUR BUSINESS.',
      lead: '副本商行，一家販售「人物副本」的商店。',
      story: ['品牌故事', '2026.05.22', [
        "那天，副本商行正式開張。",
        ["一天的足跡", ["凌晨兩點，有人躺在床上搜尋前任的名字；三點，點了一份宵夜；早上八點，匆匆刷卡搭上公車，還順手看了幾則自己最愛的運動用品廣告。", "對他而言，這只是平凡的一天。", "對我們而言，這是一批相當不錯的原料。"]],
        ["散落的原料", ["人們每天都在生產資料，卻很少有人在意這些資料去了哪裡。搜尋過的問題、買不起的東西，甚至那些打死也不想承認的秘密，全都散落在數位世界的各個角落。", "這麼豐富的資源，放著不用，實在可惜。"]],
        ["一個念頭", ["「不如，我們把人們的生活打包出售？」", "於是，副本商行成立了。"]],
        ["從足跡到商品", ["我們將零散的數位足跡收集、分類、整理，再加上一點分析與推論，拼湊出一個人的生活輪廓。接著替他編號、製作包裝、貼上價標，正式上架。", "就這樣，一個原本與我們素不相識的人，成為了一件商品。"]],
        ["首批上架", ["首批推出的 A 系列在學人物副本，共計 20 款。不同的身分、個性、生活習慣與私人秘密，各有特色，任君挑選。", "至於本人知不知道自己已經上架？", "不重要啦，這並不影響商品的正常販售。"]],
      ]],
      vision: ['品牌願景', '讓每一筆足跡，都成為商品。', '成為最了解顧客的商店，比顧客更早一步。'],
      services: ['我們提供', [
        ['收購', '全天候收購日常足跡：搜尋、消費、移動、社群。'],
        ['加工', '由點到線，由線到面，把紀錄串成人物輪廓。', 'process'],
        ['選購', '統一規格的人物副本，每款 NT$199，只在實體門市販售。', 'shop'],
        ['售後', '每筆交易附收據與查詢序號，可隨時線上查詢副本內容。'],
      ]],
      promise: ['品牌承諾', ['統一規格，品質穩定。', '全年無休，持續進貨。', '您的足跡，就是我們的庫存。']],
      more: { process: '看加工過程', shop: '前往選購' },
      cta: '開始選購',
      note: '本店副本僅於實體門市販售。商品售出，恕不退換。',
    },
    en: {
      since: 'SINCE 2026.05.22',
      hero: 'YOUR DATA IS OUR BUSINESS.',
      lead: 'Copy Co. is a shop that sells person copies.',
      story: ['Our story', '2026.05.22', [
        "That day, Copy Co. officially opened its doors.",
        ["One ordinary day", ["At 2 a.m., someone lay in bed searching for their ex's name. At 3 a.m., they ordered a late-night snack. By 8 a.m., they had tapped their transit card, rushed onto a bus, and browsed a few ads for their favorite sporting goods.", "To them, it was just another ordinary day.", "To us, it was a rather promising batch of raw materials."]],
        ["Scattered raw material", ["People produce data every day, yet rarely pay attention to where it goes. The questions they've searched for, the things they can't afford, and even the secrets they'd never admit to — all scattered across the digital world.", "Such an abundant resource. What a waste to leave it unused."]],
        ["One idea", ["“Why don't we package people's lives and sell them?”", "And so, Copy Co. was born."]],
        ["From footprints to product", ["We collect, classify, and organize scattered digital footprints. With a little analysis and inference, we piece together a profile of someone's life. Then we assign it a number, design its packaging, attach a price tag, and put it on the shelf.", "Just like that, a complete stranger becomes a product."]],
        ["First on the shelf", ["Our debut collection, the A Series, features 20 student profiles. Different identities, personalities, daily habits, and private secrets. Each with its own unique features, all ready for your selection.", "As for whether they know they’ve been put up for sale?", "Well, who cares? It doesn't affect product availability."]],
      ]],
      vision: ['Our vision', 'Every footprint, made into a product.', 'To be the shop that knows its customers best, one step ahead of them.'],
      services: ['What we offer', [
        ['Sourcing', 'We buy everyday footprints around the clock: searches, purchases, movement, social activity.'],
        ['Processing', 'From points to lines, from lines to planes, records become a person outline.', 'process'],
        ['Shopping', 'Standard-spec person copies, NT$199 each, sold only in store.', 'shop'],
        ['After sales', 'Every purchase comes with a receipt and lookup code, so you can view your copy online at any time.'],
      ]],
      promise: ['Our promise', ['Standard spec, consistent quality.', 'Open every day, always restocking.', 'Your footprints are our inventory.']],
      more: { process: 'See processing', shop: 'Go to Shop' },
      cta: 'Start shopping',
      note: 'Copies are sold in store only. All sales are final.',
    },
  };

  // 快閃門市檔期（只列營業日；店名同收據）
  const STORES = [
    ['副本商行 雲科視傳店', 'Copy Co. YunTech VCD', '2026-12-29', '2026-12-30'],
    ['副本商行 雲科店', 'Copy Co. YunTech', '2027-05-05', '2027-05-09'],
    ['副本商行 放視店', 'Copy Co. Fangshi', '2027-05-13', '2027-05-15'],
    ['副本商行 新一代店', 'Copy Co. Young Designers', '2027-05-21', '2027-05-24'],
  ];
  const WK = ['日', '一', '二', '三', '四', '五', '六'], WKE = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dd = (iso) => { const [y, m, d] = iso.split('-'); const w = new Date(+y, m - 1, +d).getDay(); return [`${m}.${d}（${WK[w]}）`, `${m}.${d} ${WKE[w]}`]; };
  const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Taipei' }).format(new Date());
  function storeList() {
    const t = today(); let next = STORES.findIndex((x) => t <= x[3]);
    return `<ul class="b-shops">${STORES.map(([zh, en, a, b], n) => {
      const st = t >= a && t <= b ? ['營業中', 'Open now'] : t > b ? ['已結束', 'Closed'] : null;
      const [za, ea] = dd(a), [zb, eb] = dd(b);
      return `<li class="${t > b ? 'past' : ''}${n === next ? ' next' : ''}"><div><b>${b2(zh, en)}</b>${st ? `<i>${b2(st[0], st[1])}</i>` : ''}</div><span>${esc(a.slice(0, 4))}.${b2(`${za} – ${zb}`, `${ea} – ${eb}`)}</span></li>`;
    }).join('')}</ul>`;
  }
  // 顧客好評：與 /reviews 頁同一批評論（英文為翻譯）
  const REVIEWS = [
    [5, "今天也要加油鴨", "包裝完整，連他媽媽的電話都附上了，超貼心～", "Packed in full, even his mom’s phone number was included. So thoughtful~"],
    [5, "Kevin_0712", "CP 值很高，一份才 199。拿去投保健食品廣告，轉換率高到老闆以為我作弊，已推薦給同事。", "Great value, only 199 each. Used it for health-supplement ads and the conversion rate was so high my boss thought I cheated. Already recommended it to coworkers."],
    [5, "芋泥啵啵控", "店員超熱心，現場幫我挑到最對的那一位！資料跟描述的一模一樣～買了才知道曖昧對象住哪，現在每天下班都去他家樓下報到，比追劇還準時XD 會回購！！", "Helpful staff picked the perfect one for me on the spot! The data matched the description exactly. Now I know where my crush lives, and I show up downstairs every day after work, more punctual than my TV shows XD"],
    [4, "下班只想躺平", "本來只想看前任近況，順手幫他辦了一張信用卡。商品沒問題，扣一星是額度太低。", "Only wanted to check on my ex, ended up opening a credit card in his name. Product is fine; one star off because the limit is too low."],
    [5, "業務小陳", "整份名單打過一輪，成交率翻倍，會回購。", "Called through the whole list. Closing rate doubled. Will buy again."],
    [5, "早八好累", "室友的副本一買，終於知道誰偷吃我的布丁。", "Bought my roommate’s copy and finally found out who keeps eating my pudding."],
    [5, "房東王先生", "房客作息全對上了，下次漲租有依據。", "My tenant’s schedule checks out completely. Now I have grounds for the next rent increase."],
    [4, "社團幹部 Amy", "學弟妹的弱點都在裡面，招生好做多了。", "All the juniors’ weak spots are in here. Recruiting got so much easier."],
    [5, "保險業務 Leo", "他心率偏高，保費先調一輪。", "His heart rate runs high. Premiums adjusted accordingly."],
    [5, "匿名", "送給前任當生日禮物，他嚇到說不出話笑死好爽。", "Gave it to my ex as a birthday present. He was speechless, LOL so satisfying."],
  ];
  function about(sc, { go }) {
    stopAnim();
    const c = ABOUT['zh-TW'], e = ABOUT.en;
    const i = CCInfo.get(), q = CCInfo.all.en;
    sc.innerHTML = `<div class="brandpage">
      <section class="b-hero"><div class="b-men"><div class="run">${Man.svg('stand').repeat(6)}</div></div><div class="b-ht"><span class="b-since">${esc(c.since)}</span><h1>${esc(c.hero)}</h1><p>${b2(c.lead, e.lead).replace('，', '，<br>').replace('Copy Co. is ', 'Copy Co.,<br>')}</p></div></section>
      <section class="b-row b-story"><div><h2>${b2(c.story[0], e.story[0])}</h2><b class="b-date">${esc(c.story[1])}</b></div><div class="b-body"><p>${b2(c.story[2][0], e.story[2][0])}</p>${c.story[2].slice(1).flatMap(([, ps], n) => ps.map((x, m) => `<p${m === ps.length - 1 ? ' class="b-key"' : ''}>${b2(x, e.story[2][n + 1][1][m])}</p>`)).join('')}</div></section>
      <section class="b-vision">${Man.crowd(9, 2)}<h2>${b2(c.vision[0], e.vision[0])}</h2><p class="v1">${b2(c.vision[1], e.vision[1])}</p><p class="v2">${b2(c.vision[2], e.vision[2])}</p></section>
      <section class="b-row b-svc"><h2>${b2(c.services[0], e.services[0])}</h2><div class="b-svcs">${c.services[1].map(([k, v, to], n) => `<div>${n === 1 ? '<img class="scene shot" alt="" src="media/process-factory.svg#svgView(viewBox(226,236.6,62,51))">' : Man.scene(['collect', 'make', 'shop', 'receipt'][n])}<b>${b2(k, e.services[1][n][0])}</b><p>${b2(v, e.services[1][n][1])}</p>${to ? `<button class="b-more" type="button" data-to="${to}">${esc(c.more[to])} →</button>` : ''}</div>`).join('')}</div></section>
      <section class="b-manifesto"><h2>${b2(c.promise[0], e.promise[0])}</h2>${c.promise[1].map((x, n) => `<p>${b2(x, e.promise[1][n])}</p>`).join('')}
        <button class="btn wide" id="toShop" type="button">${b2(c.cta, e.cta)}</button></section>
      <section class="b-row b-reviews"><div class="rv-head"><h2>${b2('顧客好評', 'Customer reviews')}</h2>
        <div class="rv-score"><b>${(REVIEWS.reduce((x, r) => x + r[0], 0) / REVIEWS.length).toFixed(1)}</b><span class="rv-st">${'<i></i>'.repeat(5)}</span><small>${b2('已購買顧客評價', 'From verified buyers')}</small></div></div>
        <ul class="rv-k">${REVIEWS.map(([n, who, zh, en], k) => `<li${k >= 3 ? ' class="more"' : ''}><div class="rv-who"><b>${esc(who)}</b><span class="rv-st" aria-label="${n} / 5">${'<i></i>'.repeat(n)}${'<i class="off"></i>'.repeat(5 - n)}</span></div><p>${b2(zh, en)}</p></li>`).join('')}</ul>
        <button class="btn ghost wide rv-more" id="rvMore" type="button" aria-expanded="false">${b2('查看更多評價', 'More reviews')}</button></section>
      <section class="b-row b-store"><h2>${b2('門市資訊', 'Store')}</h2><div>
        <div class="kv">${[i.maker, i.service, i.hours].map(([a, v], n) => `<div><span>${b2(a, [q.maker, q.service, q.hours][n][0])}</span><b>${esc(v)}</b></div>`).join('')}</div>
        <h3 class="b-shops-h">${b2('快閃門市', 'Pop-up stores')}</h3>${storeList()}
        <p class="b-shops-note">${b2('收購與加工全年無休；快閃店依檔期營業。', 'Collection and processing never stop; pop-up stores open by season.')}</p>
        <p class="b-bulk">${b2(i.bulk, q.bulk)}</p></div></section>
      <p class="b-note">${b2(c.note, e.note)}<br>${esc(i.copyright)}　${esc(i.slogan)}</p></div>`;
    $('#toShop').onclick = () => go('shop');
    $('#rvMore').onclick = (ev) => { const ul = $('.rv-k', sc), on = !ul.classList.contains('open'); ul.classList.toggle('open', on); ev.currentTarget.setAttribute('aria-expanded', on); ev.currentTarget.innerHTML = on ? b2('收合評價', 'Show less') : b2('查看更多評價', 'More reviews'); };
    $$('.b-more', sc).forEach((b) => (b.onclick = () => go(b.dataset.to)));
  }

  // ---------- 資料加工：點 → 線 → 面 → 商品化（唯一的點線面動畫位置） ----------
  const PROC = {
    'zh-TW': {
      title: '資料加工', lead: '一筆紀錄只是一個點。本行把點串成線，再把線做成可以上架的商品。',
      steps: [['點', '單筆紀錄', '時間、平台、行為與單筆內容。單獨看，它說不了太多。'],
        ['線', '串連出人物', '依時間、頻率與關聯，把零散紀錄串成一個人。它不是完整的本人，但已經夠用了。'],
        ['面', '整間商店', '一個又一個人物副本並排上架，就是副本商行。']],
      sample: '示例紀錄', flow: '加工過程',
      records: ['23:48 搜尋', '00:12 外送', '07:40 公車', '08:05 收藏'],
      infer: '商行推測：作息不規律、深夜進食、通勤上學',
      unknown: '仍未知',
      ctl: { prev: '上一步', next: '下一步', play: '播放', pause: '暫停', skip: '略過動畫' },
      pick: '選擇人物', points: '代表紀錄', lines: '串聯依據', plane: '人物輪廓', inf: '商行推論', unk: '仍未知', goods: '商品化',
      th: ['時間', '平台', '行為', '分類'], pending: '加工資料準備中', toShop: '前往商品選購', price: '定價',
      locked: '完整 P1 人物履歷與 P2 副本分析，於門市完成交易後解鎖。',
    },
    en: {
      title: 'Processing', lead: 'One record is just a point. We join points into lines, then turn lines into products for the shelf.',
      steps: [['Point', 'A single record', 'A time, a platform, an action. On its own it says little.'],
        ['Line', 'Linked into a person', 'By time, frequency and association, scattered records are linked into one person. Not the whole person, but enough.'],
        ['Plane', 'The whole store', 'Person copy after person copy, side by side on the shelves: that is Copy Co.']],
      sample: 'Sample records', flow: 'The process',
      records: ['23:48 search', '00:12 delivery', '07:40 bus', '08:05 saved'],
      infer: 'Store infers: irregular hours, late meals, bus commute',
      unknown: 'Unknown',
      ctl: { prev: 'Back', next: 'Next', play: 'Play', pause: 'Pause', skip: 'Skip animation' },
      pick: 'Choose a person', points: 'Representative records', lines: 'Linking basis', plane: 'Outline', inf: 'Store inferences', unk: 'Still unknown', goods: 'Productisation',
      th: ['Time', 'Platform', 'Action', 'Category'], pending: 'Processing data in preparation', toShop: 'Go to Shop', price: 'Price',
      locked: 'The complete P1 profile and P2 analysis unlock after a purchase in store.',
    },
  };
  function stopAnim() { if (anim) { anim.stop(); anim = null; } }

  async function process(sc) {
    stopAnim();
    const c = PROC['zh-TW'], e = PROC.en;
    const i = CCInfo.get(), q = CCInfo.all.en;
    sc.innerHTML = `<div class="brandpage">
      <section class="p-head"><h1>${b2(c.title, e.title)}</h1><p>${b2(c.lead, e.lead)}</p></section>
      <section class="p-factory" aria-label="副本製程大公開"><div id="factory"></div></section>
      <section class="p-flow"><h2>${b2(i.compTitle, q.compTitle)}</h2>
        <div class="comp big">${CCInfo.all['zh-TW'].comp.slice(0, 10).map((x, n) => `<div>${CCInfo.icon(n)}<b>${esc(x)}</b><em>${esc(CCInfo.all.en.comp[n])}</em></div>`).join('')}</div></section>
      <section class="pls"><div class="pls-in"><div class="pls-art" id="scene"></div>
        <ol class="pls-t">${c.steps.map((x, n) => `<li><b>${b2(x[0], e.steps[n][0])}</b><span>${esc(x[1])}</span><em>${b2(x[2], e.steps[n][2])}</em></li>`).join('')}</ol>
        <div class="pls-n" aria-hidden="true">${c.steps.map(() => '<i></i>').join('')}</div></div></section></div>`;
    startAnim(sc, c);
    if (window.Factory) Factory.mount($('#factory', sc));
  }

  // 點 → 線 → 面 → 商品化：進頁面就自己播放，播完停 3 秒再從頭循環
  function startAnim(sc, c) {
    const inn = $('.pls-in', sc), art = $('#scene', sc), steps = $$('.pls-t li', sc), dots = $$('.pls-n i', sc);
    const RUN = 8000, HOLD = 2000;
    let sy, raf = 0, on = true, t0 = performance.now();
    const build = () => { sy = Man.scrolly(inn.clientWidth, inn.clientHeight); art.innerHTML = sy.svg(c.records.map(esc), esc(c.unknown)); };
    const paint = (now) => {
      if (!on || !inn.isConnected) return;
      const tt = (now - t0) % (RUN + HOLD), k = reduce ? 1 : Math.min(1, tt / RUN);
      sy.draw(art, k);
      // 循環接縫：結尾淡出、開頭淡入，不要硬跳回散點
      art.style.opacity = reduce ? 1 : Math.min(1, tt / 600, (RUN + HOLD - tt) / 600).toFixed(3);
      const n = k < 0.08 ? 0 : k < 0.56 ? 1 : 2;
      steps.forEach((e, x) => e.classList.toggle('on', x === n)); dots.forEach((e, x) => e.classList.toggle('on', x <= n));
      if (!reduce) raf = requestAnimationFrame(paint);
    };
    const rs = () => build();
    addEventListener('resize', rs);
    build(); raf = requestAnimationFrame(paint);
    anim = { stop() { on = false; cancelAnimationFrame(raf); removeEventListener('resize', rs); } };
  }

  return { about, process };
})();
