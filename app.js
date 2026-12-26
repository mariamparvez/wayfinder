{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const calm = matchMedia('(prefers-reduced-motion: reduce)'), phone = () => innerWidth <= 760;
const and = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1));
const rs = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
const local = (n, p) => PLACES[p].cur + Math.round(n / PLACES[p].inr).toLocaleString('en-GB');
const both = (n, p) => `${rs(n)} (${local(n, p)})`;
const many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
/* New Zealand and Australia take a July intake */
const intake = (c, y = 2027) => (/nz|au/.test(c.uni.place) ? 'July ' : 'September ') + y;
const place = (c) => c.uni.city + ', ' + PLACES[c.uni.place].name;
const ico = {
  x: '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="m4 4 10 10M14 4 4 14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  tick: '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="m2 6.5 2.7 2.7L10 3.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  down: '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 5 4 4 4-4"/></svg>',
  star: '<svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true"><path d="m8 1.4 2 4.2 4.6.6-3.4 3.2.9 4.6L8 11.8 3.9 14l.9-4.6L1.4 6.2 6 5.600z" fill="currentColor"/></svg>',
  heart: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3S3.600 15.200 3.600 9.200A4.700 4.700 0 0 1 12 6.300a4.700 4.700 0 0 1 8.400 2.900c0 6-8.400 11.100-8.400 11.100z" stroke-linejoin="round"/></svg>',
  up: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

const F0 = () => ({ cats: [], locs: [], rate: 0, fee: 120000, dur: [] });
let S = { step: 1, places: [], courses: [], q: '', sort: 'rel', wish: [], only: false, page: 1, f: F0(), chosen: null, plan: 'year', adv: 20, how: 'UPI', view: 'done' };
const KEY = 'naksha-finder';
let saved = '';
try { const d = JSON.parse(localStorage.getItem(KEY)); if (d) { S = { ...S, places: d.places.filter((p) => PLACES[p]), courses: d.courses.filter((c) => COURSES[c]), wish: d.wish || [] }; saved = JSON.stringify([S.places, S.courses]); } } catch {}
/* Links from the landing page can carry a place, a course or a university: finder.html?place=ae&course=mba&q=… */
{ const u = new URLSearchParams(location.search), p = u.get('place'), c = u.get('course');
  if (PLACES[p]) S.places = [p, ...S.places.filter((x) => x !== p)].slice(0, 3);
  if (COURSES[c]) S.courses = [c, ...S.courses.filter((x) => x !== c)].slice(0, 3);
  if (u.get('q')) S.q = u.get('q').slice(0, 80); }
/* finder.html?demo=1 to 4, or status: one filled-in step, used by the screens in the case study */
const DEMO = new URLSearchParams(location.search).get('demo');
if (DEMO) { document.documentElement.style.scrollbarWidth = 'none'; S = { ...S, places: ['nz', 'ca', 'ae'], courses: ['uiux'], wish: ['0-uiux'], chosen: '0-uiux', q: '', step: DEMO === 'status' ? 4 : Math.min(4, Math.max(1, +DEMO || 1)), view: DEMO === 'status' ? 'status' : 'done' }; saved = JSON.stringify([S.places, S.courses]); }
const ready = () => S.places.length === 3 && S.courses.length > 0;
const store = () => { try { localStorage.setItem(KEY, JSON.stringify({ places: S.places, courses: S.courses, wish: S.wish })); return true; } catch { return false; } };
let tt; const toast = (m) => { $('#toast').textContent = m; $('#toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('#toast').classList.remove('on'), 3200); };

/* ---------- Stepper ---------- */
const STEPS = ['Places', 'Universities', 'Payment', 'Confirmation'];
const can = (n) => n === 1 || (n === 2 && ready()) || (n === 3 && ready() && S.chosen) || (n === 4 && S.step === 4);
function stepper() {
  $('#stepper').innerHTML = STEPS.map((t, i) => { const n = i + 1, c = n === S.step ? 'now' : n < S.step ? 'done' : ''; return `<li class="${c}"><button data-step="${n}" ${c === 'now' ? 'aria-current="step"' : ''} aria-label="Step ${n}, ${t}"><i>${c === 'done' ? ico.tick : n}</i><em style="font-style:normal">${t}</em></button></li>`; }).join('');
}
function crumb() {
  const sep = '<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  $('#crumb').innerHTML = `<ol><li><button data-home aria-label="Home"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 11 12 4.500 20 11v8.500H4zM10 19.500V14h4v5.500"/></svg></button></li><li>${sep}${S.step === 4 && S.view === 'status' ? '<button class="back" data-conf>Confirmation</button>' : 'University enrolment'}</li><li aria-current="page">${sep}${S.step === 4 && S.view === 'status' ? 'Your status' : STEPS[S.step - 1]}</li></ol>`;
}
$('#crumb').onclick = (e) => { if (e.target.closest('[data-home]')) location.href = 'index.html'; if (e.target.closest('[data-conf]')) { S.view = 'done'; go(4); } };
function go(n) {
  if (!can(n)) return toast(ready() ? 'Tap the university you want first.' : 'Pick three places and at least one course first.');
  S.step = n; closeLists(); $('#toast').classList.remove('on');
  for (let i = 1; i <= 4; i++) $('#s' + i).hidden = i !== n;
  stepper(); crumb(); scrollTo(0, 0);
  if (n === 1) { size(); ask(); } if (n === 2) list(); if (n === 3) pay(); if (n === 4) done();
  window.onStep?.(S.step);
}

/* ---------- Map ---------- */
const map = $('#map'), cv = $('#land'), pins = $('#pins');
const land = new Path2D(WORLD.land), shape = Object.fromEntries(Object.entries(WORLD.c).map(([k, d]) => [k, new Path2D(d)]));
const merc = (lat, lon) => [(lon + 180) / 360 * 1000, (0.5 - Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) / (2 * Math.PI)) * 1000];
UNIS.forEach((u) => { [u.x, u.y] = merc(u.lat, u.lon); });
let W = 0, H = 0, T = d3.zoomIdentity, tick = 0, lastK = 0, groups = [], els = new Map();
const zoom = d3.zoom().scaleExtent([1, 900]).translateExtent([[-700, -500], [1700, 1300]]).on('zoom', (e) => { T = e.transform; if (!tick) tick = requestAnimationFrame(paint); });
const stage = d3.select(map).call(zoom);
function size() {
  const w = map.clientWidth, h = map.clientHeight; if (!w || !h) return; const first = !W; W = w; H = h;
  const q = Math.min(devicePixelRatio || 1, 2); cv.width = w * q; cv.height = h * q;
  const min = Math.max(w / 1000, phone() ? h / 1500 : h / 700); zoom.scaleExtent([min, 900]);
  if (first) { const k = Math.max(w / 1000, h / 640); stage.call(zoom.transform, d3.zoomIdentity.translate(w / 2 - (phone() ? 560 : 500) * k, h / 2 - 390 * k).scale(k)); if (ready()) fit(0); }
  lastK = 0; paint();
}
const tok = (n) => getComputedStyle(document.documentElement).getPropertyValue('--map-' + n).trim(); /* the canvas reads its colours from root.css */
let C, near; const colours = () => { C = Object.fromEntries(['sea', 'land', 'open', 'edge', 'chosen'].map((n) => [n, tok(n)])); near = d3.scaleLinear([4, 26], [C.chosen, C.land]).clamp(true); }; colours();
addEventListener('themechange', () => { colours(); lastK = 0; paint(); }); /* chosen places are solid blue from afar, light up close */
function paint() {
  tick = 0; if (!W) return; const g = cv.getContext('2d'), q = cv.width / W;
  g.setTransform(q, 0, 0, q, 0, 0); g.fillStyle = C.sea; g.fillRect(0, 0, W, H);
  g.setTransform(q * T.k, 0, 0, q * T.k, q * T.x, q * T.y); g.lineJoin = 'round'; g.lineWidth = 0.8 / T.k;
  g.fillStyle = g.strokeStyle = C.land; g.fill(land); g.stroke(land);
  for (const k in shape) { const on = S.places.includes(k); g.fillStyle = on ? near(T.k) : C.open; g.strokeStyle = on ? C.chosen : C.edge; g.lineWidth = (on ? 1.6 : 0.8) / T.k; g.fill(shape[k]); g.stroke(shape[k]); }
  if (Math.abs(T.k - lastK) > 1e-6) { lastK = T.k; cluster(); }
  for (const c of groups) { const x = T.applyX(c.x); c.el.style.transform = `translate(${x}px,${T.applyY(c.y)}px)`; c.el.classList.toggle('flip', x < W && x + Math.min(c.label.length * 6.500, phone() ? W * 0.44 : 999) + 44 > W); }
}
const offers = (u) => LIST.filter((c) => c.uni === u && (!S.courses.length || S.courses.includes(c.key)));
const shown = () => UNIS.filter((u) => (!S.places.length || S.places.includes(u.place)) && offers(u).length);
function cluster() {
  const all = shown(), left = [...all], out = [];
  while (left.length) {
    const c = [left.shift()]; let x = c[0].x, y = c[0].y;
    for (let i = left.length - 1; i >= 0; i--) if (Math.hypot(left[i].x - x, left[i].y - y) * T.k < 38) { c.push(left.splice(i, 1)[0]); x = d3.mean(c, (u) => u.x); y = d3.mean(c, (u) => u.y); }
    const ps = [...new Set(c.map((u) => u.place))], cs = [...new Set(c.map((u) => u.city))], whole = ps.length === 1 && c.length === all.filter((u) => u.place === ps[0]).length;
    const label = c.length === 1 ? c[0].name : ps.length > 2 ? many(ps.length, 'place') : ps.length > 1 || whole ? and(ps.map((p) => PLACES[p].name)) : cs.length === 1 ? cs[0] : `${cs[0]} area`;
    out.push({ key: c.map((u) => u.id).sort().join('-'), us: c, x, y, label });
  }
  const old = els; els = new Map();
  for (const c of out) {
    let el = old.get(c.key);
    if (!el) { el = document.createElement('div'); el.innerHTML = '<button></button><span></span>'; pins.append(el); }
    old.delete(c.key); els.set(c.key, el); c.el = el;
    const b = $('button', el), one = c.us.length === 1; el.className = 'pin' + (one ? ' one' : ''); b.textContent = one ? '' : c.us.length; $('span', el).textContent = c.label;
    b.setAttribute('aria-label', one ? c.label + ', see courses' : `${c.label}, ${c.us.length} universities, zoom in`); b.onclick = () => hit(c);
  }
  old.forEach((el) => el.remove()); groups = out;
  /* hide a name that would sit on another one; it still shows on hover and focus */
  const box = []; for (const c of [...out].sort((a, b) => b.us.length - a.us.length)) {
    const X = c.x * T.k, Y = c.y * T.k, w = c.label.length * 7 + 32, hitBox = (o) => X - 22 < o.r && X + w > o.l && Math.abs(Y - o.y) < 32;
    if (box.some(hitBox) || out.some((o) => o !== c && o.x * T.k > X && o.x * T.k - 24 < X + w && Math.abs(o.y * T.k - Y) < 32)) c.el.classList.add('tight'); else box.push({ l: X - 22, r: X + w, y: Y });
  }
}
function fly(us, ms = 1100) {
  if (!us.length || !W) return; /* leave room for the search and chips on top and the buttons below, but always keep at least half the height for the map */
  const top = $('#pills').getBoundingClientRect().bottom - map.getBoundingClientRect().top + 24, p = phone() ? { t: Math.min(top, H * 0.36), r: 44, b: Math.min(110, H * 0.2), l: 44 } : { t: Math.min(Math.max(top, 150), H * 0.36), r: Math.min(200, W * 0.2), b: Math.min(110, H * 0.18), l: Math.min(90, W * 0.1) };
  const xs = d3.extent(us, (u) => u.x), ys = d3.extent(us, (u) => u.y), w = Math.max(xs[1] - xs[0], 0.012), h = Math.max(ys[1] - ys[0], 0.012);
  const k = Math.max(zoom.scaleExtent()[0], Math.min((W - p.l - p.r) / w, (H - p.t - p.b) / h, us.length === 1 ? 60 : 860)), cx = (p.l + W - p.r) / 2, cy = (p.t + H - p.b) / 2;
  const t = d3.zoomIdentity.translate(cx - k * (xs[0] + xs[1]) / 2, cy - k * (ys[0] + ys[1]) / 2).scale(k);
  calm.matches || !ms ? stage.call(zoom.transform, t) : stage.transition().duration(ms).ease(d3.easeCubicInOut).call(zoom.transform, t);
}
const fit = (ms) => fly(phone() ? shown().filter((u) => u.place === S.places[0]) : shown(), ms);
function hit(c) { if (c.us.length > 1 && T.k < 700) { $('#card').hidden = true; return fly(c.us, 850); } info(c.us); }
function info(us) {
  const el = $('#card'); el.hidden = false;
  el.innerHTML = us.length === 1
    ? `<button class="x" aria-label="Close">${ico.x}</button><h2>${us[0].name}</h2><p>${us[0].city}, ${PLACES[us[0].place].name}</p><ul>${offers(us[0]).slice(0, 4).map((c) => `<li>${c.title}</li>`).join('')}</ul>${ready() ? '<button class="btn" data-see>See this university</button>' : ''}`
    : `<button class="x" aria-label="Close">${ico.x}</button><h2>${us[0].city}</h2><p>${many(us.length, 'university').replace('universitys', 'universities')}</p><ul>${us.map((u) => `<li><button data-u="${u.id}">${u.name}</button></li>`).join('')}</ul>`;
  el.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.u) return info([UNIS[b.dataset.u]]); if ('see' in b.dataset) { S.q = us[0].name; S.page = 1; S.f = F0(); S.only = false; return go(2); } el.hidden = true; };
}
new ResizeObserver(() => S.step === 1 && size()).observe(map);

/* ---------- Step 1 search ---------- */
const box = {
  p: { input: $('#qp'), ul: $('#lp'), max: 3, get: () => S.places, all: () => Object.entries(PLACES).map(([id, p]) => ({ id, name: p.name, find: p.name + ' ' + p.also, note: many(UNIS.filter((u) => u.place === id).length, 'university').replace('ys', 'ies') })) },
  c: { input: $('#qc'), ul: $('#lc'), max: 3, get: () => S.courses, all: () => Object.entries(COURSES).map(([id, c]) => ({ id, name: c.name, find: c.name, note: '' })) },
};
let at = 0, openBox = null, wasReady = false;
const options = (b) => { const q = b.input.value.trim().toLowerCase(); return b.all().filter((o) => !b.get().includes(o.id) && (!q || o.find.toLowerCase().includes(q))); };
function drawList(b) {
  const os = options(b), full = b.get().length >= b.max; at = Math.max(0, Math.min(at, os.length - 1));
  b.ul.hidden = false; b.input.setAttribute('aria-expanded', 'true');
  b.ul.innerHTML = full ? `<li aria-disabled="true">You’ve picked three. Remove one to change it.</li>` : os.length ? os.map((o, i) => `<li role="option" id="${b.ul.id}${i}" data-id="${o.id}" class="${i === at ? 'at' : ''}" aria-selected="${i === at}">${o.name}${o.note ? `<small>${o.note}</small>` : ''}</li>`).join('') : '<li aria-disabled="true">Nothing matches that. Try another word.</li>';
  os.length && !full ? b.input.setAttribute('aria-activedescendant', b.ul.id + at) : b.input.removeAttribute('aria-activedescendant');
}
function closeLists() { for (const b of Object.values(box)) { b.ul.hidden = true; b.input.setAttribute('aria-expanded', 'false'); b.input.value = ''; } const had = openBox; openBox = null; if (S.step === 1) ask(); if (had && ready() && S.step === 1) fit(); }
function add(b, id) {
  if (b.get().length >= b.max) return; b.get().push(id); b.input.value = ''; at = 0; $('#card').hidden = true;
  if (b === box.p && S.places.length === 3 && !S.courses.length) { ask(); return box.c.input.focus(); }
  if (b.get().length === b.max && ready()) { document.activeElement.blur(); return closeLists(); }
  ask(); drawList(b);
}
for (const b of Object.values(box)) {
  b.input.onfocus = () => { for (const o of Object.values(box)) if (o !== b) { o.ul.hidden = true; o.input.value = ''; o.input.setAttribute('aria-expanded', 'false'); } openBox = b; at = 0; ask(); drawList(b); };
  b.input.onclick = () => { if (openBox !== b) b.input.onfocus(); };
  b.input.oninput = () => { at = 0; drawList(b); };
  b.input.onkeydown = (e) => {
    const n = options(b).length;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (n) at = (at + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; drawList(b); $('.at', b.ul)?.scrollIntoView({ block: 'nearest' }); }
    if (e.key === 'Enter') { e.preventDefault(); const o = options(b)[at]; if (o && b.get().length < b.max) add(b, o.id); else closeLists(); }
    if (e.key === 'Escape') { closeLists(); b.input.blur(); }
    if (e.key === 'Backspace' && !b.input.value && b.get().length) { b.get().pop(); ask(); drawList(b); }
    if (e.key === 'Tab' && !(b === box.p && !e.shiftKey)) setTimeout(() => { if (!$('#ask').contains(document.activeElement)) closeLists(); });
  };
  b.ul.onpointerdown = (e) => e.preventDefault();
  b.ul.onclick = (e) => { const li = e.target.closest('[data-id]'); if (li) add(b, li.dataset.id); };
}
function ask() {
  $('#s1').classList.toggle('dim', !ready() || !!openBox);
  box.p.input.placeholder = S.places.length ? `${S.places.length} of 3 picked` : 'Try New Zealand, Canada or Dubai';
  box.c.input.placeholder = S.courses.length ? `${S.courses.length} of 3 picked` : phone() ? 'Up to three' : 'Up to three';
  $('#pills').innerHTML = S.places.map((p, i) => `<span class="pill p">${i ? `<button data-up="${i}" aria-label="Move ${PLACES[p].name} up to choice ${i}">${ico.up}</button>` : ''}<b>${i + 1}</b><button class="t" data-fly="${p}" aria-label="Zoom to ${PLACES[p].name}, choice ${i + 1}">${PLACES[p].name}</button><button data-rp="${i}" aria-label="Remove ${PLACES[p].name}">${ico.x}</button></span>`).join('')
    + S.courses.map((c, i) => `<span class="pill c">${COURSES[c].name}<button data-rc="${i}" aria-label="Remove ${COURSES[c].name}">${ico.x}</button></span>`).join('');
  if (phone() && ready() && !openBox) $('#pills').innerHTML += '<button class="pill ed" data-edit>Edit search</button>';
  const l = 3 - S.places.length;
  $('#need').textContent = !S.places.length ? 'Pick three places, starting with your favourite, then one to three courses.' : l ? `${l === 1 ? 'One more place' : 'Two more places'} to go. Your first pick is your top choice.` : S.courses.length ? 'That’s everything. Add another course, or see your map.' : 'Now pick at least one course.';
  $('#n1').setAttribute('aria-disabled', !ready()); $('#save').textContent = saved === JSON.stringify([S.places, S.courses]) && S.places.length ? 'Saved' : 'Save changes';
  stepper(); lastK = 0; paint();
}
$('#pills').onclick = (e) => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset; $('#card').hidden = true;
  if ('edit' in d) { openBox = box.c; ask(); return box.c.input.focus(); }
  if (d.fly) { fly(shown().filter((u) => u.place === d.fly)); return; }
  if (d.up) { const i = +d.up;[S.places[i - 1], S.places[i]] = [S.places[i], S.places[i - 1]]; toast(`${PLACES[S.places[i - 1]].name} is now choice ${i}.`); }
  if (d.rp) S.places.splice(+d.rp, 1); if (d.rc) S.courses.splice(+d.rc, 1);
  S.chosen = null; S.f = F0(); S.page = 1; ask(); if (openBox) drawList(openBox);
};
map.addEventListener('pointerdown', () => { if (openBox) { document.activeElement.blur(); closeLists(); } }, true);
$('#go').onclick = () => { if (ready()) return closeLists(); (S.places.length < 3 ? box.p : box.c).input.focus(); };
$('#zi').onclick = () => stage.transition().duration(calm.matches ? 0 : 260).call(zoom.scaleBy, 2.2);
$('#zo').onclick = () => stage.transition().duration(calm.matches ? 0 : 260).call(zoom.scaleBy, 1 / 2.2);
$('#zf').onclick = () => { $('#card').hidden = true; fly(shown()); };
$('#save').onclick = () => { if (!S.places.length && !S.courses.length) return toast('Nothing to save yet. Pick a place first.'); saved = JSON.stringify([S.places, S.courses]); const ok = store(); closeLists(); toast(ok ? 'Saved on this device.' : 'This browser won’t let us save. Your picks stay until you close the page.'); };
$('#n1').onclick = () => { S.page = 1; go(2); };

/* ---------- Step 2 list ---------- */
const SORT = { rel: 'Course relevance', low: 'Course fees, low to high', high: 'Course fees, high to low', pop: 'Course popularity', az: 'A to Z' };
const credits = () => { const us = UNIS.filter((u) => S.places.includes(u.place) && PHOTOS[u.id]); $('#credits ul').innerHTML = us.map((u) => { const f = PHOTOS[u.id]; return `<li><a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(f[0].replace(/ /g, '_'))}" target="_blank" rel="noopener">${u.name}</a>: ${esc(f[2])}, ${f[3]}</li>`; }).join(''); };
const DUR = { a: ['Up to 12 months', 0, 12], b: ['13 to 18 months', 13, 18], c: ['19 to 24 months', 19, 24] };
function pool(f = S.f) {
  const q = S.q.trim().toLowerCase();
  return LIST.filter((c) => S.places.includes(c.uni.place) && S.courses.includes(c.key) && (!q || (c.uni.name + ' ' + c.title + ' ' + COURSES[c.key].name + ' ' + place(c)).toLowerCase().includes(q))
    && (!S.only || S.wish.includes(c.id)) && (!f.cats.length || f.cats.includes(c.key)) && (!f.locs.length || f.locs.includes(c.uni.place)) && c.rating >= f.rate && c.fee <= f.fee && (!f.dur.length || f.dur.some((d) => c.months >= DUR[d][1] && c.months <= DUR[d][2])));
}
const by = { rel: (a, b) => S.places.indexOf(a.uni.place) - S.places.indexOf(b.uni.place) || S.courses.indexOf(a.key) - S.courses.indexOf(b.key) || b.rating - a.rating, low: (a, b) => a.fee - b.fee, high: (a, b) => b.fee - a.fee, pop: (a, b) => b.enrolled - a.enrolled, az: (a, b) => a.uni.name.localeCompare(b.uni.name) || a.title.localeCompare(b.title) };
const nFil = (f = S.f) => f.cats.length + f.locs.length + f.dur.length + (f.rate ? 1 : 0) + (f.fee < 120000 ? 1 : 0);
/* Campus photos. If one cannot load, the space stays a plain colour with a short note: nothing is ever drawn in its place. */
const shot = (f, w) => `https://upload.wikimedia.org/wikipedia/commons/thumb/${f[1]}/${encodeURIComponent(f[0].replace(/ /g, '_'))}/${w}px-${encodeURIComponent(f[0].replace(/ /g, '_'))}`;
const lost = new Set(), none = '<span class="nopic">Photo couldn’t load</span>';
const pic = (u) => { const f = PHOTOS[u.id]; return lost.has(u.id) ? none : `<img src="${shot(f, 500)}" alt="${esc(f[4] || u.name + ' campus')}" loading="lazy" data-photo="${u.id}">`; };
document.addEventListener('error', (e) => { const id = e.target.dataset?.photo; if (id == null) return; if (id !== '') lost.add(+id); e.target.outerHTML = none; document.body.classList.add('nophotos'); }, true);
let more = null;
function detail(c, k) {
  if (k === 'since') return `<b>Running since ${c.since}.</b> The next intake starts in ${intake(c)}.`;
  if (k === 'left') return `<b>${c.total - c.left} of ${c.total} seats taken for ${intake(c)}.</b><div class="fill"><i style="width:${(c.total - c.left) / c.total * 100}%"></i></div>`;
  const n = Math.min(4, 2027 - c.since), w = Array.from({ length: n }, (_, i) => 1 + i * 0.22), t = d3.sum(w); let sum = 0;
  const v = w.map((x, i) => { const y = i === n - 1 ? c.enrolled - sum : Math.round(c.enrolled * x / t); sum += y; return y; }), m = Math.max(...v);
  return `<b>${c.enrolled} students, by year they joined</b><div class="bars">${v.map((y, i) => `<div>${y}<i style="height:${Math.max(4, y / m * 34)}px"></i>${2027 - n + i}</div>`).join('')}</div>`;
}
const band = (r) => (r >= 4.5 ? 5 : Math.max(1, Math.floor(r))); /* 5 best green, 4 green, 3 yellow, 2 orange, 1 red */
function card(c) {
  const sel = S.chosen === c.id, w = S.wish.includes(c.id), m = more?.id === c.id ? more.k : null, u = c.uni;
  return `<article class="uni ${sel ? 'sel' : ''}" data-id="${c.id}"><div class="pic">${pic(u)}${c.left <= 10 ? `<span class="few onpic">Only ${many(c.left, 'seat')} left</span>` : ''}${sel ? `<span class="tickon">${ico.tick}</span>` : ''}</div>
  <div class="in"><p class="eye">${u.name}</p><div class="right">${c.left <= 10 ? `<span class="few">Only ${many(c.left, 'seat')} left</span>` : ''}<span class="rate r${band(c.rating)}" aria-label="Rated ${c.rating} out of 5">${ico.star}${c.rating.toFixed(1)}</span><button class="heart" data-heart aria-pressed="${w}" aria-label="${w ? 'Remove from' : 'Add to'} wishlist: ${c.title}, ${u.name}">${ico.heart}</button></div>
  <h2><button data-pick aria-pressed="${sel}" aria-label="${c.title}, ${u.name}">${c.title}</button></h2>
  <div class="facts"><div class="row">${[['since', `${phone() ? 'S' : 'Course s'}ince ${c.since}`], ['enrolled', `${c.enrolled} ${phone() ? '' : 'students '}enrolled`], ['left', `${many(c.left, 'seat')} left`]].map(([k, t]) => `<button data-more="${k}" aria-expanded="${m === k}">${t}</button>`).join('')}</div>${m ? `<div class="more">${detail(c, m)}</div>` : ''}<p>Course duration: ${c.months} months</p></div>
  <div class="foot"><span>${both(c.fee, u.place)} a year<br><span style="font-weight:400;color:var(--text-soft)">${place(c)}</span></span><div><button data-talk="call" aria-label="Call ${u.name}">Call</button><button data-talk="email" aria-label="Email ${u.name}">Email</button></div></div></div></article>`;
}
function list() {
  const all = pool().sort(by[S.sort]), n = Math.max(1, Math.ceil(all.length / 5)); S.page = Math.min(S.page, n);
  credits(); $('#q').value = S.q; const heart = ico.heart.replace(/24"/g, '20"').replace('0 0 20 20"', '0 0 24 24"');
  $('#bw').innerHTML = `<svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3S3.6 15.2 3.6 9.200A4.700 4.700 0 0 1 12 6.300a4.700 4.700 0 0 1 8.400 2.900c0 6-8.400 11.100-8.400 11.100z" fill="${S.only ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.100"/></svg>Wishlisted${S.wish.length ? ` (${S.wish.length})` : ''}`; $('#bw').setAttribute('aria-pressed', S.only);
  $('#bf').innerHTML = `<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M4.500 9h9M7 13h4" stroke="currentColor" stroke-width="1.900" stroke-linecap="round"/></svg>Filters${nFil() ? ` (${nFil()})` : ''}`;
  $('#n').textContent = `${many(all.length, S.only ? 'wishlisted course' : 'course')} in ${and((S.f.locs.length ? S.places.filter((p) => S.f.locs.includes(p)) : S.places).map((p) => PLACES[p].name))}`;
  const f = S.f, chips = [...f.cats.map((k) => ['cats', k, COURSES[k].name]), ...f.locs.map((k) => ['locs', k, PLACES[k].name]), ...f.dur.map((k) => ['dur', k, DUR[k][0]]), ...(f.rate ? [['rate', 0, `Rated ${f.rate} and up`]] : []), ...(f.fee < 120000 ? [['fee', 0, `Up to ${rs(f.fee)} a year`]] : [])];
  $('#on').innerHTML = chips.map(([a, b, t]) => `<button data-un="${a}" data-v="${b}" aria-label="Remove filter: ${t}">${t} ×</button>`).join('');
  $('#list').innerHTML = all.slice((S.page - 1) * 5, S.page * 5).map(card).join('') || `<div class="none"><h2>${S.only && !S.wish.length ? 'Your wishlist is empty' : 'No courses match'}</h2><p>${S.only && !S.wish.length ? 'Tap the heart on any card to keep it here.' : 'Clear the search and filters to see everything again.'}</p><button class="btn" id="clear">Show all courses</button></div>`;
  const span = phone() ? 3 : 5, a = Math.max(1, Math.min(S.page - (span >> 1), n - span + 1)), nums = d3.range(a, Math.min(n, a + span - 1) + 1), ar = (d) => `<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="${d < 0 ? 'M10 3 5 8l5 5' : 'm6 3 5 5-5 5'}" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  $('#pages').innerHTML = `<button data-p="${S.page - 1}" ${S.page < 2 ? 'disabled' : ''} aria-label="Previous page">${ar(-1)}</button>${nums.map((i) => `<button data-p="${i}" aria-label="Page ${i} of ${n}" ${i === S.page ? 'aria-current="page"' : ''}>${i}</button>`).join('')}<button data-p="${S.page + 1}" ${S.page >= n ? 'disabled' : ''} aria-label="Next page">${ar(1)}</button>`;
  const cs = LIST.find((x) => x.id === S.chosen); $('#sel').innerHTML = cs ? `<b>${cs.uni.name}</b>${cs.title}` : 'Tap a university to pick it';
  $('#n2').setAttribute('aria-disabled', !S.chosen); $('#ms').innerHTML = Object.entries(SORT).map(([k, t]) => `<button data-sort="${k}" aria-pressed="${S.sort === k}">${t}${S.sort === k ? ico.tick : ''}</button>`).join('');
}
const keep = (id, sel) => { list(); $(`[data-id="${id}"] ${sel}`)?.focus({ preventScroll: true }); };
$('#list').onclick = (e) => {
  if (e.target.id === 'clear') { S.q = ''; S.f = F0(); S.only = false; return list(); }
  const b = e.target.closest('button'), id = e.target.closest('.uni')?.dataset.id; if (!b || !id) return; const c = LIST.find((x) => x.id === id), d = b.dataset;
  if ('pick' in d) { S.chosen = S.chosen === id ? null : id; S.view = 'done'; stepper(); return keep(id, '[data-pick]'); }
  if ('heart' in d) { const on = S.wish.includes(id); S.wish = on ? S.wish.filter((x) => x !== id) : [...S.wish, id]; store(); toast(on ? 'Removed from your wishlist.' : 'Added to your wishlist.'); return keep(id, '[data-heart]'); }
  if (d.more) { more = more?.id === id && more.k === d.more ? null : { id, k: d.more }; return keep(id, `[data-more="${d.more}"]`); }
  if (d.talk) talk(c, d.talk);
};
$('#q').oninput = (e) => { S.q = e.target.value; S.page = 1; list(); };
$('#bw').onclick = () => { S.only = !S.only; S.page = 1; list(); };
const sortMenu = (o) => { $('#ms').hidden = !o; $('#bs').setAttribute('aria-expanded', o); };
$('#bs').onclick = () => sortMenu($('#ms').hidden);
$('#ms').onclick = (e) => { const k = e.target.closest('button')?.dataset.sort; if (k) { S.sort = k; S.page = 1; list(); sortMenu(false); $('#bs').focus(); } };
document.addEventListener('click', (e) => { if (!e.target.closest('.drop')) sortMenu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#ms').hidden) { sortMenu(false); $('#bs').focus(); } });
$('#on').onclick = (e) => { const d = e.target.dataset; if (!d.un) return; Array.isArray(S.f[d.un]) ? S.f[d.un] = S.f[d.un].filter((x) => x !== d.v) : S.f[d.un] = F0()[d.un]; S.page = 1; list(); };
$('#pages').onclick = (e) => { const b = e.target.closest('button'); if (b) { S.page = +b.dataset.p; list(); scrollTo(0, 0); } };
$('#b2').onclick = () => go(1); $('#n2').onclick = () => go(3);

/* Filters */
const fd = $('#filters'); let D;
$('#bf').onclick = () => { D = structuredClone(S.f); drawF(); fd.showModal(); };
function drawF() {
  const tags = (k, os) => `<div class="tags">${os.map(([v, t]) => `<label><input type="checkbox" name="${k}" value="${v}" ${D[k].includes(v) ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  fd.innerHTML = `<form method="dialog"><button class="x" value="no" aria-label="Close filters" style="right:14px;top:14px">${ico.x}</button><h2 id="fT">Filters</h2>
  <fieldset><legend>Course category</legend>${tags('cats', S.courses.map((c) => [c, COURSES[c].name]))}</fieldset>
  <fieldset><legend>Location</legend>${tags('locs', S.places.map((p) => [p, PLACES[p].name]))}</fieldset>
  <fieldset><legend>Rating</legend><div class="tags">${[[0, 'Any'], [1, '1+'], [2, '2+'], [3, '3+'], [4, '4+'], [4.5, '4.5+']].map(([v, t]) => `<label><input type="radio" name="rate" value="${v}" aria-label="${v ? v + ' and up' : t}" ${D.rate === v ? 'checked' : ''}><span>${v ? `<i class="r${band(v)}"></i>` : ''}${t}</span></label>`).join('')}</div></fieldset>
  <fieldset><legend><label for="fee">Course fees a year: <span id="feeT"></span></label></legend><input type="range" id="fee" min="20000" max="120000" step="5000" value="${D.fee}"></fieldset>
  <fieldset><legend>Course duration</legend>${tags('dur', Object.entries(DUR).map(([k, d]) => [k, d[0]]))}</fieldset>
  <div class="do"><button class="btn line" type="button" id="fc">Clear all</button><button class="btn" type="button" id="fa"></button></div></form>`;
  countF();
}
const countF = () => { $('#feeT').textContent = D.fee >= 120000 ? 'any' : 'up to ' + rs(D.fee); const n = pool(D).length; $('#fa').textContent = n ? `Show ${many(n, 'course')}` : 'No matches'; };
fd.oninput = (e) => { const t = e.target; if (t.id === 'fee') D.fee = +t.value; else if (t.name === 'rate') D.rate = +t.value; else D[t.name] = $$(`[name="${t.name}"]:checked`, fd).map((x) => x.value); countF(); };
fd.onclick = (e) => { if (e.target === fd) fd.close(); if (e.target.id === 'fc') { D = F0(); drawF(); } if (e.target.id === 'fa') { S.f = D; S.page = 1; fd.close(); list(); } };

/* Call and email */
const td = $('#talk'), ME = { name: 'Bushra Sabreen', study: 'M.Tech in Computer Science', marks: '8.6 CGPA', work: 'internships in business analysis and software' };
let draft = 0;
function mail(c, v, me) {
  const o = [`I’m writing to ask about the ${c.title} starting in ${intake(c)}.`, `I’d like to apply for your ${c.title} for the ${intake(c)} intake, and I have a few questions first.`, `Your ${c.title} is on my shortlist for ${intake(c)}. Could you help me with a few details before I apply?`][v % 3];
  return { s: [`Question about the ${c.title}, ${intake(c)}`, `Applying for the ${c.title}, ${intake(c)} intake`, `${c.title}: entry requirements and seats`][v % 3],
    b: `Dear Admissions Team,\n\nMy name is ${me.name}, and I’m a student from India. ${o}\n\nA little about me:\nDegree: ${me.study}\nMarks: ${me.marks}\nWork experience: ${me.work}\n\nCould you please tell me:\n1. Do my marks and background meet your entry requirements?\n2. ${c.left <= 10 ? `Your listing shows ${many(c.left, 'seat')} left. When is the last date to apply?` : 'When is the last date to apply?'}\n3. Are there scholarships for international students on this ${c.months}-month course?\n\nThank you for your time. I look forward to hearing from you.\n\nKind regards,\n${me.name}` };
}
function talk(c, k) {
  const u = c.uni, x = `<button class="x" data-close aria-label="Close" style="right:14px;top:14px">${ico.x}</button>`;
  if (k === 'call') {
    const tz = PLACES[u.place].tz === 'America/Toronto' && /Vancouver|Burnaby/.test(u.city) ? 'America/Vancouver' : u.city === 'Calgary' ? 'America/Edmonton' : u.city === 'Halifax' ? 'America/Halifax' : u.city === 'Perth' ? 'Australia/Perth' : u.city === 'Brisbane' ? 'Australia/Brisbane' : /Seattle|Angeles/.test(u.city) ? 'America/Los_Angeles' : u.city === 'Austin' ? 'America/Chicago' : PLACES[u.place].tz;
    const now = new Date(), t = now.toLocaleTimeString('en-IN', { timeZone: tz, hour: 'numeric', minute: '2-digit' }), day = now.toLocaleDateString('en-GB', { timeZone: tz, weekday: 'long' }), h = +now.toLocaleString('en-GB', { timeZone: tz, hour: '2-digit', hour12: false }), open = !/Sat|Sun/.test(day) && h >= 9 && h < 17;
    td.innerHTML = `${x}<h2 id="tT">Call university</h2><p class="sub">${u.name}, admissions</p><p class="note"><b>It’s ${t} on ${day} in ${/ae|sg/.test(u.place) ? PLACES[u.place].name : u.city}.</b><br>${open ? 'Offices are usually open now.' : 'Offices are usually closed now. An email will be waiting for them when they open.'}</p><p class="lab">Ask about</p><ul style="display:grid;gap:4px"><li>Whether your marks meet the entry requirements</li><li>The last date to apply, with ${many(c.left, 'seat')} left</li><li>Scholarships for international students</li></ul><div class="do"><button class="btn line" data-mail>Email instead</button><button class="btn" data-ring>Call university</button></div>`;
  } else {
    draft = 0; const m = mail(c, 0, ME);
    td.innerHTML = `${x}<h2 id="tT">Email university</h2><p class="sub">To ${u.name}, admissions</p><p style="margin-top:12px">Drafted from your profile. Change anything you like.</p><label class="lab" for="sj" style="margin-top:12px">Subject</label><input type="text" id="sj"><label class="lab" for="bd">Message</label><textarea id="bd"></textarea><div style="display:flex;gap:20px"><button class="link" data-again>Write it another way</button><button class="link" data-copy>Copy</button></div><div class="do" style="margin-top:8px"><button class="btn line" data-close>Cancel</button><button class="btn" data-send>Send email</button></div>`;
    $('#sj').value = m.s; $('#bd').value = m.b;
  }
  if (!td.open) td.showModal(); td.scrollTop = 0;
  td.onclick = (e) => {
    if (e.target === td) return td.close(); const d = e.target.closest('button')?.dataset; if (!d) return;
    if ('close' in d) td.close(); if ('mail' in d) talk(c, 'email');
    if ('ring' in d) { td.close(); toast('Prototype: this would start the call.'); }
    if ('again' in d) { const m = mail(c, ++draft, ME); $('#sj').value = m.s; $('#bd').value = m.b; }
    if ('copy' in d) navigator.clipboard?.writeText($('#sj').value + '\n\n' + $('#bd').value).then(() => { e.target.textContent = 'Copied'; }, () => { $('#bd').select(); });
    if ('send' in d) { if (!$('#sj').value.trim() || !$('#bd').value.trim()) { (!$('#sj').value.trim() ? $('#sj') : $('#bd')).focus(); return; } td.close(); toast('Prototype: your email is ready. Nothing was sent.'); }
  };
}

/* ---------- Step 3 payment ---------- */
function money(c) {
  const total = c.fee * c.months / 12, years = []; for (let m = c.months; m > 0; m -= 12) years.push(c.fee * Math.min(12, m) / 12);
  const adv = total * S.adv / 100; return { total, years, y: years.map((v) => v * 0.9), yt: total * 0.9, adv, month: (total - adv) / c.months };
}
function pay() {
  const c = LIST.find((x) => x.id === S.chosen), u = c.uni, p = u.place, m = money(c), yr = S.plan === 'year';
  const now = yr ? m.y[0] : m.adv, kv = (a, b, k = '') => `<div class="kv ${k}"><dt>${a}</dt><dd>${b}</dd></div>`;
  $('#s3').innerHTML = `<div class="pay"><h1>Choose how you’d like to pay</h1>
  <section class="sum" aria-label="Your course"><div class="pic">${pic(u)}</div><div><p class="eye">${u.name}</p><h2>${c.title}</h2><dl>${kv('Location', place(c))}${kv('Starts', intake(c))}${kv('Duration', c.months + ' months')}${kv('Rating', c.rating.toFixed(1) + ' out of 5')}${kv('Seats', `${many(c.left, 'seat')} left`)}${kv('Course fee', both(c.fee, p) + ' a year')}${kv(`Full fee, ${c.months} months`, both(m.total, p))}</dl></div></section>
  <div class="plans" role="radiogroup" aria-label="Payment plan">
  <div class="plan ${yr ? 'on' : ''}"><label class="big"><input type="radio" name="plan" id="py" value="year" ${yr ? 'checked' : ''}><h2>Pay annually</h2><span class="off">10% off</span><span class="price">${rs(m.y[0])} <small>(${local(m.y[0], p)}) ${m.y.length > 1 ? 'for year one' : 'for the whole course'}</small></span><span class="why">${m.y.length > 1 ? `Then ${both(m.y[1], p)} for ${c.months - 12 === 12 ? 'year two' : `the last ${c.months - 12} months`}. ` : ''}You save ${rs(m.total - m.yt)}.</span></label></div>
  <div class="plan ${yr ? '' : 'on'}"><label class="big"><input type="radio" name="plan" id="pm" value="month" ${yr ? '' : 'checked'}><h2>Pay monthly</h2><span></span><span class="price">${rs(m.month)} <small>(${local(m.month, p)}) a month</small></span><span class="why">For ${c.months} months, after an advance of at least 20%. No discount.</span></label>
  ${yr ? '' : `<div class="adv"><p id="aT">Advance to pay now</p><div class="tags" role="radiogroup" aria-labelledby="aT">${[20, 30, 40, 50].map((a) => `<label><input type="radio" name="adv" id="a${a}" value="${a}" ${S.adv === a ? 'checked' : ''}><span>${a}%</span></label>`).join('')}</div></div>`}</div>
  <dl class="due">${yr ? kv('Year one, full price', rs(m.years[0])) + kv('10% off', '−' + rs(m.years[0] - m.y[0])) : kv(`${S.adv}% advance on ${rs(m.total)}`, rs(m.adv))}${kv('Pay today', `${rs(now)}<small>about ${local(now, p)}</small>`, 'tot')}</dl>
  <div><p class="lab" id="hT" style="margin-top:0">Pay with</p><div class="tags" role="radiogroup" aria-labelledby="hT">${['UPI', 'Card', 'Net banking'].map((h) => `<label><input type="radio" name="how" id="h${h[0]}" value="${h}" ${S.how === h ? 'checked' : ''}><span>${h}</span></label>`).join('')}</div></div>
  <button class="btn" id="paynow">Pay ${rs(now)}</button><p class="fine" style="margin:0 auto">Prototype. No money is taken and no payment details are asked for.</p></div></div>`;
}
$('#s3').onchange = (e) => { const t = e.target, id = t.id; if (t.name === 'plan') S.plan = t.value; if (t.name === 'adv') S.adv = +t.value; if (t.name === 'how') S.how = t.value; const y = scrollY; pay(); $('#' + id)?.focus({ preventScroll: true }); scrollTo(0, y); };
$('#s3').onclick = (e) => { if (e.target.id === 'paynow') { S.step = 4; S.view = 'done'; go(4); } };

/* ---------- Step 4: receipt, help and status ---------- */
const HELP = {
  visa: { t: 'Visa', d: 'Papers checked, interview booked.', n: 'visa help', img: ['photo-1581553673739-c4906b5d0de8', 'crop=focalpoint&fp-x=.48&fp-y=.55', 'Passport open at pages full of visa and entry stamps'], s: ['Documents', 'Application', 'Interview', 'Decision'] },
  stay: { t: 'Stay', d: 'A room close to campus.', n: 'help finding a room', img: ['photo-1552130632-a5f068fed735', 'crop=focalpoint&fp-x=.36&fp-y=.66&fp-z=1.15', 'Student working on a laptop on the bed in their room'], s: ['Options', 'Visit', 'Booked', 'Moved in'] },
  loan: { t: 'Loan', d: 'Lenders compared for you.', n: 'loan help', img: ['photo-1714647212067-2fd0fa63ccf4', 'crop=focalpoint&fp-x=.68&fp-y=.5&fp-z=1.25', 'Two young people signing papers with an adviser'], s: ['Compare', 'Application', 'Checks', 'Approved'] },
};
const line = (t, now, at, s) => `<details class="ln" name="ln"><summary><span><b>${t}</b><small>${now}</small></span><em class="${at ? '' : 'wait'}">${at ? `${at} of ${s.length}` : 'Not started'}</em>${ico.down}</summary><ol class="steps">${s.map((x, i) => `<li class="${i < at - 1 ? 'ok' : i === at - 1 ? 'at' : ''}" ${i === at - 1 ? 'aria-current="step"' : ''}>${x}</li>`).join('')}</ol></details>`;
function done() {
  const c = LIST.find((x) => x.id === S.chosen), p = c.uni.place, m = money(c), yr = S.plan === 'year', kv = (a, b) => `<div class="kv"><dt>${a}</dt><dd>${b}</dd></div>`;
  $('#s4').innerHTML = S.view === 'status'
    ? `<div class="done4"><h1 tabindex="-1">Your status</h1>
      <div class="lines">${line('Your seat', 'The university is reviewing your profile', 2, ['Paid', 'In review', 'Offer letter', 'Confirmed'])}${Object.values(HELP).map((x) => line(x.t, 'Starts once your seat is confirmed', 0, x.s)).join('')}</div>
      <p class="fineprint">Prototype. Nothing was really sent.</p></div>`
    : `<div class="done4 wide"><div class="top4"><div><h1 tabindex="-1">Your seat request is in</h1><p>${c.uni.name} will review your profile and confirm your place.</p>
      <div class="cta"><button class="btn" data-view="status">View your status</button></div></div>
      <dl>${kv('Course', c.title)}${kv('Starts', intake(c))}${kv(`Paid by ${S.how === 'UPI' ? 'UPI' : S.how.toLowerCase()}`, both(yr ? m.y[0] : m.adv, p))}${kv('Still to pay', yr ? (m.y[1] ? `${rs(m.y[1])} in ${intake(c, 2028)}` : 'Nothing') : `${rs(m.month)} a month, ${c.months} times`)}</dl></div>
      <section class="helps"><div class="h4"><h2>We’ll help you with these next</h2></div><ul>${Object.values(HELP).map((x) => `<li class="tile"><span class="hp"><img data-photo="" src="https://images.unsplash.com/${x.img[0]}?w=760&h=600&fit=crop&${x.img[1]}&auto=format&q=75" alt="${x.img[2]}"></span><span class="hl"><b>${x.t}</b><small>${x.d}</small></span></li>`).join('')}</ul></section>
      <p class="fineprint">Prototype. No payment was made. Photos from Unsplash.</p></div>`;
}
$('#s4').onclick = (e) => { if (e.target.closest('[data-view]')) { S.view = 'status'; go(4); $('#s4 h1').focus({ preventScroll: true }); } };
$('#stepper').onclick = (e) => { const b = e.target.closest('button'); if (b && +b.dataset.step !== S.step) go(+b.dataset.step); else if (b && S.step === 4 && S.view === 'status') { S.view = 'done'; go(4); } };
/* Faheen, Wayfinder's chatbot. In this prototype it answers from the data on the page, not from a live AI. */
const TIPS = {
  1: ['Which places are cheapest?', 'How many places can I pick?', 'What does a student visa need?'],
  2: ['Which course is rated highest?', 'What is the lowest fee?', 'How do I contact a university?'],
  3: ['Annual or monthly?', 'What do I pay today?', 'Can I get a loan?'],
  4: ['What happens next?', 'What does my visa need?', 'What is my status?'],
};
const NAMES = { nz: 'nz', uk: 'uk|england|scotland', ae: 'uae|emirates', us: 'usa|america' };
const say = (c) => `${c.title} at ${c.uni.name}, ${both(c.fee, c.uni.place)} a year, rated ${c.rating}`;
const lowest = (l) => [...l].sort((a, b) => a.fee - b.fee)[0], best = (l) => [...l].sort((a, b) => b.rating - a.rating)[0];

function answer(text) {
  const q = text.toLowerCase(), has = (r) => new RegExp(`\\b(${r})`).test(q), c = LIST.find((x) => x.id === S.chosen);
  const place = Object.keys(PLACES).find((p) => new RegExp(`\\b(${PLACES[p].name.toLowerCase()}${NAMES[p] ? '|' + NAMES[p] : ''})\\b`).test(q));
  const uni = UNIS.find((u) => q.includes(u.name.toLowerCase()) || q.includes(u.name.toLowerCase().replace(/^university of | university$/g, '')) && !Object.values(PLACES).some((p) => p.name.toLowerCase() === u.name.toLowerCase().replace(/^university of | university$/g, '')));
  const key = Object.keys(COURSES).find((k) => q.includes(COURSES[k].name.toLowerCase()) || { uiux: /\b(ui|ux|design)\b/, mba: /\b(mba|business)\b/, cs: /computer|software/, health: /health/, mech: /mechanic/, data: /\bdata\b/ }[k]?.test(q));
  const topic = has('visa') ? 'visa' : has('loan|lend|borrow') ? 'loan' : has('stay|room|hostel|housing|accommodation|flat|pg\\b') ? 'stay' : '';

  if (topic && /^(yes,? )?(please )?(get|request|start|find|book|i want|i need)\b/.test(q)) {
    return `I’ll help with that once your seat is confirmed${S.step === 4 ? '. It’s already on your list under View your status' : ', after you’ve paid'}. Until then, ask me anything about ${{ visa: 'visas', stay: 'rooms', loan: 'loans' }[topic]}.`;
  }
  if (topic === 'visa') return `Most student visas ask for a valid passport, your offer letter, proof you can pay your fees and living costs, and often an English test and health insurance. ${c ? PLACES[c.uni.place].name + ' has' : 'Each country has'} its own list and it changes, so check the official immigration website before you apply.`;
  if (topic === 'loan') return c ? `Your course fee is ${both(c.fee, c.uni.place)} a year. Compare the interest rate, when repayments start, and whether a co-signer is needed. Loan help starts once your seat is confirmed.` : 'Pick a course first and I can tell you how much you’d need. Then compare the interest rate, when repayments start, and whether a co-signer is needed.';
  if (topic === 'stay') return `${c ? `Your campus is in ${c.uni.city}. ` : ''}Your main choices are university housing, a student hostel or a shared flat. University housing often fills first, so ask early.`;
  if (has('status|track|what happens|next')) return S.step === 4 ? `Your payment is in and ${c.uni.name} is reviewing your profile. Visa, stay and loan help start once your seat is confirmed. Tap View your status to see each one.` : 'You can track everything on the last step, once you’ve paid for your seat.';
  if (has('how many places|how many countries')) return 'Exactly three. The first one you add is your top choice, and you can move the others up. Then pick one to three courses.';
  if (c && S.step > 2 && has('pay|annual|month|discount|advance|fee|cost|cheap')) {
    const m = money(c);
    if (has('today')) return S.plan === 'year' ? `${both(m.y[0], c.uni.place)} today, with the 10% annual discount already taken off.` : `${both(m.adv, c.uni.place)} today as your advance, then ${rs(m.month)} a month.`;
    return `Paying annually is cheaper: you get 10% off and pay ${rs(m.y[0])} today. Monthly spreads it out, with ${rs(m.adv)} now and ${rs(m.month)} a month for ${c.months} months, but no discount.`;
  }
  if (has('contact|call|email|human|person|speak|talk')) return 'Every university card has a Call and an Email button. Email opens a message that’s already written for you, and you can change it before it goes.';
  if (uni) { const l = LIST.filter((x) => x.uni === uni && (!key || x.key === key)); return l.length ? `${uni.name} is in ${uni.city}, ${PLACES[uni.place].name}, with ${many(l.length, 'course')} here${key ? ' in ' + COURSES[key].name : ''}. The best rated is ${best(l).title}, ${both(best(l).fee, uni.place)} a year.` : `I don’t have that course at ${uni.name}.`; }
  if (has('cheapest|lowest|cheap|afford|budget|less') || has('best|top|highest|rated|rating') || place || key) {
    const l = LIST.filter((x) => (place ? x.uni.place === place : S.step === 1 || !S.places.length || S.places.includes(x.uni.place)) && (key ? x.key === key : S.step === 1 || !S.courses.length || S.courses.includes(x.key)));
    if (!l.length) return 'I couldn’t find a course like that. Try another place or subject.';
    if (has('best|top|highest|rated|rating')) return `The highest rated is ${say(best(l))}.`;
    if (has('cheapest|lowest|cheap|afford|budget|less')) {
      if (has('places|place|countr') && !place) { const av = Object.keys(PLACES).map((p) => { const f = LIST.filter((x) => x.uni.place === p); return [PLACES[p].name, f.reduce((t, x) => t + x.fee, 0) / f.length]; }).sort((a, b) => a[1] - b[1]); return `On average, ${av[0][0]} has the lowest fees here at about ${rs(Math.round(av[0][1] / 1000) * 1000)} a year, then ${av[1][0]} and ${av[2][0]}.`; }
      return `The lowest fee is ${say(lowest(l))}.`;
    }
    return `I found ${many(l.length, 'course')}${key ? ' in ' + COURSES[key].name : ''}${place ? ' in ' + PLACES[place].name : ''}. The best rated is ${say(best(l))}. The lowest fee is ${rs(lowest(l).fee)} at ${lowest(l).uni.name}.`;
  }
  if (c && has('seat|start|long|duration|when')) return `${c.title} at ${c.uni.name} starts in ${intake(c)}, takes ${c.months} months and has ${many(c.left, 'seat')} left.`;
  if (has('who are you|your name|are you|real')) return 'I’m Faheen, the Wayfinder assistant. In this prototype I answer from the sample data on the page.';
  if (has('hi|hello|hey|namaste|salam')) return 'Hi! Tell me a place or a subject and I’ll find you a course.';
  if (has('thank')) return 'Happy to help. Ask me anything else.';
  return 'I can help with places, courses, fees, payment, visas, rooms and loans. Try “UI/UX design in Canada”.';
}

if (!DEMO && new URLSearchParams(location.search).get('view') === 'status') { S = { ...S, step: 4, view: 'status', chosen: S.chosen || '0-uiux', places: S.places.length === 3 ? S.places : ['nz', 'ca', 'ae'], courses: S.courses.length ? S.courses : ['uiux'] }; }
if (!DEMO) Faheen.start({
  name: 'Faheen', business: 'Wayfinder guide', actions: false, suggestions: TIPS[S.step],
  greeting: 'Hi, I’m Faheen. Ask me about places, courses, fees, visas, rooms or loans.',
  reply: (t) => new Promise((ok) => setTimeout(() => ok(answer(t)), 500)),
});
if (!DEMO) window.onStep = (n) => { Faheen.suggest(TIPS[n]); $('[data-faheen]').style.setProperty('--lift', n < 3 ? '52px' : '0px'); };
window.onStep?.(S.step);
document.addEventListener('click', (e) => { if (e.target.closest('[data-faheen-open]')) Faheen.open(); });

const hot = window.claude?.hot; hot?.snapshot?.(() => ({ S, saved }));
const start = (d) => { if (d?.S) { S = { ...S, ...d.S }; saved = d.saved; } size(); go(S.step); };
hot?.ready ? hot.ready(start) : start(hot?.data);
}
