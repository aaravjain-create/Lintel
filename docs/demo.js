// The website's notch: a working model of Lintel. Closed, it shows activities; open, it's a small
// copy of the app (Home, Shelf, Clipboard, Notes, Controls, plus Stats, Notifications and Battery).
// Everything runs in this page; files dropped on the shelf never leave the visitor's computer.
(() => {
  const $ = (id) => document.getElementById(id);
  const notch = $('notch');
  const hit = $('notch-hit');
  const wingL = $('wing-left');
  const wingR = $('wing-right');
  const drop = $('drop');
  const panel = $('panel');
  const buttons = [...document.querySelectorAll('[data-try]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hoverable = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const store = {
    get(k, d) { try { const v = localStorage.getItem('lintel.' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('lintel.' + k, JSON.stringify(v)); } catch { /* private window */ } },
  };

  // ---------- Icons ----------
  const svg = (d) => `<svg viewBox="0 0 20 20" aria-hidden="true">${d}</svg>`;
  const I = {
    home: svg('<path d="M3 9.5 10 4l7 5.5V16a1 1 0 0 1-1 1h-3.5v-4.5h-5V17H4a1 1 0 0 1-1-1z" fill="currentColor"/>'),
    shelf: svg('<path d="M3 11h4l1 2h4l1-2h4v4.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM5 4h10l2 6h-4l-1 2H8L7 10H3z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>'),
    clip: svg('<rect x="5" y="4" width="10" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="7.5" y="2.5" width="5" height="3" rx="1" fill="currentColor"/>'),
    notes: svg('<path d="M4 5.5h2M4 10h2M4 14.5h2M8.5 5.5H16M8.5 10H16M8.5 14.5H16" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>'),
    controls: svg('<rect x="3" y="4" width="14" height="5" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="6.5" cy="6.5" r="1.6" fill="currentColor"/><rect x="3" y="11" width="14" height="5" rx="2.5" fill="currentColor"/><circle cx="13.5" cy="13.5" r="1.6" fill="#000"/>'),
    gauge: svg('<path d="M4 14a6 6 0 1 1 12 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="m10 14 3-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'),
    bell: svg('<path d="M10 3a4.5 4.5 0 0 0-4.5 4.5V11L4 13.5h12L14.5 11V7.5A4.5 4.5 0 0 0 10 3zM8.3 15.5a1.8 1.8 0 0 0 3.4 0" fill="currentColor"/>'),
    gear: svg('<circle cx="10" cy="10" r="2.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 2.8v2M10 15.2v2M2.8 10h2M15.2 10h2M4.9 4.9l1.4 1.4M13.7 13.7l1.4 1.4M4.9 15.1l1.4-1.4M13.7 6.3l1.4-1.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>'),
    play: svg('<path d="M6.5 4.5v11l9-5.5z" fill="currentColor"/>'),
    pause: svg('<rect x="5.5" y="4.5" width="3" height="11" rx="1" fill="currentColor"/><rect x="11.5" y="4.5" width="3" height="11" rx="1" fill="currentColor"/>'),
    next: svg('<path d="M3.5 5v10l6.5-5zM10.5 5v10l6.5-5z" fill="currentColor"/>'),
    prev: svg('<path d="M16.5 5v10L10 10zM9.5 5v10L3 10z" fill="currentColor"/>'),
    shuffle: svg('<path d="M3 6h3l7 8h3M3 14h3l2-2.3M12 8.3 13 6h3M14.5 4 16.5 6l-2 2M14.5 12l2 2-2 2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>'),
    close: svg('<path d="M6 6l8 8M14 6l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'),
    speaker: svg('<path d="M3 8h3l4-3v10l-4-3H3z" fill="currentColor"/><path d="M13 7a4 4 0 0 1 0 6" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/>'),
    muted: svg('<path d="M3 8h3l4-3v10l-4-3H3z" fill="currentColor"/><path d="M13 8l4 4M17 8l-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>'),
    bolt: svg('<path d="M11 2 4 11h5l-1 7 7-9h-5z" fill="#34c759"/>'),
    pods: svg('<path d="M5 4a3.5 3.5 0 0 0-1 6.7V16h2.4V4zm10 0a3.5 3.5 0 0 1 1 6.7V16h-2.4V4z" fill="currentColor"/>'),
    moon: svg('<path d="M12 2.5a7.5 7.5 0 1 0 5.5 12.6A8 8 0 0 1 12 2.5z" fill="#a78bfa"/>'),
    cup: svg('<path d="M4 7h10v4a5 5 0 0 1-10 0zM14 8.5h1.5a2 2 0 0 1 0 4H14" fill="none" stroke="currentColor" stroke-width="1.5"/>'),
    half: svg('<circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 3.5a6.5 6.5 0 0 1 0 13z" fill="currentColor"/>'),
    wifi: svg('<path d="M2.5 8a11 11 0 0 1 15 0M5 10.8a7.3 7.3 0 0 1 10 0M7.6 13.5a3.6 3.6 0 0 1 4.8 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="10" cy="16" r="1.2" fill="currentColor"/>'),
    head: svg('<path d="M4 12v-1a6 6 0 0 1 12 0v1M4 12h2.5v4H5a1 1 0 0 1-1-1zM16 12h-2.5v4H15a1 1 0 0 0 1-1z" fill="none" stroke="currentColor" stroke-width="1.5"/>'),
    camera: svg('<path d="M3 7h3l1.5-2h5L14 7h3v8.5H3z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="10" cy="11" r="2.6" fill="none" stroke="currentColor" stroke-width="1.5"/>'),
    display: svg('<rect x="3" y="4" width="14" height="9.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M7.5 16.5h5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>'),
    lock: svg('<rect x="5" y="9" width="10" height="8" rx="1.5" fill="currentColor"/><path d="M7 9V7a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/>'),
    timer: svg('<circle cx="10" cy="11" r="6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 11V7.5M8.3 2.8h3.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>'),
    check: svg('<circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="1.5"/>'),
    checked: svg('<circle cx="10" cy="10" r="7.5" fill="#34c759"/><path d="m6.8 10.2 2.2 2.2 4.2-4.6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'),
    file: svg('<path d="M5.5 2.5h6l3.5 3.5v11a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5v-14a.5.5 0 0 1 .5-.5z" fill="#4b46c8"/><path d="M11.5 2.5V6H15" fill="#9b97ff"/>'),
  };

  // ---------- State ----------
  const songs = [
    { title: 'Midnight Drive', artist: 'Neon Coast', len: 213, art: 'linear-gradient(135deg,#ff9e3d,#e8458b 55%,#8a3ffc)', tint: '#ff7a85' },
    { title: 'Paper Planes at Dawn', artist: 'Low Orbit', len: 187, art: 'linear-gradient(135deg,#43e1b4,#2b86ff 60%,#2a2770)', tint: '#4cc9f0' },
    { title: 'Velvet Static', artist: 'The Quiet Rooms', len: 241, art: 'linear-gradient(135deg,#ffe066,#ff6b6b 60%,#6a2c70)', tint: '#ffb347' },
  ];
  const state = {
    music: false, playing: true, song: 0, pos: 64, shuffle: false,
    timerEnd: null, flash: null, open: false, tab: 'home', sub: null,
    volume: 50, cursor: 0,
    tiles: { awake: false, dark: false, mute: false, wifi: true, bt: true },
    shelf: [],
    clips: ['Lintel puts your notch to work.', 'Dinner at 8?', 'https://aaravjain-create.github.io/Lintel/'],
    todos: store.get('todos', [
      { t: 'Try the notch on this page', d: true },
      { t: 'Download Lintel', d: false },
      { t: 'Drop a file on the Shelf tab', d: false },
    ]),
    note: store.get('note', ''),
    notes: [],
    battery: null,
  };
  state.tiles.dark = document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
  let flashTimer = null, openTimer = null, closeTimer = null;

  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- Closed notch ----------
  // Like the app: short alerts first, then the activities you can swipe between (timer, music).
  function ongoing() {
    const list = [];
    if (state.timerEnd) list.push('timer');
    if (state.music) list.push('music');
    return list;
  }
  function mode() {
    if (state.open) return 'open';
    if (state.flash) return state.flash;
    const list = ongoing();
    if (!list.length) return 'idle';
    return list[((state.cursor % list.length) + list.length) % list.length];
  }

  function renderClosed() {
    const m = mode();
    notch.dataset.mode = m;
    hit.setAttribute('aria-expanded', String(state.open));
    hit.setAttribute('aria-label', state.open ? 'Close Lintel' : 'Open Lintel');
    let l = '', r = '';
    const song = songs[state.song];
    switch (m) {
      case 'music':
        l = `<span class="art" style="background:${song.art}"></span>`;
        r = `<span class="bars${state.playing ? '' : ' paused'}" style="--tint:${song.tint}"><i></i><i></i><i></i><i></i></span>`;
        break;
      case 'timer': {
        const remain = Math.max(0, (state.timerEnd - Date.now()) / 1000);
        l = `<span class="ring" style="--p:${(remain / 1500).toFixed(3)}"></span>`;
        r = `<b class="orange">${fmt(remain)}</b>`;
        break;
      }
      case 'volume':
        l = `<span class="ink">${state.tiles.mute ? I.muted : I.speaker}</span>`;
        r = `<span class="meter"><i style="width:${state.tiles.mute ? 0 : state.volume}%"></i></span>`;
        break;
      case 'charging': l = I.bolt; r = `<b class="green">${state.battery ? Math.round(state.battery.level * 100) : 87}%</b>`; break;
      case 'airpods': l = `<span class="ink">${I.pods}</span><span class="label">AirPods Pro</span>`; r = '<b>100%</b>'; break;
      case 'focus': l = `${I.moon}<span class="label">Do Not Disturb</span>`; r = '<b class="violet">On</b>'; break;
      case 'message': l = '<span class="app-dot small">M</span><span class="label">Messages</span>'; r = '<span class="now">now</span>'; break;
      case 'peek': l = `<span class="art" style="background:${song.art}"></span><span class="label dim">Now Playing</span>`; r = `<span class="bars" style="--tint:${song.tint}"><i></i><i></i><i></i><i></i></span>`; break;
      case 'screenshot': l = `<span class="ink">${I.camera}</span>`; r = '<b>Saved</b>'; break;
      case 'locked': l = `<span class="ink">${I.lock}</span>`; r = ''; break;
    }
    wingL.innerHTML = l;
    wingR.innerHTML = r;
    if (m === 'message') {
      drop.innerHTML = '<span class="drop-text"><b>Maya</b><span>Dinner at 8? I booked the place by the river.</span></span><span class="reply">Reply</span>';
    } else if (m === 'peek') {
      drop.innerHTML = `<span class="drop-text"><b>${esc(song.title)}</b><span style="color:${song.tint}">${esc(song.artist)}</span></span>`;
    } else {
      drop.innerHTML = '';
    }
    buttons.forEach((b) => {
      if (b.dataset.try === 'music') b.setAttribute('aria-pressed', String(state.music));
      if (b.dataset.try === 'timer') b.setAttribute('aria-pressed', String(!!state.timerEnd));
    });
  }

  function flash(kind, ms) {
    if (state.open) return; // the open notch shows it inside instead
    state.flash = kind;
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => { state.flash = null; render(); }, ms);
    render();
  }

  // ---------- Open notch: a working copy of the app ----------
  const tabs = [['home', 'Home'], ['shelf', 'Shelf'], ['clipboard', 'Clipboard'], ['notes', 'Notes'], ['controls', 'Controls']];
  const tabIcon = { home: I.home, shelf: I.shelf, clipboard: I.clip, notes: I.notes, controls: I.controls };

  function header() {
    const bat = state.battery ? Math.round(state.battery.level * 100) : 95;
    const charging = state.battery && state.battery.charging;
    return `<div class="np-head">
      <div class="np-tabs" role="tablist">${tabs.map(([k, label]) =>
        `<button class="np-tab${state.tab === k && !state.sub ? ' on' : ''}" role="tab" aria-selected="${state.tab === k && !state.sub}" data-tab="${k}" aria-label="${label}" title="${label}">${tabIcon[k]}</button>`).join('')}</div>
      <div class="np-utils">
        <button class="np-icon${state.sub === 'stats' ? ' on' : ''}" data-sub="stats" aria-label="System stats" title="System stats">${I.gauge}</button>
        <button class="np-icon${state.sub === 'bell' ? ' on' : ''}" data-sub="bell" aria-label="Notifications" title="Notifications">${I.bell}${state.notes.length ? `<span class="badge">${state.notes.length}</span>` : ''}</button>
        <button class="np-battery${state.sub === 'battery' ? ' on' : ''}" data-sub="battery" aria-label="Battery ${bat}%">${bat}%<span class="cell"><i style="width:${bat}%;${charging ? 'background:#34c759' : ''}"></i></span></button>
        <a class="np-icon" href="#faq" aria-label="Settings" title="Settings">${I.gear}</a>
      </div>
    </div>`;
  }

  function bodyHome() {
    const song = songs[state.song];
    const pct = (state.pos / song.len) * 100;
    return `<div class="np-home">
      <div class="np-art" style="background:${song.art};box-shadow:0 10px 30px -8px ${song.tint}"></div>
      <div class="np-player">
        <div class="np-title"><b>${esc(song.title)}</b><span style="color:${song.tint}">${esc(song.artist)}</span></div>
        <div class="np-bar"><i style="width:${pct}%;background:${song.tint}"></i></div>
        <div class="np-times"><span>${fmt(state.pos)}</span><span>-${fmt(song.len - state.pos)}</span></div>
        <div class="np-transport">
          <button class="np-btn${state.shuffle ? ' lit' : ''}" data-act="shuffle" aria-label="Shuffle" aria-pressed="${state.shuffle}">${I.shuffle}</button>
          <button class="np-btn" data-act="prev" aria-label="Previous song">${I.prev}</button>
          <button class="np-btn big" data-act="play" aria-label="${state.playing ? 'Pause' : 'Play'}">${state.playing ? I.pause : I.play}</button>
          <button class="np-btn" data-act="next" aria-label="Next song">${I.next}</button>
        </div>
      </div>
      <div class="np-side">
        <div class="np-card cal"><span class="date"><small>${new Date().toLocaleDateString([], { month: 'short' }).toUpperCase()}</small>${new Date().getDate()}</span>
          <span class="ev"><b>Design review</b><span>In 25 min</span></span><button class="join" data-act="join">Join</button></div>
        <div class="np-card weather"><b>24°</b><span>Clear evening</span></div>
      </div>
    </div>`;
  }

  function bodyShelf() {
    if (!state.shelf.length) {
      return `<div class="np-drop" data-dropzone><span class="big">${I.shelf}</span><b>Drop files here</b><span>Try it: drag any file from your Mac onto this. It stays on your computer.</span></div>`;
    }
    return `<div class="np-drop filled" data-dropzone><div class="np-files">${state.shelf.map((f, i) =>
      `<div class="np-file">${I.file}<b title="${esc(f.name)}">${esc(f.name)}</b><span>${f.size}</span><button class="x" data-unshelf="${i}" aria-label="Remove ${esc(f.name)}">${I.close}</button></div>`).join('')}</div>
      <span class="hintline">Drop more. In the app you can AirDrop them from here.</span></div>`;
  }

  function bodyClipboard() {
    return `<div class="np-list">${state.clips.map((c, i) =>
      `<button class="np-clip" data-clip="${i}"><span class="ico">${I.notes}</span><span class="txt">${esc(c)}</span><span class="when">${i === 0 ? 'now' : `${i * 4} min ago`}</span></button>`).join('')}
      <p class="np-foot">Copy anything on this page and it shows up here. Click one to copy it again.</p></div>`;
  }

  function bodyNotes() {
    return `<div class="np-notes">
      <div class="np-todos">
        <form class="np-add" data-form="todo"><span>+</span><input name="t" placeholder="Add a to-do" aria-label="Add a to-do" autocomplete="off"></form>
        <div class="np-todo-list">${state.todos.map((t, i) =>
          `<div class="np-todo${t.d ? ' done' : ''}"><button type="button" data-todo="${i}" aria-label="${t.d ? 'Mark as not done' : 'Mark as done'}">${t.d ? I.checked : I.check}</button><span>${esc(t.t)}</span><button type="button" class="x" data-deltodo="${i}" aria-label="Delete">${I.close}</button></div>`).join('')}</div>
      </div>
      <textarea class="np-note" data-note placeholder="Quick note…" aria-label="Quick note">${esc(state.note)}</textarea>
    </div>`;
  }

  function bodyControls() {
    const t = state.tiles;
    const tile = (key, icon, title, value, on) =>
      `<button class="np-tile${on ? ' on' : ''}" data-tile="${key}" aria-pressed="${on}"><span class="ti">${icon}</span><b>${title}</b><span>${value}</span></button>`;
    return `<div class="np-grid">
      ${tile('awake', I.cup, 'Keep Awake', t.awake ? 'On' : 'Off', t.awake)}
      ${tile('dark', I.half, 'Dark Mode', t.dark ? 'On' : 'Off', t.dark)}
      ${tile('mute', t.mute ? I.muted : I.speaker, 'Mute', t.mute ? 'On' : 'Off', t.mute)}
      ${tile('wifi', I.wifi, 'Wi‑Fi', t.wifi ? 'On' : 'Off', t.wifi)}
      ${tile('bt', I.head, 'Bluetooth', t.bt ? 'AirPods Pro' : 'Off', t.bt)}
      ${tile('shot', I.camera, 'Screenshot', 'Capture', false)}
      ${tile('display', I.display, 'Display Off', 'Sleep now', false)}
      ${tile('lock', I.lock, 'Lock Screen', 'Now', false)}
      ${tile('timer', I.timer, 'Timer', state.timerEnd ? fmt((state.timerEnd - Date.now()) / 1000) : 'Set', !!state.timerEnd)}
      ${tile('settings', I.gear, 'Settings', 'Lintel', false)}
    </div>`;
  }

  // Made-up numbers that drift, like a real Mac's.
  const stats = { cpu: [], mem: 61, down: 2.4, up: 0.3 };
  function bodyStats() {
    const cpu = stats.cpu.length ? stats.cpu[stats.cpu.length - 1] : 18;
    const w = 100, h = 26;
    const pts = stats.cpu.map((v, i) => `${(i / 29) * w},${h - (v / 100) * h}`).join(' ');
    return `<div class="np-sub-head"><b>System</b><button class="np-icon" data-sub="stats" aria-label="Close">${I.close}</button></div>
      <div class="np-stats">
        <div class="np-card"><span class="k blue">CPU</span><b>${Math.round(cpu)}%</b><svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><polyline points="${pts}" fill="none" stroke="#4c8dff" stroke-width="1.5"/></svg></div>
        <div class="np-card"><span class="k purple">Memory</span><b>${(16 * stats.mem / 100).toFixed(1)} GB</b><span class="m"><i style="width:${stats.mem}%;background:#c45cf2"></i></span><small>of 16 GB</small></div>
        <div class="np-card"><span class="k teal">Network</span><b class="sm">↓ ${stats.down.toFixed(1)} MB/s</b><b class="sm">↑ ${stats.up.toFixed(1)} MB/s</b></div>
        <div class="np-card"><span class="k orange">Disk</span><b>212 GB</b><span class="m"><i style="width:58%;background:#ff9f0a"></i></span><small>free of 494 GB</small></div>
      </div>`;
  }

  function bodyBell() {
    return `<div class="np-sub-head"><b>Notifications</b><button class="np-icon" data-sub="bell" aria-label="Close">${I.close}</button></div>
      <div class="np-list">${state.notes.length ? state.notes.map((n) =>
        `<div class="np-clip static"><span class="app-dot small">${n.dot}</span><span class="txt"><b>${esc(n.who)}</b> ${esc(n.text)}</span><span class="when">${n.when}</span></div>`).join('')
        : '<p class="np-foot center">No notifications yet. Press Message under the heading to get one.</p>'}</div>`;
  }

  function bodyBattery() {
    const b = state.battery;
    const pct = b ? Math.round(b.level * 100) : 95;
    const status = b ? (b.charging ? 'Charging' : 'On battery') : 'On battery';
    return `<div class="np-sub-head"><b>Battery</b><button class="np-icon" data-sub="battery" aria-label="Close">${I.close}</button></div>
      <div class="np-stats three">
        <div class="np-card"><b class="huge">${pct}%</b><span class="${b && b.charging ? 'green' : 'dim'}">${status}</span><small>${b ? 'Your real battery, as your browser reports it' : 'Your browser doesn’t share the real level'}</small></div>
        <div class="np-card rows"><span>Health <b>89%</b></span><span>Cycles <b>214</b></span><span>Charger <b>${b && b.charging ? '67 W' : '—'}</b></span></div>
        <div class="np-card rows"><span>Low Power Mode <b>Off</b></span><span>Keep Awake <b>${state.tiles.awake ? 'On' : 'Off'}</b></span></div>
      </div>`;
  }

  function renderPanel() {
    panel.hidden = !state.open;
    if (!state.open) { panel.innerHTML = ''; return; }
    const focusedInput = document.activeElement && panel.contains(document.activeElement) && document.activeElement.name === 't';
    const body = state.sub === 'stats' ? bodyStats() : state.sub === 'bell' ? bodyBell() : state.sub === 'battery' ? bodyBattery()
      : ({ home: bodyHome, shelf: bodyShelf, clipboard: bodyClipboard, notes: bodyNotes, controls: bodyControls })[state.tab]();
    panel.innerHTML = header() + `<div class="np-body">${body}</div>`;
    if (focusedInput) panel.querySelector('input[name=t]')?.focus();
  }

  function render() { renderClosed(); renderPanel(); }

  // Only views that change on their own redraw each second, and never while you're typing.
  function softUpdate() {
    if (!state.open) { if (['timer', 'music'].includes(mode())) renderClosed(); return; }
    const editing = document.activeElement && panel.contains(document.activeElement) && document.activeElement.matches('input,textarea');
    if (editing) return;
    if (state.sub === 'stats' || (state.tab === 'home' && !state.sub) || (state.tab === 'controls' && state.timerEnd && !state.sub)) renderPanel();
  }

  // ---------- Opening and closing (hover, like the app) ----------
  function setOpen(open) {
    clearTimeout(openTimer); clearTimeout(closeTimer);
    if (open === state.open) return;
    state.open = open;
    if (open) { state.flash = null; clearTimeout(flashTimer); }
    else { state.sub = null; notch.classList.remove('swell'); }
    render();
  }
  hit.addEventListener('click', () => setOpen(!state.open));
  if (hoverable) {
    notch.addEventListener('mouseenter', () => {
      clearTimeout(closeTimer);
      if (!state.open) { notch.classList.add('swell'); openTimer = setTimeout(() => setOpen(true), 180); }
    });
    notch.addEventListener('mouseleave', () => {
      notch.classList.remove('swell');
      clearTimeout(openTimer);
      const typing = document.activeElement && panel.contains(document.activeElement) && document.activeElement.matches('input,textarea');
      if (state.open && !typing) closeTimer = setTimeout(() => setOpen(false), 260);
    });
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  document.addEventListener('pointerdown', (e) => { if (state.open && !notch.contains(e.target)) setOpen(false); });

  // Two-finger swipes on the closed notch: up dismisses, sideways switches activities, down opens.
  let swipe = 0, swipeX = 0, swipeTimer = null;
  notch.addEventListener('wheel', (e) => {
    if (state.open) return;
    e.preventDefault();
    swipe += e.deltaY; swipeX += e.deltaX;
    clearTimeout(swipeTimer);
    swipeTimer = setTimeout(() => { swipe = 0; swipeX = 0; }, 180);
    if (Math.abs(swipeX) > 40 && Math.abs(swipeX) > Math.abs(swipe)) {
      state.cursor += swipeX > 0 ? 1 : -1; swipe = swipeX = 0; render();
    } else if (swipe > 30) {
      const m = mode();
      if (state.flash) { state.flash = null; clearTimeout(flashTimer); }
      else if (m === 'music') state.music = false;
      else if (m === 'timer') state.timerEnd = null;
      swipe = swipeX = 0; render();
    } else if (swipe < -30) {
      swipe = swipeX = 0; setOpen(true);
    }
  }, { passive: false });

  // ---------- Panel interactions ----------
  function changeSong(delta) {
    state.song = state.shuffle && delta > 0
      ? (state.song + 1 + Math.floor(Math.random() * (songs.length - 1))) % songs.length
      : (state.song + delta + songs.length) % songs.length;
    state.pos = 0;
    state.music = true;
    state.playing = true;
  }

  panel.addEventListener('click', (e) => {
    const t = e.target.closest('button,a');
    if (!t || !panel.contains(t)) return;
    const d = t.dataset;
    if (d.tab) { state.tab = d.tab; state.sub = null; }
    else if (d.sub) { state.sub = state.sub === d.sub ? null : d.sub; }
    else if (d.act === 'play') { state.playing = !state.playing; state.music = true; }
    else if (d.act === 'next') changeSong(1);
    else if (d.act === 'prev') { if (state.pos > 5) state.pos = 0; else changeSong(-1); }
    else if (d.act === 'shuffle') state.shuffle = !state.shuffle;
    else if (d.act === 'join') { t.textContent = 'Joined'; return; }
    else if (d.unshelf) state.shelf.splice(+d.unshelf, 1);
    else if (d.clip) {
      const text = state.clips[+d.clip];
      navigator.clipboard?.writeText(text).catch(() => {});
      state.clips.splice(+d.clip, 1); state.clips.unshift(text);
      renderPanel();
      const first = panel.querySelector('.np-clip .when'); if (first) first.textContent = 'Copied';
      return;
    }
    else if (d.todo) { state.todos[+d.todo].d = !state.todos[+d.todo].d; store.set('todos', state.todos); }
    else if (d.deltodo) { state.todos.splice(+d.deltodo, 1); store.set('todos', state.todos); }
    else if (d.tile) { tileAction(d.tile); return; }
    else return;
    renderPanel();
  });

  panel.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = e.target.querySelector('input');
    const text = input.value.trim();
    if (!text) return;
    state.todos.unshift({ t: text, d: false });
    store.set('todos', state.todos);
    renderPanel();
    panel.querySelector('input[name=t]')?.focus();
  });
  panel.addEventListener('input', (e) => {
    if (e.target.matches('[data-note]')) { state.note = e.target.value; store.set('note', state.note); }
  });

  function tileAction(key) {
    const t = state.tiles;
    switch (key) {
      case 'awake': case 'wifi': case 'bt': t[key] = !t[key]; break;
      case 'mute': t.mute = !t.mute; break;
      case 'dark':
        t.dark = !t.dark;
        document.documentElement.dataset.theme = t.dark ? 'dark' : 'light';
        break;
      case 'shot':
        setOpen(false);
        setTimeout(() => { document.body.classList.add('shutter'); setTimeout(() => document.body.classList.remove('shutter'), 380); flash('screenshot', 1800); }, 350);
        return;
      case 'display':
        setOpen(false);
        document.body.classList.add('display-off');
        setTimeout(() => document.body.classList.remove('display-off'), 1600);
        return;
      case 'lock': setOpen(false); flash('locked', 1800); return;
      case 'timer': state.timerEnd = state.timerEnd ? null : Date.now() + 25 * 60 * 1000; setOpen(false); render(); return;
      case 'settings': setOpen(false); document.getElementById('faq').scrollIntoView(); return;
    }
    renderPanel();
  }

  // The Shelf takes real files (only their name and size are read; nothing is uploaded).
  panel.addEventListener('dragover', (e) => {
    const zone = e.target.closest('[data-dropzone]');
    if (zone) { e.preventDefault(); zone.classList.add('over'); }
  });
  panel.addEventListener('dragleave', (e) => { e.target.closest('[data-dropzone]')?.classList.remove('over'); });
  panel.addEventListener('drop', (e) => {
    if (!e.target.closest('[data-dropzone]')) return;
    e.preventDefault();
    const size = (n) => n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`;
    for (const f of e.dataTransfer.files) state.shelf.push({ name: f.name, size: size(f.size) });
    renderPanel();
  });
  // Dragging a file over the closed notch opens it on the Shelf, like the app.
  notch.addEventListener('dragenter', (e) => {
    if ([...(e.dataTransfer?.types || [])].includes('Files')) { state.tab = 'shelf'; state.sub = null; setOpen(true); }
  });
  // Without this, a file dropped near the notch would make the browser open it.
  window.addEventListener('dragover', (e) => { if (notch.contains(e.target)) e.preventDefault(); });
  window.addEventListener('drop', (e) => { if (notch.contains(e.target)) e.preventDefault(); });

  // Anything copied on the page lands in Clipboard.
  document.addEventListener('copy', () => {
    const text = String(getSelection() || '').trim();
    if (!text) return;
    state.clips = [text.slice(0, 140), ...state.clips.filter((c) => c !== text)].slice(0, 8);
    if (state.open && state.tab === 'clipboard' && !state.sub) renderPanel();
  });

  // ---------- The buttons under the heading ----------
  buttons.forEach((b) => b.addEventListener('click', () => {
    switch (b.dataset.try) {
      case 'music': state.music = !state.music; if (state.music) state.playing = true; setOpen(false); render(); break;
      case 'message':
        state.notes.unshift({ dot: 'M', who: 'Maya', text: 'Dinner at 8? I booked the place by the river.', when: 'now' });
        setOpen(false); flash('message', 4500); break;
      case 'volume': state.tiles.mute = false; state.volume = state.volume >= 100 ? 10 : state.volume + 10; setOpen(false); flash('volume', 1600); break;
      case 'timer': state.timerEnd = state.timerEnd ? null : Date.now() + 25 * 60 * 1000; setOpen(false); render(); break;
      case 'charging': setOpen(false); flash('charging', 2600); break;
      case 'airpods': setOpen(false); flash('airpods', 3000); break;
      case 'focus': setOpen(false); flash('focus', 2600); break;
    }
  }));

  // ---------- Clock: songs play on, the timer counts down, stats drift ----------
  setInterval(() => {
    if (state.music && state.playing) {
      state.pos += 1;
      if (state.pos >= songs[state.song].len) { changeSong(1); if (!state.open) flash('peek', 3200); }
    }
    if (state.timerEnd && state.timerEnd <= Date.now()) { state.timerEnd = null; renderClosed(); }
    const last = stats.cpu.length ? stats.cpu[stats.cpu.length - 1] : 18;
    stats.cpu.push(Math.max(4, Math.min(92, last + (Math.random() - 0.5) * 14)));
    if (stats.cpu.length > 30) stats.cpu.shift();
    stats.mem = Math.max(45, Math.min(80, stats.mem + (Math.random() - 0.5) * 2));
    stats.down = Math.max(0.1, Math.min(9, stats.down + (Math.random() - 0.5) * 1.2));
    stats.up = Math.max(0, Math.min(2, stats.up + (Math.random() - 0.5) * 0.3));
    softUpdate();
  }, 1000);

  // The real battery, where the browser shares it.
  navigator.getBattery?.().then((b) => {
    state.battery = b;
    const update = () => { if (state.open) renderPanel(); };
    b.addEventListener('levelchange', update);
    b.addEventListener('chargingchange', () => { if (b.charging) flash('charging', 2600); update(); });
  }).catch(() => {});

  // ---------- Intro: music comes on, then a message arrives ----------
  render();
  if (reduced) {
    state.music = true; render();
  } else {
    setTimeout(() => { state.music = true; render(); }, 700);
    setTimeout(() => {
      if (!state.open && !state.flash) {
        state.notes.unshift({ dot: 'M', who: 'Maya', text: 'Dinner at 8? I booked the place by the river.', when: 'now' });
        flash('message', 4200);
      }
    }, 2300);
  }
})();
