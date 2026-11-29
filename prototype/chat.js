/* Floating chat (one panel on every screen) and the notifications popover. Both live in #ov, outside #app, so they survive route changes and can animate. */
let chatOpen = false, chatT = '', notesOpen = false, role = null, typing = null, pendingAtt = '';
/* one conversation per outliner who has messages: [id, name, subtitle, initials, colour] */
const threads = () => OUTLINERS.filter(o => S.msgs[o.id]?.length).map(o => [o.id, o.name, contracted(o.id) ? (ALLBOOKS().filter(b => b.by === o.id && isOpen(b)).map(titleOf).join(' · ') || 'No active book') : STAGES[stageOf(o.id)], o.ini, o.c]);
/* notifications and unread counts are per outliner persona; 'd' is the desk */
const nk = r => r === 'd' ? 'd' : S.me;
const ouk = () => 'o_' + S.me;
const unreadN = r => r === 'w' ? (S.unread[ouk()] || 0) : threads().reduce((a, t) => a + (S.unread[t[0]] || 0), 0);
const notesN = r => (S.notes[nk(r)] || []).filter(n => !n.read).length;
const notify = (k, icon, t, to) => (S.notes[k] ||= []).unshift({ id: 'n' + Date.now() + Math.random().toString(36).slice(2, 6), ic: icon, t, at: 'Just now', to });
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
  paintFab(); placeFab(); paintChat(); paintNotes();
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
    ${asking(key) ? `<div class="qr" role="group" aria-label="Quick replies">${['Facebook', 'A friend', 'A writing platform', 'Other'].map(v => `<button type="button" class="qr-b" data-act="qr" data-v="${v}">${v}</button>`).join('')}</div>` : ''}
    <form class="composer dropzone" data-form="send" data-t="${key}">${pendingAtt ? `<span class="att-chip">${ic('clip', 'sm')}<span>${esc(pendingAtt)}</span><button type="button" data-act="unatt" aria-label="Remove attachment">${ic('x', 'sm')}</button></span>` : ''}
      <label class="iconbtn att-btn" aria-label="Attach a file">${ic('clip')}<input type="file" class="sr" data-att></label><input class="in" aria-label="Message" placeholder="Write a message" autocomplete="off" enterkeyhint="send"><button class="sendbtn" type="submit" aria-label="Send">${ic('send')}</button></form>`;
}
function paintChat() {
  const p = $('#chatp'); if (!p) return;
  p.classList.toggle('open', chatOpen);
  p.setAttribute('aria-hidden', !chatOpen);
  p.inert = !chatOpen;
  if (!chatOpen) return;
  const x = `<button class="iconbtn" data-act="chatx" aria-label="Close chat">${ic('x')}</button>`;
  const key = role === 'w' ? S.me : chatT;
  /* reading a thread marks it read for this side */
  const uk = role === 'w' ? ouk() : key;
  if (key && S.unread[uk]) { S.unread[uk] = 0; S.msgs[key].forEach(m => { if (m.f !== (role === 'd' ? 'e' : 'o')) m.r = 1; }); persist(); paintFab(); }
  const was = $('.composer .in', p), keepVal = was?.value || '', hadFocus = !!was && document.activeElement === was;
  if (role === 'd' && !key) {
    const n = unreadN('d'), list = threads().sort((a, b) => (S.unread[b[0]] ? 1 : 0) - (S.unread[a[0]] ? 1 : 0));
    p.setAttribute('aria-label', 'Conversations');
    p.innerHTML = `<header class="chat-h"><div class="chat-who"><div><h2 class="chat-n">Conversations</h2><div class="chat-s">${n ? `${n} unread` : 'All caught up'}</div></div></div>${x}</header>
      <ul class="chat-list">${list.map(t => { const l = S.msgs[t[0]].at(-1), u = S.unread[t[0]]; return `<li><button class="cl ${u ? 'is-unread' : ''}" data-act="chatt" data-t="${t[0]}">${avatar({ ini: t[3], c: t[4] })}<span class="cl-m"><span class="cl-top"><b>${t[1]}</b><span class="cl-at">${esc(dayOf(l.at))}</span></span><span class="cl-sub">${esc(t[2])}</span><span class="cl-snip">${l.f === 'e' ? 'You: ' : ''}${esc(l.t)}</span></span>${u ? `<span class="count" aria-label="${u} unread">${u}</span>` : ''}</button></li>`; }).join('')}</ul>`;
    return;
  }
  const t = role === 'w' ? [S.me, 'Claire Hobbs', 'Your editor · usually replies within a day', EDITOR.ini, ''] : threads().find(z => z[0] === key);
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
A.chat = () => { if (fabDragged) { fabDragged = false; return; } chatOpen ? closeChat() : openChat(); };
A.chatopen = el => openChat(el.dataset.t);
A.chatx = closeChat;
A.chatt = el => { chatT = el.dataset.t; paintChat(); ($('#chatp .composer .in') && !isPhone() ? $('#chatp .composer .in') : $('#chatp .chat-h .iconbtn, #chatp .cl'))?.focus(); };
A.unatt = () => { pendingAtt = ''; paintChat(); };
document.addEventListener('change', e => { if (e.target.matches('[data-att]') && e.target.files[0]) { pendingAtt = e.target.files[0].name; paintChat(); $('#chatp .composer .in')?.focus(); } });
const asking = key => role === 'w' && (S.msgs[key] || []).some(m => m.ask) && !S.people[key]?.heard;
A.qr = el => { const f = $('#chatp .composer'); $('.in', f).value = el.dataset.v === 'Other' ? '' : el.dataset.v; if (el.dataset.v === 'Other') { $('.in', f).placeholder = 'Tell Claire where you heard about us'; $('.in', f).focus(); return; } FORMS.send(f); };
FORMS.send = f => {
  const t = f.dataset.t, v = $('.in', f), txt = v.value.trim(); if (!txt && !pendingAtt) { v.focus(); return; }
  const me = role === 'd' ? 'e' : 'o', answered = asking(t) && txt;
  if (answered) (S.people[t] ||= {}).heard = txt;
  S.msgs[t].push({ f: me, t: txt || 'Sent an attachment', at: 'Just now', r: 0, ...(pendingAtt ? { att: pendingAtt } : {}) });
  pendingAtt = ''; v.value = ''; persist(); paintChat(); $('#chatp .composer .in')?.focus();
  setTimeout(() => { typing = t; paintChat(); }, 900);
  setTimeout(() => {
    typing = null; S.msgs[t].forEach(m => m.r = 1);
    S.msgs[t].push({ f: me === 'o' ? 'e' : 'o', t: me === 'o' ? (answered ? `Thanks, ${ME.name.split(' ')[0]}! Good to know. Your probation brief will be in My books soon; the bell lights up when it lands.` : `Thanks ${ME.name.split(' ')[0]}, got it. I will look today.`) : 'Thanks Claire, on it.', at: 'Just now', r: 0 });
    const seen = chatOpen && (role === 'w' || chatT === t);
    const uk2 = me === 'o' ? 'o_' + t : t; if (!seen) S.unread[uk2] = (S.unread[uk2] || 0) + 1;
    persist(); paintChrome();
  }, 3200);
};

/* routes kept from v1: they open the panel over the home screen */
R['w/messages'] = () => { chatOpen = true; return R['w/home'](); };
R['d/messages'] = ([k]) => { chatOpen = true; chatT = threads().some(t => t[0] === k) ? k : ''; return R['d/overview'](); };

/* ---------- notifications ---------- */
const TONE = { check: 'ok', flag: 'warn', alert: 'warn', comment: 'cm', clock: 'time', wallet: 'pay', info: 'base' };
function paintNotes() {
  const p = $('#notes'); if (!p) return;
  p.classList.toggle('open', notesOpen); p.inert = !notesOpen; p.setAttribute('aria-hidden', !notesOpen);
  if (!notesOpen) return;
  const list = S.notes[nk(role)] || [], n = notesN(role);
  p.innerHTML = `<header class="notes-h"><h2>Notifications</h2>${n ? `<button class="linkbtn" data-act="readall">Mark all read</button>` : `<span class="small muted">All read</span>`}</header>
    <ul class="notes-l">${list.map(x => `<li><a class="nt ${x.read ? '' : 'is-unread'}" href="${x.to}" data-act="note" data-id="${x.id}"><span class="nt-ic t-${TONE[x.ic] || 'base'}">${ic(x.ic, 'sm')}</span><span class="nt-m"><span class="nt-t">${esc(x.t)}</span><span class="nt-at">${esc(x.at)}</span></span>${x.read ? '' : '<span class="dot"><span class="sr">Unread</span></span>'}</a></li>`).join('') || `<li class="chat-empty"><p>Nothing yet. Approvals, comments and paydays land here.</p></li>`}</ul>`;
}
function openNotes() { notesOpen = true; paintChrome(); $('#notes .nt, #notes button')?.focus(); }
function closeNotes(refocus) { notesOpen = false; paintChrome(); if (refocus) $('.bell')?.focus(); }
A.bell = () => notesOpen ? closeNotes(true) : openNotes();
A.readall = () => { (S.notes[nk(role)] || []).forEach(x => x.read = 1); persist(); paintChrome(); $('#notes h2')?.setAttribute('tabindex', '-1'); $('#notes h2')?.focus(); };
A.note = el => { const x = (S.notes[nk(role)] || []).find(z => z.id === el.dataset.id); if (x) x.read = 1; persist(); closeNotes(); location.hash = el.getAttribute('href'); paintChrome(); };
/* outside click closes the popover; capture so it runs before the action handler */
document.addEventListener('click', e => { if (notesOpen && !e.target.closest('#notes, .bell')) closeNotes(); }, true);
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || $('dialog.sheet')) return;
  if (notesOpen) closeNotes(true); else if (chatOpen) closeChat();
});

/* ---------- draggable chat button: under 5px is a click, more is a drag; snaps to the nearest side, remembers where ---------- */
const FAB_KEY = 'dramreads_fab';
let fabPos = (() => { try { return JSON.parse(localStorage[FAB_KEY]) || null; } catch (e) { return null; } })();
let fabDragged = false;
const fabM = () => isPhone() ? 14 : 24;
/* the band the button may sit in: below the top bar, above the tab bar and any sticky action bar */
function fabBand(h) {
  const top = ($('.top')?.getBoundingClientRect().bottom || 0) + 12;
  let bottom = innerHeight - fabM();
  $$('.tabbar, .sticky-sub, .decide').forEach(e => { const r = e.getBoundingClientRect(); if (r.height && getComputedStyle(e).display !== 'none' && r.top > innerHeight / 2) bottom = Math.min(bottom, r.top - 12); });
  return [top, Math.max(top, bottom - h)];
}
function placeFab() {
  const f = $('#ov .fab'); if (!f) return;
  const left = fabPos?.side === 'l', p = $('#chatp');
  p?.classList.toggle('left', left);
  if (!fabPos) { f.style.cssText = ''; return; }
  const h = f.offsetHeight || 56, [lo, hi] = fabBand(h);
  const rail = $('.rail'), railR = rail && getComputedStyle(rail).display !== 'none' ? rail.getBoundingClientRect().right : 0; // on the left, sit beside the sidebar, never on it
  f.style.top = Math.min(hi, Math.max(lo, fabPos.y * innerHeight)) + 'px'; f.style.bottom = 'auto';
  f.style.left = left ? railR + fabM() + 'px' : 'auto'; f.style.right = left ? 'auto' : fabM() + 'px';
  if (p) p.style.left = left && !isPhone() ? railR + 24 + 'px' : '';
}
addEventListener('resize', placeFab);
document.addEventListener('pointerdown', e => {
  const f = e.target.closest?.('#ov .fab'); if (!f || e.button > 0) return;
  const r = f.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top, x0 = e.clientX, y0 = e.clientY;
  let moving = false;
  const move = ev => {
    if (!moving && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 5) return;
    if (!moving) { moving = true; f.classList.add('dragging'); }
    ev.preventDefault();
    f.style.left = Math.max(4, Math.min(innerWidth - r.width - 4, ev.clientX - dx)) + 'px'; f.style.right = 'auto';
    f.style.top = Math.max(4, Math.min(innerHeight - r.height - 4, ev.clientY - dy)) + 'px'; f.style.bottom = 'auto';
  };
  const up = () => {
    window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
    if (!moving) return;
    f.classList.remove('dragging'); fabDragged = true; setTimeout(() => { fabDragged = false; }, 400);
    const b = f.getBoundingClientRect();
    fabPos = { side: b.left + b.width / 2 < innerWidth / 2 ? 'l' : 'r', y: b.top / innerHeight };
    try { localStorage[FAB_KEY] = JSON.stringify(fabPos); } catch (x) { /* private mode: the position lasts for this page only */ }
    placeFab();
  };
  window.addEventListener('pointermove', move, { passive: false }); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
});
