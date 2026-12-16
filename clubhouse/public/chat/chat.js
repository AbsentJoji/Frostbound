// Shared game chat. Add one script tag per page:
//   <script src="/chat/chat.js" data-game="golf" data-pos="right"></script>
// data-pos: "right" (docked right), "bl" (docked bottom-left), or "into:#selector" (fills a container).
// Optional: data-room (default = game id), data-name (guest name). window.GameChat.setRoom(id) switches rooms (e.g. per table).
// Needs only /api/chat. Also works cross-origin: it loads its own CSS and talks to the server it was loaded from.
(function () {
  const me = document.currentScript, d = me.dataset, base = new URL(me.src).origin;
  const sameOrigin = base === location.origin, api = base + '/api/chat';
  let room = (d.room || d.game || 'lobby').toLowerCase().replace(/[^a-z0-9:_-]/g, '').slice(0, 40), last = 0, timer = null, unread = 0, meName = null, meId = 0;
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = base + '/chat/chat.css'; document.head.appendChild(css);

  const pos = d.pos || 'right', into = pos.startsWith('into:') ? document.querySelector(pos.slice(5)) : null;
  const el = document.createElement('div');
  el.className = 'gchat ' + (into ? 'inline' : 'dock ' + (pos === 'bl' ? 'dock-bl' : 'dock-right'));
  el.innerHTML = '<div class="gc-head"><b>Chat</b><span class="gc-badge"></span><button type="button" aria-label="Minimise chat" title="Minimise">&minus;</button></div>' +
    '<div class="gc-list" aria-live="polite"></div><form><input maxlength="200" placeholder="Say something..." aria-label="Chat message" autocomplete="off"><button class="gc-emo" type="button" aria-label="Emoji" title="Emoji">\u{1F600}</button><button class="gc-send">Send</button></form><div class="gc-picker" hidden></div>';
  const list = el.querySelector('.gc-list'), head = el.querySelector('.gc-head'), tog = head.querySelector('button'), badge = el.querySelector('.gc-badge'), input = el.querySelector('input'), picker = el.querySelector('.gc-picker'), emoBtn = el.querySelector('.gc-emo'), EMO = Array.from('\u{1F600}\u{1F602}\u{1F923}\u{1F60A}\u{1F60D}\u{1F60E}\u{1F914}\u{1F62E}\u{1F622}\u{1F62D}\u{1F621}\u{1F973}\u{1F44D}\u{1F44E}\u{1F44F}\u{1F64F}\u{1F4AA}\u{1F525}\u{2728}\u{1F389}\u{1F4B0}\u{1FA99}\u{1F340}\u{1F3B2}\u{2660}\u{2665}\u{1F0CF}\u{1F451}\u{1F480}\u{1F92F}\u{1F624}\u{1F910}\u{1F608}\u{1F4A9}\u{1F440}\u{2764}\u{1F499}\u{1F4AF}\u{1F91D}\u{1F44B}'), primed = false;
  // emoji popup above a player's seat on table games (blackjack, poker): finds the seat by name
  function pop(name, text) {
    const em = (text.match(/\p{Extended_Pictographic}/gu) || []).slice(0, 3).join(''); if (!em) return;
    const b = Array.from(document.querySelectorAll('.seat .shead b')).find(x => x.textContent.replace(/ \(you\)$/, '') === name); if (!b) return;
    const r = b.getBoundingClientRect(), n = document.createElement('div'); n.className = 'gc-pop'; n.textContent = em;
    n.style.left = (r.left + r.width / 2) + 'px'; n.style.top = r.top + 'px'; document.body.appendChild(n); setTimeout(() => n.remove(), 2600);
  }
  EMO.forEach(e => { const b = document.createElement('button'); b.type = 'button'; b.textContent = e; picker.appendChild(b); });
  emoBtn.addEventListener('click', () => { picker.hidden = !picker.hidden; });
  picker.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (input.value.trim()) { input.value += b.textContent; input.focus(); } else { send(b.textContent); } });

  function add(m) {
    const p = document.createElement('div'); p.className = 'gc-m' + (m.sys ? ' sys' : '') + (!m.sys && ((meId && m.u === meId) || (!meId && m.n === meName)) ? ' me' : '');
    if (primed && !m.sys) pop(m.n, m.t);
    if (m.sys) p.textContent = m.t; else { const b = document.createElement('b'); b.textContent = m.n; p.append(b, document.createTextNode(m.t)); }
    const stick = list.scrollTop + list.clientHeight >= list.scrollHeight - 30;
    list.appendChild(p); while (list.children.length > 150) list.firstChild.remove();
    if (stick) list.scrollTop = list.scrollHeight;
    if (!m.sys && el.classList.contains('min')) { unread++; badge.textContent = unread; badge.classList.add('on'); }
  }
  async function poll() {
    const r0 = room;
    try {
      const r = await fetch(api + '?room=' + encodeURIComponent(r0) + '&after=' + last, { credentials: sameOrigin ? 'same-origin' : 'omit' });
      if (!r.ok) throw 0; const j = await r.json();
      if (r0 !== room) return;
      if (j.last < last) { last = 0; } // server restarted
      j.msgs.forEach(add); primed = true; if (j.msgs.length) last = j.msgs[j.msgs.length - 1].id; else last = Math.max(last, j.last);
    } catch (_) {}
  }
  function loop() { clearInterval(timer); timer = setInterval(() => { if (!document.hidden) poll(); }, el.classList.contains('min') ? 5000 : 2500); }
  function guestName() {
    if (d.name) return d.name;
    if (window.CHAT_NAME) return window.CHAT_NAME;
    let n = localStorage.getItem('gchat-name');
    if (!n) { n = 'Guest' + Math.floor(1000 + Math.random() * 9000); localStorage.setItem('gchat-name', n); }
    return n;
  }
  el.querySelector('form').addEventListener('submit', e => { e.preventDefault(); const t = input.value.trim(); if (t) { input.value = ''; send(t); } });
  async function send(t) {
    try {
      const r = await fetch(api, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: sameOrigin ? 'same-origin' : 'omit', body: JSON.stringify({ room, text: t, name: guestName() }) });
      const j = await r.json();
      if (r.ok) { if (!meName) { meName = j.msg.n; meId = j.msg.u; } poll(); } else add({ sys: 1, t: j.error || 'Could not send' });
    } catch (_) { add({ sys: 1, t: 'Chat offline, try again' }); }
  }
  function minimise(v) {
    el.classList.toggle('min', v); if (pos === 'right') document.body.classList.toggle('gchat-right', !v); tog.textContent = v ? '+' : '−'; tog.title = v ? 'Open chat' : 'Minimise';
    if (!v) { unread = 0; badge.classList.remove('on'); list.scrollTop = list.scrollHeight; }
    loop();
  }
  if (!into) { head.style.cursor = 'pointer'; head.addEventListener('click', () => minimise(!el.classList.contains('min'))); }
  else tog.remove();
  input.addEventListener('keydown', e => e.stopPropagation()); // typing must not trigger game hotkeys (R, P, ...)
  input.addEventListener('keyup', e => e.stopPropagation());

  function mount() {
    (into || document.body).appendChild(el); if (pos === 'right') document.body.classList.add('gchat-right');
    if (!into && (matchMedia('(max-width:760px)').matches || d.collapsed === '1')) minimise(true);
    add({ sys: 1, t: 'Be nice. Messages disappear after a while.' });
    poll(); loop();
    // ask who we are so our own lines are highlighted
    if (sameOrigin) fetch('/api/me', { credentials: 'same-origin' }).then(r => r.json()).then(j => { if (j.me) { meName = j.me.name; meId = j.me.id; } }).catch(() => {});
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  window.GameChat = { setRoom(id) { id = String(id).toLowerCase().replace(/[^a-z0-9:_-]/g, '').slice(0, 40); if (!id || id === room) return; room = id; last = 0; primed = false; list.innerHTML = ''; add({ sys: 1, t: 'Joined chat room.' }); poll(); } };
})();
