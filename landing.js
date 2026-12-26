/* Wayfinder landing page */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rs = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
const unsplash = (id, w, h, x = '') => `https://images.unsplash.com/${id}?w=${w}&h=${h}&fit=crop&auto=format&q=75${x}`;
let tt; const toast = (m) => { $('#toast').textContent = m; $('#toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('#toast').classList.remove('on'), 3600); };

/* If a photo can't load, say so. Nothing is ever drawn in its place. */
document.addEventListener('error', (e) => { if (e.target.matches?.('img[data-p]')) e.target.outerHTML = '<span class="nopic">Photo couldn’t load</span>'; }, true);

/* ---------- The app on the phone, built from the same data as the finder ---------- */
const shot = (id) => { const f = PHOTOS[id], n = encodeURIComponent(f[0].replace(/ /g, '_')); return `https://upload.wikimedia.org/wikipedia/commons/thumb/${f[1]}/${n}/500px-${n}`; };
const picks = [0, 6, 9].map((id) => LIST.find((c) => c.uni === UNIS[id])).filter(Boolean);
$('#mini').innerHTML = `<div class="mh">${$('.logo svg').outerHTML.replace(/32/g, '24')}Wayfinder</div><div class="mq">UI/UX, Data Science, MBA</div><b class="t">Your matches</b>` + picks.map((c) => `<div class="mc"><div class="shot" style="background-image:url('${shot(UNIS.indexOf(c.uni))}');background-size:cover;background-position:center"></div><div><b>${c.uni.name}</b>${c.title}<br>${rs(c.fee)} a year</div></div>`).join('');

/* ---------- Numbers count up from half way ---------- */
const show = (el, n) => { el.textContent = 'year' in el.dataset ? Math.round(n) : Math.round(n).toLocaleString('en-IN') + ('plus' in el.dataset ? '+' : ''); };
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return; io.unobserve(e.target);
  const el = e.target, to = +el.dataset.to, from = 'year' in el.dataset ? to - 50 : to / 2, t0 = performance.now(), ms = 1600;
  const step = (t) => { const p = Math.min(1, Math.max(0, (t - t0) / ms)); show(el, from + (to - from) * (1 - (1 - p) ** 4)); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}), { threshold: 0.6 });
if (!calm) $$('[data-to]').forEach((el) => { show(el, 'year' in el.dataset ? el.dataset.to - 50 : el.dataset.to / 2); io.observe(el); });

/* ---------- Student reviews: a ring of six photos that turns every 10 seconds ----------
   To add a real recording, put its address fourth, for example 'reviews/asha.mp4'. The play button then plays it. */
const CLIPS = [
  ['photo-1551706872-893907c44a3e', 'MBA, Germany', 'Smiling student in glasses and a denim jacket'],
  ['photo-1534445488126-5d23a0253315', 'Data Science, Canada', 'Smiling student with a backpack, looking away'],
  ['photo-1758270703124-b65dce9a2bec', 'Finance, United Kingdom', 'Graduate in a red cap and gown'],
  ['photo-1492462543947-040389c4a66c', 'UI/UX Design, Dubai', 'Smiling student with a backpack on a city street'],
  ['photo-1721441932984-93e1bf3a2e9f', 'Public Health, New Zealand', 'Graduate reading between library shelves'],
  ['photo-1758685848426-fcff62c9fd64', 'Computer Science, United States', 'Student in glasses in front of a blackboard'],
];
const ring = $('#ring'), N = CLIPS.length; let turn = 0, timer, held = calm, seen = false;
ring.innerHTML = CLIPS.map(([id, t, alt], i) => `<button class="clip" style="--i:${i}" data-c="${i}" aria-label="Play review: ${t}"><img data-p src="${unsplash(id, 1056, 594, '&crop=faces')}" alt="${alt}"><i class="playb"><svg width="20" height="20" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.500 2.800v10.400L13 8z" fill="currentColor"/></svg></i></button>`).join('');
const cur = () => ((turn % N) + N) % N;
const HOLD = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3v10M11 3v10" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>', PLAY = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.500 2.800v10.400L13 8z" fill="currentColor"/></svg>';
function turnTo() {
  ring.style.setProperty('--a', turn * -60 + 'deg'); $('#cap').textContent = CLIPS[cur()][1];
  $$('.clip', ring).forEach((b, i) => { const on = i === cur(); b.classList.toggle('on', on); b.tabIndex = on ? 0 : -1; if (!on) $('video', b)?.remove(); });
  $('#hold').innerHTML = held ? PLAY : HOLD; $('#hold').setAttribute('aria-label', held ? 'Play' : 'Pause');
  clearTimeout(timer); if (seen && !held) timer = setTimeout(() => move(1), 10000);
}
const move = (d) => { turn += d; turnTo(); };
$('#prev').onclick = () => move(-1); $('#next').onclick = () => move(1); $('#hold').onclick = () => { held = !held; turnTo(); };
ring.onclick = (e) => { const c = e.target.closest('.clip'); if (!c) return; let d = +c.dataset.c - cur(); if (d > N / 2) d -= N; if (d < -N / 2) d += N; if (d) return move(d);
  const film = CLIPS[cur()][3]; if (!film) return toast('Prototype: the student’s review plays here.');
  held = true; turnTo(); c.insertAdjacentHTML('beforeend', `<video src="${film}" controls autoplay playsinline></video>`); };
let x0 = null; $('#stage').onpointerdown = (e) => { x0 = e.clientX; }; addEventListener('pointerup', (e) => { if (x0 != null && Math.abs(e.clientX - x0) > 40) move(e.clientX < x0 ? 1 : -1); x0 = null; });
new IntersectionObserver(([e]) => { seen = e.isIntersecting; turnTo(); }, { threshold: 0.3 }).observe($('#stage'));

/* ---------- Packages and courses ---------- */
const allTile = (t, s) => `<li><a class="card all" href="finder.html"><div><b>${t}</b><svg viewBox="0 0 12 20" aria-hidden="true"><path d="m2 2 8 8-8 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${s}</span></div></a></li>`;
const PACKS = [
  ['Dubai', 'ae', 'MBA, 12 months', 820000, 'photo-1512453979798-5ea266f8880c', 'Burj Khalifa above the Dubai skyline', 'AED ', 25.3],
  ['Paris', '', 'Design, 12 months', 940000, 'photo-1511739001486-6bfe10ce785f', 'Eiffel Tower in Paris by day', '€', 99.5],
  ['New York', 'us', 'Finance, 18 months', 2150000, 'photo-1485871981521-5b1fd3805eee', 'Empire State Building and the New York skyline', 'US$', 92.9],
  ['London', 'uk', 'Marketing, 12 months', 1480000, 'photo-1486299267070-83823f5448dd', 'Big Ben in London', '£', 120],
  ['Singapore', 'sg', 'Data Science, 16 months', 1620000, 'photo-1525625293386-3f8f99389edd', 'Marina Bay Sands in Singapore', 'S$', 71.8],
];
$('#packs').innerHTML = PACKS.map(([t, p, c, n, id, alt, cur, inr]) => `<li><a class="card" ${p ? `href="finder.html?place=${p}"` : `href="#contact" data-pre="France"`}><img data-p src="${unsplash(id, 480, 640)}" alt="${alt}" loading="lazy"><div><b>${t}</b><span>${c}</span><span class="pr">From ${rs(n)}</span><span>(${cur}${(Math.round(n / inr / 100) * 100).toLocaleString('en-GB')})</span></div></a></li>`).join('') + allTile('View all<br>packages', `${Object.keys(PLACES).length + 1} places to pick from`);
const SUBJ = [
  ['mba', 'MBA', 'photo-1541339907198-e08756dedf3f', 'Graduates throwing their caps in the air'],
  ['uiux', 'UI/UX Design', 'photo-1587440871875-191322ee64b0', 'Designer sketching app screens on paper'],
  ['data', 'Data Science', 'photo-1763038311036-6d18805537e5', 'Woman working on a laptop with charts and graphs'],
  ['cs', 'Computer Science', 'photo-1613909207039-6b173b755cc1', 'Man working at a computer'],
];
$('#subj').innerHTML = SUBJ.map(([k, t, id, alt], i) => { const l = LIST.filter((c) => c.key === k); return `<li><a class="card" href="finder.html?course=${k}"><img data-p src="${i ? unsplash(id, 640, 440) : unsplash(id, 1200, 840)}" alt="${alt}" loading="lazy"><div><b>${t}</b><span>${l.length} courses, from ${rs(Math.min(...l.map((c) => c.fee)))} a year</span></div></a></li>`; }).join('') + `${allTile('See all<br>courses', `${LIST.length} courses in ${Object.keys(COURSES).length} subjects`)}`;

/* ---------- Form, sign up ---------- */
const countries = [...Object.values(PLACES).map((p) => p.name), 'France'].sort();
$('#fc').innerHTML = countries.map((c) => `<option>${c}</option>`).join('') + '<option selected>Not sure yet</option>';
$('#fs').innerHTML = Object.values(COURSES).map((c) => `<option>${c.name}</option>`).join('') + '<option selected>Not sure yet</option>';
const callme = () => { $('#contact').scrollIntoView(); $('#fn').focus({ preventScroll: true }); };
$('#form').onsubmit = (e) => {
  e.preventDefault(); const n = $('#fn'), p = $('#fp'), okN = !!n.value.trim(), okP = p.value.replace(/\D/g, '').length >= 8;
  n.setAttribute('aria-invalid', !okN); p.setAttribute('aria-invalid', !okP);
  if (!okN || !okP) { $('#said').textContent = !okN ? 'Add your name.' : 'Add a phone number with at least 8 digits.'; return (okN ? p : n).focus(); }
  e.target.reset(); $('#said').textContent = 'Prototype: we’d call you back now. Nothing was sent.';
};
document.addEventListener('click', (e) => {
  const q = (s) => e.target.closest(s);
  if (q('[data-call]')) callme();
  if (q('[data-store]')) toast(`Prototype: this would open Wayfinder on ${q('[data-store]').dataset.store === 'App Store' ? 'the App Store' : 'Google Play'}.`);
  if (q('[data-pre]')) $('#fc').value = q('[data-pre]').dataset.pre;
});

/* ---------- Footer: offices on the map, courses, countries ---------- */
const X = (lon) => (lon + 180) / 360 * 1000, Y = (lat) => (0.5 - Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) / (2 * Math.PI)) * 1000;
const B = [130, 236, 800, 370];
$('#omap').innerHTML = `<svg viewBox="${B.join(' ')}" aria-hidden="true"><path d="${WORLD.land + Object.values(WORLD.c).join('')}"/></svg>` + [['Boston', 'USA', 42.36, -71.06, 'l'], ['Berlin', 'Germany', 52.52, 13.4, ''], ['Bengaluru', 'India', 12.97, 77.59, 'l'], ['Kuala Lumpur', 'Malaysia', 3.14, 101.69, 'b']].map(([c, k, a, o, s]) => `<div class="off ${s}" style="left:${(X(o) - B[0]) / B[2] * 100}%;top:${(Y(a) - B[1]) / B[3] * 100}%"><span><b>${c}</b>${k}</span></div>`).join('');
$('#fcourses').innerHTML = Object.entries(COURSES).map(([k, c]) => `<li><a href="finder.html?course=${k}">${c.name}</a></li>`).join('');
$('#fcountries').innerHTML = Object.entries(PLACES).map(([k, p]) => [p.name, `<li><a href="finder.html?place=${k}">${p.name}</a></li>`]).concat([['France', '<li><a href="#contact" data-pre="France">France</a></li>']]).sort((a, b) => a[0].localeCompare(b[0])).map((x) => x[1]).join('');

/* Hero video stays still for people who ask for less motion */
if (calm) { const v = $('#herovid'); v.autoplay = false; v.pause(); }
else new IntersectionObserver(([e]) => { const v = e.target; if (e.isIntersecting) { v.src ||= v.dataset.src; v.play().catch(() => {}); } else v.pause(); }).observe($('#outvid'));

/* Faheen, the only chatbot. It answers from this page, not from a live AI. */
Faheen.start({ name: 'Faheen', business: 'Wayfinder guide', actions: false, suggestions: ['Which country is cheapest?', 'Which courses do you have?', 'How do I get a call back?'],
  greeting: 'Hi, I’m Faheen. Ask me about countries, courses, fees or getting started.',
  reply: (t) => new Promise((ok) => setTimeout(() => { const q = t.toLowerCase(), has = (r) => new RegExp(r).test(q), low = [...LIST].sort((a, b) => a.fee - b.fee)[0];
    ok(has('cheap|low|fee|cost|price') ? `The lowest fee we list is ${low.title} at ${low.uni.name}, ${PLACES[low.uni.place].name}: ${rs(low.fee)} a year.`
      : has('call|phone|talk|speak') ? 'Tap Get a call back, leave your name and number, and your adviser will ring you.'
      : has('visa|loan|room|stay') ? 'We help with the visa, a room and a loan once your seat is confirmed.'
      : has('course|study|mba|design|data') ? `We have ${Object.values(COURSES).map((c) => c.name).join(', ')}.`
      : has('countr|place|where') ? `You can study in ${countries.join(', ')}.` : 'I can help with countries, courses, fees, visas and call backs. What would you like to know?'); }, 500)) });
}
