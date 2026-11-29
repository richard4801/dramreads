/* Floating chat (one panel on every screen) and the notifications popover. Both live in #ov, outside #app, so they survive route changes and can animate. */
let chatOpen = false, chatT = '', notesOpen = false, role = null, typing = null, pendingAtt = '';
const CTHREADS = [['priya', 'Priya Nair', 'The Silver Moon Returns · Signed to the Don', 'PN', 'c1'], ['tomas', 'Tomás Vega', 'Asking about the farmer husband brief', 'TV', 'c2'], ['sofia', 'Sofia Marchetti', 'Winter at Harrow Hall', 'SM', 'c5'], ['dele', 'Dele Adeyemi', "The Prince's Substitute Bride", 'DA', 'c4']];
const unreadN = r => r === 'w' ? (S.unread.o || 0) : CTHREADS.reduce((a, t) => a + (S.unread[t[0]] || 0), 0);
const notesN = r => S.notes[r].filter(n => !n.read).length;
const notify = (r, icon, t, to) => S.notes[r].unshift({ id: 'n' + Date.now() + Math.random().toString(36).slice(2, 6), ic: icon, t, at: 'Just now', to });
const bellBtn = r => { const n = notesN(r); return `<button class="iconbtn bell" data-act="bell" aria-expanded="${notesOpen}" aria-controls="notes" aria-label="Notifications${n ? `, ${n} unread` : ''}">${ic('bell')}${n ? `<span class="count" aria-hidden="true">${n}</span>` : ''}</button>`; };

function chrome(r) {
  let ov = $('#ov');
  if (!ov) {
    ov = document.createElement('div'); ov.id = 'ov';
    ov.innerHTML = `<button class="fab" data-act="chat" aria-controls="chatp"></button><aside class="chatp glass" id="chatp" aria-label="Chat"></aside><section class="notes glass" id="notes" aria-label="Notifications"></section>`;
    document.body.append(ov);
  }
  if (r !== role) { if (role || !r) chatOpen = false; chatT = r === 'd' ? chatT : ''; notesOpen = false; }
  role = r; ov.hidden = !r;
  if (r) paintChrome();
}
function paintChrome() {
  if (!role) return;
  paintFab(); paintChat(); paintNotes();
  $$('.bell').forEach(b => b.outerHTML = bellBtn(role));
  document.documentElement.classList.toggle('chat-open', chatOpen);
}
function paintFab() {
  const n = unreadN(role), fab = $('#ov .fab');
  fab.innerHTML = `${ic('chat')}${n ? `<span class="count" aria-hidden="true">${n}</span>` : ''}`;
  fab.setAttribute('aria-label', (role === 'w' ? 'Chat with Claire, your editor' : 'Chat with outliners') + (n ? `, ${n} unread` : ''));
  fab.setAttribute('aria-expanded', chatOpen);
}

/* ---------- chat ---------- */
const dayOf = at => /^Just now/.test(at) ? 'Today' : at.split(',')[0];
function threadHTML(key) {
  const mine = role === 'd' ? 'e' : 'o', log = S.msgs[key] || [];
  const lastMine = log.map((m, i) => m.f === mine ? i : -1).filter(i => i >= 0).pop();
  let day = '';
  const rows = log.map((m, i) => { const d = dayOf(m.at), sep = d !== day ? `<div class="day"><span>${esc(d)}</span></div>` : ''; day = d;
    return `${sep}<div class="m ${m.f === mine ? 'mine' : ''}">${esc(m.t)}${m.att ? `<span class="att">${ic('clip', 'sm')}${esc(m.att)}</span>` : ''}<span class="t">${esc(m.at.replace(/^[A-Z][a-z]{2} \d+, /, ''))}${m.f === mine && i === lastMine ? ` · ${m.r ? 'Read' : 'Delivered'}` : ''}</span></div>`; }).join('');
  return `<div class="log" tabindex="0" role="log" aria-label="Messages">${rows || `<div class="chat-empty">${ic('chat')}<p>No messages yet. Say hello; it stays in this conversation.</p></div>`}${typing === key ? `<div class="typing" role="status" aria-label="${role === 'w' ? 'Claire is' : 'They are'} typing"><i></i><i></i><i></i></div>` : ''}</div>
    <form class="composer" data-form="send" data-t="${key}">${pendingAtt ? `<span class="att-chip">${ic('clip', 'sm')}<span>${esc(pendingAtt)}</span><button type="button" data-act="unatt" aria-label="Remove attachment">${ic('x', 'sm')}</button></span>` : ''}
      <label class="iconbtn att-btn" aria-label="Attach a file">${ic('clip')}<input type="file" class="sr" data-att></label><input class="in" aria-label="Message" placeholder="Write a message" autocomplete="off" enterkeyhint="send"><button class="sendbtn" type="submit" aria-label="Send">${ic('send')}</button></form>`;
}
function paintChat() {
  const p = $('#chatp'); if (!p) return;
  p.classList.toggle('open', chatOpen);
  p.setAttribute('aria-hidden', !chatOpen);
  p.inert = !chatOpen;
  if (!chatOpen) return;
  const x = `<button class="iconbtn" data-act="chatx" aria-label="Close chat">${ic('x')}</button>`;
  const key = role === 'w' ? 'priya' : chatT;
  /* reading a thread marks it read for this side */
  const uk = role === 'w' ? 'o' : key;
  if (key && S.unread[uk]) { S.unread[uk] = 0; S.msgs[key].forEach(m => { if (m.f !== (role === 'd' ? 'e' : 'o')) m.r = 1; }); persist(); paintFab(); }
  const was = $('.composer .in', p), keepVal = was?.value || '', hadFocus = !!was && document.activeElement === was;
  if (role === 'd' && !key) {
    const n = unreadN('d'), list = [...CTHREADS].sort((a, b) => (S.unread[b[0]] ? 1 : 0) - (S.unread[a[0]] ? 1 : 0));
    p.setAttribute('aria-label', 'Conversations');
    p.innerHTML = `<header class="chat-h"><div class="chat-who"><div><h2 class="chat-n">Conversations</h2><div class="chat-s">${n ? `${n} unread` : 'All caught up'}</div></div></div>${x}</header>
      <ul class="chat-list">${list.map(t => { const l = S.msgs[t[0]].at(-1), u = S.unread[t[0]]; return `<li><button class="cl ${u ? 'is-unread' : ''}" data-act="chatt" data-t="${t[0]}">${avatar({ ini: t[3], c: t[4] })}<span class="cl-m"><span class="cl-top"><b>${t[1]}</b><span class="cl-at">${esc(dayOf(l.at))}</span></span><span class="cl-sub">${esc(t[2])}</span><span class="cl-snip">${l.f === 'e' ? 'You: ' : ''}${esc(l.t)}</span></span>${u ? `<span class="count" aria-label="${u} unread">${u}</span>` : ''}</button></li>`; }).join('')}</ul>`;
    return;
  }
  const t = role === 'w' ? ['priya', 'Claire Hobbs', 'Your editor · usually replies within a day', EDITOR.ini, ''] : CTHREADS.find(z => z[0] === key);
  p.setAttribute('aria-label', 'Chat with ' + t[1]);
  p.innerHTML = `<header class="chat-h">${role === 'd' ? `<button class="iconbtn" data-act="chatt" data-t="" aria-label="All conversations">${ic('left')}</button>` : ''}<div class="chat-who">${avatar({ ini: t[3], c: t[4] }, 'ring')}<div><h2 class="chat-n">${esc(t[1])}</h2><div class="chat-s">${esc(t[2])}</div></div></div>${x}</header>${threadHTML(key)}`;
  const inp = $('.composer .in', p); if (inp) { inp.value = keepVal; if (hadFocus) inp.focus({ preventScroll: true }); }
  /* web fonts can land after the first paint and grow the log, so pin it to the newest message again */
  const log = $('.log', p), pin = () => { if (log) log.scrollTop = log.scrollHeight; };
  pin(); requestAnimationFrame(pin); document.fonts?.ready.then(pin);
}
function openChat(t) {
  if (t !== undefined) chatT = t;
  chatOpen = true; notesOpen = false; paintChrome();
  const f = $('#chatp .composer .in');
  if (f && !isPhone()) f.focus({ preventScroll: true }); else ($('#chatp .cl') || $('#chatp .chat-h .iconbtn'))?.focus();
}
function closeChat() {
  chatOpen = false; paintChrome(); $('#ov .fab')?.focus();
  if (/\/messages/.test(location.hash)) history.replaceState(null, '', `#/${role}/${role === 'w' ? 'home' : 'overview'}`);
}
A.chat = () => chatOpen ? closeChat() : openChat();
A.chatopen = el => openChat(el.dataset.t);
A.chatx = closeChat;
A.chatt = el => { chatT = el.dataset.t; paintChat(); ($('#chatp .composer .in') && !isPhone() ? $('#chatp .composer .in') : $('#chatp .chat-h .iconbtn, #chatp .cl'))?.focus(); };
A.unatt = () => { pendingAtt = ''; paintChat(); };
document.addEventListener('change', e => { if (e.target.matches('[data-att]') && e.target.files[0]) { pendingAtt = e.target.files[0].name; paintChat(); $('#chatp .composer .in')?.focus(); } });
FORMS.send = f => {
  const t = f.dataset.t, v = $('.in', f), txt = v.value.trim(); if (!txt && !pendingAtt) { v.focus(); return; }
  const me = role === 'd' ? 'e' : 'o';
  S.msgs[t].push({ f: me, t: txt || 'Sent an attachment', at: 'Just now', r: 0, ...(pendingAtt ? { att: pendingAtt } : {}) });
  pendingAtt = ''; v.value = ''; persist(); paintChat(); $('#chatp .composer .in')?.focus();
  setTimeout(() => { typing = t; paintChat(); }, 900);
  setTimeout(() => {
    typing = null; S.msgs[t].forEach(m => m.r = 1);
    S.msgs[t].push({ f: me === 'o' ? 'e' : 'o', t: me === 'o' ? 'Thanks Priya, got it. I will look today.' : 'Thanks Claire, on it.', at: 'Just now', r: 0 });
    const seen = chatOpen && (role === 'w' || chatT === t);
    if (!seen) S.unread[me === 'o' ? 'o' : t] = (S.unread[me === 'o' ? 'o' : t] || 0) + 1;
    persist(); paintChrome();
  }, 3200);
};

/* routes kept from v1: they open the panel over the home screen */
R['w/messages'] = () => { chatOpen = true; return R['w/home'](); };
R['d/messages'] = ([k]) => { chatOpen = true; chatT = CTHREADS.some(t => t[0] === k) ? k : ''; return R['d/overview'](); };

/* ---------- notifications ---------- */
const TONE = { check: 'ok', flag: 'warn', alert: 'warn', comment: 'cm', clock: 'time', wallet: 'pay', info: 'base' };
function paintNotes() {
  const p = $('#notes'); if (!p) return;
  p.classList.toggle('open', notesOpen); p.inert = !notesOpen; p.setAttribute('aria-hidden', !notesOpen);
  if (!notesOpen) return;
  const list = S.notes[role], n = notesN(role);
  p.innerHTML = `<header class="notes-h"><h2>Notifications</h2>${n ? `<button class="linkbtn" data-act="readall">Mark all read</button>` : `<span class="small muted">All read</span>`}</header>
    <ul class="notes-l">${list.map(x => `<li><a class="nt ${x.read ? '' : 'is-unread'}" href="${x.to}" data-act="note" data-id="${x.id}"><span class="nt-ic t-${TONE[x.ic] || 'base'}">${ic(x.ic, 'sm')}</span><span class="nt-m"><span class="nt-t">${esc(x.t)}</span><span class="nt-at">${esc(x.at)}</span></span>${x.read ? '' : '<span class="dot"><span class="sr">Unread</span></span>'}</a></li>`).join('') || `<li class="chat-empty"><p>Nothing yet. Approvals, comments and paydays land here.</p></li>`}</ul>`;
}
function openNotes() { notesOpen = true; paintChrome(); $('#notes .nt, #notes button')?.focus(); }
function closeNotes(refocus) { notesOpen = false; paintChrome(); if (refocus) $('.bell')?.focus(); }
A.bell = () => notesOpen ? closeNotes(true) : openNotes();
A.readall = () => { S.notes[role].forEach(x => x.read = 1); persist(); paintChrome(); $('#notes h2')?.setAttribute('tabindex', '-1'); $('#notes h2')?.focus(); };
A.note = el => { const x = S.notes[role].find(z => z.id === el.dataset.id); if (x) x.read = 1; persist(); closeNotes(); location.hash = el.getAttribute('href'); paintChrome(); };
/* outside click closes the popover; capture so it runs before the action handler */
document.addEventListener('click', e => { if (notesOpen && !e.target.closest('#notes, .bell')) closeNotes(); }, true);
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || $('dialog.sheet')) return;
  if (notesOpen) closeNotes(true); else if (chatOpen) closeChat();
});
