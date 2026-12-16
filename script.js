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
highlight(0);
setup();
window.addEventListener('scroll', () => { if (touchMode.matches) queue(); }, { passive: true });
window.addEventListener('resize', setup);
if (document.fonts) document.fonts.ready.then(setup);

// Copy email
const copyBtn = document.getElementById('copy-email');
copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText('kris94c@gmail.com');
    copyBtn.textContent = 'Copied!';
  } catch (e) {
    copyBtn.textContent = 'Press Ctrl+C';
    window.prompt('Copy my email:', 'kris94c@gmail.com');
  }
  setTimeout(() => { copyBtn.textContent = 'Copy'; }, 2000);
});
