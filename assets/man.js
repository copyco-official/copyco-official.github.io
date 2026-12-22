// 副本商行 主視覺「小人」：向量尺寸取自 HUMAN DATA 海報（頭、身、雙臂、雙腿六塊）。
// 顏色一律跟著 currentColor；所有畫面上的小人、姿勢、陣列、方塊組合都從這裡產生。
window.Man = (() => {
  const W = 418, H = 882;
  // 姿勢：la/ra 左右手、ll/rl 左右腳的旋轉角度（正值＝順時針）
  // 只用設計好的站姿小人：不旋轉手腳
  const POSE = {};

  const HEAD = '<rect class="hd0" x="157.3" width="103.2" height="128.3"/>';
  function parts(pose = 'stand', { head = HEAD } = {}) {
    const p = {};
    const r = (a, x, y) => (a ? ` transform="rotate(${a} ${x} ${y})"` : '');
    return `${head}<rect x="110.6" y="153.4" width="196.6" height="362.9"/>` +
      `<path class="la"${r(p.la, 56, 196)} d="M84.2 153.4V516.3H0V237.6C0 191.1 37.7 153.4 84.2 153.4Z"/>` +
      `<path class="ra"${r(p.ra, 362, 196)} d="M333.5 153.4C380 153.4 417.8 191.1 417.8 237.6V516.3H333.5Z"/>` +
      `<rect class="ll"${r(p.ll, 153, 560)} x="110.6" y="543.8" width="85.2" height="338.2"/>` +
      `<rect class="rl"${r(p.rl, 265, 560)} x="222" y="543.8" width="85.2" height="338.2"/>`;
  }
  // 設計師提供的主視覺小人（專題_主視覺.svgz，原尺寸原比例，不旋轉、不拼組）；優惠相關畫面只用這個
  const KV = '<rect x="30.07" width="19.73" height="24.52"/><rect x="21.13" y="29.31" width="37.58" height="69.36"/>' +
    '<path d="M16.1 29.31V98.67H0V45.41C0 36.53 7.22 29.31 16.1 29.31Z"/><path d="M63.75 29.31C72.63 29.31 79.85 36.53 79.85 45.41V98.67H63.75Z"/>' +
    '<rect x="21.13" y="103.94" width="16.28" height="64.64"/><rect x="42.44" y="103.94" width="16.28" height="64.64"/>';
  const kv = (cls = '') => `<svg class="man kvman ${cls}" viewBox="0 0 79.85 168.58" fill="currentColor" aria-hidden="true">${KV}</svg>`;
  const svg = (pose, cls = '') => `<svg class="man ${cls}" viewBox="0 0 ${W} ${H}" fill="currentColor" aria-hidden="true">${parts(pose)}</svg>`;
  // 在任意 SVG 內放一個小人：左上角 (x,y)、高 h
  const at = (x, y, h, pose, o = {}) => `<g transform="translate(${x} ${y}) scale(${(h / H).toFixed(5)})"${o.fill ? ` fill="${o.fill}"` : ''}${o.cls ? ` class="${o.cls}"` : ''}>${parts(pose, o)}</g>`;

  // 人群：錯位排列，與輔助圖形同一組比例
  function crowd(cols, rows, { cls = '', skip = -1 } = {}) {
    const px = 418, py = 935, off = 387; let out = '', n = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++, n++) {
      out += `<g transform="translate(${c * px} ${r * py + (c % 2) * off})"><g class="cm${n === skip ? ' me' : ''}" style="--i:${(c * 5 + r * 7) % 13}">${parts()}</g></g>`;
    }
    return `<svg class="crowd ${cls}" viewBox="0 0 ${cols * px} ${(rows - 1) * py + off + H}" fill="currentColor" aria-hidden="true">${out}</svg>`;
  }

  // 48 格方塊小人：生活習慣各點亮一格（50 項，最後 3 項和前 3 項共用格子），頭頂一格永遠是空的（仍未知）
  // 方塊小人：直接按主視覺小人（頭、身、雙臂、雙腳）切格子，部位之間的縫隙、手臂外側圓角都照原圖
  const G = 1.1;
  const KVP = [[30.07, 0, 19.73, 24.52, 2, 2], [21.13, 29.31, 37.58, 69.36, 3, 6], [0, 29.31, 16.1, 69.36, 1, 4, 'L'], [63.75, 29.31, 16.1, 69.36, 1, 4, 'R'], [21.13, 103.94, 16.28, 64.64, 1, 5], [42.44, 103.94, 16.28, 64.64, 1, 5]];
  const CELLS = (() => {
    const out = [];
    for (const [px, py, pw, ph, cols, rows, rd] of KVP) {
      const w = (pw - (cols - 1) * G) / cols, h = (ph - (rows - 1) * G) / rows;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push({ x: px + c * (w + G), y: py + r * (h + G), w, h, k: r === 0 ? rd || '' : '' });
    }
    return out;
  })();
  const MW = 79.85, MH = 168.58, U = CELLS[0].w;
  const cell = (c) => { const { w, h, k } = c, r = c.r == null ? w : c.r; return !r || !k ? `M0 0H${w}V${h}H0Z` : k === 'L' ? `M${w} 0V${h}H0V${r}A${r} ${r} 0 0 1 ${r} 0Z` : `M0 0H${w - r}A${r} ${r} 0 0 1 ${w} ${r}V${h}H0Z`; };
  // 第 n 項習慣對應到哪一格（固定的打散順序；第 0 格的頭頂右上留給「未知」）
  const UNKNOWN = 1;
  const ORDER = CELLS.map((_, i) => i).filter((i) => i !== UNKNOWN).sort((a, b) => ((a * 29) % 53) - ((b * 29) % 53));
  function mosaic(lit = [], cls = '') {
    const on = new Set(lit.map((i) => ORDER[i % ORDER.length]));
    return `<svg class="mosaic ${cls}" viewBox="-1 -1 ${MW + 2} ${MH + 2}" aria-hidden="true">${CELLS.map((c, i) => `<path class="mc${on.has(i) ? ' on' : ''}${i === UNKNOWN ? ' unk' : ''}" data-c="${i}" transform="translate(${c.x.toFixed(2)} ${c.y.toFixed(2)})" d="${cell(c)}"/>`).join('')}</svg>`;
  }
  const light = (root, lit) => { const on = new Set(lit.map((i) => ORDER[i % ORDER.length])); root.querySelectorAll('.mc').forEach((e) => e.classList.toggle('on', on.has(+e.dataset.c))); };

  // 變形場景：同一組 48 個方塊，在「散點／排成線／拼成人」之間移動（影片與資料加工共用）
  const rnd = (seed) => () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  function morph(vw, vh, manH = vh * 0.92) {
    const k = manH / MH, r = rnd(7), ox = (vw - MW * k) / 2, oy = (vh - manH) / 2;
    const L = {
      man: CELLS.map((c) => [ox + c.x * k, oy + c.y * k, k]),
      scatter: CELLS.map((_, i) => { const gx = i % 8, gy = Math.floor(i / 8); return [(gx + 0.15 + r() * 0.6) * (vw / 8), (gy + 0.1 + r() * 0.6) * (vh / 6), k * (0.35 + r() * 0.35)]; }),
      line: CELLS.map((_, i) => { const row = i % 4, col = Math.floor(i / 4); return [vw * 0.02 + col * (vw * 0.96 / 12) + (row % 2) * 8, vh * (0.16 + row * 0.235), k * 0.5]; }),
      shrink: CELLS.map((c) => { const q = k * 0.3; return [(vw - MW * q) / 2 + c.x * q, (vh - MH * q) / 2 + c.y * q, q]; }),
    };
    const html = `<g class="mx">${CELLS.map((c, i) => `<path class="mv${i === UNKNOWN ? ' unk' : ''}" style="--i:${i}" d="${cell(c)}"/>`).join('')}</g>`;
    const set = (root, name) => root.querySelectorAll('.mv').forEach((e, i) => { const [x, y, s] = L[name][i]; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(3)})`; });
    return { html, set, unknown: L.man[UNKNOWN], cell: k * CELLS[UNKNOWN].w };
  }

  // 直式捲動場景：p 0→1，同一組 48 個方塊由散點落成直線、拼成人、複製成 20 款
  function scrolly(W, H) {
    const r = rnd(11), mh = H * 0.6, k = mh / MH, mx = (W - MW * k) / 2, my = H * 0.05;
    const cols = 5, rows = 4, cw = W * 0.17, ch = H * 0.165, gx = (W - cw * cols) / 2, gy = H * 0.04, home = 7, fh = ch * 0.84, sk = fh / MH;
    const slot = (i) => [gx + (i % cols) * cw + (cw - MW * sk) / 2, gy + Math.floor(i / cols) * ch + (ch - fh) / 2];
    const A = CELLS.map(() => [W * (0.04 + r() * 0.86), H * (0.03 + r() * 0.6), k * (0.45 + r() * 0.8)]);
    const C = CELLS.map((c) => [mx + c.x * k, my + c.y * k, k]);
    const [hx, hy] = slot(home);
    const D = CELLS.map((c) => [hx + c.x * sk, hy + c.y * sk, sk]);
    const cl = (x) => Math.min(1, Math.max(0, x)), ease = (x) => x * x * (3 - 2 * x);
    const seg = (p, a, b) => cl((p - a) / (b - a));
    const fs = Math.max(13, W * 0.024), uc = CELLS[UNKNOWN], uw = uc.w * k, uh = uc.h * k;
    const svg = (rec, unk) => `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" fill="currentColor" aria-hidden="true">
      <g class="sp">${Array.from({ length: cols * rows }, (_, i) => { if (i === home) return ''; const [x, y] = slot(i); return `<g data-i="${i}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sk.toFixed(4)})">${KV}</g>`; }).join('')}</g>
      <g class="sq">${CELLS.map((c) => `<path d="${cell({ ...c, k: '' })}"/>`).join('')}</g>
</svg>`;
    // p：0–0.08 點（散落）→ 0.08–0.44 線（串連拼出一個人）→ 0.56–0.74 縮進貨架 → 0.62–0.9 面（整間店的小人）
    const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const lagOf = CELLS.map((_, i) => ((i * 17) % CELLS.length) / CELLS.length);
    function draw(root, p) {
      const ab = seg(p, 0.08, 0.44), cd = io(seg(p, 0.56, 0.74));
      root.querySelectorAll('.sq path').forEach((e, i) => {
        const t1 = io(cl((ab - lagOf[i] * 0.4) / 0.6)), c = CELLS[i], q = (c.w + c.h) / 2;
        if (!(ab >= 1)) { const ww = q + (c.w - q) * t1; e.setAttribute('d', cell({ w: ww, h: q + (c.h - q) * t1, k: c.k, r: ww * io(cl((t1 - 0.45) / 0.55)) })); } // 散落時是正方形，靠近時慢慢變成部位的格子，肩膀圓角一起長出來
        let v = [0, 1, 2].map((q) => A[i][q] + (C[i][q] - A[i][q]) * t1);
        v = v.map((x, q) => x + (D[i][q] - x) * cd);
        const drift = (1 - t1) * Math.sin(p * 14 + i) * H * 0.01;
        e.setAttribute('transform', `translate(${v[0].toFixed(1)} ${(v[1] + drift).toFixed(1)}) scale(${v[2].toFixed(3)})`);
      });
      // 方塊飛行時一律是正方形；拼好之後肩膀那兩格才換成圓角
      const merged = ab >= 1;
      if (root.__merged !== merged) { root.__merged = merged; if (merged) root.querySelectorAll('.sq path').forEach((e, i) => e.setAttribute('d', cell(CELLS[i]))); }
      root.querySelectorAll('.sp g[data-i]').forEach((e) => { const i = +e.dataset.i, d = Math.hypot((i % cols) - (home % cols), Math.floor(i / cols) - Math.floor(home / cols)); e.style.opacity = io(cl((seg(p, 0.62, 0.9) - d * 0.12) / 0.55)); });
    }
    return { svg, draw };
  }

  // 促銷爆炸貼（主視覺 SUPPORTING GRAPHIC 的爆炸貼原形：綠色星形＋白色內框，原座標）
  const BURST_O = '98.20 16.42 113.88 3.53 120.16 22.84 139.05 15.42 139.05 35.72 159.32 34.51 153.04 53.81 172.69 58.92 160.76 75.34 177.86 86.27 161.44 98.21 174.33 113.89 155.03 120.16 162.44 139.06 142.14 139.06 143.36 159.32 124.05 153.05 118.94 172.69 102.52 160.76 91.59 177.87 79.66 161.44 63.98 174.34 57.71 155.03 38.81 162.45 38.81 142.15 18.55 143.36 24.82 124.05 5.17 118.95 17.10 102.52 0.00 91.59 16.42 79.66 3.53 63.98 22.83 57.71 15.42 38.81 35.72 38.81 34.50 18.55 53.81 24.82 58.92 5.18 75.34 17.11 86.27 0.00 98.20 16.42';
  const BURST_I = '96.42 30.34 109.09 19.93 114.16 35.53 129.43 29.54 129.43 45.94 145.80 44.96 140.73 60.56 156.61 64.68 146.97 77.95 160.79 86.78 147.52 96.43 157.94 109.10 142.34 114.16 148.33 129.43 131.93 129.43 132.91 145.81 117.31 140.74 113.18 156.61 99.91 146.97 91.08 160.79 81.44 147.52 68.77 157.94 63.70 142.34 48.43 148.33 48.43 131.93 32.06 132.91 37.13 117.31 21.25 113.18 30.89 99.91 17.07 91.08 30.34 81.44 19.93 68.77 35.52 63.70 29.53 48.44 45.93 48.44 44.95 32.06 60.55 37.13 64.68 21.26 77.95 30.90 86.78 17.08 96.42 30.34';
  const burst = (big, small = '', cls = '') => `<div class="burst ${cls}"><svg viewBox="0 0 177.86 177.87" aria-hidden="true"><polygon points="${BURST_O}"/><polygon class="bi" points="${BURST_I}" fill="none" stroke="#FFF" stroke-width="4" stroke-miterlimit="10"/></svg><div><b>${big}</b>${small ? `<span>${small}</span>` : ''}</div></div>`;

  // 購物車（主視覺 HUMAN DATA 海報上的購物車原形，原座標；籃身下方留一道縫）
  const CART = '<rect width="18.12" height="3.21"/><path d="M9.06 6.42H63.44L56.94 30.57H16.15Z"/><path d="M17.09 33.78H56.07L55.21 36.99H18.03Z"/><rect x="18.75" y="40.2" width="9.06" height="3.21"/><rect x="46.18" y="40.2" width="9.06" height="3.21"/>';
  const cart = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${CART}</g>`;
  const sq = (x, y, s, o = '') => `<rect x="${x}" y="${y}" width="${s}" height="${s}" ${o}/>`;
  const frame = (x, y, w, h, t = 6) => `<rect x="${x + t / 2}" y="${y + t / 2}" width="${w - t}" height="${h - t}" fill="none" stroke="currentColor" stroke-width="${t}"/>`;
  const corner = (x, y, w, h, l = 24, t = 7) => `<path d="M${x} ${y + l}V${y}H${x + l}M${x + w - l} ${y}H${x + w}V${y + l}M${x + w} ${y + h - l}V${y + h}H${x + w - l}M${x + l} ${y + h}H${x}V${y + h - l}" fill="none" stroke="currentColor" stroke-width="${t}"/>`;
  const HOLLOW = '<rect x="169" y="12" width="80" height="104" fill="none" stroke="currentColor" stroke-width="24" stroke-dasharray="36 26"/>';
  const GREY = '#AAAAAA';
  // 情境圖：全部以小人演出，畫布 200×160
  const SCENE = {
    shop: () => at(34, 10, 140, 'stand') + cart(112, 92, 1.16),
    scan: () => at(67, 10, 140, 'stand') + corner(44, 4, 112, 152) + '<rect class="sweep" x="36" y="62" width="128" height="7"/>',
    anon: () => at(67, 10, 140, 'stand'),
    leave: () => frame(112, 6, 76, 148) + at(26, 10, 140, 'walk') ,
    money: () => at(14, 10, 140, 'stand') + `<g transform="translate(104 20)"><rect width="84" height="56"/><path d="M42 12V44M52 19H38a6 6 0 0 0 0 10h8a6 6 0 0 1 0 10H32" fill="none" stroke="var(--field)" stroke-width="5"/></g><path d="M108 100H188M172 86L188 100L172 114" fill="none" stroke="currentColor" stroke-width="8"/>`,
    follow: () => at(128, 24, 120, 'walk') + at(14, 24, 120, 'walk', { fill: GREY }),
    expose: () => at(78, 10, 110, 'shrug') + at(6, 46, 108, 'point', { fill: GREY }) + at(142, 46, 108, 'pointL', { fill: GREY }),
    judge: () => at(4, 34, 100, 'stand', { fill: GREY }) + at(148, 34, 100, 'stand', { fill: GREY }) + frame(58, 6, 84, 148, 7) + at(69, 14, 130, 'stand'),
    puppet: () => '<rect x="36" width="128" height="9"/><path d="M46 8V62M154 8V62M100 8V40" stroke="currentColor" stroke-width="4"/>' + at(70, 34, 124, 'tpose'),
    collect: () => at(18, 10, 140, 'stand') + [[104, 22, 20], [134, 44, 16], [166, 18, 14], [112, 70, 16], [146, 82, 22], [180, 62, 12], [108, 112, 22], [148, 124, 14], [176, 108, 16]].map((a) => sq(...a)).join(''),
    make: () => `<g transform="translate(62 6) scale(1.19)">${CELLS.map((c) => `<path transform="translate(${c.x} ${c.y})" d="${cell(c)}"/>`).join('')}</g>`,
    // 只有收據（入會須知第三條用，不放小人）
    receiptOnly: () => '<g transform="translate(-52 0)"><path d="M118 28H186V132L177 124L169 132L160 124L152 132L143 124L135 132L126 124L118 132Z"/><path d="M130 48H174M130 64H174M130 80H156" stroke="var(--field)" stroke-width="6"/></g>',
    receipt: () => at(20, 10, 140, 'hold') + '<path d="M118 28H186V132L177 124L169 132L160 124L152 132L143 124L135 132L126 124L118 132Z"/><path d="M130 48H174M130 64H174M130 80H156" stroke="var(--field)" stroke-width="6"/>',
    harvest: () => '<path d="M30 74H170L120 118V154H80V118Z"/>' + [[34, 10, 18], [66, 34, 16], [92, 4, 20], [124, 30, 16], [150, 8, 18], [52, 52, 10], [142, 52, 12], [104, 48, 14]].map((a) => sq(...a)).join(''),
    match: () => `<svg x="28" y="10" width="33" height="140" viewBox="0 0 209 882">${parts()}</svg><svg x="139" y="10" width="33" height="140" viewBox="209 0 209 882">${parts()}</svg><path d="M72 80H92M108 80H128" stroke="currentColor" stroke-width="10"/>` ,
    comb: () => [0, 1, 2, 3].map((r) => `<rect x="10" y="${20 + r * 38}" width="180" height="3"/>` + [0, 1, 2, 3, 4].map((c) => sq(14 + c * 38 + ((r * 13) % 22), 12 + r * 38, 18)).join('')).join(''),
    tag: () => at(20, 10, 140, 'stand') + '<path d="M104 18H192V48H104ZM104 60H176V90H104ZM104 102H186V132H104Z"/><path d="M114 33H180M114 75H164M114 117H174" stroke="var(--field)" stroke-width="6"/>',
    pack: () => `<rect x="46" y="2" width="108" height="156"/><rect x="82" y="10" width="36" height="9" fill="var(--field)"/><g style="color:var(--field)" fill="currentColor">${at(76, 32, 102, 'stand')}</g><rect x="60" y="142" width="80" height="8" fill="var(--field)"/>`,
    copies: () => [0, 1, 2, 3].map((i) => `<rect x="${2 + i * 50}" y="30" width="46" height="100"/><g style="color:var(--field)" fill="currentColor">${at(9 + i * 50, 46, 68, 'stand')}</g>`).join(''),
  };
  const scene = (k, cls = '') => `<svg class="scene ${cls}" viewBox="0 0 200 160" fill="currentColor" aria-hidden="true">${SCENE[k]()}</svg>`;

  return { CELLS, cellPath: cell, MW, MH, svg, kv, at, parts, crowd, mosaic, light, morph, scrolly, burst, scene, SCENE: (k) => SCENE[k](), SCENES: Object.keys(SCENE), UNKNOWN };
})();
