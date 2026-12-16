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

// Roadmap: the dot moves to whichever subject is hovered or tapped
const stops = [...document.querySelectorAll('.stop')];
const fill = document.querySelector('.track-fill');
const dot = document.querySelector('.track-dot');
let active = 0;
function moveTo(i) {
  active = i;
  stops.forEach((s, n) => s.classList.toggle('active', n === i));
  const h = stops[i].querySelector('h3');
  const y = stops[i].offsetTop + h.offsetTop - stops[i].offsetTop + parseFloat(getComputedStyle(h).lineHeight) / 2;
  dot.style.top = fill.style.height = y + 'px';
}
stops.forEach((s, i) => {
  s.addEventListener('mouseenter', () => moveTo(i));
  s.addEventListener('click', () => moveTo(i));
});
moveTo(0);
window.addEventListener('resize', () => moveTo(active));
if (document.fonts) document.fonts.ready.then(() => moveTo(active));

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
