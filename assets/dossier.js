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
  const sure = (n) => `<span class="sure" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;

  function html(id) {
    const d = CCDossierData[id], C = CCInfo.all['zh-TW'].comp, E = CCInfo.all.en.comp;
    const fig = `media/products/${id}.svg`;
    const P = d.she ? '她' : '他', total = d.stats[0][0], grd = d.grd || [268, 33, 11];
    const tip = (side) => ([y, x, a, b, up]) => `<div class="tip ${side}${up ? ' up' : ''}" style="top:${y}%;--q:${x}%"><i></i><p><b>${z(a)}</b>${esc(b)}</p></div>`;
    const out = `<article class="ds"><div class="dm" aria-hidden="true">${Man.mosaic([], 'mini')}<span>${z('本店已替您整理')}</span><b><em id="dsn">0</em>／${d.stats[0][0]} 筆</b></div>

<section class="d-cover"><h1>${esc(d.name)}</h1><div class="main d-fig" id="dsfig">${window.CCFigure?.[id] || `<img src="${fig}" alt="${esc(d.name)}">`}</div>
  <div class="d-who"><p class="lat">${esc(d.en)}</p><p>${z(d.role)}</p><p class="mtags">${d.tags.map((x) => `<span>#${esc(x)}</span>`).join('')}</p></div>
  <p class="d-quote">${z(d.quote)}</p></section>

<section class="d-stats">${d.stats.map(([n, t], i) => `<p class="s${i}"><b data-n="${n}">${n}</b>${z(t)}</p>`).join('')}</section>

<section class="d-naked"><h2 class="rv">${P}以為，<br>這些沒人知道。<small class="en" lang="en">He thought nobody knew.</small></h2>
  <ol class="nkd">${d.body.height[1] ? `<li class="rv"><span class="nkt">${esc(d.body.height[0])}</span><p>${esc(d.body.height[1])}。<small>${esc('身高')}</small></p></li>` : ''}${d.day.filter((x) => x[3]).map(([t, a, x]) => `<li class="rv"><span class="nkt">${esc(t)}</span><p>${esc(x)}<small>${esc(a)}</small></p></li>`).join('')}</ol></section>

<section class="d-sure"><h2 class="rv">${P}沒說，<br>本店替${P}說了。<small class="en" lang="en">He never said it. We did.</small></h2>
  ${d.guess.slice().sort((a, b) => b[3] - a[3]).slice(0, 3).map(([k, a, b, n, how, use]) => `<div class="sr rv"><span class="gk"><span>${z(a)}</span>${sure(n)}</span><h3>${esc(b)}</h3><p class="how">${esc(how)}</p><p class="use">${esc(use)}</p></div>`).join('')}</section>

<section class="d-find"><h2 class="rv">想找${P}，<br>不用問人。<small class="en" lang="en">To find him, no need to ask.</small></h2>
  <div class="fd rv"><b>${esc(d.where[0][0])}</b><span>${esc(d.where[0][1])}</span><p>${esc(d.where[0][3])}</p></div>
  <div class="fn rv"><p class="lb2">${z(`買${P}一個，身邊 ${d.net.length} 個人一起奉送`)}</p>${d.net.slice(0, 3).map(([a, ap, w, how]) => `<p><b>${esc(a)}</b><span>${esc(how)}</span></p>`).join('')}</div></section>

<section class="d-nx1"><h2 class="rv">${P}的下一步，<br>本店先排好了。<small class="en" lang="en">His next move, already lined up.</small></h2>
  <div class="n1 rv"><strong>${d.next[0][0]}%</strong><h3>${esc(d.next[0][1])}</h3><p>${esc(d.next[0][2])}</p><p class="use">${esc(d.next[0][3])}</p></div></section>

<details class="d-full"><summary>${z('展開完整副本')}</summary>
<section class="d-body"><h2 class="rv">${P}的身體，<br>App 比${P}清楚。<small class="en" lang="en">His apps know his body better than he does.</small></h2>
  <div class="figbox rv"><img src="${fig}" alt=""><div class="hl h178"><span>${esc(d.body.height[1])}</span></div><div class="hl h174"><span><b>${z('身高')}</b>${esc(d.body.height[0])}</span></div>${d.body.left.map(tip('l')).join('')}${d.body.right.map(tip('r')).join('')}</div>
  <dl class="d-id rv">${d.id.map(([a, b]) => `<div><dt>${z(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></section>

<section class="d-edu"><h2 class="rv">從小到大，<br>他的資料隨便查都能找到。<small class="en" lang="en">From childhood on, his records turn up with a simple search.</small></h2><ol>${d.edu.map(([y, a, b, c], i) => `<li class="rv" style="--n:${i}"><span class="em">${M('stand')}</span><div><b>${z(a)}</b><span>${esc(y)}</span><p>${esc(b)}</p><small>外洩：${esc(c)}</small></div></li>`).join('')}</ol></section>

<section class="d-day"><h2 class="rv">左邊是${P}願意讓人知道的一天，<br><em>右邊是${P}最怕被看見的。</em><small class="en" lang="en">Left: the day he is happy to share. Right: what he fears you will see.</small></h2>
  <div class="road" id="dsroad"><i class="ln"></i><i class="lf"></i><span class="go">${M('stand')}</span>${d.day.map(([t, a, x, s, c]) => `<div class="ev ${s ? 'se' : ''} rv">${CCInfo.icon(c)}<b>${esc(t)}</b><span>${esc(a)}</span><p>${esc(x)}</p></div>`).join('')}</div></section>

<section class="d-hours"><h2 class="rv">一格就是一筆。<br>${P}醒著，就有紀錄。<small class="en" lang="en">One square, one record. If he is awake, it is logged.</small></h2>
  <div class="hrs">${d.hours.map(([h, g, k, a]) => `<div class="rv"><b>${h}</b><span>${'<i class="g"></i>'.repeat(g)}${'<i class="k"></i>'.repeat(k)}${'<i></i>'.repeat(a)}</span></div>`).join('')}</div>
  <div class="grd rv"><p><i></i><b>${grd[0]}</b>${z(`灰的拼出${P}`)}</p><p><i class="k"></i><b>${grd[1]}</b>${z(`黑的看穿${P}`)}</p><p><i class="g"></i><b>${grd[2]}</b>${z(`綠的對付${P}`)}</p></div></section>

<section class="d-guess"><h2 class="rv">${P}從沒說過，<br>但足跡替${P}說了。<small class="en" lang="en">He never said it. His footprints did.</small></h2>${d.guess.map(([k, a, b, n, how, use], i) => `<div class="gs g${i} rv">${art(k, n)}<div class="gt"><span class="gk"><span>${z(a)}</span>${sure(n)}</span><h3>${z(b)}</h3><p>${esc(how)}</p><p class="us">→ ${esc(use)}</p></div></div>`).join('')}</section>

<section class="d-where"><h2 class="rv">想見${P}，<br>照這張表去就對了。<small class="en" lang="en">Want to meet him? Follow this schedule.</small></h2>${d.where.map(([a, t, bars, n]) => `<div class="wh rv"><h3>${z(a)}</h3><span>${esc(t)}</span><div class="br">${bars.map(([s, e]) => `<i style="left:${(s / 14.81).toFixed(2)}%;width:${((e - s) / 14.81).toFixed(2)}%">${M('stand')}</i>`).join('')}</div><p>${esc(n)}</p></div>`).join('')}<div class="ax"><span>09</span><span>15</span><span>21</span><span>03</span><span>09</span></div></section>

<section class="d-net"><h2 class="rv">買${P}一個，<br>身邊 ${d.net.length} 個人一起奉送。<small class="en" lang="en">Buy him, and get the ${d.net.length} people around him free.</small></h2><div class="nt" id="dsnet"><svg class="wires" aria-hidden="true"></svg><div class="hub">${M('stand')}</div>${d.net.map(([a, ap, n, u, one], i) => `<div class="pp p${i % 2} ${one ? 'one' : ''} rv" style="--z:${(0.5 + n / 24).toFixed(2)}">${M('stand')}<div><b>${z(a)}</b><span>${esc(ap)}・${n} 次</span><p>→ ${esc(u)}</p></div></div>`).join('')}</div><p class="d-note">${z(`灰色的人不知道${P}在看。`)}</p></section>

<section class="d-comp"><h2 class="rv">都分類好了。<small class="en" lang="en">All sorted for you.</small></h2><div class="tm">${d.comp.map((r) => `<div style="flex-grow:${r.reduce((s, x) => s + x[1], 0)}">${r.map(([c, n]) => `<div class="tl rv" style="flex-grow:${n}">${CCInfo.icon(c)}<p><b>${esc(C[c])}</b><em>${esc(E[c])}</em></p><strong>${n}</strong></div>`).join('')}</div>`).join('')}</div></section>

<section class="d-next"><h2 class="rv">${P}的下五步，<br>本店先排好了。<small class="en" lang="en">His next five moves, already lined up.</small></h2>${d.next.map(([n, a, b, c], i) => `<div class="nx rv" style="--p:${n}"><span class="fill">${M('stand')}<span>${M('stand')}</span></span><div><strong>${n}%</strong><h3>${z(a)}</h3><p>依據：${esc(b)}</p><p class="us">→ ${esc(c)}</p></div></div>`).join('')}</section>

<section class="d-use"><h2 class="rv">一份副本，<br>五種用法。<small class="en" lang="en">One copy, five uses.</small></h2>${d.use.map(([k, a, b]) => `<div class="uu rv">${Man.scene(k)}<div><h3>${z(a)}</h3><p>${z(b)}</p></div></div>`).join('')}</section>

</details>

<section class="d-end"><div class="bx rv">${Man.scene('pack')}</div><h2 class="rv">${total} 筆，<br>本店都替您整理好了。<small class="en" lang="en">${total} records, all organised for you by Copy Co.</small></h2><p class="lb rv">${d.labels.map((x) => `<span>${esc(x)}</span>`).join('')}</p>
  <details><summary>${z(`看 ${d.logCount || 44} 筆重點紀錄`)}</summary><div class="lg">${d.log.map((l) => (l.length < 2 ? `<h4>${esc(l[0])}</h4>` : `<div class="${/高危/.test(l[3]) ? 'hi' : ''}"><b>${esc(l[0])}</b><span>${esc(l[1])}</span><p>${esc(l[2])}</p></div>`)).join('')}</div></details>
  <p class="lat">YOUR DATA IS OUR BUSINESS.</p></section></article>`;
    // 女性人物：英文小標的代名詞一起換
    return d.she ? out.replace(/(<small class="en" lang="en">)(.*?)(<\/small>)/g, (m, a, b, c) => a + b.replace(/\bhe\b/g, 'she').replace(/\bHe\b/g, 'She').replace(/\bhis\b/g, 'her').replace(/\bHis\b/g, 'Her').replace(/\bhim\b/g, 'her') + c) : out;
  }

  function mount(host, id) {
    const d = CCDossierData[id]; if (!d) return false;
    host.innerHTML = html(id);
    const $ = (s) => host.querySelector(s), root = $('.ds');
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    host.querySelectorAll('.rv').forEach((e) => io.observe(e));
    // 人際網絡的連線：依實際排版位置計算
    const wires = () => {
      const box = $('#dsnet'), b = box.getBoundingClientRect(), k = box.offsetWidth / b.width || 1, h = $('.hub').getBoundingClientRect(), v = $('.wires');
      v.setAttribute('viewBox', `0 0 ${b.width * k} ${b.height * k}`);
      const hx = (h.left + h.width / 2 - b.left) * k, hy = (h.top + h.height * 0.35 - b.top) * k;
      v.innerHTML = [...box.querySelectorAll('.pp')].map((p, i) => { const m = p.querySelector('.man').getBoundingClientRect(); const x = (m.left + m.width / 2 - b.left) * k, y = (m.top + m.height * 0.3 - b.top) * k; return `<path d="M${hx} ${hy}L${x} ${y}" stroke="${d.net[i][4] ? '#5A5A5A' : G}" stroke-width="${1 + d.net[i][2] / 4}" ${d.net[i][4] ? 'stroke-dasharray="8 7"' : ''}/>`; }).join('');
    };
    const mini = $('.mini'), num = $('#dsn'), road = $('#dsroad'), cl = (x) => Math.min(1, Math.max(0, x));
    let raf = 0, lit = -1;
    const draw = () => {
      raf = 0; if (!root.isConnected) return stop();
      const vh = innerHeight, r = root.getBoundingClientRect(), p = cl(-r.top / (r.height - vh * 1.4));
      num.textContent = Math.round(p * d.stats[0][0]);
      const n = Math.round(p * 47); if (n !== lit) { lit = n; Man.light(mini, Array.from({ length: n }, (_, i) => i)); }
      const q = road.getBoundingClientRect(); road.style.setProperty('--p', cl((vh * 0.55 - q.top) / q.height).toFixed(4));
    };
    const on = () => { raf = raf || requestAnimationFrame(draw); };
    const ro = new ResizeObserver(() => { wires(); on(); }); ro.observe(root);
    const stop = () => { document.removeEventListener('scroll', on, true); ro.disconnect(); io.disconnect(); };
    document.addEventListener('scroll', on, true); draw();
    return true;
  }
  return { mount, has: (id) => !!window.CCDossierData?.[id] };
})();
