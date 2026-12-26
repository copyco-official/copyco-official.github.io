// 資料加工頁「副本製程大公開」：載入設計師的橫式流程圖（media/process-factory-wide.svg，原圖不改），
// 替圖裡的元件加上動作，再用鏡頭帶著看：從左到右慢慢掃過整條流程 → 1、2、3、4、5、6 各停 5 秒 → 再從頭掃，一直循環。
// 全程同一個縮放比例、同一個高度，鏡頭只有水平移動；掃完和第 6 步結束後，都快速掃回 1。
// 元件依原圖的圖層順序取用（Illustrator 匯出），換圖時要重新對位。舊的直式圖 process-factory.svg 仍給品牌理念頁使用。
window.Factory = (() => {
  const SRC = 'media/process-factory-wide.svg';
  // 時間（毫秒）：掃過整條流程、掃的頭尾各停一下、每一步停多久、步驟之間平移、快速掃回 1
  const T = { sweep: 5000, edge: 500, step: 5000, move: 1200, back: 1000 };
  // 鏡頭（原圖座標）：全程固定的寬度與上下範圍；X＝每一步的畫面中心
  const VIEW = { w: 146, top: 283, bottom: 402 };
  const X = [106, 219.5, 360, 490, 610, 737.4];
  let cache = null, stop = null;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  const wrap = (nodes, cls, style = '') => {
    const g = el('g', { class: cls, style });
    nodes[0].parentNode.insertBefore(g, nodes[0]);
    nodes.forEach((n) => g.appendChild(n));
    return g;
  };
  const tag = (n, cls, style = '') => { n.classList.add(...cls.split(' ')); if (style) n.setAttribute('style', (n.getAttribute('style') || '') + ';' + style); return n; };
  const span = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

  // 橫式圖專用的動作（其餘沿用 kiosk-v3.css 的 fx-）
  const CSS = `
    /* 螢幕放在桌上、觀眾站著看：這一頁整組往上 */
    @media (orientation:portrait) and (min-width:701px){
      #screen#screen .p-head{padding-top:56px!important;padding-bottom:0!important}
      #screen#screen .p-factory{padding:80px 0 0!important}}
    svg.factory.wide text{font-family:var(--tc-font,'COPY Zev Hei')}
    svg.factory.wide .num{font-family:var(--en-font,'Google Sans Flex')}
    svg.factory.wide :is(.pw-5,.pw-6,.pw-7,.pw-10) tspan{letter-spacing:.04em}
    .wide .fx-ram{animation-name:fxRamW}
    @keyframes fxRamW{0%,12%,100%{transform:translateY(0)}40%,55%{transform:translateY(15.9px)}82%{transform:translateY(0)}}
    .wide .fx-ram.fx-shell{animation-name:fxRamW,fxShellW}
    @keyframes fxShellW{0%,16%,82%,100%{opacity:1}40%,55%{opacity:.35}}
    .wide .fx-rod{animation-name:fxRodW}
    @keyframes fxRodW{0%,12%,100%{transform:scaleY(1)}40%,55%{transform:scaleY(4.18)}82%{transform:scaleY(1)}}
    .wide .fx-lift{animation:fxLiftW 1.8s ease-in-out infinite}
    /* 不閃：雨滴掉進漏斗才不見；脈動從圓後面出來；打字的線底下留一條暗線 */
    .wide .fx-rain rect{animation-name:fxRainW}
    @keyframes fxRainW{0%{transform:translate(0,0) rotate(0);opacity:0}15%,100%{opacity:1}100%{transform:translate(var(--dx),var(--dy)) rotate(var(--r))}}
    .wide .fx-ring{animation-name:fxRingW}
    @keyframes fxRingW{0%{transform:scale(.9);opacity:.9}100%{transform:scale(1.45);opacity:0}}
    .wide .fx-wheel.cw{animation-duration:1.8s}
    .wide .fx-go{animation:var(--k) var(--d) linear infinite}
    .wide .fx-box{transform-origin:50% 50%}
    @keyframes fxLiftW{0%,100%{transform:translateY(0)}50%{transform:translateY(var(--up))}}`;

  // 沿路線等速走：pts＝[x 位移, y 位移, 角度]，依距離換算成百分比
  const route = (name, pts) => {
    let len = 0; const at = pts.map((q, i) => (len += i ? Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) : 0));
    return `@keyframes ${name}{${pts.map((q, i) => `${(at[i] / len * 100).toFixed(3)}%{transform:translate(${q[0].toFixed(2)}px,${q[1].toFixed(2)}px) rotate(${q[2] || 0}deg)}`).join('')}}`;
  };

  async function mount(host) {
    if (!host) return;
    if (stop) stop();
    if (!document.getElementById('factoryCss')) { const c = document.createElement('style'); c.id = 'factoryCss'; c.textContent = CSS; document.head.append(c); }
    if (!cache) cache = fetch(SRC).then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); }).catch((e) => { cache = null; throw e; });
    let t = await cache;
    if (!host.isConnected) return;
    // class 與裁切區改名，不影響頁面其他圖；顏色對齊網頁規範的五個色
    t = t.slice(t.indexOf('<svg')).replace(/clippath/g, 'pwclip').replace(/cls-/g, 'pw-')
      .replace(/#4ab034/gi, '#00D200').replace(/#040000|#221714/gi, '#000').replace(/#aaa8a8|#aaaaa9/gi, '#AAAAAA').replace(/#595a5a|#5f5f5f/gi, '#5A5A5A');
    host.innerHTML = t;
    const svg = host.querySelector('svg');
    svg.removeAttribute('id'); svg.classList.add('factory', 'wide');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    const K = [...svg.children];
    const at = (i) => K[i];
    at(1).remove(); // 整張黑底：頁面本來就是黑的
    // 純數字、編號用英文字體
    svg.querySelectorAll('.pw-9,.pw-23,.pw-24,.pw-25,.pw-32').forEach((x) => x.classList.add('num'));

    // 說明文字：同一行接著排（只留每行第一段的位置），中英夾雜才不會疊字
    svg.querySelectorAll('.pw-5,.pw-6,.pw-7,.pw-10').forEach((x) => { let y = null; [...x.children].forEach((s) => { if (s.getAttribute('y') === y) { s.removeAttribute('x'); s.removeAttribute('y'); } else y = s.getAttribute('y'); }); });

    // 1 全網撈取：原圖的點改成不斷掉進漏斗的方塊
    span(62, 94).forEach((i) => { at(i).style.display = 'none'; });
    const rain = el('g', { class: 'fx-rain' });
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 26; i++) {
      const sx = 46 + rnd() * 26, sy = 284 + rnd() * 16, ex = 58 + rnd() * 3.4, ey = 320;
      const s = 1.05 + rnd() * 1.4, d = 2.2 + rnd() * 1.8, rot = (rnd() * 2 - 1) * 160;
      rain.appendChild(el('rect', { x: sx, y: sy, width: s, height: s, class: rnd() < 0.3 ? 'g' : 'w',
        style: `--dx:${(ex - sx).toFixed(1)}px;--dy:${(ey - sy).toFixed(1)}px;--r:${rot.toFixed(0)}deg;animation-duration:${d.toFixed(2)}s;animation-delay:-${(rnd() * d).toFixed(2)}s` }));
    }
    svg.insertBefore(rain, at(61)); // 排在漏斗之前，掉進去就看不見
    // 圓形主機：外圈脈動
    svg.insertBefore(el('circle', { cx: 97.63, cy: 356.48, r: 11.99, class: 'fx-ring' }), at(109));
    // 管線上的資料點：從圓形主機後面出來，走進螢幕後面，中間不會消失
    { const g = el('g', { class: 'fx-run', style: '--s:13.8px;--d:1.4s' });
      for (let i = -2; i < 3; i++) g.appendChild(el('circle', { cx: 123 + i * 13.8, cy: 360.9, r: 2.63, fill: '#00D200' }));
      at(58).after(g); at(176).remove(); at(177).remove(); }

    // 2 交叉比對：三台螢幕逐行打字；抓夾往下夾住方塊，停住，再放開
    [[130, 131, 132], [138, 139, 140], [146, 147, 148]].forEach((ids, m) => ids.forEach((i, n) => { const dim = at(i).cloneNode(); dim.setAttribute('opacity', '.35'); at(i).before(dim); tag(at(i), 'fx-type', `animation-delay:${(m * 0.5 + n * 0.35).toFixed(2)}s`); }));
    [[150, 151, 152], [163, 164, 165], [158, 159, 160]].forEach((ids, m) => wrap(ids.map(at), 'fx-clamp', `animation-delay:${(m * 0.6).toFixed(2)}s`));

    // 輸送帶：滾輪加上轉動的輻條，整條往右
    span(3034, 3114).forEach((i) => {
      const cx = +at(i).getAttribute('cx'), cy = +at(i).getAttribute('cy'), r = 1.9;
      const g = el('g', { class: 'fx-wheel cw', style: `transform-box:view-box;transform-origin:${cx}px ${cy}px` });
      g.appendChild(el('rect', { x: cx - 0.25, y: cy - r * 0.85, width: 0.5, height: r * 1.7 }));
      g.appendChild(el('rect', { x: cx - r * 0.85, y: cy - 0.25, width: r * 1.7, height: 0.5 }));
      at(i).after(g);
    });

    // 帶上的貨：每一件都走完整段路、編號不變；從零件後面出來、走到零件後面才換下一輪，不淡出
    const V = 9, P = 24 / V; // 輸送帶速度（每秒走幾單位）、每隔幾秒來一件
    const kf = [];
    const line = (ids, base, from, name, labels, before, ends, clipTo = 640) => {
      const g = el('g'), total = 24 * labels.length, D = P * labels.length, e = (0.7 / D * 100).toFixed(2);
      const a = from - base, z = a + total, X0 = (x, sy) => `transform:translate(${x.toFixed(2)}px,${sy}px)`, k = 0.7 / D * total;
      kf.push(`@keyframes ${name}{0%{${X0(a, ends[0])}}${e}%{${X0(a + k, 0)}}${100 - e}%{${X0(z - k, 0)}}100%{${X0(z, ends[1])}}}`);
      labels.forEach((n, i) => {
        const one = el('g', { class: 'fx-go', style: `--k:${name};--d:${D.toFixed(3)}s;animation-delay:-${(i * P).toFixed(3)}s;transform:translateX(${(a + i * 24).toFixed(2)}px)` });
        ids.forEach((q) => { const c = at(q).cloneNode(true); if (c.tagName === 'text') c.textContent = n; one.appendChild(c); });
        g.appendChild(one);
      });
      g.setAttribute('clip-path', `url(#${name}C)`);
      const c = el('clipPath', { id: `${name}C` }); c.appendChild(el('rect', { x: 240, y: 340, width: clipTo - 240, height: 49.75 })); svg.querySelector('defs').appendChild(c); // 帶面以下看不到：從帶子裡升上來、沉下去
      before.before(g);
    };
    // 編號小的走在前面
    line(span(3, 10), 308.35, 255, 'fxCrateW', ['A011', 'A010', 'A009', 'A008'], at(35), [15, 0]);                          // 成箱的紀錄：從帶子裡升上來 → 走進機台
    const who = ['A008', 'A007', 'A006', 'A004', 'A003', 'A002'];
    line(span(27, 34), 402.31, 356, 'fxLieW', who, at(35), [0, 14]);                                                      // 理好的人物：從機台後面出來 → 過了加料站沉下去
    line(span(251, 260), 571.6, 500, 'fxStandW', who, at(241), [24, 0], 600);                                    // 同一個人站著升上來、貼上標籤 → 走進包裝後面
    [...span(3, 34), ...span(168, 175), ...span(241, 270)].forEach((i) => at(i).remove());
    // 撈到的原料：從管口掉下來 → 往右 → 爬上斜坡 → 併進托盤第一格
    { const pts = [[0, -9], [0, 0], [48.2, 0], [51.3, -0.5, -26.83], [57.9, -3.8, -26.83], [61.8, -4.46], [67.62, -4.46]];
      kf.push(route('fxBoxW', pts));
      const n = 6, D = n * 1.4, g = el('g');
      for (let i = 0; i < n; i++) { const b = at(95).cloneNode(); b.setAttribute('class', 'pw-39 fx-go fx-box'); b.setAttribute('style', `--k:fxBoxW;--d:${D}s;animation-delay:-${(i * 1.4).toFixed(2)}s;transform:translateX(${(i * 9).toFixed(1)}px)`); g.appendChild(b); }
      at(95).before(g); [95, 96, 97, 98, 106].forEach((i) => at(i).remove()); }
    { const c = document.createElementNS(NS, 'style'); c.textContent = kf.join('\n'); svg.appendChild(c); }

    // 3 梳理成線：機械手臂上下，夾著的紀錄跟著手臂走；儀表指針擺動
    [[38, [42]], [39, [43, 44]], [40, [45]], [41, [46]]].forEach(([arm, box], n) => {
      const d = `animation-delay:-${(n * 0.6).toFixed(2)}s`, up = -at(arm).getAttribute('height') * 0.55;
      // 手臂原本用 transform 轉 180 度，包一層再縮放，才會固定在上緣
      wrap([at(arm)], 'fx-arm', d);
      wrap(box.map(at), 'fx-lift', `${d};--up:${up.toFixed(2)}px`);
    });
    tag(at(57), 'fx-needle', 'transform-origin:382.9px 351.7px');

    // 4 推論加料：齒輪轉、壓印頭往下壓、標籤跳動
    wrap([at(229), at(230)], 'fx-spin');
    { const g = wrap([at(214), at(215), at(216)], 'fx-press'); g.appendChild(el('rect', { x: 485.9, y: 341, width: 1.86, height: 5.5, fill: '#00D200' })); } // 連桿補一段，壓下去不會斷開
    wrap(span(231, 236).map(at), 'fx-bob');

    // 5 裝訂建檔：壓塊、泡殼、貼紙一起往下壓，盒裡的人被壓扁一下，再抬起
    wrap([...span(1146, 1242), ...span(1246, 1248)].map(at), 'fx-thud');
    const man = wrap(span(1249, 1254).map(at), 'fx-squash');
    svg.insertBefore(at(1257), man); tag(at(1257), 'fx-ram fx-shell');            // 泡殼落到小人後面，壓下去時半透明，看得到小人
    wrap(span(1243, 1245).map(at), 'fx-ram');
    at(1256).after(el('rect', { x: 614.94, y: 336, width: 4.86, height: 5, fill: '#00D200', class: 'fx-rod' }), at(1255));
    tag(at(1255), 'fx-ram');

    // 6 複製出貨：捲軸轉動、掛著的商品輕輕晃、價標跳動
    { const g = el('g', { class: 'fx-wheel cw', style: 'transform-box:view-box;transform-origin:694.13px 352.47px;animation-duration:2.4s' });
      g.appendChild(el('rect', { x: 693.93, y: 351.3, width: 0.4, height: 2.35 })); g.appendChild(el('rect', { x: 692.95, y: 352.27, width: 2.35, height: 0.4 })); at(1261).after(g); }
    const cards = [];
    [[1268, 2144], [2149, 3025]].forEach(([a, s]) => { for (let c = 0; c < 5; c++) cards.push([...span(a + c * 175, a + c * 175 + 174), s + c]); });
    cards.forEach((ids, n) => wrap(ids.map(at), 'fx-swing', `animation-delay:-${((n * 0.43) % 2.4).toFixed(2)}s`));
    wrap([at(3030), at(3031)], 'fx-tag');

    camera(host, svg);
    return svg;
  }

  function camera(host, svg) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let live = true, raf = 0, timer = 0, W = 0, H = 0, vw = VIEW.w, cx = X[0];
    let sc = host.parentElement; while (sc && sc !== document.body && !/auto|scroll/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement;
    // 舞台高度＝標題以下剩的畫面，不用捲動
    const size = () => {
      const page = !sc || sc === document.body, vh = page ? innerHeight : sc.clientHeight;
      const top = host.getBoundingClientRect().top - (page ? -scrollY : sc.getBoundingClientRect().top - sc.scrollTop);
      const set = (h) => { H = Math.max(320, Math.round(h)); host.style.cssText = `height:${H}px;overflow:hidden`; };
      set(vh - top - 24);
      const over = (page ? document.documentElement : sc).scrollHeight - vh;
      if (over > 0 && over < 240) set(H - over);
      W = host.clientWidth;
      vw = Math.max(VIEW.w, (VIEW.bottom - VIEW.top) * W / H); // 橫式螢幕高度不夠時才放寬，一樣全程同比例
      // 整條流程一次畫好，鏡頭只是把它左右推：不重畫就不會閃
      const s = W / vw, wide = X[X.length - 1] - X[0] + vw;
      svg.setAttribute('viewBox', `${X[0] - vw / 2} ${VIEW.top} ${wide} ${H / s}`);
      svg.style.cssText = `display:block;width:${wide * s}px;height:${H}px;max-width:none;will-change:transform`;
    };
    const put = (x) => { cx = x; const d = (x - X[0]) * W / vw; svg.style.transform = `translate3d(${-(X.includes(x) ? Math.round(d) : d)}px,0,0)`; };
    const wait = (ms) => new Promise((ok) => { timer = setTimeout(ok, ms); });
    const alive = () => { if (live && svg.isConnected) return true; end(); return false; };
    const cubic = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const R = 0.08, even = (x) => { const v = 1 / (1 - R); return x < R ? v * x * x / (2 * R) : x > 1 - R ? 1 - v * (1 - x) * (1 - x) / (2 * R) : v * (x - R / 2); }; // 等速，只有頭尾緩一下
    const pan = (to, ms, ease) => new Promise((ok) => {
      const from = cx; let t0 = 0;
      if (reduce) { put(to); return ok(); }
      const go = (now) => {
        if (!alive()) return;
        if (!t0) t0 = now;
        const k = Math.min(1, (now - t0) / ms); put(from + (to - from) * ease(k));
        if (k < 1) raf = requestAnimationFrame(go); else ok();
      };
      raf = requestAnimationFrame(go);
    });
    const play = async () => {
      while (alive()) {
        await wait(T.edge); if (!alive()) return;
        await pan(X[5], T.sweep, even);
        await wait(T.edge); if (!alive()) return;
        await pan(X[0], T.back, cubic);
        for (let k = 0; k < X.length; k++) {
          if (k) await pan(X[k], T.move, cubic);
          await wait(T.step); if (!alive()) return;
        }
        await pan(X[0], T.back, cubic);
      }
    };
    let rz = 0; const refit = () => { if (alive()) { size(); put(cx); } };
    const onSize = () => { clearTimeout(rz); rz = setTimeout(refit, 120); };
    const end = () => { live = false; cancelAnimationFrame(raf); clearTimeout(timer); clearTimeout(rz); removeEventListener('resize', onSize); if (stop === end) stop = null; };
    stop = end;
    addEventListener('resize', onSize);
    size(); put(X[0]); play();
    setTimeout(refit, 400); // 標題字型套用後高度可能變一點
  }
  return { mount };
})();
