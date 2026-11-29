/* Outliner workspace screens + the shared manuscript component. */
const FORMS = {};
document.addEventListener('submit', e => { const f = e.target.closest('[data-form]'); if (f) { e.preventDefault(); FORMS[f.dataset.form](f, e); } });
const viewer = () => (location.hash.startsWith('#/d') ? 'e' : 'o');

/* ---------- sign in ---------- */
R['w/signin'] = (p, q) => {
  const mode = q.has('sent') ? 'sent' : q.has('reset') ? 'reset' : 'in';
  const body = {
    in: `<h1>Welcome back</h1><p>Sign in to see your briefs and books.</p>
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
FORMS.create = f => { if (f.np.value !== f.cp.value) { showErr('cp', 'The two passwords do not match yet.'); f.cp.focus(); return; } (S.people[S.me] ||= {}).created = true; persist(); toast(`Password saved. Welcome, ${first()}.`); setTimeout(() => openChat(), 600); location.hash = '#/w/home'; };

/* ---------- persona switch from the start page ---------- */
R['w/as'] = ([id]) => { if (OUT(id) && S.people[id]?.created !== false) { S.me = id; setMe(); persist(); } location.replace('#/w/home'); return { raw: '' }; };
/* one-time invite link from an approved application: it opens Create your password once */
R['w/invite'] = ([id]) => {
  const o = OUT(id), p = S.people[id];
  if (!o || !p) return { raw: `<main class="page" id="main" tabindex="-1">${notFound('This invite link does not work', 'Check that you copied the whole link from the email, or ask Claire for a new one.', '#/w/signin', 'Go to sign in')}</main>` };
  if (p.created) return { raw: `<main class="page" id="main" tabindex="-1">${notFound('This invite link has been used', 'Invite links work once. Sign in with your email and password instead.', '#/w/signin', 'Go to sign in')}</main>` };
  S.me = id; setMe(); persist(); location.replace('#/w/create'); return { raw: '' };
};
const first = () => ME.name.split(' ')[0];

/* ---------- shared bits ---------- */
const wordsOf = b => { let n = 0; for (const s of SEC) { if (s.id === 'chars') b.chars.forEach(c => n += words(c.p) + words(c.name)); else (b.text[s.id] || []).forEach(t => n += words(t)); } return n; };
const pct = (a, n) => Math.round(a / Math.max(1, n) * 100);
const dueLine = b => isOpen(b) ? `<span class="small muted">Due ${dateLabel(b.due)}</span> ${daysLeft(b.due) < 0 ? `<span class="left-days soon">${-daysLeft(b.due)} days late</span>` : countdown(b.due)}` : b.st === 'complete' ? `<span class="small muted">Finished ${esc(b.done || '')}</span>` : `<span class="small muted">Closed</span>`;
const standardsPanel = () => `<h3>Standards</h3><ul class="std">${STANDARDS.map(([n, d]) => `<li><details><summary>${esc(n)}</summary><p>${esc(d)}</p></details></li>`).join('')}</ul><a class="small" href="#/w/guide">Read the full guidelines</a>`;
const bc = items => `<nav class="bc" aria-label="Breadcrumb">${items.map(([l, to], i) => to && i < items.length - 1 ? `<a href="${to}">${esc(l)}</a>` : `<span aria-current="page">${esc(l)}</span>`).join('<span class="sep" aria-hidden="true">/</span>')}</nav>`;

/* ---------- home ---------- */
function slide(b, i, n) {
  const st = briefState(b.id);
  const act = st.k === 'none' ? `<button class="btn primary" data-act="request" data-id="${b.id}">Request this brief</button>` : st.k === 'requested' ? `<span class="btn done" role="status">${ic('clock', 'sm')} Requested · waiting for Claire</span>` : '';
  return `<section class="slide p${b.pal} ${i ? '' : 'on'}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${n}: ${esc(b.t)}"><i class="slide-art" aria-hidden="true"></i>
    <div class="slide-copy"><p class="slide-t">${esc(b.t)}</p><h2>${esc(b.theme)}</h2><div class="tags">${b.tropes.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
    <div class="meta"><span>${ic('users', 'sm')}${b.lead}</span><span>${ic('list', 'sm')}${b.len} chapters</span></div>
    <div class="acts">${act}<a class="btn ghost" href="#/w/brief/${b.id}">See details</a></div></div>
    <div class="slide-book">${book3d(b)}</div></section>`;
}
const bookRow = b => `<a class="book-row" href="#/w/book/${b.id}">${cover(BRIEF(b.brief), 'xs')}<div class="br-m"><div class="br-t">${esc(titleOf(b))}</div><div class="stage">${stageText(b)}</div><div class="bar" aria-hidden="true"><i style="width:${unlocked(b) ? pct(chapN(b, 'approved'), b.chap.length) : pct(secOf(b, 'approved').length, SEC.length)}%"></i></div></div><div class="br-due">${dueLine(b)}</div></a>`;
const reqRow = r => { const br = BRIEF(r.brief); return `<div class="book-row">${cover(br, 'xs')}<div class="br-m"><a class="br-t" href="#/w/brief/${br.id}">${esc(br.t)}</a><div class="stage">Waiting for Claire to approve · requested ${esc(r.ago || r.at)}</div></div><div class="br-due"><button class="btn sm" data-act="withdraw" data-id="${br.id}">Withdraw</button></div></div>`; };
function nextCard() {
  const x = nextAction();
  if (x) { const b = x.b; return `<section class="nextup paper" aria-labelledby="nu"><div class="nu-book">${book3d(BRIEF(b.brief), 'sm')}</div><div class="nu-m"><p class="kick" id="nu">Pick up where you left off</p><h2 class="h2">${esc(titleOf(b))}</h2><p class="nu-what">${esc(x.n.what)} · due ${dateLabel(b.due)}</p><div class="acts"><a class="btn primary" href="${x.n.href}">${esc(x.n.label)}</a><a class="btn quiet" href="#/w/book/${b.id}">Open the book</a></div></div></section>`; }
  if (mine().some(isOpen)) return `<section class="nextup paper"><div class="nu-m"><p class="kick">Pick up where you left off</p><h2 class="h2">Nothing needs you right now</h2><p class="nu-what">Claire has your latest work. The bell lights up when she replies.</p><div class="acts"><a class="btn" href="#/w/briefs">Browse open briefs</a></div></div></section>`;
  return '';
}
R['w/home'] = () => {
  const open = S.briefs.filter(b => b.status === 'open'), books = mine().filter(isOpen), reqs = myReqs().filter(r => r.st === 'pending');
  const n = unreadN('w'), last = S.msgs[S.me].filter(m => m.f === 'e').at(-1), fresh = !mine().length;
  const nov = approvedIn(S.me, MONTH), rate = OUT(S.me).rate;
  const stage = stageOf(S.me), docs = pendingDocs(S.me), signed = contracted(S.me);
  const lede = stage === 'invited' ? 'Welcome to dramreads. Claire is preparing your probation brief.' : stage === 'probation' ? 'You are on probation: one general outline and chapter outlines 1 to 5.' : stage === 'offered' ? 'Claire offered you a contract. Sign it to open the brief board.' : stage === 'ended' ? 'Your probation has ended.' : fresh ? 'Welcome to dramreads. Pick a brief to request your first book.' : `Sunday, 29 November. ${books.length} book${books.length === 1 ? '' : 's'} on the go${reqs.length ? `, ${reqs.length} request waiting` : ''}.`;
  const sign = docs.length ? `<section class="nextup paper sign-card"><div class="nu-m"><p class="kick">${signed ? 'New document' : 'Your contract'}</p><h2 class="h2">${docs.length} document${docs.length > 1 ? 's' : ''} to sign</h2><p class="nu-what">${docs.map(d => esc(DOCS[d.type].t)).join(' · ')}. Read each one and sign with your full name.</p><div class="acts"><a class="btn primary" href="#/w/contracts">Review and sign</a></div></div></section>` : '';
  const top = stage === 'ended' ? `<div class="empty paper first-run">${ic('info', 'lg')}<div class="title-d">Your probation has ended</div><p>${esc(S.people[S.me].reason || 'Claire decided not to continue.')} Probation work is not paid when probation ends without a contract. Thank you for the work you did.</p><button class="btn" style="margin-top:20px" data-act="chatopen">Message Claire</button></div>`
    : stage === 'invited' && !books.length ? `<div class="empty paper first-run"><img src="${MARK}" alt=""><div class="title-d">Your probation brief is on its way</div><p>Claire assigns every new outliner a probation brief: a general outline and chapter outlines 1 to 5. It lands in My books and the bell lights up. Meanwhile, read the guidelines; they are what she reviews against.</p><a class="btn primary" style="margin-top:20px" href="#/w/guide">Read the guidelines</a></div>`
    : fresh ? `<div class="empty paper first-run"><img src="${MARK}" alt=""><div class="title-d">No books yet</div><p>Your books appear here once Claire approves a request. Start by picking a brief that suits you.</p><a class="btn primary" style="margin-top:20px" href="#/w/briefs">Browse open briefs</a></div>` : nextCard();
  const board = !signed ? `<div class="paper locked-board band">${ic('lock')}<div><b>The brief board opens once you're contracted.</b><p class="small muted">${stage === 'offered' ? 'Sign your contract documents to open it.' : 'Finish your probation book first. Claire offers a contract once she has reviewed it.'}</p></div>${stage === 'offered' ? '<a class="btn sm primary" href="#/w/contracts">Sign your contract</a>' : ''}</div>`
    : open.length ? `<section class="car band" aria-roledescription="carousel" aria-label="Open briefs"><div class="sec-h"><h2 class="h2">Open briefs</h2><a href="#/w/briefs">See all briefs</a></div><div class="car-track" tabindex="0" aria-label="Open briefs. Use the arrow keys to move.">${open.map((b, i) => slide(b, i, open.length)).join('')}</div>
    <div class="car-nav"><span class="car-n" aria-hidden="true"><b>1</b> of ${open.length} open briefs</span><div class="dots">${open.map((b, i) => `<button data-act="dot" data-i="${i}" aria-label="Go to brief ${i + 1}" ${i ? '' : 'aria-current="true"'}></button>`).join('')}</div><button class="arrow" data-act="car" data-d="-1" aria-label="Previous brief">${ic('left')}</button><button class="arrow" data-act="car" data-d="1" aria-label="Next brief">${ic('right')}</button></div></section>`
    : `<div class="empty paper band"><img src="${MARK}" alt=""><div class="title-d">No open briefs right now</div><p>Editors post new briefs every week. The bell lights up when one lands.</p></div>`;
  return { nav: 'home', crumb: 'Home', wide: true, body: `
  <div class="phead"><div><h1>${fresh || stage !== 'contracted' ? 'Welcome' : 'Good morning'}, ${esc(first())}</h1><p>${lede}</p></div></div>
  ${sign}${top}
  ${board}
  ${mine().some(b => isOpen(b) && unlocked(b)) ? `<p class="quota ${atLimit(S.me) ? 'full' : ''}" style="margin-top:28px">${ic('clock', 'sm')} ${limitLine(S.me)}${atLimit(S.me) ? ` · ${esc(limitMsg(S.me))}` : ''}</p>` : ''}
  <div class="home-grid"><div>
    ${fresh ? '' : `<section aria-labelledby="yb"><div class="sec-h"><h2 class="h2" id="yb">My books</h2><a href="#/w/books">All my books</a></div>
    <div class="paper ledger">${books.map(bookRow).join('') || `<p class="muted" style="padding:20px 0">No books in progress. Finished and closed books are under <a href="#/w/books">My books</a>.</p>`}</div></section>`}
    ${reqs.length ? `<section class="band" aria-labelledby="pr" style="margin-top:${fresh ? 0 : 40}px"><div class="sec-h"><h2 class="h2" id="pr">Pending requests</h2></div><div class="paper ledger">${reqs.map(reqRow).join('')}</div></section>` : ''}
  </div>
    <aside class="home-side">${signed ? `<div class="paper fig-card"><div class="sec-h"><h2 class="h2">Next payday</h2><a href="#/w/pay">Pay</a></div><div class="figure">${fig(nov * rate, 'money')}</div><p class="small muted">${nov ? `${nov} approved chapter outline${nov > 1 ? 's' : ''} in November. Paid between 25 and 30 December.` : `Every approved chapter outline earns ${money(rate)}. November approvals are paid 25 to 30 December.`}</p></div>` : `<a class="paper from" href="#/w/contracts">${ic('pen')}<span class="from-m"><span class="from-n">${esc(STAGES[stage])}</span><span class="from-t">Your rate is set when you sign your contract</span></span>${ic('right', 'sm')}</a>`}
    <button class="paper from" data-act="chatopen">${avatar({ ini: EDITOR.ini }, 'ring')}<span class="from-m"><span class="from-n">${n ? `${n} new from Claire` : 'Claire, your editor'}</span><span class="from-t">${esc(last ? last.t : 'Say hello')}</span></span>${n ? `<span class="count" aria-hidden="true">${n}</span>` : ic('right', 'sm')}</button>
    <a class="paper from" href="#/w/guide">${ic('shield')}<span class="from-m"><span class="from-n">Outliner guidelines</span><span class="from-t">12 story standards and the chapter template</span></span>${ic('right', 'sm')}</a></aside></div>`,
    after: initCarousel };
};

/* ---------- carousel: auto-advances, pauses on hover, keyboard focus, touch and hidden tab ---------- */
const carStep = t => { const s = $$('.slide', t); return s.length > 1 ? s[1].offsetLeft - s[0].offsetLeft : t.clientWidth; };
const carIdx = t => Math.round(t.scrollLeft / carStep(t));
const CAR_MS = 6000;
let carT0 = () => {};
function initCarousel() {
  const car = $('.car'), t = $('.car-track'); if (!t) return;
  const dots = $$('.dots button'), slides = $$('.slide', t), hold = new Set();
  let last = 0, elapsed = 0, prev = performance.now();
  carT0 = () => { elapsed = 0; };
  t.addEventListener('scroll', () => {
    const i = Math.min(slides.length - 1, carIdx(t)); if (i === last) return; last = i; elapsed = 0;
    dots.forEach((d, k) => k === i ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'));
    slides.forEach((s, k) => s.classList.toggle('on', k === i));
    const c = $('.car-n b'); if (c) c.textContent = i + 1;
  }, { passive: true });
  t.addEventListener('keydown', e => { if (e.key === 'ArrowRight') A.car({ dataset: { d: 1 } }); if (e.key === 'ArrowLeft') A.car({ dataset: { d: -1 } }); });
  if (calm() || slides.length < 2) return;
  car.classList.add('auto');
  const hold1 = (k, on) => { on ? hold.add(k) : hold.delete(k); car.classList.toggle('paused', hold.size > 0); };
  car.addEventListener('mouseenter', () => hold1('hover', 1)); car.addEventListener('mouseleave', () => hold1('hover', 0));
  car.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) hold1('focus', 1); });
  car.addEventListener('focusout', e => { if (!car.contains(e.relatedTarget)) hold1('focus', 0); });
  let tt; car.addEventListener('touchstart', () => { clearTimeout(tt); hold1('touch', 1); }, { passive: true });
  const untouch = () => { tt = setTimeout(() => hold1('touch', 0), 2500); };
  car.addEventListener('touchend', untouch); car.addEventListener('touchcancel', untouch);
  const tick = now => {
    if (!t.isConnected) return;
    const dt = Math.min(1000, now - prev); prev = now; // real time even when the browser throttles frames; hidden tabs are paused below
    if (!hold.size && !document.hidden) { elapsed += dt; if (elapsed >= CAR_MS) { elapsed = 0; const i = carIdx(t); t.scrollTo({ left: (i + 1 >= slides.length ? 0 : i + 1) * carStep(t) }); } }
    car.style.setProperty('--car-p', (elapsed / CAR_MS).toFixed(3));
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
A.car = el => { const t = $('.car-track'), n = $$('.slide', t).length, i = (carIdx(t) + Number(el.dataset.d) + n) % n; t.scrollTo({ left: i * carStep(t) }); carT0(); };
A.dot = el => { const t = $('.car-track'); t.scrollTo({ left: el.dataset.i * carStep(t) }); carT0(); };

/* ---------- request flow ---------- */
const CLAUSE = 'I will keep this brief, its premise and every outline I write for it confidential. I will not share, copy, post or paste it into any public tool, and dramreads may withdraw my access at any time.';
A.request = el => {
  if (!contracted(S.me)) { toast('The brief board opens once you are contracted'); return; }
  const b = BRIEF(el.dataset.id);
  sheet(`<h2>Request this brief</h2><p class="lede">${esc(b.t)}. Claire reviews every request and picks who writes each book. You see the full premise once she approves you.</p>
    <label class="check"><input type="checkbox" id="clause"><span><b>Confidentiality</b><br>${CLAUSE}</span></label>`,
    { foot: `<button class="btn" data-act="close">Not now</button><button class="btn primary" id="send-req" data-act="sendreq" data-id="${b.id}" disabled>Send request</button>` });
};
document.addEventListener('change', e => { if (e.target.id === 'clause') $('#send-req').disabled = !e.target.checked; });
A.sendreq = el => {
  const id = el.dataset.id, b = BRIEF(id);
  S.reqs = S.reqs.filter(r => !(r.brief === id && r.by === S.me && r.st !== 'pending'));
  if (!S.reqs.some(r => r.brief === id && r.by === S.me)) { S.reqs.unshift({ id: 'rq' + Date.now(), brief: id, by: S.me, at: todayL(), ago: 'just now', st: 'pending' }); notify('d', 'users', `${ME.name} requested ${b.t}`, '#/d/requests'); }
  persist();
  const d = $('dialog.sheet'); $('.sheet-in', d).innerHTML = `<div class="sent-ok">${ic('check', 'lg')}<h2>Request sent</h2><p class="lede">Claire usually answers within a day. You'll get a notification, and the book appears in My books as soon as she approves it.</p></div>`;
  $('.sheet-foot', d).innerHTML = `<button class="btn" data-act="close">Keep browsing</button><a class="btn primary" href="#/w/books" data-act="go" data-to="#/w/books">See my books</a>`;
  $('h2', d).setAttribute('tabindex', '-1'); $('h2', d).focus();
  render(); toast('Request sent');
};
A.withdraw = el => { const r = S.reqs.find(x => x.brief === el.dataset.id && x.by === S.me && x.st === 'pending'); if (r) { r.st = 'withdrawn'; r.dec = todayL(); } rerender(); toast('Request withdrawn'); };

/* ---------- briefs board ---------- */
const boardLock = () => { const st = stageOf(S.me); return { nav: 'briefs', crumb: 'Briefs', body: `<div class="phead"><div><h1>Briefs</h1></div></div><div class="empty paper">${ic('lock', 'lg')}<div class="title-d">The brief board opens once you're contracted</div><p>${st === 'offered' ? 'Claire has offered you a contract. Sign the documents and the board opens straight away.' : st === 'ended' ? 'Your probation has ended, so the board stays closed.' : 'New outliners start with a probation brief that Claire assigns: a general outline and chapter outlines 1 to 5. When she has reviewed it, she offers a contract.'}</p><a class="btn primary" style="margin-top:20px" href="${st === 'offered' ? '#/w/contracts' : '#/w/books'}">${st === 'offered' ? 'Sign your contract' : 'Go to my books'}</a></div>` }; };
R['w/briefs'] = () => {
  if (!contracted(S.me)) return boardLock();
  const open = S.briefs.filter(b => b.status === 'open'), taken = S.briefs.filter(b => b.status === 'assigned');
  const card = b => { const st = briefState(b.id);
    const foot = st.k === 'none' ? `<button class="btn primary sm" data-act="request" data-id="${b.id}">Request</button>` : st.k === 'requested' ? `${chip('submitted', 'Requested')}<button class="btn sm quiet" data-act="withdraw" data-id="${b.id}">Withdraw</button>` : st.k === 'own' ? `${chip('approved', 'Yours')}<a class="btn sm" href="#/w/book/${st.bk.id}">Open the book</a>` : chip('locked', st.k === 'declined' ? 'Went to another outliner' : 'Taken');
    return `<article class="bf paper"><a class="bf-cover" href="#/w/brief/${b.id}" aria-label="${esc(b.t)}, see details">${cover(b)}</a><div class="bf-m"><h3><a href="#/w/brief/${b.id}">${esc(b.t)}</a></h3><p>${esc(b.theme)}</p><div class="small muted">${b.lead} · ${b.len} chapters · ${b.days} days</div>${st.prior === 'expired' ? `<div class="small" style="color:var(--coral-ink)">Your earlier claim expired. You can request it again.</div>` : ''}<div class="bf-foot">${foot}</div></div></article>`; };
  return { nav: 'briefs', crumb: 'Briefs', wide: true, body: `<div class="phead"><div><h1>Briefs</h1><p>${open.length} open brief${open.length === 1 ? '' : 's'}. Request one; Claire approves who writes each book, and the premise unlocks for that outliner.</p></div></div>
    ${open.length ? `<div class="bgrid">${open.map(card).join('')}</div>` : `<div class="empty paper"><img src="${MARK}" alt=""><div class="title-d">No open briefs right now</div><p>Editors post new briefs every week. The bell lights up when one lands.</p><a class="btn" style="margin-top:20px" href="#/w/books">Go to my books</a></div>`}
    ${taken.length ? `<section class="band"><h2 class="h2" style="margin-bottom:14px">Already taken</h2><div class="bgrid quiet">${taken.map(card).join('')}</div></section>` : ''}` };
};

/* ---------- brief detail (before and after approval) ---------- */
const wmURL = () => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="210"><text transform="rotate(-24 200 105)" x="200" y="105" text-anchor="middle" font-family="Onest,Arial,sans-serif" font-size="14" font-weight="600" fill="#2B1E1C" fill-opacity=".085">${ME.name} · ${ME.email}</text></svg>`);
R['w/brief'] = ([id]) => {
  const b = BRIEF(id); if (!b || b.status === 'draft') return nf('w', 'Brief not found', 'This brief may have been withdrawn, or the link is old.', '#/w/briefs', 'See open briefs');
  if (!contracted(S.me) && !mine().some(k => k.brief === id)) return boardLock();
  const st = briefState(id);
  if (st.k === 'own') { location.replace(`#/w/book/${st.bk.id}/brief`); return { raw: '' }; }
  const bar = { none: [ic('lock'), '<b>The premise and creative-freedom questions are sealed.</b> They unlock when Claire approves you.', `<button class="btn primary" data-act="request" data-id="${id}">Request this brief</button>`],
    requested: [ic('clock'), '<b>Requested · waiting for Claire</b> She usually answers within a day. The bell lights up when she decides.', `<button class="btn ghost" data-act="withdraw" data-id="${id}">Withdraw request</button>`],
    declined: [ic('info'), '<b>Not this time.</b> Claire picked another outliner. New briefs land every week.', `<a class="btn ghost" href="#/w/briefs">See open briefs</a>`],
    taken: [ic('info'), '<b>This brief is taken.</b> Another outliner is writing it.', `<a class="btn ghost" href="#/w/briefs">See open briefs</a>`] }[st.k];
  const lines = [96, 99, 92, 97, 64, 0, 40, 94, 88];
  return { nav: 'briefs', crumb: 'Brief', back: '#/w/briefs', body: `${bc([['Briefs', '#/w/briefs'], [b.t]])}<div class="brief-hero"><div class="brief-stage">${book3d(b)}</div><div class="brief-body">
    <h1 class="brief-title">${esc(b.t)}</h1><p class="brief-theme">${esc(b.theme)}</p>
    <div class="tags">${b.tropes.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
    <div class="facts"><div><b>${b.lead}</b><span>Lead</span></div><div><b>${b.len}</b><span>Chapters</span></div><div><b>${b.days} days</b><span>Deadline from approval</span></div></div>
    ${st.prior === 'expired' ? `<div class="note plain" style="margin-bottom:16px">${ic('history')}<div>You held this brief before and the claim expired. You can request it again.</div></div>` : ''}
    <div class="locked-page"><div class="lp-head"><h2 class="h2">The premise</h2>${chip('locked', st.k === 'requested' ? 'Requested' : 'Sealed')}</div>
    <div class="lp-lines" aria-hidden="true">${lines.map(w => w ? `<i style="width:${w}%"></i>` : '<b></b>').join('')}</div>
    <div class="lockbar" role="status">${bar[0]}<p>${bar[1]}</p>${bar[2]}</div></div></div></div>` };
};

/* ---------- my books ---------- */
const closedWhy = b => b.st === 'expired' ? b.closed : b.st === 'released' ? (b.closed || 'Claire released this book.') : '';
function mbRow(b) {
  const x = nextOf(b), br = BRIEF(b.brief), prog = unlocked(b) || b.st === 'complete' ? `${chapN(b, 'approved')} of ${b.chap.length} chapters approved` : `${secOf(b, 'approved').length} of ${SEC.length} outline sections approved`;
  return `<div class="mb-row">${cover(br, 'xs')}<div class="mb-m"><a class="br-t" href="#/w/book/${b.id}">${esc(br.t)}</a>${lifecycle(stepIdx(b), !isOpen(b) && b.st !== 'complete')}<div class="stage">${stageText(b)}${/ of \d/.test(stageText(b)) ? '' : ` · ${prog}`}</div>${closedWhy(b) ? `<p class="small muted">${esc(closedWhy(b))}</p>` : ''}</div><div class="mb-end">${dueLine(b)}${x ? `<a class="btn ${x.wait ? '' : 'primary'} sm" href="${x.href}">${esc(x.label)}</a>` : `<a class="btn sm" href="#/w/book/${b.id}/history">See history</a>`}</div></div>`;
}
function mbReq(r) {
  const br = BRIEF(r.brief), wait = r.st === 'pending';
  return `<div class="mb-row">${cover(br, 'xs')}<div class="mb-m"><a class="br-t" href="#/w/brief/${br.id}">${esc(br.t)}</a>${lifecycle(0, !wait)}<div class="stage">${wait ? `Waiting for Claire to approve · requested ${esc(r.ago || r.at)}` : r.st === 'declined' ? `Request declined ${esc(r.dec || '')}` : `You withdrew this request ${esc(r.dec || '')}`}</div>${r.reason ? `<p class="small muted">${esc(r.reason)}</p>` : ''}</div><div class="mb-end">${wait ? `<button class="btn sm" data-act="withdraw" data-id="${br.id}">Withdraw</button>` : br.status === 'open' ? `<a class="btn sm" href="#/w/brief/${br.id}">See the brief</a>` : ''}</div></div>`;
}
R['w/books'] = () => {
  const bs = mine(), rq = myReqs();
  const groups = [['Waiting for approval', rq.filter(r => r.st === 'pending').map(mbReq)], ['In progress', bs.filter(isOpen).sort((a, c) => a.due.localeCompare(c.due)).map(mbRow)], ['Finished', bs.filter(b => b.st === 'complete').map(mbRow)], ['Closed', [...bs.filter(b => b.st === 'expired' || b.st === 'released').map(mbRow), ...rq.filter(r => r.st === 'declined' || r.st === 'withdrawn').map(mbReq)]]].filter(g => g[1].length);
  return { nav: 'books', crumb: 'My books', wide: true, body: `<div class="phead"><div><h1>My books</h1><p>${bs.length ? 'Every book you have requested or written, and where each one stands.' : 'Books you request and write show up here.'}</p></div><div class="acts"><a class="btn" href="#/w/briefs">${ic('brief', 'sm')} Browse briefs</a></div></div>
    ${groups.length ? groups.map(([t, rows]) => `<section class="mb-group"><h2 class="h2">${t} <span class="muted small">${rows.length}</span></h2><div class="paper ledger">${rows.join('')}</div></section>`).join('') : `<div class="empty paper"><img src="${MARK}" alt=""><div class="title-d">No books yet</div><p>Request a brief. When Claire approves it, the book lands here with its deadline, and you can start the general outline.</p><a class="btn primary" style="margin-top:20px" href="#/w/briefs">Browse open briefs</a></div>`}` };
};

/* ---------- book workspace ---------- */
const TABS_BK = [['brief', 'Brief'], ['outline', 'General outline'], ['chapters', 'Chapters'], ['history', 'History']];
const defTab = b => !isOpen(b) && b.st !== 'complete' ? 'history' : unlocked(b) ? 'chapters' : 'outline';
function bookHead(b, tab, side = 'o') {
  const br = BRIEF(b.brief), closed = !isOpen(b) && b.st !== 'complete', base = side === 'o' ? `#/w/book/${b.id}` : `#/d/book/${b.id}`;
  const tabs = side === 'o' ? (closed ? [['history', 'History']] : TABS_BK) : [];
  return `<header class="bk-head"><div class="bk-cover">${cover(br, 'xs')}</div><div class="bk-m"><h1>${esc(br.t)}</h1><p class="bk-meta">${dueLine(b)}<span class="dot-sep" aria-hidden="true">·</span><span class="small muted">${side === 'o' ? 'Editor Claire Hobbs' : 'Outliner ' + esc(OUT(b.by).name)}</span>${b.prob ? '<span class="chip submitted">Probation · outline and chapters 1 to 5</span>' : ''}</p>${b.prob && side === 'o' ? `<p class="small muted prob-note">Probation work is paid only if Claire offers a contract and you sign it; approved chapters are then counted at your new rate. If probation ends without a contract, it is not paid.</p>` : ''}<p hidden>${b.genre ? `<span class="dot-sep" aria-hidden="true">·</span><span class="small muted">${esc(b.genre)}</span>` : ''}</p>${lifecycle(stepIdx(b), closed)}</div></header>
  ${closed ? `<div class="banner warn">${ic('alert')}<p><b>${b.st === 'expired' ? 'Claim expired' : 'Released'}.</b> ${esc(closedWhy(b))}</p>${side === 'o' && BRIEF(b.brief).status === 'open' ? `<a class="btn sm" href="#/w/brief/${b.brief}">See the brief</a>` : ''}</div>` : ''}
  ${tabs.length ? `<nav class="tabs" aria-label="Book sections">${tabs.map(([k, l]) => `<a href="${base}/${k}" ${k === tab ? 'aria-current="page"' : ''}>${l}${k === 'chapters' && !unlocked(b) ? ic('lock', 'sm') : ''}${k === 'outline' && outlineState(b) === 'changes' ? '<span class="chip changes plain" style="height:20px">Changes</span>' : ''}</a>`).join('')}</nav>` : ''}`;
}
let curBk = '', cur = 0;
R['w/book'] = ([id, tab, n]) => {
  const b = BK(id);
  if (!b || b.by !== S.me) return nf('w', 'Book not found', 'This book is not on your list. It may belong to another outliner, or the link is old.', '#/w/books', 'Go to my books');
  if (tab === 'ch') return chapterPage(b, n);
  const closed = !isOpen(b) && b.st !== 'complete';
  if (!tab || closed) tab = closed ? 'history' : tab && TABS_BK.some(t => t[0] === tab) ? tab : defTab(b);
  if (!TABS_BK.some(t => t[0] === tab)) tab = defTab(b);
  if (curBk !== b.id) { curBk = b.id; cur = Math.max(0, SEC.findIndex(s => b.sec[s.id] === 'changes')); }
  const head = bc([['My books', '#/w/books'], [titleOf(b)]]) + bookHead(b, tab);
  const crumb = titleOf(b);
  if (tab === 'brief') return { nav: 'books', crumb, back: '#/w/books', wide: true, body: head + briefTab(b) };
  if (tab === 'history') return { nav: 'books', crumb, back: '#/w/books', wide: true, body: head + `<div class="hist-wrap"><div class="paper hist-paper"><h2 class="h2">How this book got here</h2>${timeline(b, 'o')}</div></div>` };
  if (tab === 'chapters') return chaptersTab(b, head, crumb);
  return outlineTab(b, head, crumb);
};
function briefTab(b) {
  const br = BRIEF(b.brief);
  return `<div class="note" style="margin-bottom:20px">${ic('shield')}<div>Confidential. This copy is watermarked with your name and email.</div></div>
    <article class="brief-page"><div class="wm-layer" style="background-image:url('${wmURL()}')" aria-hidden="true"></div>
    <p class="brief-theme" style="margin-top:0">${esc(br.theme)}</p><div class="tags" style="margin-bottom:28px">${br.tropes.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
    <h2 class="h2">The premise</h2><p class="premise">${esc(br.premise)}</p>
    <h2 class="h2">Creative freedom</h2><p class="muted small">Questions this brief leaves to you.</p><ol class="qlist">${(br.free.length ? br.free : ['Open to your interpretation. Talk it through with Claire.']).map(q => `<li>${esc(q)}</li>`).join('')}</ol>
    ${br.trends.length ? `<h2 class="h2" style="margin-top:36px">Trends to lean into</h2><ul class="qlist">${br.trends.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
    <div class="page-acts"><a class="btn primary" href="#/w/book/${b.id}/${defTab(b)}">${unlocked(b) ? 'Go to chapters' : outlineState(b) === 'empty' ? 'Start your general outline' : 'Go to the general outline'}</a><button class="btn" data-act="chatopen">${ic('chat', 'sm')} Ask Claire</button></div></article>`;
}

/* ---------- general outline (shared manuscript; the desk review uses mode 'review') ---------- */
function paraHtml(bk, sec, i, text) {
  const cs = S.comments.filter(c => c.book === bk && c.sec === sec && c.p === i).map(c => { const s = text.slice(c.s, c.e) === c.quote ? c.s : text.indexOf(c.quote); return { c, s, e: s + c.quote.length }; }).filter(x => x.s >= 0).sort((a, b) => a.s - b.s);
  let out = '', pos = 0;
  for (const { c, s, e } of cs) { if (s < pos) continue; out += esc(text.slice(pos, s)) + `<mark class="cm ${c.resolved ? 'resolved' : ''}" data-act="cm" data-id="${c.id}" tabindex="0" role="button" aria-label="Comment from ${esc(c.thread[0].by)}">${esc(text.slice(s, e))}</mark>`; pos = e; }
  return out + esc(text.slice(pos));
}
function castCard(i, c, edit) {
  const d = edit ? '' : 'disabled';
  return `<div class="char"><div class="char-top">${dd({ opts: Object.keys(ROLES).map(r => [r, r]), value: c.role, attrs: `data-ci="${i}" data-f="role"`, label: 'Role', disabled: !edit, cls: 'role-dd' })}<input class="cn" value="${esc(c.name)}" placeholder="Name" aria-label="${esc(c.role)} name" data-ci="${i}" data-f="name" ${d}>${edit ? `<button class="iconbtn rm" data-act="rmchar" data-i="${i}" aria-label="Remove ${esc(c.name || c.role)}">${ic('trash')}</button>` : ''}</div>
  <p class="help">${esc(ROLES[c.role] || '')}</p><textarea class="cp" rows="4" data-ci="${i}" data-f="p" aria-label="${esc(c.role)} profile" placeholder="${edit ? 'One focused paragraph' : ''}" ${d}>${esc(c.p)}</textarea></div>`;
}
function msec(b, sec, mode) {
  const st = b.sec[sec.id], edit = mode === 'edit' && (st === 'draft' || st === 'changes'), note = b.secNote?.[sec.id];
  const ce = edit ? 'contenteditable="plaintext-only"' : 'contenteditable="false"';
  const para = (t, i, ph, cls = '') => `<div class="para ${cls} ph" ${ce} data-bk="${b.id}" data-sec="${sec.id}" data-p="${i}" data-ph="${ph}" role="textbox" aria-multiline="true" aria-label="${sec.n}, paragraph ${i + 1}">${paraHtml(b.id, sec.id, i, t)}</div>`;
  let body;
  if (sec.id === 'chars') body = `<div class="chars">${b.chars.map((c, i) => castCard(i, c, edit)).join('') || '<p class="muted">No cast yet.</p>'}${edit ? `<div class="addrow"><button class="btn addbtn" data-act="addchar" data-r="Heroine">${ic('plus', 'sm')} Heroine</button><button class="btn addbtn" data-act="addchar" data-r="Hero">${ic('plus', 'sm')} Hero</button><button class="btn addbtn" data-act="addchar" data-r="Antagonist or key supporting role">${ic('plus', 'sm')} Antagonist or supporting role</button></div>` : ''}</div>`;
  else if (sec.id === 'title') body = para((b.text.title || [''])[0], 0, 'Story title', 'title-in') + `<div class="genre"><label for="genre">Category or genre</label><input class="in" id="genre" data-genre="${b.id}" value="${esc(b.genre)}" placeholder="For example: werewolf romance" ${edit ? '' : 'disabled'}></div>`;
  else { const ps = b.text[sec.id] || []; body = (ps.length ? ps : ['']).map((t, i) => para(t, i, 'Start writing here')).join('') + (edit && sec.plot ? `<button class="btn sm quiet" data-act="addpara" data-sec="${sec.id}">${ic('plus', 'sm')} Add a paragraph</button>` : ''); }
  const lock = mode === 'edit' && !edit ? `<p class="locked-note">${ic('lock', 'sm')} ${st === 'approved' ? 'Approved and locked. Message Claire if you need to reopen it.' : 'With Claire for review. It reopens for you if she asks for changes.'}</p>` : '';
  const group = sec.id === 'exposition' ? `<div class="mgroup"><h2>Full general outline</h2><p class="help">${esc(HELP.plot)}</p></div>` : '';
  return `<section class="msec" id="s-${sec.id}" data-sec="${sec.id}" aria-labelledby="h-${sec.id}">${group}<div class="msec-h"><div><h2 id="h-${sec.id}" class="${sec.plot ? 'phase' : ''}">${sec.n}</h2>${SUB[sec.id] ? `<div class="sub">${SUB[sec.id]}</div>` : ''}</div>${chip(st)}</div>
    ${HELP[sec.id] && mode === 'edit' ? `<p class="help">${esc(HELP[sec.id])}</p>` : ''}
    ${st === 'changes' && note ? `<div class="changes-note">${ic('flag', 'sm')}<div><b>Claire asks:</b> ${esc(note.t || note)}${note.tag ? ` <span class="stdtag">${esc(note.tag)}</span>` : ''}</div></div>` : ''}${lock}${body}${mode === 'review' ? reviewControls(b.id, sec.id, st) : ''}</section>`;
}
const manuscript = (b, mode) => `<article class="sheet-page" ${mode === 'review' ? 'data-review' : ''} aria-label="General outline: ${esc(titleOf(b))}">${SEC.map(s => msec(b, s, mode)).join('')}${mode === 'edit' ? `<div class="pager"><button class="btn" data-act="step" data-d="-1">${ic('left', 'sm')} Previous</button><button class="btn primary" data-act="step" data-d="1">Next ${ic('right', 'sm')}</button></div>` : ''}</article>`;
function threadHtml(c) {
  return `<div class="thread ${c.resolved ? 'res' : ''}" id="t-${c.id}"><q>${esc(c.quote)}</q>${c.tag ? `<span class="stdtag">${esc(c.tag)}</span>` : ''}${c.thread.map(m => `<div><span class="who">${esc(m.by)}</span> <span class="tiny muted">${esc(m.at)}</span><p>${esc(m.t)}</p></div>`).join('')}
    ${c.resolved ? '<div class="tiny muted">Resolved</div>' : `<form data-form="reply" data-id="${c.id}" style="display:flex;gap:8px;margin-top:8px"><input class="in" style="min-height:38px;padding:6px 12px" aria-label="Reply" placeholder="Reply"><button class="btn sm" type="submit">Reply</button></form><div class="acts"><button data-act="resolve" data-id="${c.id}">Mark resolved</button></div>`}</div>`;
}
FORMS.reply = f => { const v = $('input', f).value.trim(); if (!v) { $('input', f).focus(); return; } const c = S.comments.find(x => x.id === f.dataset.id); const me = viewer() === 'e'; c.thread.push({ by: me ? EDITOR.name : ME.name, role: viewer(), t: v, at: 'Just now' }); rerender(); toast('Reply posted'); };
A.resolve = el => { S.comments.find(c => c.id === el.dataset.id).resolved = true; rerender(); toast('Comment resolved'); };
A.cm = el => { const t = $('#t-' + el.dataset.id); const c = S.comments.find(x => x.id === el.dataset.id); if (!t || isPhone() || innerWidth <= 1100) { sheet(`<h2>Comment</h2>${threadHtml(c)}`); return; } t.scrollIntoView({ block: 'center' }); t.classList.add('flash'); el.classList.add('flash'); setTimeout(() => { t.classList.remove('flash'); el.classList.remove('flash'); }, 1400); };
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('mark.cm')) { e.preventDefault(); e.target.click(); } });
const threadsPanel = bk => { const cs = S.comments.filter(c => c.book === bk); return cs.length ? cs.map(threadHtml).join('') : '<p class="muted small">No comments yet. When Claire highlights a passage, the conversation shows up here.</p>'; };
const briefPanel = b => { const br = BRIEF(b.brief), n = wordsOf(b); return `<h3>Brief</h3><div class="facts" style="margin:0 0 16px;gap:28px"><div><b>${dateLabel(b.due)}</b><span>${daysLeft(b.due)} days left</span></div><div><b class="wc">${n.toLocaleString()}</b><span>of about ${br.min.toLocaleString()} words</span></div></div><div class="bar" role="progressbar" aria-valuenow="${Math.min(100, pct(n, br.min))}" aria-valuemin="0" aria-valuemax="100" aria-label="Word count progress"><i class="wcbar" style="width:${Math.min(100, n / br.min * 100)}%"></i></div>
  ${br.free.length ? `<h3 style="margin-top:24px">Creative freedom</h3><ol class="qlist" style="margin:0">${br.free.map(q => `<li class="small">${esc(q)}</li>`).join('')}</ol>` : ''}`; };

function outlineTab(b, head, crumb) {
  const st = outlineState(b), ready = SEC.filter(s => ['draft', 'changes'].includes(b.sec[s.id])).length;
  if (st === 'empty') return { nav: 'books', crumb, back: '#/w/books', wide: true, body: head + `<div class="empty paper">${ic('pen', 'lg')}<div class="title-d">Start your general outline</div><p>Follow the dramreads template: story title and genre, blurb, cast profiles, then the full journey in six phases. You have until ${dateLabel(b.due)}. Chapters unlock once Claire approves it.</p><button class="btn primary" style="margin-top:20px" data-act="startoutline" data-id="${b.id}">Start your general outline</button><p class="small" style="margin-top:14px"><a href="#/w/book/${b.id}/brief">Read the brief first</a> · <a href="#/w/guide">Read the guidelines</a></p></div>` };
  const lede = st === 'submitted' ? 'With Claire for review. You can read it, but it stays locked until she replies.' : st === 'approved' ? 'Approved. Chapters are unlocked.' : st === 'changes' ? `Claire asked for changes to ${secOf(b, 'changes').length} section${secOf(b, 'changes').length > 1 ? 's' : ''}. Fix them, then submit again.` : `${secOf(b, 'approved').length} of ${SEC.length} sections approved. Submit when you are ready.`;
  return { nav: 'books', crumb, back: '#/w/books', wide: true, dock: ready ? 'submit' : '',
    top: `${ready ? `<div class="autosave" role="status" aria-live="polite"><i></i><span>Saved</span></div>` : ''}<button class="btn sm narrow-only" data-act="panel" data-bk="${b.id}" aria-label="Brief, standards and comments">${ic('info', 'sm')}<span class="hide-m">Brief and standards</span><span class="only-m">Notes</span></button>${ready ? `<button class="btn primary sm hide-m" data-act="submit" data-bk="${b.id}">Submit for review</button>` : ''}`,
    body: head + `<p class="tab-lede">${chip(st === 'empty' ? 'draft' : st)} ${lede}</p>
    <nav class="stepper" aria-label="Sections">${SEC.map((s, i) => `<button data-act="goto" data-i="${i}" ${i === cur ? 'aria-current="true"' : ''}><span class="d ${b.sec[s.id]}"></span>${s.s || s.n}<span class="sr">, ${STATUS[b.sec[s.id]]}</span></button>`).join('')}</nav>
    ${ready ? `<div class="sticky-sub only-m"><button class="btn primary block" data-act="submit" data-bk="${b.id}">Submit for review</button></div>` : ''}<div class="ed"><div>${manuscript(b, 'edit')}</div><aside class="side" aria-label="Brief, standards and comments"><section>${briefPanel(b)}</section><section><h3>Comments <span class="tiny muted">${S.comments.filter(c => c.book === b.id && !c.resolved).length} open</span></h3>${threadsPanel(b.id)}</section><section>${standardsPanel()}</section></aside></div>`,
    after: applyCur };
}
const applyCur = () => { if (!$('.sheet-page .pager')) return; $$('.msec').forEach((m, i) => m.classList.toggle('off', isPhone() && i !== cur)); $$('.stepper button').forEach((b, i) => b.toggleAttribute('aria-current', i === cur)); const p = $('.pager'); if (p) { $$('.btn', p)[0].hidden = cur === 0; const n = $$('.btn', p)[1], end = cur === SEC.length - 1, can = $('[data-act=submit]'); n.innerHTML = end ? (can ? 'Review and submit' : 'Back to the top') : `Next ${ic('right', 'sm')}`; n.dataset.act = end && can ? 'submit' : end ? 'step' : 'step'; n.dataset.d = end && !can ? -(SEC.length) : 1; n.dataset.bk = curBk; } };
matchMedia('(max-width:760px)').addEventListener('change', applyCur);
A.goto = el => { cur = Number(el.dataset.i); applyCur(); if (isPhone()) scrollTo({ top: 0 }); else $('#s-' + SEC[cur].id).scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' }); };
A.step = el => { cur = Math.min(SEC.length - 1, Math.max(0, cur + Number(el.dataset.d))); applyCur(); if (isPhone()) scrollTo({ top: 0 }); else $('#s-' + SEC[cur].id).scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' }); };
A.panel = el => { const b = BK(el.dataset.bk); sheet(`<h2>Brief and standards</h2><div class="side" style="position:static;display:block;max-height:none"><section>${b ? briefPanel(b) : ''}</section>${b ? `<section><h3>Comments</h3>${threadsPanel(b.id)}</section>` : ''}<section>${standardsPanel()}</section></div>`); };
document.addEventListener('input', e => {
  const t = e.target, p = t.closest?.('.para[data-bk]');
  if (p) { const b = BK(p.dataset.bk); b.text[p.dataset.sec][p.dataset.p] = p.innerText.replace(/\n$/, ''); touch(); updWc(b); }
  else if (t.dataset?.genre) { BK(t.dataset.genre).genre = t.value; touch(); }
  else if (t.dataset?.ci !== undefined && BK(curBk)) { BK(curBk).chars[t.dataset.ci][t.dataset.f] = t.value; touch(); updWc(BK(curBk)); if (t.dataset.f === 'role') rerender(); }
});
function updWc(b) { const n = wordsOf(b), min = BRIEF(b.brief).min; $$('.wc').forEach(e => e.textContent = n.toLocaleString()); $$('.wcbar').forEach(e => e.style.width = Math.min(100, n / min * 100) + '%'); }
A.startoutline = el => { const b = BK(el.dataset.id); b.started = true; hist(b, b.by, 'started the general outline', 'pen'); cur = 0; rerender(); toast('General outline started'); };
A.addpara = el => { BK(curBk).text[el.dataset.sec].push(''); persist(); render(); $$(`#s-${el.dataset.sec} .para`).at(-1).focus(); };
A.addchar = el => { BK(curBk).chars.push(card(el.dataset.r, '', '')); persist(); render(); const n = $$('.char .cn').at(-1); n.scrollIntoView({ block: 'center' }); n.focus(); toast(`${el.dataset.r} added`); };
A.rmchar = el => { const c = BK(curBk).chars[el.dataset.i]; sheet(`<h2>Remove ${esc(c.name || 'this role')}?</h2><p class="lede">The card and its profile are deleted from your outline. This cannot be undone.</p>`, { foot: `<button class="btn" data-act="close">Keep it</button><button class="btn primary" data-act="rmok" data-i="${el.dataset.i}">Remove</button>` }); };
A.rmok = el => { BK(curBk).chars.splice(el.dataset.i, 1); closeSheet(); rerender(); toast('Removed'); };
A.submit = el => {
  const b = BK(el.dataset.bk), ready = SEC.filter(s => ['draft', 'changes'].includes(b.sec[s.id])), min = BRIEF(b.brief).min, n = wordsOf(b);
  const empty = ready.filter(s => s.id === 'chars' ? !b.chars.length : !(b.text[s.id] || []).some(t => t.trim()));
  sheet(`<h2>Submit for review</h2><p class="lede">Claire is notified and these sections lock until she replies.</p>
    ${ready.map(s => `<div class="sumline"><span>${s.n}</span>${chip(b.sec[s.id])}</div>`).join('')}
    ${n < min ? `<div class="note" style="margin-top:18px">${ic('alert')}<div>The brief asks for about ${min.toLocaleString()} words and you have ${n.toLocaleString()}. You can still submit, but expect questions.</div></div>` : ''}
    ${empty.length ? `<div class="note" style="margin-top:12px">${ic('alert')}<div>${empty.map(s => s.n).join(', ')} ${empty.length > 1 ? 'are' : 'is'} empty.</div></div>` : ''}`,
    { foot: `<button class="btn" data-act="close">Keep editing</button><button class="btn primary" data-act="submitok" data-bk="${b.id}">Submit for review</button>` });
};
A.submitok = el => {
  const b = BK(el.dataset.bk), re = secOf(b, 'changes').length, k = secOf(b, 'draft').length + re;
  SEC.forEach(s => { if (['draft', 'changes'].includes(b.sec[s.id])) b.sec[s.id] = 'submitted'; });
  b.sub.outline = TODAY_ISO; hist(b, b.by, re ? `resubmitted ${k} section${k > 1 ? 's' : ''}` : 'submitted the general outline', 'pen');
  notify('d', 'pen', `${ME.name} submitted the general outline of ${titleOf(b)}`, `#/d/review/${b.id}/outline`);
  closeSheet(); rerender(); toast('Submitted for review. Claire has been notified.');
};

/* ---------- chapters tab ---------- */
const CHF = [['', 'All'], ['empty', 'Not started'], ['draft', 'Draft'], ['submitted', 'Submitted'], ['changes', 'Changes requested'], ['approved', 'Approved']];
function chaptersTab(b, head, crumb) {
  if (!unlocked(b)) {
    const o = outlineState(b), why = o === 'submitted' ? 'Your general outline is with Claire for review.' : o === 'changes' ? 'Claire asked for changes to your general outline.' : o === 'empty' ? 'You have not started the general outline yet.' : 'Your general outline is still a draft.';
    return { nav: 'books', crumb, back: '#/w/books', wide: true, body: head + `<div class="empty paper">${ic('lock', 'lg')}<div class="title-d">Unlocks when Claire approves your general outline</div><p>${why} ${secOf(b, 'approved').length} of ${SEC.length} sections are approved so far.</p><a class="btn primary" style="margin-top:20px" href="#/w/book/${b.id}/outline">Go to the general outline</a></div>` };
  }
  const f = new URLSearchParams(location.hash.split('?')[1] || '').get('f') || '', list = b.chap.filter(c => !f || c.status === f || (f === 'submitted' && c.status === 'editreq'));
  const ap = chapN(b, 'approved'), x = nextOf(b), drafts = b.chap.filter(c => c.status === 'draft').length, rate = OUT(b.by).rate;
  return { nav: 'books', crumb, back: '#/w/books', wide: true, body: head + `
    <p class="quota ${atLimit(b.by) ? 'full' : ''}">${ic('clock', 'sm')} ${limitLine(b.by)}${atLimit(b.by) ? ` · ${esc(limitMsg(b.by))}` : ''}</p>
    <div class="ch-sum"><div class="facts" style="margin:0"><div><b>${ap} of ${b.chap.length}</b><span>chapters approved</span></div><div><b>${chapN(b, 'submitted') + chapN(b, 'editreq')}</b><span>with Claire</span></div>${b.prob ? '<div><b>Chapters 1 to 5</b><span>probation scope</span></div>' : `<div><b>${money(ap * rate)}</b><span>earned on this book at ${money(rate)}</span></div>`}</div>
    <div class="bar" aria-hidden="true"><i style="width:${pct(ap, b.chap.length)}%"></i></div>
    <div class="acts">${x && !x.wait ? (atLimit(b.by) && x.label.startsWith('Start') ? `<button class="btn primary" disabled aria-describedby="lim-why">${esc(x.label)}</button><span class="small why" id="lim-why">Monthly limit reached</span>` : `<a class="btn primary" href="${x.href}">${esc(x.label)}</a>`) : ''}${drafts ? `<button class="btn" data-act="batch" data-bk="${b.id}">Submit a batch</button>` : ''}</div></div>
    <div class="seg ch-filter" role="group" aria-label="Filter chapters">${CHF.map(([k, l]) => `<a href="#/w/book/${b.id}/chapters${k ? '?f=' + k : ''}" aria-pressed="${f === k}" role="button">${l} <span class="muted">${k ? (k === 'submitted' ? chapN(b, 'submitted') + chapN(b, 'editreq') : chapN(b, k)) : b.chap.length}</span></a>`).join('')}</div>
    <div class="rows">${list.map(c => { const ch = chapOf(b, c.n), wc = chWords(ch); return `<a class="row ch-row ${c.status === 'approved' ? 'locked' : ''}" href="#/w/book/${b.id}/ch/${c.n}"><span class="num">${c.n}</span><div class="rmain"><div class="rt">${esc(ch.t || (c.status === 'empty' ? 'Not started' : 'Untitled chapter'))}</div><div class="rs">${c.status === 'empty' ? 'Start when you are ready' : `${wc} words · ${ch.beats.filter(x => x.trim()).length} beats`}${c.status === 'changes' ? ' · see Claire\'s note' : ''}</div></div><div class="rend">${c.status === 'approved' ? ic('lock', 'sm') : ''}${chip(c.status === 'empty' ? 'draft' : c.status === 'editreq' ? 'submitted' : c.status, STATUS[c.status])}</div></a>`; }).join('') || `<div class="empty"><p>No chapters with this status. <a href="#/w/book/${b.id}/chapters">Show all chapters</a>.</p></div>`}</div>` };
}
A.batch = el => {
  const b = BK(el.dataset.bk), d = b.chap.filter(c => c.status === 'draft');
  sheet(`<h2>Submit a batch</h2><p class="lede">Pick the drafts to send to Claire. Each needs at least ${CH_MIN} words and a final hook. Approved chapters lock and count toward your pay.</p><p class="quota ${atLimit(b.by) ? 'full' : ''}">${ic('clock', 'sm')} ${limitLine(b.by)} · ${atLimit(b.by) ? esc(limitMsg(b.by)) : `${leftOf(b.by)} more allowed`}</p>${d.map(c => { const ch = chapOf(b, c.n), why = subBlock(b, ch); return `<label class="pick ${why ? 'off' : ''}"><input type="checkbox" value="${c.n}" ${why ? 'disabled' : 'checked'} data-batch><span><b>Chapter ${c.n}</b> · ${esc(ch.t || 'Untitled')}<br><span class="small muted">${why ? esc(why) : chWords(ch) + ' words · ready'}</span></span></label>`; }).join('')}`,
    { foot: `<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="batchok" data-bk="${b.id}" ${atLimit(b.by) ? 'disabled' : ''}>Submit batch</button>` });
};
A.batchok = el => {
  const b = BK(el.dataset.bk), ns = $$('[data-batch]:checked').map(i => Number(i.value)); if (!ns.length) { toast('Pick at least one ready chapter'); return; }
  if (ns.length > leftOf(b.by)) { toast(atLimit(b.by) ? limitMsg(b.by) : `You can submit ${leftOf(b.by)} more this month. Untick ${ns.length - leftOf(b.by)}.`); return; }
  const cs = b.chap.filter(c => ns.includes(c.n)); cs.forEach(c => c.status = 'submitted'); b.sub.chapters = TODAY_ISO;
  hist(b, b.by, 'submitted ' + chRange(cs).toLowerCase(), 'list'); countSubs(b.by, cs.length); notify('d', 'list', `${ME.name} submitted ${chRange(cs).toLowerCase()} of ${titleOf(b)}`, `#/d/review/${b.id}/chapters`);
  closeSheet(); rerender(); toast(`Batch submitted: ${chRange(cs).toLowerCase()}`);
};

/* ---------- chapter editor: point of view, beats, notes, final hook ---------- */
function chapterPage(b, n) {
  n = Number(n); const c = b.chap[n - 1], base = `#/w/book/${b.id}`;
  if (!c || !Number.isInteger(n)) return nf('w', `Chapter ${esc(String(n))} is not in this book`, `${titleOf(b)} has ${b.chap.length} chapters.`, base + '/chapters', 'Back to chapters');
  if (!unlocked(b)) { location.replace(base + '/chapters'); return { raw: '' }; }
  curBk = b.id;
  const ch = chapOf(b, n), noStart = c.status === 'empty' && atLimit(b.by), edit = ['draft', 'empty', 'changes'].includes(c.status) && !noStart, note = b.chapNote?.[n], why = subBlock(b, ch), wc = chWords(ch);
  const ce = edit ? 'contenteditable="plaintext-only"' : 'contenteditable="false"';
  const ed = (f, ph, label, v) => `<div class="para ph" ${ce} data-ch="${n}" data-f="${f}" data-ph="${ph}" role="textbox" aria-multiline="true" aria-label="${label}">${esc(v)}</div>`;
  const pv = (k, v, label, ph) => `<input class="in" data-chf="${k}" value="${esc(v)}" aria-label="${label}" placeholder="${ph}" ${edit ? '' : 'disabled'}>`;
  const prevNext = `<nav class="ch-nav" aria-label="Chapters">${n > 1 ? `<a class="btn sm quiet" href="${base}/ch/${n - 1}">${ic('left', 'sm')} Chapter ${n - 1}</a>` : '<span></span>'}${n < b.chap.length ? `<a class="btn sm quiet" href="${base}/ch/${n + 1}">Chapter ${n + 1} ${ic('right', 'sm')}</a>` : ''}</nav>`;
  return { nav: 'books', crumb: `Chapter ${n}`, back: base + '/chapters', wide: true, top: edit ? `<div class="autosave" role="status" aria-live="polite"><i></i><span>Saved</span></div><button class="btn sm narrow-only" data-act="panel" data-bk="${b.id}" aria-label="Brief and standards">${ic('info', 'sm')}<span class="hide-m">Standards</span><span class="only-m">Notes</span></button>` : '',
    body: `${bc([['My books', '#/w/books'], [titleOf(b), base + '/chapters'], ['Chapter ' + n]])}
    <div class="phead ch-head"><div><div class="kick">Chapter ${n} of ${b.chap.length}</div><h1 class="para ph" ${ce} data-ch="${n}" data-f="t" data-ph="Chapter title" style="margin:0;padding:0;display:block">${esc(ch.t)}</h1></div><div class="acts">${chip(c.status === 'empty' ? 'draft' : c.status === 'editreq' ? 'submitted' : c.status, STATUS[c.status])}</div></div>
    ${prevNext}
    ${note && c.status === 'changes' ? `<div class="changes-note" style="max-width:760px">${ic('flag', 'sm')}<div><b>Claire asks:</b> ${esc(note.t || note)}${note.tag ? ` <span class="stdtag">${esc(note.tag)}</span>` : ''}</div></div>` : ''}${noStart ? `<div class="changes-note" style="max-width:760px">${ic('clock', 'sm')}<div><b>You can't start a new chapter this month.</b> ${esc(limitMsg(b.by))} Drafts you already have stay editable.</div></div>` : ''}${c.status === 'approved' ? `<p class="locked-note">${ic('lock', 'sm')} Approved and locked. To change it, request an edit.</p>` : c.status === 'submitted' ? `<p class="locked-note">${ic('clock', 'sm')} With Claire for review.</p>` : c.status === 'editreq' ? `<p class="locked-note">${ic('clock', 'sm')} Edit requested. Claire will reopen it or reply.</p>` : ''}
    <div class="ed"><div class="paper ch-page">
      <section class="ch-sec"><h2 class="h2">Point of view</h2><p class="help">Name the character telling this chapter. If the perspective shifts, say at which beat.</p>
        <div class="pov">${pv('pov', ch.pov, 'Point of view character', 'Character name')}<label class="small muted" for="sw-btn">Switches at</label>${dd({ id: 'sw', opts: [[0, 'No switch'], ...ch.beats.slice(1).map((x, i) => [i + 2, `Beat ${i + 2}`])], value: ch.sw, attrs: 'data-chf="sw"', label: 'Point of view switches at', disabled: !edit })}${ch.sw ? pv('pov2', ch.pov2, 'Point of view after the switch', 'Switches to') : ''}</div></section>
      <section class="ch-sec"><h2 class="h2">Scene beats</h2><p class="help">A full paragraph per beat: what sparks it, the characters' choices and reactions, the emotional shift and the result. Brief sample lines are welcome.</p>
        <ol class="beats2">${ch.beats.map((x, i) => `<li><div class="beat-h"><b>Beat ${i + 1}</b>${ch.sw === i + 1 ? `<span class="chip plain">POV switches to ${esc(ch.pov2 || 'the other lead')}</span>` : ''}${edit && ch.beats.length > 1 ? `<button class="iconbtn rm" data-act="rmbeat" data-n="${n}" data-i="${i}" aria-label="Remove beat ${i + 1}">${ic('trash', 'sm')}</button>` : ''}</div>${`<div class="para ph" ${ce} data-ch="${n}" data-beat="${i}" data-ph="${BEAT_PH}" role="textbox" aria-multiline="true" aria-label="Beat ${i + 1}">${esc(x)}</div>`}</li>`).join('')}</ol>
        ${edit ? `<button class="btn sm" data-act="addbeat" data-n="${n}">${ic('plus', 'sm')} Add beat</button>` : ''}</section>
      <section class="ch-sec"><h2 class="h2">Notes for the writer <span class="muted small" style="font-family:var(--ui)">optional</span></h2><p class="help">Tips on pacing, hidden motives, emotional tone, or clues to plant for later chapters.</p>${ed('notes', 'Write instructions here', 'Notes for the writer', ch.notes)}</section>
      <section class="ch-sec"><h2 class="h2">Final hook <span class="req">required</span></h2><p class="help">The exact moment the chapter cuts off: the twist, danger or unanswered question that makes the reader open the next chapter.</p>${ed('hook', 'Write the cliffhanger here', 'Final hook', ch.hook)}</section>
      <div class="ch-foot"><div class="wmeter"><div><b class="cw">${wc}</b> words <span class="muted">· aim for ${CH_MIN} to ${CH_GOAL}+</span></div><div class="bar" aria-hidden="true"><i class="cwbar ${wc >= CH_MIN ? 'ok' : ''}" style="width:${Math.min(100, wc / CH_GOAL * 100)}%"></i></div></div>
        ${edit ? `<p class="small why" id="why-${n}" role="status">${esc(why)}</p><div class="acts"><button class="btn" data-act="savech" data-n="${n}">Save draft</button><button class="btn primary" data-act="subch" data-n="${n}" aria-describedby="why-${n}" ${why ? 'disabled' : ''}>Submit for review</button></div>` : c.status === 'approved' ? `<div class="acts"><button class="btn" data-act="reqedit" data-n="${n}">Request edit</button></div>` : ''}</div>
    </div><aside class="side" aria-label="Standards"><section><h3>Chapter outline</h3><ul class="std plain">${CHREQ.map(([t, d]) => `<li><b>${esc(t)}</b><span class="small muted">${esc(d)}</span></li>`).join('')}</ul></section><section>${standardsPanel()}</section></aside></div>
    ${prevNext}` };
}
const chCtx = () => BK(curBk);
document.addEventListener('input', e => {
  const t = e.target, p = t.closest?.('[data-ch]'), k = t.dataset?.chf; if (!p && !k) return;
  const b = chCtx(); if (!b) return; const n = Number(p ? p.dataset.ch : location.hash.split('/ch/')[1]), ch = chapOf(b, n);
  if (p) { const v = p.innerText.replace(/\n$/, ''); if (p.dataset.beat !== undefined) ch.beats[p.dataset.beat] = v; else ch[p.dataset.f] = v; }
  else { ch[k] = k === 'sw' ? Number(t.value) : t.value; if (k === 'sw') { persist(); render(); return; } }
  const c = b.chap[n - 1]; if (c.status === 'empty') c.status = 'draft';
  touch(); const wc = chWords(ch), why = subBlock(b, ch);
  $$('.cw').forEach(x => x.textContent = wc); $$('.cwbar').forEach(x => { x.style.width = Math.min(100, wc / CH_GOAL * 100) + '%'; x.classList.toggle('ok', wc >= CH_MIN); });
  const w = $('#why-' + n); if (w) w.textContent = why; const s = $('[data-act=subch]'); if (s) s.disabled = !!why;
});
A.addbeat = el => { chapOf(chCtx(), el.dataset.n).beats.push(''); persist(); render(); $$('.beats2 .para').at(-1).focus(); };
A.rmbeat = el => { const ch = chapOf(chCtx(), el.dataset.n), i = Number(el.dataset.i); ch.beats.splice(i, 1); if (ch.sw > ch.beats.length) ch.sw = 0; rerender(); toast(`Beat ${i + 1} removed`); };
A.savech = el => { const b = chCtx(), c = b.chap[el.dataset.n - 1]; if (c.status === 'empty') c.status = 'draft'; rerender(); toast('Draft saved'); };
A.subch = el => {
  const b = chCtx(), n = Number(el.dataset.n), why = subBlock(b, chapOf(b, n)); if (why) { toast(why); return; }
  b.chap[n - 1].status = 'submitted'; b.sub.chapters = TODAY_ISO; hist(b, b.by, `submitted chapter ${n}`, 'list'); countSubs(b.by, 1);
  notify('d', 'list', `${ME.name} submitted chapter ${n} of ${titleOf(b)}`, `#/d/review/${b.id}/chapters`); rerender(); toast(`Chapter ${n} submitted for review`);
};
A.reqedit = el => sheet(`<h2>Request an edit</h2><p class="lede">Approved chapters are locked. Tell Claire what you would like to change and why. She will reopen the chapter or reply.</p><div class="field"><label for="why">What needs to change?</label><textarea class="ta" id="why" placeholder="For example: the uncle's offer now happens before the wedding, so beat 2 no longer works."></textarea><div class="err" id="why-e" role="alert" hidden></div></div>`, { foot: `<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="reqok" data-n="${el.dataset.n}">Send request</button>` });
A.reqok = el => { if (!$('#why').value.trim()) { showErr('why', 'Say what needs to change.'); $('#why').focus(); return; } const b = chCtx(), n = Number(el.dataset.n); b.chap[n - 1].status = 'editreq'; b.chapNote[n] = { t: 'Edit request: ' + $('#why').value.trim() }; b.sub.chapters = TODAY_ISO; hist(b, b.by, `asked to edit chapter ${n}`, 'flag'); notify('d', 'flag', `${ME.name} asked to edit chapter ${n} of ${titleOf(b)}`, `#/d/review/${b.id}/chapters`); closeSheet(); rerender(); toast('Request sent'); };

/* ---------- pay ---------- */
R['w/pay'] = () => {
  const pbk = probBook(S.me), pap = pbk ? pbk.chap.filter(c => c.status === 'approved') : [];
  if (!contracted(S.me)) return { nav: 'pay', crumb: 'Pay', body: `<div class="phead"><div><h1>Pay</h1></div></div>${pbk ? `<section class="mb-group"><h2 class="h2">Probation work</h2><div class="paper ledger">${pbk.chap.map(c => `<div class="row"><span class="num" style="font:400 24px var(--display);width:36px;color:var(--walnut)">${c.n}</span><div class="rmain"><div class="rt">Chapter ${c.n} outline</div><div class="rs">${STATUS[c.status]}</div></div><div class="rend">${c.status === 'approved' ? chip('submitted', 'Pending contract') : ''}</div></div>`).join('')}</div>
    <div class="note" style="margin-top:16px">${ic('info')}<div><b>Probation is paid only if it passes.</b> When you sign a contract, your approved probation chapter outlines${pap.length ? ` (${pap.length} so far)` : ''} are counted at your new rate in that month's payout. If probation ends without a contract, probation work is not paid.</div></div></section>` : ''}<div class="empty paper">${ic('wallet', 'lg')}<div class="title-d">Your rate is set when you sign your contract</div><p>Contracted outliners are paid for every chapter outline Claire approves, between the 25th and the 30th of the following month. Rates run from $0.50 to $20.00 per approved chapter outline.</p><a class="btn" style="margin-top:20px" href="${pendingDocs(S.me).length ? '#/w/contracts' : '#/w/books'}">${pendingDocs(S.me).length ? 'Sign your contract' : 'Go to my books'}</a></div>` };
  const o = OUT(S.me), nov = approvedIn(S.me, MONTH), oct = approvedIn(S.me, '2026-10'), inRev = mine().reduce((a, b) => a + chapN(b, 'submitted'), 0);
  const rows = [['November 2026', nov, o.rate, 'Pays 25 to 30 December', 'Pending'], ...(oct ? [['October 2026', oct, o.rate, 'Paid 27 November', 'Paid']] : []), ...(S.me === 'priya' ? [['September 2026', 18, 2.25, 'Paid 28 October', 'Paid'], ['August 2026', 11, 2.25, 'Paid 26 September', 'Paid']] : [])].filter(r => r[1] || r[4] === 'Pending');
  const perBook = mine().map(b => [b, b.chap.filter(c => c.status === 'approved' && c.ap === MONTH).length]).filter(x => x[1]);
  const probLine = mine().find(b => b.probPaid);
  return { nav: 'pay', crumb: 'Pay', body: `<div class="phead"><div><h1>Pay</h1><p>You are paid for every chapter outline Claire approves. The general outline is not paid on its own; it unlocks the chapters you are paid for.</p></div></div>
  <div class="pay-hero"><div class="pay-main"><div class="small">Earned in November</div><div class="figure xl">${fig(nov * o.rate, 'money')}</div><p>${nov ? `${fig(nov)} approved chapter outline${nov > 1 ? 's' : ''} at ${money(o.rate)}.` : 'No approved chapter outlines yet this month.'}${inRev ? ` ${inRev} more ${inRev > 1 ? 'are' : 'is'} with Claire.` : ''}</p></div>
    <div class="pay-figs"><div><span class="small muted">Your rate</span><b class="figure">${money(o.rate)}</b><span class="small muted">per approved chapter outline</span></div><div><span class="small muted">Next payday</span><b class="figure">25 to 30 Dec</b><span class="small muted">Each month's approvals are paid the following month</span></div></div></div>
  ${perBook.length ? `<div class="band"><h2 class="h2">November by book</h2><div class="paper ledger rows-p">${perBook.map(([b, k]) => `<a class="row" href="#/w/book/${b.id}/chapters">${cover(BRIEF(b.brief), 'xs')}<div class="rmain"><div class="rt">${esc(titleOf(b))}</div><div class="rs">${b.probPaid ? `Probation work · ${b.probPaid} chapter outline${b.probPaid > 1 ? 's' : ''} · counted when you signed${k > b.probPaid ? ` · plus ${k - b.probPaid} since` : ''}` : `${k} chapter outline${k > 1 ? 's' : ''} approved in November`}</div></div><div class="rend"><b>${money(k * o.rate)}</b></div></a>`).join('')}</div></div>` : ''}
  <div class="band"><h2 class="h2">History</h2>${rows.some(r => r[1]) ? `<div class="paper ledger rows-p">${rows.map(r => `<div class="row"><div class="rmain"><div class="rt">${r[0]}</div><div class="rs">${r[1]} chapters at ${money(r[2])} · ${r[3]}</div></div><div class="rend"><b>${money(r[1] * r[2])}</b>${chip(r[4] === 'Paid' ? 'approved' : 'draft', r[4])}</div></div>`).join('')}</div>` : `<div class="empty paper"><img src="${MARK}" alt=""><div class="title-d">Nothing earned yet</div><p>Your first approved chapter outline starts your pay history.</p><a class="btn" style="margin-top:16px" href="#/w/briefs">Browse open briefs</a></div>`}
  <p class="small muted" style="margin-top:20px;max-width:60ch">Your rate is set by the owner between $0.50 and $20.00 and reviewed every quarter. Questions about a payment? <button class="linkbtn inline" data-act="chatopen">Ask Claire</button>.</p></div>` };
};

/* ---------- guidelines ---------- */
R['w/guide'] = () => ({ nav: 'guide', crumb: 'Guidelines', body: `<div class="phead"><div><h1>Outliner guidelines</h1><p>What Claire looks for in every general outline and chapter outline. The same standards sit beside both editors.</p></div></div>
  <section class="band"><h2 class="h2">Core story standards</h2><ol class="stdlist">${STANDARDS.map(([n, d]) => `<li><b>${esc(n)}</b><p>${esc(d)}</p></li>`).join('')}</ol></section>
  <section class="band"><h2 class="h2">Chapter outline requirements</h2><div class="paper ledger">${CHREQ.map(([t, d]) => `<div class="row"><div class="rmain"><div class="rt">${esc(t)}</div><div class="rs">${esc(d)}</div></div></div>`).join('')}</div></section>
  <section class="band"><h2 class="h2">The template</h2><div class="paper ledger">${[['Story title and genre', HELP.title], ['Blurb', HELP.blurb], ['Cast and character profiles', HELP.chars + ' Heroine: ' + ROLES.Heroine + ' Hero: ' + ROLES.Hero + ' If there is more than one male lead, profile each one. Antagonist or key supporting role: ' + ROLES['Antagonist or key supporting role']], ['Full general outline', HELP.plot], ['Chapter outline', 'Point of view: name the character telling the chapter and the beat where it switches, if it does. Scene beats: a full paragraph for each beat. Notes for the writer, optional. Final hook: the exact moment the chapter cuts off.']].map(([t, d]) => `<div class="row"><div class="rmain"><div class="rt">${esc(t)}</div><div class="rs">${esc(d)}</div></div></div>`).join('')}</div>
  <p class="small muted" style="margin-top:16px">Questions about a standard? <button class="linkbtn inline" data-act="chatopen">Ask Claire</button>.</p></section>` });

/* ---------- old v2 links land on the right book ---------- */
const OLD = { A: 'moon', B: 'don' };
R['w/outline'] = ([k]) => { location.replace(`#/w/book/${OLD[k] || k}/outline`); return { raw: '' }; };
R['w/chapters'] = ([k]) => { location.replace(`#/w/book/${OLD[k] || k}/chapters`); return { raw: '' }; };
R['w/chapter'] = ([k, n]) => { location.replace(`#/w/book/${OLD[k] || k}/ch/${n}`); return { raw: '' }; };

/* ---------- contracts ---------- */
const docRow = (d, base) => `<a class="row" href="${base}${d.id}">${ic(d.st === 'signed' ? 'check' : 'pen')}<div class="rmain"><div class="rt">${esc(DOCS[d.type].t)}${d.book && BK(d.book) ? ` · ${esc(titleOf(BK(d.book)))}` : ''}</div><div class="rs">${d.st === 'signed' ? `Signed ${esc(d.signed)} by ${esc(d.name)}` : `Sent ${esc(d.sent)} · waiting for your signature`}</div></div><div class="rend">${chip(d.st === 'signed' ? 'approved' : 'changes', d.st === 'signed' ? 'Signed' : 'To sign')}${ic('right', 'sm')}</div></a>`;
R['w/contracts'] = ([id]) => {
  if (id) return docPage(id);
  const mineD = S.docs.filter(d => d.who === S.me), pend = mineD.filter(d => d.st === 'pending'), done = mineD.filter(d => d.st === 'signed'), st = stageOf(S.me);
  return { nav: 'contracts', crumb: 'Contracts', body: `<div class="phead"><div><h1>Contracts</h1><p>${st === 'contracted' ? `You are contracted at ${money(OUT(S.me).rate)} per approved chapter outline.` : st === 'offered' ? `Claire offered you a contract at ${money(S.people[S.me].offer)} per approved chapter outline. Sign every document to accept it.` : 'Contracts are offered once your probation work is reviewed.'}</p></div><div class="acts"><span class="chip ${st === 'contracted' ? 'approved' : 'submitted'}">${esc(standing(S.me))}</span></div></div>
    ${pend.length ? `<section class="mb-group"><h2 class="h2">To sign <span class="muted small">${pend.length}</span></h2><div class="paper ledger">${pend.map(d => docRow(d, '#/w/contracts/')).join('')}</div></section>` : ''}
    ${done.length ? `<section class="mb-group"><h2 class="h2">Signed <span class="muted small">${done.length}</span></h2><div class="paper ledger">${done.map(d => docRow(d, '#/w/contracts/')).join('')}</div></section>` : ''}
    ${mineD.length ? '' : `<div class="empty paper">${ic('pen', 'lg')}<div class="title-d">No documents yet</div><p>${st === 'ended' ? 'Your probation has ended.' : 'When Claire has reviewed your probation book, she offers a contract: a Work for Hire agreement and a Non-Disclosure Agreement to sign here.'}</p><a class="btn" style="margin-top:20px" href="#/w/books">Go to my books</a></div>`}` };
};
function docPage(id) {
  const d = S.docs.find(x => x.id === id && x.who === S.me);
  if (!d) return nf('w', 'Document not found', 'It may have been withdrawn, or the link is old.', '#/w/contracts', 'Back to contracts');
  const T = DOCS[d.type], rate = S.people[S.me]?.offer ?? OUT(S.me).rate;
  return { nav: 'contracts', crumb: T.t, back: '#/w/contracts', body: `${bc([['Contracts', '#/w/contracts'], [T.t]])}
    <article class="brief-page doc-page"><p class="kick">dramreads · ${esc(T.t)}</p><h1 class="brief-title" style="font-size:36px;margin:6px 0 18px">${esc(T.t)}</h1>
    <p class="small muted" style="margin-bottom:20px">Between dramreads and ${esc(ME.name)} (${esc(ME.email)}).${d.type === 'wfh' ? ` Rate: ${money(rate)} per approved chapter outline.` : ''}${d.book && BK(d.book) ? ` Book: ${esc(titleOf(BK(d.book)))}.` : ''} Sent ${esc(d.sent)}.</p>
    ${T.body.map((p, i) => `<p class="doc-p">${i ? `<b>${i}.</b> ` : ''}${esc(p)}</p>`).join('')}
    ${d.st === 'signed' ? `<div class="signed">${ic('check')}<div><b>Signed</b><br><span class="sig">${esc(d.name)}</span><span class="small muted">${esc(d.signed)}</span></div></div>`
      : `<form class="signbox" data-form="sign" data-id="${d.id}" novalidate><label class="check"><input type="checkbox" name="read" id="sread"><span>I have read this ${esc(T.t.toLowerCase())}.</span></label><div class="field"><label for="sname">Type your full name to sign</label><input class="in sig-in" id="sname" name="name" autocomplete="name" placeholder="${esc(ME.name)}"><div class="hint">It must match the name on your account: ${esc(ME.name)}.</div><div class="err" id="sname-e" role="alert" hidden></div></div><button class="btn primary" type="submit">Sign</button></form>`}</article>
    <p style="margin-top:20px"><a href="#/w/contracts">Back to contracts</a></p>` };
}
FORMS.sign = f => {
  const d = S.docs.find(x => x.id === f.dataset.id), v = f.name.value.trim();
  if (!f.read.checked) { showErr('sname', 'Tick the box to confirm you have read it.'); f.read.focus(); return; }
  if (v.toLowerCase() !== ME.name.toLowerCase()) { showErr('sname', `Type your full name exactly: ${ME.name}.`); f.name.focus(); return; }
  d.st = 'signed'; d.name = v; d.signed = nowStamp();
  const p = S.people[S.me] ||= {}, left = pendingDocs(S.me).length;
  if (!left && p.stage === 'offered') {
    p.stage = 'contracted'; p.rate = p.offer; p.since = todayL() + ', 2026'; syncOut();
    const pb = probBook(S.me);
    if (pb) { const ap = pb.chap.filter(c => c.status === 'approved' && !c.ap); ap.forEach(c => c.ap = MONTH); pb.probPaid = ap.length; pb.prob = false; pb.wasProb = true; const len = BRIEF(pb.brief).len; while (pb.chap.length < len) pb.chap.push({ n: pb.chap.length + 1, status: 'empty' }); if (pb.st === 'complete') { pb.st = 'active'; delete pb.done; } hist(pb, '', `Contract signed. ${ap.length} probation chapter outline${ap.length === 1 ? '' : 's'} counted at ${money(p.rate)}; chapters 6 to ${len} unlocked`, 'check'); }
    notify('d', 'check', `${ME.name} signed every document. Contracted at ${money(p.rate)}`, '#/d/outliner/' + S.me);
    persist(); toast('Signed. You are contracted and the brief board is open.'); location.hash = '#/w/contracts'; return;
  }
  notify('d', 'pen', `${ME.name} signed the ${DOCS[d.type].t}`, '#/d/outliner/' + S.me);
  persist(); toast(left ? `Signed. ${left} more to sign.` : 'Signed'); location.hash = left ? '#/w/contracts/' + pendingDocs(S.me)[0].id : '#/w/contracts';
};
