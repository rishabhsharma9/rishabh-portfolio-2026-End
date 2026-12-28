// The live deck on the PPT page. Add a slide by adding an <img> to #slides
// and a matching <button> to #thumbs.
const slides = [...document.querySelectorAll('#slides img')];
const thumbs = [...document.querySelectorAll('#thumbs button')];
const count = document.getElementById('count');
let now = 0;

function show(n) {
  now = (n + slides.length) % slides.length;
  slides.forEach((el, i) => { el.style.opacity = i === now ? 1 : 0; el.setAttribute('aria-hidden', i !== now); });
  thumbs.forEach((el, i) => { el.style.borderColor = i === now ? '#ffc44d' : 'transparent'; });
  count.textContent = `${now + 1} of ${slides.length}. ${slides[now].alt}`;
}

document.getElementById('prev').addEventListener('click', () => show(now - 1));
document.getElementById('next').addEventListener('click', () => show(now + 1));
thumbs.forEach((el, i) => el.addEventListener('click', () => show(i)));
show(0);
