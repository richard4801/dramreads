/* Outliner workspace screens + the shared manuscript component. */
const FORMS = {};
document.addEventListener('submit', e => { const f = e.target.closest('[data-form]'); if (f) { e.preventDefault(); FORMS[f.dataset.form](f, e); } });
const viewer = () => (location.hash.startsWith('#/d') ? 'e' : 'o');
const claimState = id => { const b = BRIEF(id); if (b.by === 'priya') return 'approved'; if (b.status !== 'open' && !S.claims[id]) return 'taken'; return S.claims[id] || 'none'; };
const wordsOf = bk => { let n = 0; for (const s of SEC) { if (s.id === 'chars') (S.chars[bk] || []).forEach(c => CF.forEach(([k]) => n += words(c[k]))); else (S.text[bk][s.id] || []).forEach(t => n += words(t)); } return n; };
const secCount = (bk, st) => SEC.filter(s => S.sec[bk][s.id] === st).length;
const bookStage = bk => { const n = secCount(bk, 'approved'); return bk === 'B' ? 'Chapter outlines · 9 of 18 approved' : `General outline · ${n} of ${SEC.length} sections approved`; };

/* ---------- sign in ---------- */
R['w/signin'] = (p, q) => {
  const mode = q.has('sent') ? 'sent' : q.has('reset') ? 'reset' : 'in';
  const body = {
    in: `<h1>Welcome back</h1><p>Sign in to see your briefs and outlines.</p>
      <form data-form="signin" novalidate><div class="field"><label for="em">Email</label><input class="in" id="em" name="email" type="email" autocomplete="email" placeholder="you@example.com"><div class="err" id="em-e" role="alert" hidden></div></div>
      <div class="field"><label for="pw">Password</label><input class="in" id="pw" name="pw" type="password" autocomplete="current-password"><div class="err" id="pw-e" role="alert" hidden></div></div>
      <button class="btn primary block" type="submit">Sign in</button></form>
      <p style="margin-top:20px"><a href="#/w/signin?reset">First time, or forgot your password?</a></p>`,
    reset: `<h1>Get a sign-in link</h1><p>Enter the email your editor invited. We will send a link that lets you create or reset your password.</p>
      <form data-form="reset" novalidate><div class="field"><label for="em">Email</label><input class="in" id="em" name="email" type="email" autocomplete="email" placeholder="you@example.com"><div class="err" id="em-e" role="alert" hidden></div></div>
      <button class="btn primary block" type="submit">Send me a link</button></form><p style="margin-top:20px"><a href="#/w/signin">Back to sign in</a></p>`,
    sent: `<h1>Check your inbox</h1><p>We sent a link to <b>${esc(q.get('sent') || 'your email')}</b>. It works for one hour.</p>
      <div class="note plain">${ic('info')}<div>This is a prototype, so no email is sent. Use the button below to open the link as if you had clicked it.</div></div>
      <a class="btn primary block" style="margin-top:20px" href="#/w/create">Open the link in the email</a><p style="margin-top:20px"><a href="#/w/signin?reset">Use a different email</a></p>`,
  }[mode];
  return { raw: `<main class="auth" id="main" tabindex="-1"><section class="auth-art"><a class="brand" href="#/start" style="padding:0"><img src="${MARK_REV}" alt=""><span class="wordmark">dram<b>reads</b></span></a><img class="wm" src="${MARK_LIGHT}" alt=""><div class="auth-books">${book3d(BRIEFS[1], 'back')}${book3d(BRIEFS[5])}</div><blockquote>Every long story starts with a good outline.<small>The outliner workspace</small></blockquote></section><section class="auth-form"><div class="auth-box"><a class="brand only-m" href="#/start" style="padding:0 0 28px"><img src="${MARK}" alt=""><span class="wordmark">dram<b>reads</b></span></a>${body}</div></section></main>` };
};
const showErr = (id, msg) => { const e = $('#' + id + '-e'); if (!e) return; e.hidden = !msg; e.innerHTML = msg ? ic('alert', 'sm') + esc(msg) : ''; const i = $('#' + id); if (i) i.setAttribute('aria-invalid', msg ? 'true' : 'false'); };
const okMail = v => /^\S+@\S+\.\S+$/.test(v);
FORMS.signin = f => {
  const em = f.email.value.trim(), pw = f.pw.value;
  showErr('em', !em ? 'Enter your email.' : !okMail(em) ? 'That email looks incomplete. Try name@example.com.' : '');
  showErr('pw', !pw ? 'Enter your password, or use the link below if you forgot it.' : '');
  if (okMail(em) && pw) location.hash = '#/w/home'; else $('[aria-invalid=true]', f)?.focus();
};
FORMS.reset = f => { const em = f.email.value.trim(); showErr('em', !okMail(em) ? 'Enter the email your editor invited.' : ''); if (okMail(em)) location.hash = '#/w/signin?sent=' + encodeURIComponent(em); else f.email.focus(); };
const PWRULES = [['At least 10 characters', v => v.length >= 10], ['A number', v => /\d/.test(v)], ['A letter', v => /[a-z]/i.test(v)]];
R['w/create'] = () => ({ raw: `<main class="auth" id="main" tabindex="-1"><section class="auth-art"><a class="brand" href="#/start" style="padding:0"><img src="${MARK_REV}" alt=""><span class="wordmark">dram<b>reads</b></span></a><img class="wm" src="${MARK_LIGHT}" alt=""><div class="auth-books">${book3d(BRIEFS[1], 'back')}${book3d(BRIEFS[5])}</div><blockquote>Welcome to the team.<small>Your editor Claire invited you</small></blockquote></section>
  <section class="auth-form"><div class="auth-box"><a class="brand only-m" href="#/start" style="padding:0 0 28px"><img src="${MARK}" alt=""><span class="wordmark">dram<b>reads</b></span></a><h1>Create your password</h1><p>You will use it with ${esc(ME.email)} every time you sign in.</p>
  <form data-form="create" novalidate><div class="field"><label for="np">New password</label><input class="in" id="np" name="np" type="password" autocomplete="new-password" data-pw><ul class="rules" aria-live="polite">${PWRULES.map(r => `<li>${r[0]}</li>`).join('')}</ul></div>
  <div class="field"><label for="cp">Confirm password</label><input class="in" id="cp" name="cp" type="password" autocomplete="new-password" data-pw><div class="err" id="cp-e" role="alert" hidden></div></div>
  <button class="btn primary block" type="submit" id="cbtn" disabled>Save password and sign in</button></form></div></section></main>` });
document.addEventListener('input', e => {
  if (e.target.matches('[data-pw]')) { const f = e.target.form, v = f.np.value; $$('.rules li', f).forEach((li, i) => li.classList.toggle('ok', PWRULES[i][1](v))); f.querySelector('#cbtn').disabled = !PWRULES.every(r => r[1](v)); showErr('cp', ''); }
});
FORMS.create = f => { if (f.np.value !== f.cp.value) { showErr('cp', 'The two passwords do not match yet.'); f.cp.focus(); return; } toast('Password saved. Welcome, Priya.'); location.hash = '#/w/home'; };

/* ---------- home ---------- */
function slide(b, i, n) {
  const st = claimState(b.id);
  const act = st === 'none' ? `<button class="btn primary" data-act="request" data-id="${b.id}">Request this brief</button>` : st === 'requested' ? `<span class="btn done" role="status">${ic('clock', 'sm')} Requested · waiting for an editor</span>` : st === 'approved' ? `<a class="btn primary" href="#/w/brief/${b.id}">Open your brief</a>` : '';
  return `<section class="slide p${b.pal} ${i ? '' : 'on'}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${n}: ${esc(b.t)}"><i class="slide-art" aria-hidden="true"></i>
    <div class="slide-copy"><p class="slide-t">${esc(b.t)}</p><h2>${esc(b.theme)}</h2><div class="tags">${b.tropes.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
    <div class="meta"><span>${ic('users', 'sm')}${b.lead}</span><span>${ic('list', 'sm')}${b.len} chapters</span></div>
    <div class="acts">${act}<a class="btn ghost" href="#/w/brief/${b.id}">See details</a></div></div>
    <div class="slide-book">${book3d(b)}</div></section>`;
}
const progress = bk => bk === 'B' ? 50 : Math.round(secCount(bk, 'approved') / SEC.length * 100);
R['w/home'] = () => {
  const open = S.briefs.filter(b => b.status === 'open');
  const approvedNew = S.briefs.filter(b => S.claims[b.id] === 'approved' && !BOOKS[b.id]);
  const book = (bk, link) => `<a class="book-row" href="${link}">${cover({ t: bk.title, pal: bk.pal }, 'xs')}<div class="br-m"><div class="br-t">${esc(bk.title)}</div><div class="stage">${bookStage(bk.id)}</div><div class="bar" aria-hidden="true"><i style="width:${progress(bk.id)}%"></i></div></div><div class="br-due"><div class="small muted">Due ${dateLabel(bk.due)}</div>${countdown(bk.due)}</div></a>`;
  const n = unreadN('w'), last = S.msgs.priya.filter(m => m.f === 'e').at(-1);
  return { nav: 'home', crumb: 'Home', top: `<a class="btn sm quiet hide-m" href="#/d/overview">Editor desk</a>`, wide: true, body: `
  <div class="phead"><div><h1>Good morning, Priya</h1><p>Sunday, 29 November. Two books on the go, one outline waiting on you.</p></div></div>
  ${open.length ? `<section class="car" aria-roledescription="carousel" aria-label="Open briefs"><div class="car-track" tabindex="0" aria-label="Open briefs. Use the arrow keys to move.">${open.map((b, i) => slide(b, i, open.length)).join('')}</div>
    <div class="car-nav"><span class="car-n" aria-hidden="true"><b>1</b> of ${open.length} open briefs</span><div class="dots">${open.map((b, i) => `<button data-act="dot" data-i="${i}" aria-label="Go to brief ${i + 1}" ${i ? '' : 'aria-current="true"'}></button>`).join('')}</div><button class="arrow" data-act="car" data-d="-1" aria-label="Previous brief">${ic('left')}</button><button class="arrow" data-act="car" data-d="1" aria-label="Next brief">${ic('right')}</button></div></section>`
    : `<div class="empty paper"><img src="${MARK}" alt=""><div class="title-d">No open briefs right now</div><p>Editors post new briefs every week. The bell lights up when one lands.</p></div>`}
  <div class="home-grid"><section aria-labelledby="yb"><div class="sec-h"><h2 class="h2" id="yb">Your books</h2></div>
    <div class="paper ledger">${Object.values(BOOKS).map(k => book(k, k.id === 'B' ? '#/w/chapters/B' : '#/w/outline/' + k.id)).join('')}
    ${approvedNew.map(b => `<a class="book-row" href="#/w/brief/${b.id}">${cover(b, 'xs')}<div class="br-m"><div class="br-t">${esc(b.t)}</div><div class="stage">Brief unlocked · ${b.days} days from today</div></div><div class="br-due">${chip('approved', 'Unlocked')}</div></a>`).join('')}</div>
    </section>
    <aside class="home-side"><div class="paper fig-card"><div class="sec-h"><h2 class="h2">Next payday</h2><a href="#/w/pay">Pay</a></div><div class="figure">${fig(35, 'money')}</div><p class="small muted">14 approved chapter outlines in November. Paid between 25 and 30 December.</p></div>
    <button class="paper from" data-act="chatopen">${avatar({ ini: EDITOR.ini }, 'ring')}<span class="from-m"><span class="from-n">${n ? `${n} new from Claire` : 'Claire, your editor'}</span><span class="from-t">${esc(last ? last.t : 'Say hello')}</span></span>${n ? `<span class="count" aria-hidden="true">${n}</span>` : ic('right', 'sm')}</button></aside></div>`,
    after: initCarousel };
};
/* one step = distance between two slides, so it works with full-width slides and with phone cards that peek */
const carStep = t => { const s = $$('.slide', t); return s.length > 1 ? s[1].offsetLeft - s[0].offsetLeft : t.clientWidth; };
const carIdx = t => Math.round(t.scrollLeft / carStep(t));
function initCarousel() {
  const t = $('.car-track'); if (!t) return;
  const dots = $$('.dots button'), slides = $$('.slide', t);
  let last = 0;
  t.addEventListener('scroll', () => {
    const i = Math.min(slides.length - 1, carIdx(t)); if (i === last) return; last = i;
    dots.forEach((d, k) => k === i ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'));
    slides.forEach((s, k) => s.classList.toggle('on', k === i));
    const c = $('.car-n b'); if (c) c.textContent = i + 1;
  }, { passive: true });
  t.addEventListener('keydown', e => { if (e.key === 'ArrowRight') A.car({ dataset: { d: 1 } }); if (e.key === 'ArrowLeft') A.car({ dataset: { d: -1 } }); });
}
A.car = el => { const t = $('.car-track'), n = $$('.slide', t).length, i = Math.min(n - 1, Math.max(0, carIdx(t) + Number(el.dataset.d))); t.scrollTo({ left: i * carStep(t) }); };
A.dot = el => { const t = $('.car-track'); t.scrollTo({ left: el.dataset.i * carStep(t) }); };

/* ---------- request flow ---------- */
const CLAUSE = 'I will keep this brief, its premise and every outline I write for it confidential. I will not share, copy, post or paste it into any public tool, and dramreads may withdraw my access at any time.';
A.request = el => {
  const b = BRIEF(el.dataset.id);
  const d = sheet(`<h2>Request this brief</h2><p class="lede">${esc(b.t)}. An editor reviews every request and picks who writes each book. You will see the full premise only once you are approved.</p>
    <label class="check"><input type="checkbox" id="clause" data-act="clause"><span><b>Confidentiality</b><br>${CLAUSE}</span></label>`,
    { foot: `<button class="btn" data-act="close">Not now</button><button class="btn primary" id="send-req" data-act="sendreq" data-id="${b.id}" disabled>Send request</button>` });
};
document.addEventListener('change', e => { if (e.target.id === 'clause') $('#send-req').disabled = !e.target.checked; });
A.sendreq = el => {
  const id = el.dataset.id; S.claims[id] = 'requested'; delete S.declined[id];
  if (!S.reqs.some(r => r.brief === id && r.by === 'priya')) { S.reqs.unshift({ id: 'rq' + id, brief: id, by: 'priya', at: 'Today' }); notify('d', 'users', `Priya Nair requested ${BRIEF(id).t}`, '#/d/briefs?tab=claims'); }
  closeSheet(); rerender(); toast('Request sent. An editor will review it.');
};
A.withdraw = el => { const id = el.dataset.id; delete S.claims[id]; S.reqs = S.reqs.filter(r => !(r.brief === id && r.by === 'priya')); rerender(); toast('Request withdrawn'); };

/* ---------- brief detail ---------- */
const wmURL = () => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="210"><text transform="rotate(-24 200 105)" x="200" y="105" text-anchor="middle" font-family="Onest,Arial,sans-serif" font-size="14" font-weight="600" fill="#2B1E1C" fill-opacity=".085">${ME.name} · ${ME.email}</text></svg>`);
R['w/brief'] = ([id]) => {
  const b = BRIEF(id); if (!b) return { nav: 'home', crumb: 'Brief', body: '<div class="empty"><div class="title-d">Brief not found</div></div>' };
  const st = claimState(id), bkId = b.book || (BOOKS[id] && id);
  const facts = `<div class="facts"><div><b>${b.lead}</b><span>Lead</span></div><div><b>${b.len}</b><span>Chapters</span></div>${st === 'approved' ? `<div><b>${bkId ? dateLabel(BOOKS[bkId].due) : b.days + ' days'}</b><span>${bkId ? 'Deadline · ' + daysLeft(BOOKS[bkId].due) + ' days left' : 'Deadline from approval'}</span></div>` : ''}</div>`;
  /* locked: the premise is a real sheet whose redacted lines fade into a walnut lock bar (the public site's locked chapter) */
  const bar = { none: [ic('lock'), '<b>The premise and creative-freedom questions are sealed.</b> They unlock when an editor approves you.', `<button class="btn primary" data-act="request" data-id="${id}">Request this brief</button>`],
    requested: [ic('clock'), '<b>Requested · waiting for an editor</b> The bell lights up as soon as they decide.', `<button class="btn ghost" data-act="withdraw" data-id="${id}">Withdraw request</button>`],
    declined: [ic('info'), '<b>Not this time.</b> An editor picked another outliner. New briefs land every week.', `<a class="btn ghost" href="#/w/home">See open briefs</a>`],
    taken: [ic('info'), '<b>This brief has been claimed.</b> Watch the home carousel for new ones.', `<a class="btn ghost" href="#/w/home">See open briefs</a>`] }[st];
  const lines = [96, 99, 92, 97, 64, 0, 40, 94, 88];
  const sealed = bar ? `<div class="locked-page"><div class="lp-head"><h2 class="h2">The premise</h2>${chip('locked', st === 'requested' ? 'Requested' : 'Sealed')}</div>
    <div class="lp-lines" aria-hidden="true">${lines.map(w => w ? `<i style="width:${w}%"></i>` : '<b></b>').join('')}</div>
    <div class="lockbar" role="status">${bar[0]}<p>${bar[1]}</p>${bar[2]}</div></div>` : '';
  const full = st === 'approved' ? `<div class="note" style="margin-bottom:20px">${ic('shield')}<div>Confidential. This copy is watermarked with your name and email.</div></div>
    <article class="brief-page"><div class="wm-layer" style="background-image:url('${wmURL()}')" aria-hidden="true"></div>
    <h2 class="h2">The premise</h2><p class="premise">${esc(b.premise)}</p>
    <h2 class="h2">Creative freedom</h2><p class="muted small">Questions this brief leaves to you.</p><ol class="qlist">${(b.free.length ? b.free : ['Open to your interpretation. Talk it through with your editor.']).map(q => `<li>${esc(q)}</li>`).join('')}</ol>
    ${b.trends.length ? `<h2 class="h2" style="margin-top:36px">Trends to lean into</h2><ul class="qlist">${b.trends.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
    <div class="page-acts">${bkId ? `<a class="btn primary" href="#/w/${bkId === 'B' ? 'chapters/B' : 'outline/' + bkId}">Open ${bkId === 'B' ? 'chapter outlines' : 'general outline'}</a>` : `<button class="btn primary" data-act="startoutline" data-id="${id}">Start the general outline</button>`}<button class="btn" data-act="chatopen">${ic('chat', 'sm')} Ask Claire</button></div></article>` : '';
  return { nav: b.by === 'priya' ? 'brief' : 'home', crumb: 'Brief', back: '#/w/home', body: `<div class="brief-hero"><div class="brief-stage">${book3d(b)}</div><div class="brief-body">
    <h1 class="brief-title">${esc(b.t)}</h1><p class="brief-theme">${esc(b.theme)}</p>
    <div class="tags">${b.tropes.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>${facts}
    ${sealed}${full}</div></div>` };
};

/* ---------- manuscript (shared by outline editor and desk review) ---------- */
function paraHtml(bk, sec, i, text, mode) {
  const cs = S.comments.filter(c => c.book === bk && c.sec === sec && c.p === i).map(c => { let s = text.slice(c.s, c.e) === c.quote ? c.s : text.indexOf(c.quote); return { c, s, e: s + c.quote.length }; }).filter(x => x.s >= 0).sort((a, b) => a.s - b.s);
  let out = '', pos = 0;
  for (const { c, s, e } of cs) { if (s < pos) continue; out += esc(text.slice(pos, s)) + `<mark class="cm ${c.resolved ? 'resolved' : ''}" data-act="cm" data-id="${c.id}" tabindex="0" role="button" aria-label="Comment from ${esc(c.thread[0].by)}">${esc(text.slice(s, e))}</mark>`; pos = e; }
  return out + esc(text.slice(pos));
}
function charCard(bk, i, c, edit) {
  const d = edit ? '' : 'disabled';
  return `<div class="char"><div class="char-top"><input class="cn" value="${esc(c.name)}" placeholder="Character name" aria-label="Name" data-ci="${i}" data-f="name" ${d}><select class="role" aria-label="Role" data-ci="${i}" data-f="role" ${d}>${ROLES.map(r => `<option ${r === c.role ? 'selected' : ''}>${r}</option>`).join('')}</select>${edit ? `<button class="iconbtn rm" data-act="rmchar" data-i="${i}" aria-label="Remove ${esc(c.name || 'character')}">${ic('trash')}</button>` : ''}</div>
  <div class="cf"><span>Age</span><input value="${esc(c.age)}" data-ci="${i}" data-f="age" aria-label="Age" ${d}></div>
  ${CF.map(([k, l]) => `<div class="cf"><span>${l}</span><textarea rows="1" data-ci="${i}" data-f="${k}" aria-label="${l}" placeholder="${edit ? 'Add a line or two' : ''}" ${d}>${esc(c[k])}</textarea></div>`).join('')}
</div>`;
}
function msec(bk, sec, mode) {
  const st = S.sec[bk][sec.id], edit = mode === 'edit' && (st === 'draft' || st === 'changes');
  const note = S.secNote[bk]?.[sec.id];
  const ce = edit ? 'contenteditable="plaintext-only"' : 'contenteditable="false"';
  let body;
  if (sec.id === 'chars') body = `<div class="chars">${(S.chars[bk] || []).map((c, i) => charCard(bk, i, c, edit)).join('') || '<p class="muted">No characters yet.</p>'}${edit ? `<button class="btn addbtn" data-act="addchar">${ic('plus', 'sm')} Add a character</button>` : ''}</div>`;
  else { const ps = S.text[bk][sec.id] || []; body = (ps.length ? ps : ['']).map((t, i) => `<div class="para ${sec.id === 'title' ? 'title-in' : ''} ph" ${ce} data-bk="${bk}" data-sec="${sec.id}" data-p="${i}" data-ph="${sec.id === 'title' ? 'Working title' : 'Start writing here'}" role="textbox" aria-multiline="true" aria-label="${sec.n}, paragraph ${i + 1}">${paraHtml(bk, sec.id, i, t, mode)}</div>`).join('') + (edit && sec.plot ? `<button class="btn sm quiet" data-act="addpara" data-sec="${sec.id}">${ic('plus', 'sm')} Add a paragraph</button>` : ''); }
  const lock = mode === 'edit' && !edit ? `<p class="locked-note">${ic('lock', 'sm')} ${st === 'approved' ? 'Approved and locked. Message your editor if you need to reopen it.' : 'With your editor. It reopens for you if they request changes.'}</p>` : '';
  const dec = mode === 'review' ? reviewControls(bk, sec.id, st) : '';
  return `<section class="msec" id="s-${sec.id}" data-sec="${sec.id}" aria-labelledby="h-${sec.id}"><div class="msec-h"><div><h2 id="h-${sec.id}">${sec.n}</h2>${SUB[sec.id] ? `<div class="sub">${SUB[sec.id]}</div>` : ''}</div>${chip(st)}</div>
    ${st === 'changes' && note ? `<div class="changes-note">${ic('flag', 'sm')}<div><b>Claire asks:</b> ${esc(note)}</div></div>` : ''}${lock}${body}${dec}</section>`;
}
const manuscript = (bk, mode) => `<article class="sheet-page" aria-label="General outline: ${esc(BOOKS[bk].title)}">${SEC.map(s => msec(bk, s, mode)).join('')}${mode === 'edit' ? `<div class="pager"><button class="btn" data-act="step" data-d="-1">${ic('left', 'sm')} Previous</button><button class="btn primary" data-act="step" data-d="1">Next ${ic('right', 'sm')}</button></div>` : ''}</article>`;
function threadHtml(c, ro) {
  return `<div class="thread ${c.resolved ? 'res' : ''}" id="t-${c.id}"><q>${esc(c.quote)}</q>${c.thread.map(m => `<div><span class="who">${esc(m.by)}</span> <span class="tiny muted">${esc(m.at)}</span><p>${esc(m.t)}</p></div>`).join('')}
    ${c.resolved ? '<div class="tiny muted">Resolved</div>' : `<form data-form="reply" data-id="${c.id}" style="display:flex;gap:8px;margin-top:8px"><input class="in" style="min-height:38px;padding:6px 12px" aria-label="Reply" placeholder="Reply"><button class="btn sm" type="submit">Reply</button></form><div class="acts"><button data-act="resolve" data-id="${c.id}">Mark resolved</button></div>`}</div>`;
}
FORMS.reply = f => { const v = $('input', f).value.trim(); if (!v) return; const c = S.comments.find(x => x.id === f.dataset.id); const me = viewer() === 'e'; c.thread.push({ by: me ? EDITOR.name : ME.name, role: viewer(), t: v, at: 'Just now' }); rerender(); };
A.resolve = el => { S.comments.find(c => c.id === el.dataset.id).resolved = true; rerender(); toast('Comment resolved'); };
A.cm = el => { const t = $('#t-' + el.dataset.id); if (!t) return; if (isPhone() || innerWidth <= 1100) { const c = S.comments.find(x => x.id === el.dataset.id); sheet(`<h2>Comment</h2>${threadHtml(c)}`); return; } t.scrollIntoView({ block: 'center' }); t.classList.add('flash'); el.classList.add('flash'); setTimeout(() => { t.classList.remove('flash'); el.classList.remove('flash'); }, 1400); };
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('mark.cm')) { e.preventDefault(); e.target.click(); } });
const threadsPanel = bk => { const cs = S.comments.filter(c => c.book === bk); return cs.length ? cs.map(c => threadHtml(c)).join('') : '<p class="muted small">No comments yet. When your editor highlights a passage, the conversation shows up here.</p>'; };
const briefPanel = bk => { const b = BRIEF(BOOKS[bk].brief), n = wordsOf(bk); return `<h3>Brief</h3><div class="facts" style="margin:0 0 16px;gap:28px"><div><b>${dateLabel(BOOKS[bk].due)}</b><span>${daysLeft(BOOKS[bk].due)} days left</span></div><div><b class="wc">${n.toLocaleString()}</b><span>of ${b.min.toLocaleString()} words</span></div></div><div class="bar" role="progressbar" aria-valuenow="${Math.min(100, Math.round(n / b.min * 100))}" aria-valuemin="0" aria-valuemax="100" aria-label="Word count progress"><i class="wcbar" style="width:${Math.min(100, n / b.min * 100)}%"></i></div>
  <h3 style="margin-top:24px">Creative freedom</h3><ol class="qlist" style="margin:0">${b.free.map(q => `<li class="small">${esc(q)}</li>`).join('')}</ol>`; };

/* ---------- general outline editor ---------- */
let cur = 0, curBk = 'A';
R['w/outline'] = ([bk = 'A']) => {
  if (!BOOKS[bk]) bk = 'A'; curBk = bk;
  const secs = S.sec[bk], ready = SEC.filter(s => ['draft', 'changes'].includes(secs[s.id])).length;
  if (!cur || cur >= SEC.length) cur = Math.max(0, SEC.findIndex(s => secs[s.id] === 'changes'));
  return { nav: 'outline', crumb: BOOKS[bk].title, back: '#/w/home', wide: true, dock: 'submit', top: `<div class="autosave" role="status" aria-live="polite"><i></i><span>Saved</span></div><button class="btn sm narrow-only" data-act="panel" data-bk="${bk}" aria-label="Brief and comments">${ic('info', 'sm')}<span class="hide-m">Brief and comments</span><span class="only-m">Brief</span></button><button class="btn primary sm hide-m" data-act="submit" data-bk="${bk}" ${ready ? '' : 'disabled'}>Submit for review</button>`,
    body: `<div class="phead"><div><h1>General outline</h1><p>${esc(BOOKS[bk].title)}. ${secCount(bk, 'approved')} of ${SEC.length} sections approved.</p></div></div>
    <nav class="stepper" aria-label="Sections">${SEC.map((s, i) => `<button data-act="goto" data-i="${i}" ${i === cur ? 'aria-current="true"' : ''}><span class="d ${secs[s.id]}"></span>${s.n}<span class="sr">, ${STATUS[secs[s.id]]}</span></button>`).join('')}</nav>
    <div class="sticky-sub only-m"><button class="btn primary block" data-act="submit" data-bk="${bk}" ${ready ? '' : 'disabled'}>Submit for review</button></div><div class="ed"><div>${manuscript(bk, 'edit')}</div><aside class="side" aria-label="Brief and comments"><section>${briefPanel(bk)}</section><section><h3>Comments <span class="tiny muted">${S.comments.filter(c => c.book === bk && !c.resolved).length} open</span></h3>${threadsPanel(bk)}</section></aside></div>`,
    after: () => { applyCur(); } };
};
const applyCur = () => { if (!$('.sheet-page .pager')) return; $$('.msec').forEach((m, i) => m.classList.toggle('off', isPhone() && i !== cur)); $$('.stepper button').forEach((b, i) => b.toggleAttribute('aria-current', i === cur)); const p = $('.pager'); if (p) { $$('.btn', p)[0].hidden = cur === 0; const n = $$('.btn', p)[1]; n.innerHTML = cur === SEC.length - 1 ? 'Review and submit' : `Next ${ic('right', 'sm')}`; n.dataset.act = cur === SEC.length - 1 ? 'submit' : 'step'; n.dataset.bk = curBk; } };
matchMedia('(max-width:760px)').addEventListener('change', applyCur);
A.goto = el => { cur = Number(el.dataset.i); applyCur(); if (isPhone()) scrollTo({ top: 0 }); else $('#s-' + SEC[cur].id).scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
A.step = el => { cur = Math.min(SEC.length - 1, Math.max(0, cur + Number(el.dataset.d))); applyCur(); scrollTo({ top: 0 }); };
A.panel = el => sheet(`<h2>Brief and comments</h2><div class="side" style="position:static;display:block"><section>${briefPanel(el.dataset.bk)}</section><section><h3>Comments</h3>${threadsPanel(el.dataset.bk)}</section></div>`);
document.addEventListener('input', e => {
  const t = e.target, p = t.closest?.('.para[data-bk]');
  if (p) { S.text[p.dataset.bk][p.dataset.sec][p.dataset.p] = p.innerText.replace(/\n$/, ''); touch(); updWc(p.dataset.bk); }
  else if (t.dataset?.ci !== undefined) { const bk = curBk; S.chars[bk][t.dataset.ci][t.dataset.f] = t.value; touch(); updWc(bk); }
});
function updWc(bk) { const n = wordsOf(bk), min = BRIEF(BOOKS[bk].brief).min; $$('.wc').forEach(e => e.textContent = n.toLocaleString()); $$('.wcbar').forEach(e => e.style.width = Math.min(100, n / min * 100) + '%'); }
A.addpara = el => { S.text[curBk][el.dataset.sec].push(''); persist(); render(); const ps = $$(`#s-${el.dataset.sec} .para`); ps.at(-1).focus(); };
A.addchar = () => { S.chars[curBk].push({ name: '', role: 'Side character', age: '', appearance: '', personality: '', wound: '', arc: '', rel: '' }); persist(); render(); const n = $$('.char .cn').at(-1); n.scrollIntoView({ block: 'center' }); n.focus(); };
A.rmchar = el => { const c = S.chars[curBk][el.dataset.i]; sheet(`<h2>Remove ${esc(c.name || 'this character')}?</h2><p class="lede">The card and everything written on it is deleted from your outline. This cannot be undone.</p>`, { foot: `<button class="btn" data-act="close">Keep character</button><button class="btn primary" data-act="rmok" data-i="${el.dataset.i}">Remove</button>` }); };
A.rmok = el => { S.chars[curBk].splice(el.dataset.i, 1); closeSheet(); rerender(); toast('Character removed'); };
A.submit = el => {
  const bk = el.dataset.bk || 'A', ready = SEC.filter(s => ['draft', 'changes'].includes(S.sec[bk][s.id])), min = BRIEF(BOOKS[bk].brief).min, n = wordsOf(bk);
  const empty = ready.filter(s => s.id === 'chars' ? !(S.chars[bk] || []).length : !(S.text[bk][s.id] || []).some(t => t.trim()));
  sheet(`<h2>Submit for review</h2><p class="lede">Your editor is notified and these sections lock until they respond.</p>
    ${ready.map(s => `<div class="sumline"><span>${s.n}</span>${chip(S.sec[bk][s.id])}</div>`).join('')}
    ${n < min ? `<div class="note" style="margin-top:18px">${ic('alert')}<div>The brief asks for about ${min.toLocaleString()} words and you have ${n.toLocaleString()}. You can still submit, but expect questions.</div></div>` : ''}
    ${empty.length ? `<div class="note" style="margin-top:12px">${ic('alert')}<div>${empty.map(s => s.n).join(', ')} ${empty.length > 1 ? 'are' : 'is'} empty.</div></div>` : ''}`,
    { foot: `<button class="btn" data-act="close">Keep editing</button><button class="btn primary" data-act="submitok" data-bk="${bk}">Submit ${ready.length} section${ready.length > 1 ? 's' : ''}</button>` });
};
A.submitok = el => { const bk = el.dataset.bk; SEC.forEach(s => { if (['draft', 'changes'].includes(S.sec[bk][s.id])) S.sec[bk][s.id] = 'submitted'; }); notify('d', 'pen', `Priya Nair submitted ${BOOKS[bk].title} for review`, '#/d/review/' + bk); closeSheet(); rerender(); toast('Submitted. Claire has been notified.'); };

/* ---------- chapter outlines ---------- */
const CHAPS = [['The Clause in Paragraph Nine', 'Gia drafts the contract and slides it across Dante Moretti\'s table. He reads one line, then asks who wrote it.'], ['Ninety Days', 'The terms are set. Dante insists on a witness; Gia insists on separate rooms.'], ['A Very Small Wedding', 'Eleven guests, one priest and the uncle who does not clap.'], ['The Estate on the Lake', 'Gia unpacks into a bedroom with a lock on the wrong side.'], ['House Rules', 'Dante\'s mother explains what the family expects from a wife, contract or not.'], ['Quiet Money', 'A night at the club downstairs. Gia sees how the family really does business.'], ['What the Cook Knows', 'Gia befriends the one person who has been listening for twenty years.'], ['The First Lie', 'Dante covers for her in front of the uncle. It costs him something.'], ['Fine Print', 'Gia finds the page she did not write.'], ['The Elevator', 'A confrontation. Gia is left alone with the consequences of her own clause.'], ['Nico Calls', 'Gia\'s brother phones from custody with news that changes the price.'], ['Dead Letter', 'A leaked draft of the contract reaches the uncle.'], ['The Uncle\'s Offer', 'Enzo offers Gia a way out, for a price she can calculate.'], ['Hostile Witness', 'Gia is called to testify in a case she wrote the contract for.'], ['Seventy-One Days', 'Nineteen days remain and neither lead mentions the clause.'], ['', ''], ['', ''], ['', '']];
const chapOf = (bk, n) => { S.chapText[bk] ||= {}; const c = S.chapText[bk]; if (!c[n]) { const [t, s] = CHAPS[n - 1]; c[n] = { t, sum: s, beats: s ? ['Open on the consequence of the previous chapter', 'Escalate the central conflict between the leads', 'Close on a turn the reader will want to chase'] : [] }; } return c[n]; };
const chStatus = { approved: 'approved', changes: 'changes', submitted: 'submitted', draft: 'draft', empty: 'draft', editreq: 'submitted' };
const chLabel = s => s === 'empty' ? 'Not started' : s === 'editreq' ? 'Edit requested' : STATUS[s];
R['w/chapters'] = ([bk = 'B']) => {
  if (bk === 'A' || S.sec[bk].ending !== 'approved' || S.sec[bk].chars !== 'approved') {
    const n = secCount('A', 'approved');
    return { nav: 'chapters', crumb: 'Chapter outlines', body: `<div class="phead"><div><h1>Chapter outlines</h1></div></div><div class="empty">${ic('lock', 'lg')}<div class="title-d">Not open yet</div><p>Chapter outlines unlock when your general outline is approved. ${n} of ${SEC.length} sections are approved so far.</p><a class="btn primary" style="margin-top:20px" href="#/w/outline/A">Back to the general outline</a></div>` };
  }
  const list = S.chap[bk], drafts = list.filter(c => c.status === 'draft');
  return { nav: 'chapters', crumb: 'Chapter outlines', body: `<div class="phead"><div><h1>Chapter outlines</h1><p>${esc(BOOKS[bk].title)}. ${list.filter(c => c.status === 'approved').length} of ${BRIEF('mafia').len} approved. Submit in batches of up to five.</p></div><div class="acts"><button class="btn primary" data-act="batch" ${drafts.length ? '' : 'disabled'}>Submit a batch</button></div></div>
  <div class="rows">${list.map(c => { const ch = chapOf(bk, c.n); return `<a class="row ch-row ${c.status === 'approved' ? 'locked' : ''}" href="#/w/chapter/${bk}/${c.n}"><span class="num">${c.n}</span><div class="rmain"><div class="rt">${esc(ch.t || 'Untitled chapter')}</div><div class="rs">${ch.beats.length ? ch.beats.length + ' beats' : 'No outline yet'}${c.status === 'changes' ? ' · see editor note' : ''}</div></div><div class="rend">${c.status === 'approved' ? ic('lock', 'sm') : ''}${chip(chStatus[c.status], chLabel(c.status))}</div></a>`; }).join('')}</div>` };
};
A.batch = () => { const d = S.chap.B.filter(c => c.status === 'draft'); sheet(`<h2>Submit a batch</h2><p class="lede">Pick the chapter outlines to send for review. Approved chapters lock and count toward your pay.</p>${d.map(c => `<label class="pick"><input type="checkbox" value="${c.n}" checked data-batch><span><b>Chapter ${c.n}</b> · ${esc(chapOf('B', c.n).t)}</span></label>`).join('')}`, { foot: `<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="batchok">Submit chosen chapters</button>` }); };
A.batchok = () => { const ns = $$('[data-batch]:checked').map(i => Number(i.value)); if (!ns.length) { toast('Pick at least one chapter'); return; } S.chap.B.forEach(c => { if (ns.includes(c.n)) c.status = 'submitted'; }); notify('d', 'list', `Priya Nair submitted ${ns.length} chapter outline${ns.length > 1 ? 's' : ''}`, '#/d/review/B?tab=chapters'); closeSheet(); rerender(); toast(`${ns.length} chapter${ns.length > 1 ? 's' : ''} submitted`); };
R['w/chapter'] = ([bk, n]) => {
  n = Number(n); const c = S.chap[bk][n - 1], ch = chapOf(bk, n), edit = ['draft', 'empty', 'changes'].includes(c.status), note = S.chapNote[bk]?.[n];
  const ce = edit ? 'contenteditable="plaintext-only"' : 'contenteditable="false"';
  return { nav: 'chapters', crumb: `Chapter ${n}`, back: '#/w/chapters/B', top: `<div class="autosave" role="status" aria-live="polite"><i></i><span>Saved</span></div>`, body: `<div class="phead"><div><div class="muted">Chapter ${n}</div><h1 class="para ph" ${ce} data-ch="${n}" data-f="t" data-ph="Chapter title" style="margin:0;padding:0;display:block">${esc(ch.t)}</h1></div><div class="acts">${chip(chStatus[c.status], chLabel(c.status))}${edit ? `<button class="btn primary" data-act="subch" data-n="${n}">Submit this chapter</button>` : c.status === 'approved' ? `<button class="btn" data-act="reqedit" data-n="${n}">Request edit</button>` : ''}</div></div>
  ${note && c.status === 'changes' ? `<div class="changes-note" style="max-width:720px">${ic('flag', 'sm')}<div><b>Claire asks:</b> ${esc(note)}</div></div>` : ''}${c.status === 'approved' ? `<p class="locked-note">${ic('lock', 'sm')} Approved and locked. To change it, request an edit.</p>` : c.status === 'submitted' ? `<p class="locked-note">${ic('clock', 'sm')} With your editor.</p>` : c.status === 'editreq' ? `<p class="locked-note">${ic('clock', 'sm')} Edit requested. An editor will reopen it or reply.</p>` : ''}
  <div class="paper ch-page"><h2 class="h2" style="margin-bottom:8px">What happens</h2><div class="para ph" ${ce} data-ch="${n}" data-f="sum" data-ph="Summarise the chapter in two or three sentences.">${esc(ch.sum)}</div>
  <h2 class="h2" style="margin:32px 0 8px">Beats <span class="muted small" style="font-family:var(--ui)">(optional)</span></h2><ul class="beats">${ch.beats.map((b, i) => `<li><div class="para" ${ce} data-ch="${n}" data-beat="${i}" role="textbox" aria-label="Beat ${i + 1}">${esc(b)}</div></li>`).join('')}</ul>${edit ? `<button class="btn sm quiet" data-act="addbeat" data-n="${n}">${ic('plus', 'sm')} Add a beat</button>` : ''}</div>` };
};
document.addEventListener('input', e => { const p = e.target.closest?.('[data-ch]'); if (!p) return; const ch = chapOf('B', p.dataset.ch), v = p.innerText.replace(/\n$/, ''); if (p.dataset.beat !== undefined) ch.beats[p.dataset.beat] = v; else ch[p.dataset.f] = v; touch(); });
A.addbeat = el => { chapOf('B', el.dataset.n).beats.push(''); persist(); render(); $$('.beats .para').at(-1).focus(); };
A.subch = el => { const n = Number(el.dataset.n); if (!chapOf('B', n).sum.trim()) { toast('Add a summary before submitting'); return; } S.chap.B[n - 1].status = 'submitted'; notify('d', 'list', `Priya Nair submitted chapter ${n}`, '#/d/review/B?tab=chapters'); rerender(); toast(`Chapter ${n} submitted`); };
A.reqedit = el => sheet(`<h2>Request an edit</h2><p class="lede">Approved chapters are locked. Tell your editor what you would like to change and why. They will reopen the chapter or reply.</p><div class="field"><label for="why">What needs to change?</label><textarea class="ta" id="why" placeholder="For example: the uncle's offer now happens before the wedding, so the beat in the middle no longer works."></textarea></div>`, { foot: `<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="reqok" data-n="${el.dataset.n}">Send request</button>` });
A.reqok = el => { if (!$('#why').value.trim()) { $('#why').focus(); toast('Say what needs to change'); return; } S.chap.B[el.dataset.n - 1].status = 'editreq'; notify('d', 'flag', `Priya Nair asked to edit chapter ${el.dataset.n}`, '#/d/review/B?tab=chapters'); closeSheet(); rerender(); toast('Edit request sent'); };

/* ---------- pay ---------- */
R['w/pay'] = () => {
  const rows = [['November 2026', 14, 2.5, 'Pays 25 to 30 December', 'Pending'], ['October 2026', 22, 2.5, 'Paid 27 November', 'Paid'], ['September 2026', 18, 2.25, 'Paid 28 October', 'Paid'], ['August 2026', 11, 2.25, 'Paid 26 September', 'Paid']];
  return { nav: 'pay', crumb: 'Pay', body: `<div class="phead"><div><h1>Pay</h1><p>You are paid for every chapter outline an editor approves.</p></div></div>
  <div class="pay-hero"><div class="pay-main"><div class="small">Earned in November</div><div class="figure xl">${fig(35, 'money')}</div><p>${fig(14)} approved chapter outlines at $2.50. Chapters 11 and 12 are in review.</p></div>
    <div class="pay-figs"><div><span class="small muted">Your rate</span><b class="figure">$2.50</b><span class="small muted">per approved chapter outline</span></div><div><span class="small muted">Next payday</span><b class="figure">25 to 30 Dec</b><span class="small muted">November is paid the following month</span></div></div></div>
  <div class="band"><h2 class="h2">History</h2><div class="paper ledger rows-p">${rows.map(r => `<div class="row"><div class="rmain"><div class="rt">${r[0]}</div><div class="rs">${r[1]} chapters at ${money(r[2])} · ${r[3]}</div></div><div class="rend"><b>${money(r[1] * r[2])}</b>${chip(r[4] === 'Paid' ? 'approved' : 'draft', r[4])}</div></div>`).join('')}</div>
  <p class="small muted" style="margin-top:20px;max-width:60ch">Your rate is set by the owner between $0.50 and $20.00 and reviewed every quarter. Questions about a payment? <button class="linkbtn inline" data-act="chatopen">Ask Claire</button>.</p></div>` };
};

A.startoutline = el => {
  const b = BRIEF(el.dataset.id), id = b.id, due = new Date(TODAY.getTime() + b.days * 864e5).toISOString().slice(0, 10);
  const bk = { id, brief: id, pal: b.pal, title: b.t, stage: 'General outline', due };
  BOOKS[id] = bk; (S.books ||= {})[id] = bk;
  S.sec[id] = Object.fromEntries(SEC.map(s => [s.id, 'draft'])); S.text[id] = Object.fromEntries(SEC.map(s => [s.id, s.id === 'chars' ? [] : ['']])); S.chars[id] = [];
  S.text[id].title = [b.t]; rerender(); location.hash = '#/w/outline/' + id;
};
