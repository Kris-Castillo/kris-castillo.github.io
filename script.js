// Theme: dark by default, remembers the visitor's choice
const root = document.documentElement;
const themeBtn = document.getElementById('theme-toggle');
function setTheme(theme) {
  root.dataset.theme = theme;
  themeBtn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  try { localStorage.setItem('theme', theme); } catch (e) {}
}
setTheme(root.dataset.theme || 'dark');
themeBtn.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

// Mobile menu
const nav = document.getElementById('nav');
const menuBtn = document.getElementById('menu-toggle');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
}
menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

// Roadmap: on desktop the dot moves on hover. On phones and tablets it glides with the scroll.
const track = document.querySelector('.track');
const stops = [...document.querySelectorAll('.stop')];
const fill = document.querySelector('.track-fill');
const dot = document.querySelector('.track-dot');
const touchMode = window.matchMedia('(hover: none), (max-width: 900px)');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let active = 0;
let current = null; // dot position in px while in touch mode
let frame = null;

function stopY(i) {
  const h = stops[i].querySelector('h3');
  return h.getBoundingClientRect().top - track.getBoundingClientRect().top + parseFloat(getComputedStyle(h).lineHeight) / 2;
}
function highlight(i) {
  active = i;
  stops.forEach((s, n) => s.classList.toggle('active', n === i));
}
function place(y) {
  dot.style.top = fill.style.height = y + 'px';
}
function moveTo(i) {
  highlight(i);
  place(stopY(i));
}
function follow() {
  frame = null;
  if (!touchMode.matches) return;
  const ys = stops.map((s, i) => stopY(i));
  const first = ys[0], last = ys[ys.length - 1];
  const r = track.getBoundingClientRect();
  const vh = window.innerHeight;
  // 0 when the first subject is 65% down the screen, 1 when the last one is 55% down
  const start = vh * 0.65 - first, end = vh * 0.55 - last;
  const p = Math.min(1, Math.max(0, (start - r.top) / (start - end)));
  const target = first + p * (last - first);
  current = current === null || reduceMotion.matches ? target : current + (target - current) * 0.14;
  if (Math.abs(target - current) < 0.5) current = target;
  place(current);
  let near = 0;
  ys.forEach((y, i) => { if (Math.abs(y - current) < Math.abs(ys[near] - current)) near = i; });
  if (near !== active) highlight(near);
  if (current !== target) queue();
}
function queue() {
  if (frame === null) frame = requestAnimationFrame(follow);
}
function setup() {
  const touch = touchMode.matches;
  fill.style.transition = dot.style.transition = touch ? 'none' : '';
  current = null;
  if (touch) queue(); else moveTo(active);
}
stops.forEach((s, i) => {
  s.addEventListener('mouseenter', () => { if (!touchMode.matches) moveTo(i); });
  s.addEventListener('click', () => { if (!touchMode.matches) moveTo(i); });
});
if (track) {
  highlight(0);
  setup();
  window.addEventListener('scroll', () => { if (touchMode.matches) queue(); }, { passive: true });
  window.addEventListener('resize', setup);
  if (document.fonts) document.fonts.ready.then(setup);
}

// Copy email
const copyBtn = document.getElementById('copy-email');
if (copyBtn) copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText('kris94c@gmail.com');
    copyBtn.textContent = 'Copied!';
  } catch (e) {
    copyBtn.textContent = 'Press Ctrl+C';
    window.prompt('Copy my email:', 'kris94c@gmail.com');
  }
  setTimeout(() => { copyBtn.textContent = 'Copy'; }, 2000);
});

// Light up the nav link for the section you're currently in
(() => {
  const links = [...document.querySelectorAll('#nav a[href^="#"]')];
  const sections = links.map(a => document.querySelector(a.hash));
  let queued = false;
  const update = () => {
    queued = false;
    const line = innerHeight * 0.35;
    let current = 0;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= line) current = i; });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) current = links.length - 1;
    links.forEach((a, i) => {
      a.classList.toggle('active', i === current);
      if (i === current) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  addEventListener('load', queue);
  update();
})();

// ---- Eye candy ----
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // 1. pill that glides to the active nav link
  const nav = document.getElementById('nav');
  const pill = document.createElement('span');
  pill.className = 'nav-pill';
  pill.setAttribute('aria-hidden', 'true');
  nav.appendChild(pill);
  const place = () => {
    const a = nav.querySelector('a.active');
    if (!a || !a.offsetWidth) return pill.classList.remove('on');
    pill.style.width = (a.offsetWidth + 22) + 'px';
    pill.style.transform = 'translateX(' + (a.offsetLeft - 11) + 'px)';
    pill.classList.add('on');
  };
  new MutationObserver(recs => { if (recs.some(r => r.target.tagName === 'A')) place(); })
    .observe(nav, { subtree: true, attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', place);
  if (document.fonts) document.fonts.ready.then(place);
  place();

  // 2. spotlight follows the mouse
  document.querySelectorAll('.card').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left + 12) + 'px');
    c.style.setProperty('--my', (e.clientY - r.top + 12) + 'px');
  }));

  // 3. fade sections up the first time they appear
  if ('IntersectionObserver' in window && !calm.matches) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('section.block > *').forEach(el => { el.classList.add('reveal'); io.observe(el); });
  }

  // 4. theme change ripples out from the button
  const btn = document.getElementById('theme-toggle');
  let passing = false;
  btn.addEventListener('click', e => {
    if (passing || calm.matches || !document.startViewTransition) return;
    e.stopImmediatePropagation();
    const r = btn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const t = document.startViewTransition(() => { passing = true; btn.click(); passing = false; });
    t.ready.then(() => document.documentElement.animate(
      { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + end + 'px at ' + x + 'px ' + y + 'px)'] },
      { duration: 550, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' }
    )).catch(() => {});
  }, true);

  // 7. type "sudo" anywhere
  const egg = document.createElement('div');
  egg.className = 'egg';
  egg.setAttribute('role', 'status');
  egg.innerHTML = '<div class="egg-top">kris@portfolio</div><div class="egg-body"><b>$</b> sudo<br>nice try.</div>';
  document.body.appendChild(egg);
  let typed = '', timer;
  addEventListener('keydown', e => {
    if (e.key === 'Escape') return egg.classList.remove('show');
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || e.target.closest('input, textarea, [contenteditable]')) return;
    typed = (typed + e.key.toLowerCase()).slice(-4);
    if (typed === 'sudo') {
      typed = '';
      egg.classList.add('show');
      clearTimeout(timer);
      timer = setTimeout(() => egg.classList.remove('show'), 3500);
    }
  });
})();

// Dev log: opening one entry closes the others in its group
document.querySelectorAll('details.log').forEach(d => d.addEventListener('toggle', () => {
  if (!d.open) return;
  document.querySelectorAll('details.log[data-group="' + d.dataset.group + '"]').forEach(o => { if (o !== d) o.open = false; });
}));
