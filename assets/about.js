// 品牌理念 /about：以商行口吻自我介紹（品牌故事 → 商品內容 → 加工流程 點線面動畫）。內容依世界觀文件。
(() => {
  const { esc, $, $$ } = CC;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const COPY = {
    'zh-TW': {
      eyebrow: '品牌理念',
      title: '您負責生活，我們負責上架。',
      story: {
        h: '品牌故事',
        p: [
          "2026.05.22",
          "那天，副本商行正式開張。",
          "凌晨兩點，有人躺在床上搜尋前任的名字；三點，點了一份宵夜；早上八點，匆匆刷卡搭上公車，還順手看了幾則自己最愛的運動用品廣告。",
          "對他而言，這只是平凡的一天。",
          "對我們而言，這是一批相當不錯的原料。",
          "人們每天都在生產資料，卻很少有人在意這些資料去了哪裡。搜尋過的問題、買不起的東西，甚至那些打死也不想承認的秘密，全都散落在數位世界的各個角落。",
          "這麼豐富的資源，放著不用，實在可惜。",
          "「不如，我們把人們的生活打包出售？」",
          "於是，副本商行成立了。",
          "我們將零散的數位足跡收集、分類、整理，再加上一點分析與推論，拼湊出一個人的生活輪廓。接著替他編號、製作包裝、貼上價標，正式上架。",
          "就這樣，一個原本與我們素不相識的人，成為了一件商品。",
          "首批推出的 A 系列在學人物副本，共計 20 款。不同的身分、個性、生活習慣與私人秘密，各有特色，任君挑選。",
          "至於本人知不知道自己已經上架？",
          "不重要啦，這並不影響商品的正常販售。",
          '本店另提供人物副本批量訂購、客製化搜集資料與加工服務，大量採購另享優惠。客服專線 078‑9777‑5899。',
        ],
        creator: '',
      },
      anatomy: {
        h: '商品內容',
        lead: '每一盒「個人數位足跡全套組」售價 NT$ 199，內含以下四項。',
        parts: [
          ['壓克力人物', '高約 70 mm 的透明壓克力人偶，正面印上本人的日常穿著與特徵，一眼認出是誰。'],
          ['透明泡殼', '密封保存，成排吊掛上架，方便挑選。'],
          ['背卡', '印有商品編號、副本編號、加工批次與條碼。結帳時刷背面條碼，即解鎖完整人物檔案。'],
          ['說明書', '產品使用方法與副本製程大公開，全系列共用。'],
        ],
        ids: [['PRODUCT ID', 'CC-A001', '商品編號：A 為在學系列，001 為第 1 位人物'], ['COPY NO.', '000001', '副本編號：同一位人物每複製一份，加一號'], ['BATCH NO.', 'B-YYMMDD', '加工批次：同一天出廠的副本共用'], ['LOG DATE', 'YYYY.MM.DD', '足跡紀錄日：該筆行為實際發生的日子']],
      },
      process: {
        h: '加工流程｜點 → 線 → 面',
        lead: '一筆足跡，就是一個點。同一個人的點串起來，就是他生活的線。人們整排上架，就是本店。',
        sample: '以下為示例紀錄。',
        steps: [
          ['收購', '點', '手機、電腦、會員卡上的 App 在背景把足跡送進本店：某個時間、某個平台、某個操作。單獨一筆，賣不了錢。'],
          ['比對串聯', '線', '本店把散落的點對上同一個人，依時間串成一條線：23:48 搜尋「宵夜外送」→ 00:12 外送送達宿舍區 → 07:40 公車刷卡 → 08:05 收藏「期末報告模板」。'],
          ['推論加料', '線', '線一旦成形，本店便替它補上意義：「作息不規律、常在深夜進食、搭公車通勤、正值期末」。推論免費附贈。'],
          ['裝訂建檔', '線', '推論連同挑選過的紀錄，裝訂成一份人物檔案，評定完整度、蓋上本店認證，裝進吊卡。'],
          ['上架', '面', '同一份檔案複製成副本，以統一規格成排上架。在貨架上，每一位都只剩編號、標籤與一句話。'],
        ],
        records: ['23:48 搜尋', '00:12 外送', '07:40 公車', '08:05 收藏'],
        infer: '本店推論：作息不規律、深夜進食、通勤上學、正值期末',
        unknownMark: '本店不過問',
        tri: [
          ['紀錄顯示', ['23:48 有一次「宵夜外送」搜尋', '00:12 有一筆外送訂單送達宿舍區', '07:40 有一筆公車刷卡', '08:05 收藏了一份報告模板']],
          ['本店推論', ['這個人作息不規律', '常在深夜進食', '搭公車通勤上學', '正值期末、壓力大']],
          ['本店不過問', ['熬夜是在讀書、打工，還是失眠', '外送是一個人吃，還是和室友分', '那天之外的日子是不是也這樣', '這些紀錄是不是別人代操作']],
        ],
        triNote: '同一組紀錄可以推出很多種結論。紀錄不會說為什麼，本店也從不過問。',
        controls: { play: '播放', pause: '暫停', prev: '上一步', next: '下一步', skip: '略過動畫，看文字說明', replay: '重新播放動畫' },
        staticNote: '已依您的「減少動態效果」設定，改為靜態說明。',
      },
      outro: ['新品每日入庫，熱銷款持續補貨。', '前往人物型錄'],
    },
    en: {
      eyebrow: 'About',
      title: 'You live it. We list it.',
      story: {
        h: 'Our story',
        p: [
          "2026.05.22",
          "That day, Copy Co. officially opened its doors.",
          "At 2 a.m., someone lay in bed searching for their ex's name. At 3 a.m., they ordered a late-night snack. By 8 a.m., they had tapped their transit card, rushed onto a bus, and browsed a few ads for their favorite sporting goods.",
          "To them, it was just another ordinary day.",
          "To us, it was a rather promising batch of raw materials.",
          "People produce data every day, yet rarely pay attention to where it goes. The questions they've searched for, the things they can't afford, and even the secrets they'd never admit to — all scattered across the digital world.",
          "Such an abundant resource. What a waste to leave it unused.",
          "“Why don't we package people's lives and sell them?”",
          "And so, Copy Co. was born.",
          "We collect, classify, and organize scattered digital footprints. With a little analysis and inference, we piece together a profile of someone's life. Then we assign it a number, design its packaging, attach a price tag, and put it on the shelf.",
          "Just like that, a complete stranger becomes a product.",
          "Our debut collection, the A Series, features 20 student profiles. Different identities, personalities, daily habits, and private secrets. Each with its own unique features, all ready for your selection.",
          "As for whether they know they’ve been put up for sale?",
          "Well, who cares? It doesn't affect product availability.",
          'We also take bulk orders, custom data collection and processing of all kinds, with discounts for volume. Customer service 078‑9777‑5899.',
        ],
        creator: '',
      },
      anatomy: {
        h: 'What is in the box',
        lead: 'Each Complete Personal Digital Footprint set costs NT$ 199 and contains four items.',
        parts: [
          ['Acrylic figure', 'A clear acrylic figure about 70 mm tall, printed with the person’s everyday clothes and features. You will know who it is.'],
          ['Clear blister', 'Sealed and ready to hang in rows on the shelf.'],
          ['Back card', 'Printed with product ID, copy number, batch and barcode. Scan the barcode at the counter to unlock the full file.'],
          ['Manual', 'How to use the product and how a copy is made. Shared by the whole series.'],
        ],
        ids: [['PRODUCT ID', 'CC-A001', 'A for the student series, 001 for the first person'], ['COPY NO.', '000001', 'Goes up by one with every copy of the same person'], ['BATCH NO.', 'B-YYMMDD', 'Shared by copies made on the same day'], ['LOG DATE', 'YYYY.MM.DD', 'The day the action actually happened']],
      },
      process: {
        h: 'Processing | Dot → Line → Store',
        lead: 'Each record is a dot. Link one person’s dots and you get the line of a life. People on the shelf, row after row: that is our store.',
        sample: 'Sample records below.',
        steps: [
          ['Collect', 'Dot', 'Apps on phones, computers and member cards send footprints to us in the background: a time, a platform, an action. One record alone is worth nothing.'],
          ['Match & link', 'Line', 'We match scattered dots to one person and link them in time order: 23:48 search "late-night delivery" → 00:12 delivery to a dorm area → 07:40 bus tap → 08:05 saved a "final report template".'],
          ['Infer', 'Line', 'Once the line exists, we give it meaning: "irregular hours, eats late, commutes by bus, in exam season". Inferences come free.'],
          ['Bind', 'Line', 'Inferences and selected records are bound into one person file, rated for completeness, stamped VERIFIED and packed into a blister card.'],
          ['Shelve', 'Store', 'The file is copied and shelved in rows to one spec. On the shelf, each person is just an ID, some tags and one line.'],
        ],
        records: ['23:48 search', '00:12 delivery', '07:40 bus', '08:05 saved'],
        infer: 'We infer: irregular hours, late meals, bus commute, exam season',
        unknownMark: 'Not our concern',
        tri: [
          ['Records show', ['A "late-night delivery" search at 23:48', 'A delivery order to a dorm area at 00:12', 'A bus tap at 07:40', 'A report template saved at 08:05']],
          ['We infer', ['Keeps irregular hours', 'Often eats late at night', 'Commutes to school by bus', 'In exam season, under pressure']],
          ['Not our concern', ['Up late studying, working, or unable to sleep', 'A meal for one, or shared with a roommate', 'Whether every other day is like this', 'Whether someone else made these records']],
        ],
        triNote: 'The same records can lead to many conclusions. Records never say why, and we never ask.',
        controls: { play: 'Play', pause: 'Pause', prev: 'Back', next: 'Next', skip: 'Skip animation, read the text', replay: 'Replay animation' },
        staticNote: 'Showing a static explanation because your device asks for reduced motion.',
      },
      outro: ['New arrivals daily. Bestsellers restocked.', 'Browse the catalogue'],
    },
  };

  // ---------- 動畫場景（SVG） ----------
  const W = 960, H = 440;
  const seeded = (n) => { let x = 7; return Array.from({ length: n }, () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }); };
  const R = seeded(80);
  const dots = Array.from({ length: 34 }, (_, i) => ({ x: 60 + R[i * 2] * 840, y: 50 + R[i * 2 + 1] * 300 }));
  const picks = [3, 11, 19, 27]; // 挑選的四點
  const linePos = [[170, 210], [370, 150], [570, 230], [770, 170]];
  const shelf = Array.from({ length: 15 }, (_, i) => ({ x: 150 + (i % 5) * 140, y: 70 + Math.floor(i / 5) * 110 }));

  function sceneSvg(c) {
    return `<svg viewBox="0 0 ${W} ${H}" class="pls" role="img" aria-labelledby="plsCap">
      <defs><filter id="glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <g class="shelf">${shelf.map((b, i) => `<g class="sbox" style="--d:${i * 60}ms" transform="translate(${b.x} ${b.y})"><rect x="-44" y="-36" width="88" height="80" rx="3"/><circle cx="0" cy="-26" r="4" class="hole"/><text y="34" text-anchor="middle">CC-A${String(i + 1).padStart(3, '0')}</text></g>`).join('')}
        <line x1="90" x2="870" y1="122" y2="122" class="rail"/><line x1="90" x2="870" y1="232" y2="232" class="rail"/><line x1="90" x2="870" y1="342" y2="342" class="rail"/></g>
      <g class="cloud">${dots.map((d, i) => `<circle class="pt${picks.includes(i) ? ' pk' : ''}" cx="${d.x}" cy="${d.y}" r="${picks.includes(i) ? 7 : 5}" style="--d:${i * 40}ms"/>`).join('')}</g>
      <polyline class="link" points="${linePos.map((p) => p.join(',')).join(' ')}" pathLength="1"/>
      <g class="sel">${linePos.map((p, i) => `<g class="node" transform="translate(${p[0]} ${p[1]})"><circle r="9" filter="url(#glow)"/><text y="-18" text-anchor="middle">${esc(c.records[i])}</text></g>`).join('')}</g>
      <g class="unk">${[[270, 200], [470, 170], [670, 220]].map((p) => `<g transform="translate(${p[0]} ${p[1]})"><circle r="12"/><text y="5" text-anchor="middle">?</text></g>`).join('')}<text x="480" y="300" text-anchor="middle" class="unklabel">${esc(c.unknownMark)}</text></g>
      <g class="infer"><rect x="150" y="320" width="660" height="56" rx="4"/><text x="480" y="354" text-anchor="middle">${esc(c.infer)}</text></g>
      <g class="pack" transform="translate(480 210)"><rect x="-70" y="-90" width="140" height="180" rx="4"/><circle cy="-74" r="6" class="hole"/><rect x="-56" y="-56" width="40" height="112" class="cell"/><rect x="-8" y="-56" width="64" height="112" class="cell"/><text y="78" text-anchor="middle">CC-A001</text></g>
    </svg>`;
  }

  function render(main) {
    const c = COPY[CC.getLang()];
    const p = c.process;
    main.innerHTML = `
      <style>
        .ab-hero{padding:12px 0 8px}
        .ab-sec{border-top:2px solid #000;padding:28px 0;margin-top:28px}
        .ab-sec h2{margin:0 0 10px;font-size:24px}
        .creator{border:1px dashed #5A5A5A;padding:12px 16px;font-size:14px;color:#5A5A5A;margin-top:16px;max-width:72ch}
        .anat{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px;align-items:start}
        .anat ol{margin:0;padding-left:1.4em}.anat li{margin:0 0 10px}
        .anat svg{width:100%;height:auto;background:#000;border-radius:2px}
        .ids{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;margin-top:16px}
        .ids div{border:1px solid #000;padding:8px 10px;font-size:13px}.ids b{display:block;font-family:var(--mono);font-size:15px}
        .plsbox{background:#000;color:#fff;margin-top:16px;position:relative}
        .pls{width:100%;height:auto;display:block}
        .pls .pt{fill:#5A5A5A;opacity:0;transition:opacity .5s var(--d),fill .5s}
        .pls .link{fill:none;stroke:#00D200;stroke-width:3;stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset 1.4s ease}
        .pls .node,.pls .unk,.pls .infer,.pls .pack,.pls .sbox{opacity:0;transition:opacity .6s,transform .8s}
        .pls .node circle{fill:#00D200}.pls text{fill:#fff;font:14px var(--sans)}
        .pls .unk circle{fill:none;stroke:#AAAAAA;stroke-dasharray:4 3}.pls .unk text{fill:#AAAAAA;font-weight:700}.pls .unklabel{font-size:13px}
        .pls .infer rect{fill:#00D200}.pls .infer text{fill:#000;font-weight:700;font-size:16px}
        .pls .pack rect{fill:#000;stroke:#fff;stroke-width:2}.pls .pack .cell{fill:none;stroke:#AAAAAA}.pls .hole{fill:#000;stroke:#fff}
        .pls .sbox rect{fill:#000;stroke:#AAAAAA}.pls .sbox text{font:11px var(--mono);fill:#AAAAAA}.pls .rail{stroke:#5A5A5A}
        .pls .shelf .rail{opacity:0;transition:opacity .6s}
        .s0 .pt,.s1 .pt,.s2 .pt{opacity:1}
        .s0 .pt.pk{fill:#fff}
        .s1 .pt:not(.pk),.s2 .pt:not(.pk){opacity:.18}.s1 .pt.pk,.s2 .pt.pk{opacity:0}
        .s1 .link,.s2 .link{stroke-dashoffset:0}.s1 .node,.s2 .node{opacity:1}
        .s2 .unk,.s2 .infer{opacity:1}
        .s3 .pack{opacity:1}
        .s4 .sbox{opacity:1;transition-delay:var(--d)}.s4 .shelf .rail{opacity:1}.s4 .sbox:first-child rect{stroke:#00D200;stroke-width:2}
        .plsbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px 14px;border-top:1px solid #000}
        .plsbar button{background:transparent;color:#fff;border:1px solid #5A5A5A;min-height:44px;padding:6px 14px;font:inherit;cursor:pointer}
        .plsbar button:hover{border-color:#fff}
        .plsbar .skip{margin-left:auto}
        .stepper{display:flex;gap:6px;list-style:none;padding:0;margin:0 0 0 6px;flex-wrap:wrap}
        .stepper li{font-size:13px;color:#AAAAAA;border-bottom:3px solid #5A5A5A;padding:2px 4px}
        .stepper li.on{color:#fff;border-color:#00D200}
        .cap{padding:4px 14px 16px;min-height:5.6em}.cap b{color:#00D200}
        .tri3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:16px}
        .tri3 > div{border-top:4px solid #000;padding-top:8px}.tri3 > div:nth-child(2){border-color:#00D200}.tri3 > div:nth-child(3){border-color:#AAAAAA}
        .tri3 ul{padding-left:1.1em;margin:6px 0 0}
        .staticpls{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:12px}
        .staticpls figure{margin:0;background:#000;color:#fff;padding:10px}.staticpls svg{width:100%;height:auto}.staticpls figcaption{font-size:14px;margin-top:6px}
        @media (max-width:720px){.anat,.tri3,.staticpls{grid-template-columns:1fr}.plsbar .skip{margin-left:0}}
      </style>
      <section class="ab-hero"><div class="eyebrow">${esc(c.eyebrow)}</div><h1>${esc(c.title)}</h1>
        <nav class="scroll" style="display:flex;gap:14px;font-size:14px;margin-top:8px"><a href="#story">${esc(c.story.h)}</a><a href="#anatomy">${esc(c.anatomy.h)}</a><a href="#process">${esc(p.h)}</a></nav></section>

      <section class="ab-sec" id="story"><h2>${esc(c.story.h)}</h2>${c.story.p.map((x) => `<p class="lead" style="color:#000">${esc(x)}</p>`).join('')}
        <p style="font-weight:700;letter-spacing:.08em">${esc(CC.t('brand.tagline'))}</p>
        ${c.story.creator ? `<div class="creator">${esc(c.story.creator)}</div>` : ''}</section>

      <section class="ab-sec" id="anatomy"><h2>${esc(c.anatomy.h)}</h2><p class="lead">${esc(c.anatomy.lead)}</p>
        <div class="anat">${packageSvg()}<ol>${c.anatomy.parts.map(([h, d]) => `<li><b>${esc(h)}</b><br>${esc(d)}</li>`).join('')}</ol></div>
        <div class="ids">${c.anatomy.ids.map(([k, v, d]) => `<div><span class="eyebrow">${esc(k)}</span><b>${esc(v)}</b>${esc(d)}</div>`).join('')}</div></section>

      <section class="ab-sec" id="process"><h2>${esc(p.h)}</h2><p class="lead">${esc(p.lead)}</p><p style="font-size:13px;color:#5A5A5A">${esc(p.sample)}</p>
        <div class="plsbox" id="plsbox" ${reduce ? 'hidden' : ''}>
          <div id="scene" class="s-1">${sceneSvg(p)}</div>
          <div class="cap" id="plsCap" aria-live="polite"></div>
          <div class="plsbar"><button type="button" id="pPrev">${esc(p.controls.prev)}</button><button type="button" id="pPlay">${esc(p.controls.pause)}</button><button type="button" id="pNext">${esc(p.controls.next)}</button>
            <ol class="stepper" id="stepper">${p.steps.map((s) => `<li>${esc(s[0])}</li>`).join('')}</ol>
            <button type="button" class="skip" id="pSkip">${esc(p.controls.skip)}</button></div>
        </div>
        <div id="staticBox" ${reduce ? '' : 'hidden'}>
          ${reduce ? `<p class="notice">${esc(p.staticNote)}</p>` : `<p><button class="btn ghost" type="button" id="pReplay">${esc(p.controls.replay)}</button></p>`}
          ${staticPanels(p)}
          <ol>${p.steps.map((s) => `<li><b>${esc(s[0])}（${esc(s[1])}）</b>：${esc(s[2])}</li>`).join('')}</ol>
        </div>
        <div class="tri3">${p.tri.map(([h, items]) => `<div><b>${esc(h)}</b><ul>${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>
        <p class="lead" style="margin-top:14px">${esc(p.triNote)}</p></section>

      <section class="ab-sec"><p class="lead" style="color:#000">${esc(c.outro[0])}</p><a class="btn" href="/">${esc(c.outro[1])}</a></section>`;
    if (!reduce) startAnimation(p);
    else { const b = $('#pReplay'); if (b) b.remove(); }
    if ($('#pReplay')) $('#pReplay').onclick = () => { $('#staticBox').hidden = true; $('#plsbox').hidden = false; go(0, true); };
  }

  let timer = null, step = -1, playing = true, steps = null, go = () => {};
  function startAnimation(p) {
    steps = p.steps;
    const scene = $('#scene');
    const show = (i) => {
      step = i;
      scene.className = 's' + i;
      $('#plsCap').innerHTML = `<b>${i + 1}／${steps.length}　${esc(steps[i][0])}（${esc(steps[i][1])}）</b><br>${esc(steps[i][2])}`;
      $$('#stepper li').forEach((li, k) => li.classList.toggle('on', k === i));
    };
    const tick = () => { if (step < steps.length - 1) show(step + 1); else stop(); };
    const stop = () => { clearInterval(timer); timer = null; playing = false; $('#pPlay').textContent = p.controls.play; };
    const play = () => { clearInterval(timer); playing = true; $('#pPlay').textContent = p.controls.pause; timer = setInterval(tick, 4200); };
    go = (i, autoplay) => { show(i); if (autoplay) play(); };
    $('#pNext').onclick = () => { stop(); show(Math.min(step + 1, steps.length - 1)); };
    $('#pPrev').onclick = () => { stop(); show(Math.max(step - 1, 0)); };
    $('#pPlay').onclick = () => { if (playing) stop(); else { if (step >= steps.length - 1) show(0); play(); } };
    $('#pSkip').onclick = () => { stop(); $('#plsbox').hidden = true; $('#staticBox').hidden = false; $('#staticBox').scrollIntoView({ block: 'start' }); };
    // 捲到資料加工段落才開始播放
    const io = new IntersectionObserver((en) => { if (en[0].isIntersecting && step === -1) { io.disconnect(); go(0, true); } }, { threshold: 0.35 });
    io.observe($('#plsbox'));
  }

  function staticPanels(p) {
    const pts = dots.slice(0, 18).map((d) => `<circle cx="${d.x / 3}" cy="${d.y / 3 + 10}" r="3" fill="#AAAAAA"/>`).join('');
    const line = `<polyline points="${linePos.map(([x, y]) => `${x / 3},${y / 3}`).join(' ')}" fill="none" stroke="#00D200" stroke-width="2"/>${linePos.map(([x, y]) => `<circle cx="${x / 3}" cy="${y / 3}" r="4" fill="#00D200"/>`).join('')}`;
    const plane = shelf.map((b) => `<rect x="${b.x / 3 - 12}" y="${b.y / 3 - 10}" width="24" height="24" fill="none" stroke="#AAAAAA"/>`).join('');
    return `<div class="staticpls">
      <figure><svg viewBox="0 0 320 140">${pts}</svg><figcaption><b>${esc(p.steps[0][1])}</b>　${esc(p.steps[0][0])}</figcaption></figure>
      <figure><svg viewBox="0 0 320 140">${line}</svg><figcaption><b>${esc(p.steps[1][1])}</b>　${esc(p.steps[1][0])} → ${esc(p.steps[2][0])} → ${esc(p.steps[3][0])}</figcaption></figure>
      <figure><svg viewBox="0 0 320 140">${plane}</svg><figcaption><b>${esc(p.steps[4][1])}</b>　${esc(p.steps[4][0])}</figcaption></figure></div>`;
  }

  // 商品構成示意（佔位插圖，以定稿與打樣為準）
  function packageSvg() {
    return `<svg viewBox="0 0 400 460" role="img" aria-label="${esc(CC.getLang() === 'en' ? 'Package diagram' : '包裝構成示意圖')}">
      <rect x="60" y="20" width="280" height="420" rx="6" fill="#000" stroke="#AAAAAA"/>
      <rect x="170" y="34" width="60" height="18" rx="9" fill="#000" stroke="#AAAAAA"/>
      <rect x="84" y="64" width="232" height="34" fill="#000" stroke="#5A5A5A"/><text x="200" y="86" fill="#fff" font-size="13" text-anchor="middle" font-family="monospace">CC-A001 · B-YYMMDD</text>
      <rect x="84" y="112" width="74" height="270" rx="10" fill="rgba(255,255,255,.06)" stroke="#fff"/>
      <path d="M96 140 l50 18 l-50 18 l50 18 l-50 18 l50 18 l-50 18 l50 18" fill="none" stroke="#00D200" stroke-width="2"/>
      <rect x="168" y="112" width="148" height="270" rx="14" fill="rgba(255,255,255,.06)" stroke="#fff"/>
      <g fill="rgba(255,255,255,.15)" stroke="#fff" stroke-width="1.5"><circle cx="242" cy="160" r="22"/><rect x="216" y="186" width="52" height="96" rx="18"/><rect x="200" y="194" width="14" height="76" rx="7"/><rect x="270" y="194" width="14" height="76" rx="7"/><rect x="222" y="278" width="16" height="84" rx="7"/><rect x="246" y="278" width="16" height="84" rx="7"/></g>
      <g fill="#fff">${Array.from({ length: 22 }, (_, i) => `<rect x="${120 + i * 7}" y="396" width="${i % 3 ? 2 : 4}" height="28"/>`).join('')}</g>
      <g font-size="14" fill="#00D200" font-weight="700"><text x="24" y="250">4</text><text x="356" y="250">1</text><text x="356" y="120">2</text><text x="24" y="86">3</text></g>
    </svg>`;
  }

  CC.mountPublic('about', render);
})();
