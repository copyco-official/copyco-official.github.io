// 資料加工頁「副本製程大公開」：載入設計師的流程圖（media/process-factory.svg，原圖不改），
// 再替圖裡的元件加上動作：方塊從天上掉進漏斗、輸送帶滾輪轉動、帶上的貨跟著前進、機台運作。
// 元件依原圖的圖層順序取用（Illustrator 匯出），換圖時要重新對位。
window.Factory = (() => {
  const SRC = 'media/process-factory.svg';
  let cache = null;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  const wrap = (nodes, cls, style = '') => {
    const g = el('g', { class: cls, style });
    nodes[0].parentNode.insertBefore(g, nodes[0]);
    nodes.forEach((n) => g.appendChild(n));
    return g;
  };
  const tag = (n, cls, style = '') => { n.classList.add(...cls.split(' ')); if (style) n.setAttribute('style', (n.getAttribute('style') || '') + ';' + style); return n; };

  async function mount(host) {
    if (!host) return;
    if (!cache) cache = fetch(SRC).then((r) => r.text());
    let t = await cache;
    t = t.replace(/clippath/g, 'pfclip').replace(/<\?xml[^>]*>/, '');
    host.innerHTML = t;
    const svg = host.querySelector('svg');
    svg.removeAttribute('id'); svg.classList.add('factory');
    svg.setAttribute('preserveAspectRatio', 'xMidYMin meet');
    const top = svg.querySelector('g');
    const K = [...top.children];
    const at = (i) => K[i];
    // 圖上方的綠底標題框不顯示（標題與副標改放在頁面大標題）；上緣空白裁掉一點
    [6, 8, 9, 122].forEach((i) => { at(i).style.display = 'none'; });
    svg.setAttribute('viewBox', '0 16 369.7 459.91');

    // 1 全網撈取：原圖的點改成不斷掉進漏斗的方塊（排在標題框之後，會從標題後面穿過去）
    at(7).style.display = 'none';
    const rain = el('g', { class: 'fx-rain' });
    // 從上方不同位置、不同高度零散飄落，最後都收進漏斗口（不排成一條線）
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 26; i++) {
      const sx = 44 + rnd() * 31, sy = 22 + rnd() * 42, ex = 57.5 + rnd() * 4, ey = 88; // 往漏斗中央（管口）集中
      const s = 1.2 + rnd() * 1.6, d = 2.2 + rnd() * 1.8, rot = (rnd() * 2 - 1) * 160;
      rain.appendChild(el('rect', { x: sx, y: sy, width: s, height: s, class: rnd() < 0.3 ? 'g' : 'w',
        style: `--dx:${(ex - sx).toFixed(1)}px;--dy:${(ey - sy).toFixed(1)}px;--r:${rot.toFixed(0)}deg;animation-duration:${d.toFixed(2)}s;animation-delay:-${(rnd() * d).toFixed(2)}s` }));
    }
    top.insertBefore(rain, at(8));
    // 圓形主機：外圈脈動
    const ring = el('circle', { cx: 103.7, cy: 135.5, r: 14.1, class: 'fx-ring' });
    at(27).parentNode.insertBefore(ring, at(27));
    // 管線上的資料點往右送到螢幕
    wrap([at(84)], 'fx-run fx-in', '--s:16.2px;--d:1.4s');
    wrap([at(85)], 'fx-run fx-out', '--s:16.2px;--d:1.4s');
    // 左側主機的燈號
    [33, 34, 35, 36, 37, 38, 39].forEach((i, n) => tag(at(i), 'fx-led', `animation-delay:${(n * 0.17).toFixed(2)}s`));
    [109, 110, 111, 112, 113, 114, 115, 116, 117, 118].forEach((i, n) => tag(at(i), 'fx-led', `animation-delay:${((n * 0.29) % 1.3).toFixed(2)}s`));

    // 2 交叉比對：三台螢幕逐行打字、比對到的方塊在托盤上跳一下
    [40, 41, 42].forEach((i, m) => [...at(i).querySelectorAll('line')].forEach((l, n) => tag(l, 'fx-type', `animation-delay:${(m * 0.5 + n * 0.35).toFixed(2)}s`)));
    // 抓夾：往下把托盤上的三、四個方塊夾在一起，停住，再放開
    [[44, 45, 46], [71, 72, 73], [66, 67, 68]].forEach((ids, m) => wrap(ids.map(at), 'fx-clamp', `animation-delay:${(m * 0.6).toFixed(2)}s`));

    // 輸送帶：滾輪加上轉動的輻條；第 1、3 條往右，第 2 條往左（依原圖箭頭）
    const spokes = (belt, dir) => {
      [...at(belt).querySelectorAll('circle')].forEach((c) => {
        const bb = c.getBBox(), cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2, r = bb.width / 2;
        const g = el('g', { class: `fx-wheel ${dir}`, style: `transform-box:view-box;transform-origin:${cx}px ${cy}px` });
        g.appendChild(el('rect', { x: cx - 0.3, y: cy - r * 0.85, width: 0.6, height: r * 1.7 }));
        g.appendChild(el('rect', { x: cx - r * 0.85, y: cy - 0.3, width: r * 1.7, height: 0.6 }));
        at(belt).appendChild(g);
      });
    };
    spokes(215, 'cw'); spokes(217, 'ccw'); spokes(212, 'cw');

    // 帶上的貨：等距排列，每一輪剛好往前走一格，所以看起來是連續前進；頭尾各自淡入淡出
    const flow = (items, step, dur, dir) => items.forEach((nodes, n) => {
      const last = n === items.length - 1, first = n === 0;
      const fade = dir > 0 ? (first ? ' fx-in' : last ? ' fx-out' : '') : (first ? ' fx-out' : last ? ' fx-in' : '');
      wrap(nodes.map(at), 'fx-run' + fade, `--s:${dir * step}px;--d:${dur}s`);
    });
    flow([[13], [14], [15], [16]], 14.2, 1.6, 1);                 // 第 1 條：撈到的原料往右
    wrap([at(24)], 'fx-ramp');                                    // 送上斜坡，進到比對台
    flow([[29, 82], [28, 81]], 36.3, 3.2, -1);                    // 第 2 條：人物零件往左
    flow([[78, 80], [79, 77]], 28.6, 2.6, -1);                    // 第 2 條：成箱的紀錄往左進機台
    flow([[126], [125]], 25.2, 2.4, 1);                           // 第 3 條：加料完成往右送去裝訂

    // 3 梳理成線：機械手臂上下、儀表指針擺動、燈號閃
    [133, 134].forEach((i, n) => tag(at(i), 'fx-arm', `animation-delay:${n * 0.6}s`));
    [137, 138, 139, 140, 141].forEach((i, n) => tag(at(i), 'fx-hop', `animation-delay:${(n * 0.25).toFixed(2)}s`));
    tag(at(153), 'fx-needle', 'transform-origin:280.9px 241.9px');
    [143, 144, 145, 146].forEach((i, n) => tag(at(i), 'fx-led', `animation-delay:${(n * 0.22).toFixed(2)}s`));

    // 4 推論加料：齒輪轉、壓印頭往下壓、貼上去的標籤（爆炸貼）跟著轉
    tag(at(124), 'fx-spin');
    wrap([at(47), at(48), at(49)], 'fx-press');
    tag(at(127), 'fx-bob');

    // 5 裝訂建檔：壓頭往下，把人壓進盒子（人被壓扁一下），再抬起
    // 綠色壓塊整塊往下壓到人身上，上方連桿跟著拉長
    { const rod = el('rect', { x: 109.9, y: 347.6, width: 5, height: 9.4, fill: '#00D200', class: 'fx-rod' }); at(208).after(rod, at(205)); } // 壓塊排到灰色件之上，壓下去時蓋在最上層
    tag(at(205), 'fx-ram');
    // 灰色人形是盒內銀色小人的底：跟著壓塊一起下壓，落到小人後面（排到小人之前，才會在小人底下）
    at(176).before(at(208)); tag(at(208), 'fx-ram');
    tag(at(176), 'fx-squash');
    tag(at(157), 'fx-thud');
    // 捲紙軸轉動、機台燈號
    [...at(209).children].slice(1).forEach((c) => tag(c, 'fx-spin', 'transform-box:view-box;transform-origin:203.8px 369px'));
    tag(at(159), 'fx-led'); tag(at(158), 'fx-led', 'animation-delay:.4s');

    // 6 複製出貨：掛著的商品輕輕晃、價標爆炸貼跳動
    [182, 183, 184, 185, 186, 193, 194, 195, 196, 197].forEach((i, n) => tag(at(i), 'fx-swing', `animation-delay:-${((n * 0.43) % 2.4).toFixed(2)}s`));
    tag(at(204), 'fx-tag');
    return svg;
  }
  return { mount };
})();
