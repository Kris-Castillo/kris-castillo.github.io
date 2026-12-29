(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const flip = () => { root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light'; try { localStorage.setItem('theme-choice', root.dataset.theme); } catch (e) {} };
  $('#theme').onclick = () => { // the new theme ripples out from the button
    if (calm || !document.startViewTransition) return flip();
    const r = $('#theme').getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(flip).ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] }, { duration: 550, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  };
  const copy = $('#copy'); if (copy) copy.onclick = async () => { try { await navigator.clipboard.writeText('kris94c@gmail.com'); copy.textContent = 'Copied!'; } catch (e) { copy.textContent = 'Select it above'; } setTimeout(() => copy.textContent = 'Copy', 2000); };
  const nav = $('nav'), menu = $('#menu'), setMenu = o => { nav.classList.toggle('open', o); menu.setAttribute('aria-expanded', o); };
  menu.onclick = () => setMenu(!nav.classList.contains('open')); nav.addEventListener('click', () => setMenu(false)); addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  const lenis = !calm && window.Lenis ? new Lenis({ lerp: .09 }) : null;
  const goTo = y => lenis ? lenis.scrollTo(y) : scrollTo(0, y), topOf = n => n.getBoundingClientRect().top + scrollY;
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); goTo(a.hash === '#home' ? 0 : topOf($(a.hash)) - 20); }));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rise').forEach(n => io.observe(n));
  const track = $('#track'); // only the main page has the parts below
  const work = $('#work'), tiles = $$('.tile'), lis = $$('.day li'), stops = $$('.stop'), links = $$('nav a[href^="#"]'), demos = track && Demos(calm);
  const cursor = $('.logo i'), phone = matchMedia('(hover: none), (max-width: 820px)').matches; let castle = null, spot = null;
  root.classList.toggle('on-phone', phone);
  try { castle = track && window.THREE ? CastleScene($('#castle'), cursor, phone) : null; } catch (e) { console.warn('3D castle:', e.message); }
  if (track && !castle) root.classList.add('flat');
  let vh, run = 0, at = [], tabs = [], live = null, t0 = null, prev = 0, rode = 0, onRoad = false, power = 0, lastW = 0, lastY = -1, busy = 0;
  const spots = track ? $$('#home,#projects,#work,#day,#about,.side,#roadmap,#interests,#contact') : [];
  if (track) { $('#tabs').innerHTML = tiles.map((t, i) => `<a href="#work" data-i="${i}">${t.dataset.tab}</a>`).join(''); tabs = $$('#tabs a');
    tabs.forEach((a, i) => a.onclick = e => { e.preventDefault(); goTo(topOf(work) + at[i]); });
    tiles.forEach((t, i) => t.addEventListener('focusin', () => { if (run && t.querySelector(':focus-visible')) { t.closest('.pin').scrollLeft = 0; goTo(topOf(work) + at[i]); } })); }
  // On phones the castle is part of the page, so it scrolls with it instead of chasing it
  function park(slot) {
    if (!phone || !castle) return; spot = slot; const r = slot.getBoundingClientRect(), y = r.top + scrollY, up = slot.id === 'slot' ? y : 140, cv = $('#castle');
    cv.style.top = y - up + 'px'; cv.style.height = Math.round(r.height + up + 110) + 'px'; castle.resize();
  }
  function measure(e) {
    if (phone && e && e.type === 'resize' && innerWidth === lastW) return; // the address bar hiding or showing
    lastW = innerWidth; busy = 60; vh = innerHeight; if (!track) return;
    const slide = !calm && !matchMedia('(max-width:820px),(max-height:520px)').matches;
    run = slide ? track.scrollWidth - innerWidth : 0; work.style.height = slide ? run + vh + 'px' : ''; if (!slide) track.style.transform = '';
    at = tiles.map(t => clamp(t.offsetLeft + t.offsetWidth / 2 - innerWidth / 2, 0, run)); castle && castle.resize(); park(spot || $('#slot'));
  }
  function page(y) {
    if (!track) return;
    if (run) {
      const x = clamp(y - topOf(work), 0, run); track.style.transform = `translate3d(${-x}px,0,0)`;
      tabs.forEach((a, i) => { const a0 = i ? at[i - 1] : 0, p = i ? clamp((x - a0) / (at[i] - a0 || 1)) : 1; a.style.setProperty('--p', p); a.classList.toggle('on', p > .5 && (i === tabs.length - 1 || x < (at[i] + at[i + 1]) / 2)); });
    }
    // the tile nearest the middle of the screen plays
    let best = null, most = .45;
    tiles.forEach(t => { const r = t.querySelector('.demo,.rack').getBoundingClientRect(), w = Math.min(r.right, innerWidth) - Math.max(r.left, 0), h = Math.min(r.bottom, vh) - Math.max(r.top, 0), s = w > 0 && h > 0 ? w * h / (r.width * r.height) : 0;
      if (s > most) { most = s; best = t; }
      if (run && !calm) { const m = t.getBoundingClientRect(), o = clamp((m.left + m.width / 2 - innerWidth / 2) / innerWidth, -1, 1), d = t.querySelector('.demo>*'); if (d) d.style.transform = `translate3d(${o * 90}px,0,0) scale(${1 - Math.abs(o) * .08})`; } });
    const name = best && best.dataset.demo; if (name !== live) { if (live) demos.stop(live); live = name; if (name) demos.play(name); }
    lis.forEach(li => { const r = li.getBoundingClientRect(), k = clamp((r.top - vh * .62) / (vh * .3)); li.classList.toggle('lit', calm || k < .15); if (!calm) li.style.setProperty('--x', k * 44 + 'px'); });
    // roadmap: the blue cursor rides the path and lights each skill it passes
    const pr = $('#path').getBoundingClientRect(), mids = stops.map(s => { const r = s.querySelector('h3').getBoundingClientRect(); return r.top + r.height / 2 - pr.top; });
    const first = mids[0], last = mids[mids.length - 1], want = clamp(vh * .5 - pr.top, first, last); rode = calm ? want : rode + (want - rode) * .16; if (rode < first) rode = first;
    $('#dot').style.transform = `translateY(${rode}px)`; $('#path s').style.height = rode + 'px'; stops.forEach((s, i) => s.classList.toggle('lit', calm || rode >= mids[i] - 14));
    onRoad = pr.top < vh * .72 && pr.bottom > vh * .22; $('#dot').style.visibility = onRoad ? '' : 'hidden';
    let cur = null; spots.forEach(s => { if (topOf(s) <= y + vh * .45) cur = s; }); if (cur === work) cur = $('#projects');
    links.forEach(a => a.classList.toggle('on', !!cur && a.hash === '#' + cur.id));
  }
  function loop(ms) {
    const now = ms / 1000, dt = Math.min(.05, now - prev || .016); prev = now; lenis && lenis.raf(ms);
    const y = scrollY; if (y !== lastY) { lastY = y; busy = 60; } if (busy > 0) { busy--; page(y); }
    if (!track) return requestAnimationFrame(loop);
    const wide = innerWidth > 820, A = $('#slot'), B = $('#slot2'), ra = A.getBoundingClientRect(), rb = B.getBoundingClientRect();
    let away = onRoad;
    if (castle) {
      if (t0 === null) t0 = now;
      const intro = calm || y > vh ? 1 : clamp((now - t0) / 3), light = root.dataset.theme === 'light', cv = $('#castle'), top = ra.bottom > -vh * .15, end = rb.top < vh * 1.05;
      cv.style.visibility = top || end ? '' : 'hidden';
      if (top) {
        if (spot !== A) park(A);
        const p = clamp(y / (vh * .95)); away = intro > .55 && p < .9; cv.style.opacity = wide ? clamp((1 - p) * 2.4) : 1;
        castle.render({ slot: A, intro, fly: intro < 1 ? clamp((intro - .55) / .43) : 1, p: calm ? 0 : wide ? p : clamp((y - vh * .35) / vh) }, now, dt, calm, light);
      } else if (end) {
        if (spot !== B) park(B);
        // the parts come back together as Contact scrolls in, then it powers on
        const q = calm ? 1 : clamp((vh * 1.12 - (rb.top + rb.height / 2)) / (vh * .54)), fly = clamp((q - .6) / .38);
        power += ((q > .97 ? 1 : 0) - power) * (calm ? 1 : Math.min(1, dt * 2.6)); away = away || fly > 0; cv.style.opacity = clamp(q * 5);
        castle.render({ slot: B, p: (1 - q) * .75, fly, power, turn: -1 }, now, dt, calm, light);
      }
    }
    $('.logo').classList.toggle('away', away);
    requestAnimationFrame(loop);
  }
  measure(); addEventListener('resize', measure); addEventListener('load', measure); document.fonts && document.fonts.ready.then(measure);
  if (castle && !calm && matchMedia('(hover:hover)').matches) { addEventListener('pointermove', e => castle.pointer(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), { passive: true }); document.addEventListener('pointerleave', () => castle.pointer(9, 9)); }
  if (track && location.hash && $(location.hash)) addEventListener('load', () => setTimeout(() => scrollTo(0, topOf($(location.hash)) - 20), 60));
  requestAnimationFrame(loop);

  // type "sudo" anywhere
  const egg = document.createElement('div'); egg.className = 'egg'; egg.setAttribute('role', 'status'); egg.innerHTML = '<div>kris@portfolio</div><p><b>$</b> sudo<br>nice try.</p>'; document.body.append(egg);
  let typed = '', timer;
  addEventListener('keydown', e => { if (e.key === 'Escape') return egg.classList.remove('show'); if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
    typed = (typed + e.key.toLowerCase()).slice(-4); if (typed === 'sudo') { typed = ''; egg.classList.add('show'); clearTimeout(timer); timer = setTimeout(() => egg.classList.remove('show'), 3500); } });
})();
