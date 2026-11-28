// The website's notch: a small model of Lintel's closed and open notch that you can play with.
(() => {
  const notch = document.getElementById('notch');
  const hit = document.getElementById('notch-hit');
  const left = document.getElementById('wing-left');
  const right = document.getElementById('wing-right');
  const drop = document.getElementById('drop');
  const panel = document.getElementById('panel');
  const panelImg = document.getElementById('panel-img');
  const hotspots = document.getElementById('hotspots');
  const hint = document.getElementById('hint');
  const buttons = [...document.querySelectorAll('[data-try]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hoverable = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ---------- State ----------
  const state = { music: false, timerEnd: null, flash: null, open: false, screen: 'home', volume: 50 };
  let flashTimer = null;
  let tick = null;

  const icons = {
    speaker: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6h3l4-3v10l-4-3H2z" fill="currentColor"/><path d="M11 5.5a3.5 3.5 0 0 1 0 5" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>',
    bolt: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9 1 3 9h4l-1 6 6-8H8z" fill="#34c759"/></svg>',
    pods: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 3a3 3 0 0 0-1 5.8V13h2V3zm8 0a3 3 0 0 1 1 5.8V13h-2V3z" fill="currentColor"/></svg>',
    moon: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 2a6 6 0 1 0 4 10.5A6.5 6.5 0 0 1 10 2z" fill="#a78bfa"/></svg>',
  };

  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  // What the closed notch shows: a flash first, then the timer, then music.
  function mode() {
    if (state.open) return 'open';
    if (state.flash) return state.flash;
    if (state.timerEnd) return 'timer';
    if (state.music) return 'music';
    return 'idle';
  }

  function render() {
    const m = mode();
    notch.dataset.mode = m;
    hit.setAttribute('aria-expanded', String(state.open));
    hit.setAttribute('aria-label', state.open ? "Close Lintel's panel" : "Open Lintel's panel");
    panel.hidden = !state.open;
    let l = '', r = '';
    switch (m) {
      case 'music':
        l = '<span class="art"></span>';
        r = '<span class="bars"><i></i><i></i><i></i><i></i></span>';
        break;
      case 'timer': {
        const remain = Math.max(0, (state.timerEnd - Date.now()) / 1000);
        l = `<span class="ring" style="--p:${(remain / 1500).toFixed(3)}"></span>`;
        r = `<b class="orange">${fmt(remain)}</b>`;
        break;
      }
      case 'volume':
        l = `<span class="ink">${icons.speaker}</span>`;
        r = `<span class="meter"><i style="width:${state.volume}%"></i></span>`;
        break;
      case 'charging':
        l = icons.bolt;
        r = '<b class="green">87%</b>';
        break;
      case 'airpods':
        l = `<span class="ink">${icons.pods}</span><span class="label">AirPods Pro</span>`;
        r = '<b>100%</b>';
        break;
      case 'focus':
        l = `${icons.moon}<span class="label">Do Not Disturb</span>`;
        r = '<b class="violet">On</b>';
        break;
      case 'message':
        l = '<span class="app-dot small">M</span><span class="label">Messages</span>';
        r = '<span class="now">now</span>';
        break;
    }
    left.innerHTML = l;
    right.innerHTML = r;
    drop.innerHTML = m === 'message'
      ? '<span class="drop-text"><b>Maya</b><span>Dinner at 8? I booked the place by the river.</span></span><span class="reply">Reply</span>'
      : '';
    buttons.forEach((b) => {
      if (b.dataset.try === 'music') b.setAttribute('aria-pressed', String(state.music));
      if (b.dataset.try === 'timer') b.setAttribute('aria-pressed', String(!!state.timerEnd));
    });
    if (state.open) renderPanel();
  }

  function flash(kind, ms) {
    state.open = false;
    state.flash = kind;
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => { state.flash = null; render(); }, ms);
    render();
  }

  // ---------- The open panel: real screenshots, with their tabs clickable ----------
  // Positions are fractions of the screenshot (all screens share the same top row).
  const tabs = [
    { to: 'home', x: 0.073, label: 'Home' },
    { to: 'notes', x: 0.223, label: 'Notes' },
    { to: 'controls', x: 0.273, label: 'Controls' },
  ];
  const extra = {
    controls: [{ to: 'focus', x: 0.6, y: 0.57, w: 0.23, h: 0.37, label: 'Open the Focus timer' }],
    stats: [{ to: 'home', x: 0.92, y: 0.2, w: 0.04, h: 0.13, label: 'Close stats' }],
    focus: [{ to: 'controls', x: 0.92, y: 0.19, w: 0.04, h: 0.13, label: 'Close the timer' }],
  };

  function renderPanel() {
    panelImg.src = `img/${state.screen}.png`;
    hotspots.innerHTML = '';
    const spots = [
      ...tabs.map((t) => ({ to: t.to, x: t.x - 0.022, y: 0.03, w: 0.044, h: 0.12, label: t.label })),
      { to: state.screen === 'stats' ? 'home' : 'stats', x: 0.715, y: 0.03, w: 0.042, h: 0.12, label: 'System stats' },
      ...(extra[state.screen] || []),
    ];
    for (const s of spots) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'spot';
      b.setAttribute('aria-label', s.label);
      Object.assign(b.style, { left: `${s.x * 100}%`, top: `${s.y * 100}%`, width: `${s.w * 100}%`, height: `${s.h * 100}%` });
      b.addEventListener('click', (e) => { e.stopPropagation(); state.screen = s.to; renderPanel(); });
      hotspots.appendChild(b);
    }
  }

  function setOpen(open) {
    if (open === state.open) return;
    state.open = open;
    if (open) { state.flash = null; clearTimeout(flashTimer); hint.classList.add('gone'); }
    render();
  }

  // ---------- Input ----------
  hit.addEventListener('click', () => setOpen(!state.open));
  if (hoverable) {
    notch.addEventListener('mouseenter', () => setOpen(true));
    notch.addEventListener('mouseleave', () => setOpen(false));
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  document.addEventListener('click', (e) => { if (state.open && !notch.contains(e.target)) setOpen(false); });

  buttons.forEach((b) => b.addEventListener('click', () => {
    hint.classList.add('gone');
    switch (b.dataset.try) {
      case 'music': state.music = !state.music; state.open = false; render(); break;
      case 'message': flash('message', 4500); break;
      case 'volume': state.volume = state.volume >= 100 ? 10 : state.volume + 10; flash('volume', 1600); break;
      case 'timer':
        state.timerEnd = state.timerEnd ? null : Date.now() + 25 * 60 * 1000;
        state.open = false;
        render();
        break;
      case 'charging': flash('charging', 2600); break;
      case 'airpods': flash('airpods', 3000); break;
      case 'focus': flash('focus', 2600); break;
    }
  }));

  // The timer counts down live; the menu bar clock shows the real time.
  tick = setInterval(() => {
    if (state.timerEnd && state.timerEnd <= Date.now()) state.timerEnd = null;
    if (state.timerEnd && mode() === 'timer') render();
    document.getElementById('clock').textContent = new Date().toLocaleTimeString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' });
  }, 1000);

  // ---------- Intro: music comes on, then a message arrives ----------
  render();
  if (reduced) {
    state.music = true;
    render();
  } else {
    setTimeout(() => { state.music = true; render(); }, 700);
    setTimeout(() => { if (!state.open && !state.flash) flash('message', 4200); }, 2300);
  }
})();
