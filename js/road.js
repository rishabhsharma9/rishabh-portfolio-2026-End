// The road: seven steps, one camera moving over one big painting.
const stage = document.getElementById('stage');
const camera = document.getElementById('camera');
const auto = document.getElementById('auto');
const opening = document.getElementById('opening');
const shades = { top: document.getElementById('shade-top'), right: document.getElementById('shade-right'), left: document.getElementById('shade-left') };
const next = document.getElementById('next');
const steps = [...document.querySelectorAll('[data-step]')];
const stops = [...document.querySelectorAll('.stop')];

const LAST = 6;
const PAINTING = { w: 2688, h: 1520 };
const LABELS = ['Start the drive', 'First stop', 'Next stop', 'Next stop', 'Next stop', 'See the work', ''];
// Where the auto rickshaw is along its path, and how wide it looks there.
const AUTO_AT = [136.9, 497.7, 671.7, 1328.6, 1998.3, 2491.8, 2491.8];
const AUTO_WIDE = [150, 150, 132, 92, 42, 15, 15];

// Each shot: centre x, centre y, width of painting in view (0 = all of it),
// then where that centre sits on the screen.
const WIDE = { desk: [1344, 760, 0, .5, .5], phone: [1650, 860, 0, .5, .5] };
const SHOTS = [
  { desk: [900, 900, 1900, .5, .5], phone: [500, 900, 0, .5, .5] },
  WIDE,
  { desk: [607, 965, 1700, .33, .4], phone: [607, 965, 740, .5, .3] },
  { desk: [1543, 845, 1080, .68, .36], phone: [1543, 845, 450, .5, .3] },
  { desk: [2132, 762, 580, .67, .42], phone: [2132, 762, 250, .5, .3] },
  { desk: [2501, 657, 340, .67, .42], phone: [2501, 657, 120, .5, .3] },
  WIDE
];

let step = location.hash === '#work' ? LAST : 0;

function aim() {
  const w = stage.clientWidth, h = stage.clientHeight, phone = w <= 760;
  const [cx, cy, view, ax, ay] = SHOTS[step][phone ? 'phone' : 'desk'];
  const zoom = view ? Math.min(5.4, w / view) : 0;
  const s = Math.max(zoom, w / PAINTING.w, h / PAINTING.h);
  const floor = phone && step > 1 && step < LAST ? h * .62 : h;
  const x = Math.min(0, Math.max(w - PAINTING.w * s, ax * w - cx * s));
  const y = Math.min(0, Math.max(floor - PAINTING.h * s, ay * h - cy * s));
  camera.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(4)})`;
}

function draw() {
  aim();
  auto.style.offsetDistance = AUTO_AT[step] + 'px';
  auto.style.transform = `scale(${AUTO_WIDE[step] / 150})`;
  opening.style.opacity = step === 0 ? 1 : 0;
  opening.style.transform = step === 0 ? 'scale(1)' : 'scale(1.35)';
  shades.top.style.opacity = step < 2 || step === LAST ? 1 : 0;
  shades.right.style.opacity = step === 2 ? 1 : 0;
  shades.left.style.opacity = step > 2 && step < LAST ? 1 : 0;
  steps.forEach(el => { el.hidden = Number(el.dataset.step) !== step; });
  stops.forEach((el, i) => {
    el.classList.toggle('passed', i <= step);
    if (i === step) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current');
  });
  const hadFocus = document.activeElement === next;
  next.hidden = step === LAST;
  next.textContent = LABELS[step];
  if (hadFocus && next.hidden) document.getElementById('menu').focus();
}

function go(n) {
  n = Math.max(0, Math.min(LAST, n));
  if (n === step) return;
  step = n;
  draw();
  // Remember the menu, so the browser's Back button returns to it.
  try { history.replaceState(null, '', step === LAST ? '#work' : location.pathname + location.search); } catch (e) { /* not allowed in some previews */ }
}

document.querySelectorAll('[data-go]').forEach(el => el.addEventListener('click', () => go(Number(el.dataset.go))));
next.addEventListener('click', () => go(step + 1));

// Scroll, swipe and arrow keys. One gesture moves one stop.
let locked = 0, startY = 0;
stage.addEventListener('wheel', e => {
  if (e.ctrlKey || Date.now() < locked || Math.abs(e.deltaY) < 8) return;
  locked = Date.now() + 1500;
  go(step + (e.deltaY > 0 ? 1 : -1));
}, { passive: true });
stage.addEventListener('touchstart', e => { startY = e.touches[0].clientY; }, { passive: true });
stage.addEventListener('touchend', e => {
  const d = startY - e.changedTouches[0].clientY;
  if (Math.abs(d) > 50) go(step + (d > 0 ? 1 : -1));
}, { passive: true });
addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const d = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key];
  if (d) { e.preventDefault(); go(step + d); }
});
addEventListener('hashchange', () => { if (location.hash === '#work') go(LAST); });
new ResizeObserver(aim).observe(stage);
draw();
