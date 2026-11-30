/* MUSEVERSE lite: Memory Revival. Runs entirely in the browser; nothing is uploaded. */
(() => {
  const $ = id => document.getElementById(id);
  const form = $('mr-form'); if (!form) return;
  const MAX = 8, MAX_MB = 15;
  let files = [];
  let timer = null, urls = [], idx = 0, lines = [], paused = false, speaking = false, opener = null;

  const MOODS = {
    golden: { grad: 'linear-gradient(160deg,#ffb347,#ff6a3d 70%,#7a2e1a)', dot: '#ffe2a8', fx: 22 },
    calm:   { grad: 'linear-gradient(160deg,#8ecae6,#3a6ea5 70%,#1d2f4f)', dot: '#e3f4ff', fx: 14 },
    joy:    { grad: 'linear-gradient(160deg,#ffd166,#ef6aa8 70%,#7b5cd6)', dot: '#fff', fx: 30 },
    night:  { grad: 'linear-gradient(160deg,#2b2d6e,#0b1033 80%)',          dot: '#fff6c9', fx: 34 },
    sepia:  { grad: 'linear-gradient(160deg,#d9b88a,#8a6a43 70%,#3b2a18)',  dot: '#f3e2c4', fx: 12 }
  };
  const KEYS = [
    ['night', /\b(night|stars?|moon|midnight|campfire|fireworks?|diwali)\b/i],
    ['joy',   /\b(birthday|wedding|party|laugh\w*|dance\w*|celebrat\w*|festival|holi|joy\w*|fun)\b/i],
    ['calm',  /\b(sea|ocean|lake|rain|snow|mountain|quiet|peace\w*|river|beach|morning)\b/i],
    ['sepia', /\b(grand(ma|pa|mother|father)|childhood|old|years ago|remember|school|village|late)\b/i],
    ['golden',/\b(sunset|sunrise|summer|garden|home|picnic|golden|warm|evening)\b/i]
  ];
  const pickMood = (sel, text) => {
    if (sel !== 'auto') return sel;
    const hit = KEYS.find(([, re]) => re.test(text));
    return hit ? hit[0] : 'golden';
  };

  const msg = (t, err) => { const m = $('mr-msg'); m.textContent = t; m.classList.toggle('err', !!err); };

  /* photo picker with thumbnails */
  function renderThumbs() {
    const ul = $('mr-thumbs'); ul.textContent = '';
    files.forEach((f, i) => {
      const li = document.createElement('li');
      const img = document.createElement('img');
      img.alt = 'Photograph ' + (i + 1) + ': ' + f.name;
      const u = URL.createObjectURL(f); img.src = u; img.onload = () => URL.revokeObjectURL(u);
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = '×'; b.setAttribute('aria-label', 'Remove photograph ' + (i + 1));
      b.onclick = () => { files.splice(i, 1); renderThumbs(); };
      li.append(img, b); ul.append(li);
    });
  }
  $('mr-photos').addEventListener('change', e => {
    const picked = [...e.target.files].filter(f => f.type.startsWith('image/'));
    const big = picked.filter(f => f.size > MAX_MB * 1048576);
    let next = files.concat(picked.filter(f => f.size <= MAX_MB * 1048576));
    if (next.length > MAX) { next = next.slice(0, MAX); msg('Only the first ' + MAX + ' photographs are used.', true); }
    else if (big.length) msg(big.length + ' image(s) over ' + MAX_MB + ' MB were skipped.', true);
    else msg('Photos and story are processed on your device in this preview. Nothing is uploaded.');
    files = next; e.target.value = ''; renderThumbs();
  });

  /* viewer */
  const viewer = $('mr-viewer'), stage = $('mr-stage'), cap = $('mr-caption');
  const sentences = t => (t.match(/[^.!?\n]+[.!?]*/g) || []).map(s => s.trim()).filter(Boolean);

  function show(i) {
    const imgs = [...stage.children];
    imgs.forEach((im, k) => im.classList.toggle('on', k === i % imgs.length));
    cap.textContent = lines[idx % lines.length] || '';
  }
  function tick() {
    if (paused) return;
    idx++; show(idx);
  }
  function open(title, story, mood) {
    const m = MOODS[mood];
    $('mr-v-title').textContent = title || 'A memory';
    viewer.style.setProperty('--mr-grad', m.grad);
    viewer.style.setProperty('--mr-dot', m.dot);
    stage.textContent = '';
    urls = files.map(f => URL.createObjectURL(f));
    urls.forEach(u => { const im = document.createElement('img'); im.src = u; im.alt = ''; stage.append(im); });
    const fx = $('mr-fx'); fx.textContent = '';
    for (let k = 0; k < m.fx; k++) {
      const d = document.createElement('i');
      d.style.cssText = `left:${Math.random() * 100}%;--s:${2 + Math.random() * 5}px;--d:${9 + Math.random() * 10}s;--w:${-Math.random() * 14}s;--x:${(Math.random() - .5) * 120}px`;
      fx.append(d);
    }
    lines = sentences(story); if (!lines.length) lines = [title || 'A memory worth keeping.'];
    idx = 0; paused = false; viewer.classList.remove('paused'); $('mr-pause').textContent = 'Pause';
    viewer.hidden = false; document.body.style.overflow = 'hidden';
    show(0);
    timer = setInterval(tick, 6500);
    $('mr-close').focus();
  }
  function close() {
    clearInterval(timer); stopVoice();
    viewer.hidden = true; document.body.style.overflow = '';
    urls.forEach(u => URL.revokeObjectURL(u)); urls = []; stage.textContent = '';
    if (opener) opener.focus();
  }
  function stopVoice() {
    if (window.speechSynthesis) speechSynthesis.cancel();
    speaking = false; $('mr-voice').textContent = 'Read aloud';
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const story = $('mr-story').value.trim();
    if (!files.length) { msg('Please choose at least one photograph.', true); return; }
    if (!story) { msg('Please share a few lines of your story.', true); return; }
    opener = $('mr-go');
    open($('mr-title').value.trim(), story, pickMood($('mr-mood').value, story));
  });

  $('mr-close').onclick = close;
  $('mr-pause').onclick = () => {
    paused = !paused; viewer.classList.toggle('paused', paused);
    $('mr-pause').textContent = paused ? 'Resume' : 'Pause';
  };
  const voiceBtn = $('mr-voice');
  if (!window.speechSynthesis) voiceBtn.hidden = true;
  voiceBtn.onclick = () => {
    if (speaking) return stopVoice();
    const u = new SpeechSynthesisUtterance(lines.join(' '));
    const v = speechSynthesis.getVoices().find(x => /^en/i.test(x.lang)); if (v) u.voice = v;
    u.onend = stopVoice; speaking = true; voiceBtn.textContent = 'Stop reading';
    speechSynthesis.speak(u);
  };
  document.addEventListener('keydown', e => {
    if (viewer.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { /* keep focus inside the dialog */
      const b = [...viewer.querySelectorAll('button:not([hidden])')];
      const first = b[0], last = b[b.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
