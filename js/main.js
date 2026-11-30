/* MUSEVERSE lite: small enhancements only. The page works without this file. */
(() => {
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* walk along the gallery wall with the arrow buttons */
  const wall = document.getElementById('wall');
  $$('.walk-btn').forEach(btn => btn.addEventListener('click', () => {
    const step = wall.querySelector('.work').offsetWidth + parseFloat(getComputedStyle(wall).columnGap || 0);
    wall.scrollBy({ left: step * Number(btn.dataset.dir), behavior: 'smooth' });
  }));

  /* gallery lights come on as you enter a room */
  const rooms = $$('.room');
  rooms.forEach(r => r.children[1] && r.children[1].classList.add('lit-target'));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('lit'); io.unobserve(e.target); }
    }), { threshold: .2 });
    rooms.forEach(r => io.observe(r));
  } else rooms.forEach(r => r.classList.add('lit'));

  /* "Listen" buttons read the room aloud with the browser's own voice */
  const synth = window.speechSynthesis;
  const buttons = $$('.listen');
  if (!synth) { buttons.forEach(b => b.hidden = true); return; }
  let playing = null;
  const reset = () => {
    if (!playing) return;
    playing.classList.remove('playing');
    playing.querySelector('span').textContent = 'Listen';
    playing = null;
  };
  buttons.forEach(btn => btn.addEventListener('click', () => {
    const was = playing === btn;
    synth.cancel(); reset();
    if (was) return;
    const u = new SpeechSynthesisUtterance(btn.closest('[data-guide]').dataset.guide);
    const v = synth.getVoices().find(x => /en-IN/i.test(x.lang)) || synth.getVoices().find(x => /^en/i.test(x.lang));
    if (v) u.voice = v;
    u.onend = () => { if (playing === btn) reset(); };
    playing = btn;
    btn.classList.add('playing');
    btn.querySelector('span').textContent = 'Stop';
    synth.speak(u);
  }));
})();
