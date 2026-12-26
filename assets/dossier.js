// 分析頁：圖文並茂的長捲動頁。越往下滑，越認識這個人；上方計數會從 0 走到 312 筆。
window.CCDossier = (() => {
  const { esc, b2 } = CC;
  const z = (s) => b2(s, window.CCEN?.[s]); // 有英文的字就接在後面
  const M = (pose, cls) => Man.svg(pose, cls);
  const G = '#00D200';
  // 推測用插圖：畫布 400×300
  const ART = {
    mind: () => `<rect x="2" y="104" width="396" height="76" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="42" cy="139" r="13" fill="none" stroke="currentColor" stroke-width="5"/><path d="M51 149L63 161" stroke="currentColor" stroke-width="5"/><text x="84" y="152" font-size="28" class="type">焦慮 失眠 看哪一科</text><rect class="caret" x="330" y="122" width="4" height="40" fill="${G}"/><text x="2" y="80" font-size="52">01:28</text><path d="M2 206H398M2 206V262H398V206M22 234H250" fill="none" stroke="#5A5A5A" stroke-width="4"/>`,
    money: () => { let o = ''; const v = [0, 1, 0, 2, 4, 3, 6, 8, 10, 13, 12, 16]; v.forEach((y, i) => { o += `<rect class="pop" style="--i:${i}" x="${i * 33.4}" y="${16 + y * 14.6}" width="27" height="27" fill="${i > 8 ? G : 'currentColor'}"/>`; }); return o + `<text x="0" y="284" font-size="104">-38%</text>`; },
    love: () => `${Man.at(0, 20, 260, 'stand')}<g fill="none" stroke="#AAAAAA" stroke-width="8" stroke-dasharray="20 14">${Man.at(277, 20, 260, 'stand', { fill: 'none' }).replace('<g ', '<g stroke-width="17" stroke-dasharray="44 30" ')}</g>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect class="pop" style="--i:${i}" x="${139 + i * 18}" y="78" width="13" height="13" fill="${G}"/>`).join('')}<text x="200" y="66" font-size="34" text-anchor="middle">×7</text>`,
    heart: () => `<path class="beat" d="M0 150H70L88 120L108 190L136 30L166 262L188 134L202 150H262L276 126L292 172L306 150H400" fill="none" stroke="${G}" stroke-width="7" pathLength="1"/><text x="400" y="78" font-size="84" text-anchor="end">112</text><text x="400" y="288" font-size="28" text-anchor="end" fill="#AAAAAA">bpm</text>`,
    thesis: () => Array.from({ length: 100 }, (_, i) => `<rect class="pop" style="--i:${i / 4}" x="${(i % 10) * 29}" y="${Math.floor(i / 10) * 29}" width="25" height="25" ${i < 31 ? `fill="${G}"` : 'fill="none" stroke="#5A5A5A" stroke-width="2"'}/>`).join('') + '<text x="400" y="286" font-size="50" text-anchor="end">31%</text>',
    temple: () => `<path d="M0 96C60 88 90 60 110 30H290C310 60 340 88 400 96V116H0Z"/><rect x="40" y="116" width="26" height="164"/><rect x="334" y="116" width="26" height="164"/><rect x="112" y="116" width="18" height="164"/><rect x="270" y="116" width="18" height="164"/><rect y="280" width="400" height="18"/><g fill="${G}">${Man.at(162, 124, 156, 'stand')}</g>`,
    swipe: () => `${[0, 1, 2].map((i) => `<rect x="${24 + i * 44}" y="${40 + i * 12}" width="150" height="212" fill="#000" stroke="${i === 2 ? 'currentColor' : '#5A5A5A'}" stroke-width="4"/>`).join('')}${Man.at(151, 92, 156, 'stand')}<path d="M290 168H384M356 140L384 168L356 196" fill="none" stroke="${G}" stroke-width="9"/><text x="398" y="92" font-size="60" text-anchor="end">37</text>`,
    play: () => `<rect x="2" y="30" width="396" height="212" fill="none" stroke="currentColor" stroke-width="4"/>${Man.at(170, 74, 168, 'stand')}<rect x="130" y="172" width="140" height="70"/><rect x="2" y="262" width="396" height="8" fill="#5A5A5A"/><rect x="2" y="262" width="252" height="8" fill="${G}"/><rect x="246" y="255" width="22" height="22" fill="${G}"/><text x="384" y="76" font-size="30" text-anchor="end">32:00</text>`,
  };
  // 沒有專屬插圖的推測：小人＋五格把握度
  const GEN = (n) => `${Man.at(0, 20, 260, 'stand')}${[0, 1, 2, 3, 4].map((i) => `<rect class="pop" style="--i:${i}" x="${170 + i * 46}" y="110" width="38" height="38" ${i < n ? `fill="${G}"` : 'fill="none" stroke="#5A5A5A" stroke-width="3"'}/>`).join('')}<text x="398" y="260" font-size="64" text-anchor="end">${n}/5</text>`;
  const art = (k, n = 3) => `<svg viewBox="-4 -4 408 308" fill="currentColor" class="ga ${k}" aria-hidden="true">${ART[k] ? ART[k]() : GEN(n)}</svg>`;
  // 換行規則：「」裡的短詞、開頭「312 個足跡認證「…」」不拆行
  const nb = (h) => h.replace(/^(\d+ ?個足跡認證「[^」<]{1,10}」[：:，、。]?)/, '<span class="nb">$1</span>').replace(/「([^」<]{1,10})」[：:，、。！？]?/g, (m) => `<span class="nb">${m}</span>`).replace(/<span class="nb">(<span class="nb">[^<]*<\/span>)<\/span>/g, '$1');
  const sure = (n) => `<span class="sure" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;

  function html(id) {
    const d = CCDossierData[id], C = CCInfo.all['zh-TW'].comp, E = CCInfo.all.en.comp;
    const fig = `media/products/${id}.svg`;
    const P = '他', total = d.stats[0][0], grd = d.grd || [268, 33, 11];
    const tip = (side) => ([y, x, a, b, up]) => `<div class="tip ${side}${up ? ' up' : ''}" style="top:${y}%;--q:${x}%"><i></i><p><b>${z(a)}</b>${esc(b)}</p></div>`;
    const out = `<article class="ds"><div class="dm" aria-hidden="true"><span>${z('本店已替您整理')}</span><em id="dsn" hidden>0</em></div>

<section class="d-cover"><h1>${esc(d.name)}</h1><div class="main d-fig" id="dsfig">${window.CCFigure?.[id] || `<img src="${fig}" alt="${esc(d.name)}">`}</div>
  <div class="d-who"><p class="lat">${esc(d.en)}</p><p>${z(d.role)}</p><p class="mtags">${d.tags.map((x) => `<span>#${esc(x)}</span>`).join('')}</p></div>
  <p class="d-quote">${nb(z(d.quote))}</p></section>

<section class="d-stats">${d.stats.map(([n, t], i) => `<p class="s${i}"><b data-n="${n}">${n}</b>${z(t)}</p>`).join('')}</section>

<section class="d-comp"><h2 class="rv">都分類好了。<small class="en" lang="en">All sorted for you.</small></h2><div class="tm2">${(() => { const all = d.comp.flat().sort((x, y) => y[1] - x[1]); const rows = []; for (let q = 0; q < all.length; q += 2) rows.push(all.slice(q, q + 2)); return rows.map((r) => `<div class="tr" style="flex-grow:${r.reduce((t, x) => t + x[1], 0)}">${r.map(([c, n]) => `<div class="tl rv" style="flex-grow:${Math.max(n, r.reduce((t, x) => t + x[1], 0) * 0.34)}">${CCInfo.icon(c)}<p><b>${esc(C[c])}</b><em>${esc(E[c])}</em></p><strong>${n}</strong></div>`).join('')}</div>`).join(''); })()}</div></section>

<section class="d-body"><h2 class="rv">${P}的身體，<br>App 比${P}清楚。<small class="en" lang="en">His apps know his body better than he does.</small></h2>
  <div class="figbox rv"><img src="${fig}" alt=""><div class="hl h178"><span>${esc(d.body.height[1])}</span></div><div class="hl h174"><span><b>${z('身高')}</b>${esc(d.body.height[0])}</span></div>${d.body.left.map(tip('l')).join('')}${d.body.right.map(tip('r')).join('')}</div>
  <dl class="d-id rv">${d.id.map(([a, b]) => `<div><dt>${z(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></section>




<section class="d-sure"><h2 class="rv">${P}沒說，<br>本店替${P}說了。<small class="en" lang="en">He never said it. We did.</small></h2>
  ${d.guess.slice().sort((a, b) => b[3] - a[3]).slice(0, 3).map(([k, a, b, n, how, use]) => `<div class="sr rv"><span class="gk"><span>${z(a)}</span>${sure(n)}</span><h3>${esc(b)}</h3><p class="how">${esc(how)}</p><p class="use">${esc(use)}</p></div>`).join('')}</section>

<section class="d-find"><h2 class="rv">想找${P}，<br>不用問人。<small class="en" lang="en">To find him, no need to ask.</small></h2>
  <div class="fd rv"><b>${esc(d.where[0][0])}</b><span>${esc(d.where[0][1])}</span>${d.where[0][3] ? `<p>${esc(d.where[0][3])}</p>` : ''}</div>
  <div class="fn rv"><p class="lb2">${z(`買${P}一個，身邊 ${d.net.length} 個人一起奉送`)}</p>${d.net.slice(0, 3).map(([a, ap, w, how]) => `<p><b>${esc(a)}</b><span>${esc(how)}</span></p>`).join('')}</div></section>








<section class="d-edu"><div class="edu-track" style="--k:${d.edu.length}"><div class="edu-pin"><h2 class="rv">從小到大，<br>他的資料隨便查都能找到。<small class="en" lang="en">From childhood on, his records turn up with a simple search.</small></h2><div class="edu-run" style="--k:${d.edu.length}"><div class="edu-fig" id="eduFig">${M('stand')}</div><ol>${d.edu.map(([y, a, b, c], i) => `<li style="--n:${i}"><div><b>${z(a)}</b><span>${esc(y)}</span><p>${esc(b)}</p><small>外洩：${esc(c)}</small></div></li>`).join('')}</ol></div><p class="edu-dots" aria-hidden="true">${d.edu.map(() => '<i></i>').join('')}</p></div></div></section>

<section class="d-day"><h2 class="rv">左邊是${P}願意讓人知道的一天，<br><em>右邊是${P}最怕被看見的。</em><small class="en" lang="en">Left: the day he is happy to share. Right: what he fears you will see.</small></h2>
  <div class="road" id="dsroad"><i class="ln"></i><i class="lf"></i><span class="go">${M('stand')}</span>${d.day.map(([t, a, x, s, c]) => `<div class="ev ${s ? 'se' : ''} rv">${CCInfo.icon(c)}<b>${esc(t)}</b><span>${esc(a)}</span><p>${esc(x)}</p></div>`).join('')}</div></section>





</article>`;
    // 女性人物：英文小標的代名詞一起換
    return d.she ? out.replace(/(<small class="en" lang="en">)(.*?)(<\/small>)/g, (m, a, b, c) => a + b.replace(/\bhe\b/g, 'she').replace(/\bHe\b/g, 'She').replace(/\bhis\b/g, 'her').replace(/\bHis\b/g, 'Her').replace(/\bhim\b/g, 'her') + c) : out;
  }

  function mount(host, id) {
    const d = CCDossierData[id]; if (!d) return false;
    host.innerHTML = html(id);
    // 段落最後一行至少留 4 個字（查詢頁沒有字體系統，在這裡處理）
    host.querySelectorAll('p,h1,h2,h3,dd,li').forEach((el) => { if (el.querySelector('nobr.nb')) return; let tn = null; for (let n = el.lastChild; n; n = n.previousSibling) if (n.nodeType === 3 && /[\u4e00-\u9fff]/.test(n.nodeValue)) { tn = n; break; } if (!tn) return; const t = tn.nodeValue.replace(/\s+$/, ''); if (t.length < 10) return; let k = 0, c = 0; while (k < t.length - 2 && (c < 4 || /[、，。：；！？「」（）…⋯]/.test(t.charAt(t.length - k)) || /\s/.test(t.charAt(t.length - k - 1)))) { k++; if (!/\s/.test(t.charAt(t.length - k))) c++; } const sp = document.createElement('nobr'); sp.className = 'nb'; sp.textContent = t.slice(-k); tn.nodeValue = t.slice(0, -k); tn.parentNode.insertBefore(sp, tn.nextSibling); el.dataset.orph = '1'; });
    const $ = (s) => host.querySelector(s), root = $('.ds');
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    host.querySelectorAll('.rv').forEach((e) => io.observe(e));
    // 人際網絡的連線：依實際排版位置計算
    const wires = () => {
      const box = $('#dsnet'); if (!box) return; const b = box.getBoundingClientRect(), k = box.offsetWidth / b.width || 1, h = $('.hub').getBoundingClientRect(), v = $('.wires');
      v.setAttribute('viewBox', `0 0 ${b.width * k} ${b.height * k}`);
      const hx = (h.left + h.width / 2 - b.left) * k, hy = (h.top + h.height * 0.35 - b.top) * k;
      v.innerHTML = [...box.querySelectorAll('.pp')].map((p, i) => { const m = p.querySelector('.man').getBoundingClientRect(); const x = (m.left + m.width / 2 - b.left) * k, y = (m.top + m.height * 0.3 - b.top) * k; return `<path d="M${hx} ${hy}L${x} ${y}" stroke="${d.net[i][4] ? '#5A5A5A' : G}" stroke-width="${1 + d.net[i][2] / 4}" ${d.net[i][4] ? 'stroke-dasharray="8 7"' : ''}/>`; }).join('');
    };
    // v110 從小到大：跟著捲動走。人物連續長大；資料從下面升上來，停在人物頭頂的高度，再往上離開。只改 style，不改 class，字不會閃
    const run = $('.edu-run');
    let eduDraw = () => {};
    if (run) {
      const track = $('.edu-track'), pin = $('.edu-pin'), fig = run.querySelector('#eduFig'), man = fig.querySelector('.man');
      const items = [...run.querySelectorAll('li')], dots = [...pin.querySelectorAll('.edu-dots i')], K = items.length;
      let sc = track.parentElement; while (sc && sc !== document.body && !/auto|scroll/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement;
      const page = !sc || sc === document.body, c01 = (x) => Math.min(1, Math.max(0, x)), ease = (x) => 1 - Math.pow(1 - c01(x), 3);
      man.setAttribute('preserveAspectRatio', 'xMidYMax meet'); // 腳踩在地面線上
      let vh = 0;
      eduDraw = () => {
        const h = page ? innerHeight : sc.clientHeight; if (h !== vh) { vh = h; track.style.setProperty('--vh', h + 'px'); }
        const top = page ? 0 : sc.getBoundingClientRect().top, r = track.getBoundingClientRect(), p = c01((top - r.top) / Math.max(1, r.height - h)), t = p * K;
        const box = run.clientHeight, full = Math.min(box, fig.clientWidth * 882 / 418), s = 0.28 + 0.72 * c01(t / (K - 0.4));
        man.style.setProperty('--s', s.toFixed(4));
        items.forEach((li, n) => {
          const u = t - n, a = n ? ease((u + 0.12) / 0.34) : 1, z0 = n < K - 1 ? c01((u - 0.7) / 0.2) : 0, lh = li.offsetHeight;
          const head = Math.min(box - full * s, box - lh - 12); // 對齊頭頂；人物還小時資料貼著地面，不會超出
          li.style.setProperty('--y', `${(head + (1 - a) * (box - head) - z0 * 90).toFixed(1)}px`);
          li.style.setProperty('--o', (Math.min(1, a * 1.4) * (1 - z0)).toFixed(3));
        });
        dots.forEach((x, n) => x.style.setProperty('--f', c01(t - n).toFixed(3)));
      };
    }
    const mini = $('.mini'), num = $('#dsn'), road = $('#dsroad'), cl = (x) => Math.min(1, Math.max(0, x));
    let raf = 0, lit = -1;
    const draw = () => {
      raf = 0; if (!root.isConnected) return stop();
      const vh = innerHeight, r = root.getBoundingClientRect(), p = cl(-r.top / (r.height - vh * 1.4));
      num.textContent = Math.round(p * d.stats[0][0]);
      
      eduDraw();
      if (!road) return; const q = road.getBoundingClientRect(); road.style.setProperty('--p', cl((vh * 0.55 - q.top) / q.height).toFixed(4));
    };
    const on = () => { raf = raf || requestAnimationFrame(draw); };
    const ro = new ResizeObserver(() => { wires(); on(); }); ro.observe(root);
    const stop = () => { document.removeEventListener('scroll', on, true); ro.disconnect(); io.disconnect(); };
    document.addEventListener('scroll', on, true); draw();
    return true;
  }
  return { mount, has: (id) => !!window.CCDossierData?.[id] };
})();
