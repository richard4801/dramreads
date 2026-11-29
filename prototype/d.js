/* Editor desk screens: requests, the review queue and books, plus briefs, outliners, library, payroll and team. */
const isOwner = () => S.role === 'owner';
const stg = bk => (S.stage ||= {})[bk] ||= {};
const PAYDAY = 'Dec 25 to 30';
const totalPay = () => OUTLINERS.filter(o => contracted(o.id)).reduce((a, o) => a + monthN(o) * o.rate, 0);
const fname = id => OUT(id).name.split(' ')[0];
const activeOf = o => ALLBOOKS().filter(b => b.by === o.id && isOpen(b)).map(titleOf).join(', ') || 'No active book';
const stdSelect = (id, v = '') => `<div class="field"><label for="${id}-btn">Standard <span class="muted" style="font-weight:400">(optional)</span></label>${dd({ id, opts: [['', 'None'], ...[...STANDARDS, ...CHREQ.slice(0, 3)].map(([n]) => [n, n])], value: v, label: 'Standard' })}<div class="hint">Tag the note with the guideline it is about, so feedback uses the same words as the guide.</div></div>`;

/* ---------- overview ---------- */
R['d/overview'] = () => {
  const q = queue(), rq = pendingReqs(), late = ALLBOOKS().filter(overdue), un = unreadN('d');
  const needs = [
    ...(S.apps.some(a => a.st === 'new') ? [[S.apps.filter(a => a.st === 'new').length, 'new application' + (S.apps.filter(a => a.st === 'new').length > 1 ? 's' : ''), S.apps.filter(a => a.st === 'new').map(a => a.name).join(' · '), '#/d/applications', 'Read']] : []),
    ...OUTLINERS.filter(o => stageOf(o.id) === 'invited' && S.people[o.id]?.created && !probBook(o.id)).map(o => [1, 'new outliner needs a probation brief', o.name, '#/d/outliner/' + o.id, 'Assign']),
    ...OUTLINERS.filter(o => stageOf(o.id) === 'probation' && probBook(o.id)?.st === 'complete').map(o => [1, 'probation ready for your decision', `${o.name} · general outline and chapters 1 to 5 approved`, '#/d/outliner/' + o.id, 'Decide']),
    ...(rq.length ? [[rq.length, 'claim request' + (rq.length === 1 ? '' : 's') + ' to decide', rq.slice(0, 2).map(r => `${fname(r.by)} for ${BRIEF(r.brief).t}`).join(' · '), '#/d/requests', 'Decide']] : []),
    ...q.map(x => [1, `${x.kind === 'outline' ? 'General outline' : 'Chapter batch'} to review`, `${OUT(x.b.by).name} · ${titleOf(x.b)} · ${x.what} · waiting ${ageOf(x.at)}`, x.href, 'Review']),
    ...OUTLINERS.filter(o => atLimit(o.id)).map(o => [1, 'outliner at the monthly limit', `${o.name} · ${limitLine(o.id)}`, '#/d/outliner/' + o.id, 'Raise']),
    ...late.map(b => [1, 'book running late', `${OUT(b.by).name} · ${titleOf(b)}, ${-daysLeft(b.due)} days over`, '#/d/book/' + b.id, 'Open']),
    ...(un ? [[un, 'unread chat' + (un === 1 ? '' : 's'), 'Outliners are waiting for a reply', '#/d/messages', 'Reply']] : []),
  ];
  const bs = S.briefs, ab = ALLBOOKS().filter(isOpen);
  const pipe = [['Draft', bs.filter(b => b.status === 'draft').length, '#D3C7C1'], ['Open', bs.filter(b => b.status === 'open' && !rq.some(r => r.brief === b.id)).length, '#E86F5C'], ['Requested', new Set(rq.map(r => r.brief)).size, '#C98A3C'], ['General outline', ab.filter(b => !unlocked(b)).length, '#8D5FC2'], ['Chapters', ab.filter(unlocked).length, '#2B1E1C'], ['Complete', ALLBOOKS().filter(b => b.st === 'complete').length, '#3E8A66']];
  return { nav: 'overview', crumb: 'Overview', body: `<div class="phead"><div><h1>Good morning, Claire</h1><p>${needs.length ? `${needs.reduce((a, n) => a + n[0], 0)} things are waiting on you.` : 'Nothing is waiting on you.'}</p></div></div>
  <div class="home-grid" style="margin-top:0"><section aria-labelledby="nm"><h2 class="h2" id="nm" style="margin-bottom:6px">What needs you</h2>
    ${needs.length ? `<div class="paper ledger needs">${needs.map(n => `<a class="row" href="${n[3]}"><span class="figure need-n">${fig(n[0])}</span><div class="rmain"><div class="rt">${n[1]}</div><div class="rs">${esc(n[2])}</div></div><span class="btn sm">${n[4]}</span></a>`).join('')}</div>` : `<div class="empty"><img src="${MARK}" alt=""><div class="title-d">All clear</div><p>No claims, reviews or late books. Go and read something from the library.</p><a class="btn" href="#/d/library">Open the library</a></div>`}
    <div class="band"><div class="sec-h"><h2 class="h2">Pipeline at a glance</h2><a href="#/d/books">All books</a></div><div class="pipe" role="img" aria-label="${pipe.map(p => p[1] + ' ' + p[0]).join(', ')}">${pipe.map(p => `<i style="flex:${p[1]};background:${p[2]}"></i>`).join('')}</div><div class="legend">${pipe.map(p => `<span><s style="background:${p[2]}"></s>${p[0]} <b>${p[1]}</b></span>`).join('')}</div></div></section>
    <aside class="home-side"><div class="walnut-card"><div class="sec-h"><h2 class="h2">Next payday</h2><a href="#/d/payroll">Payroll</a></div><div class="figure">${fig(totalPay(), 'money')}</div><p class="small">${PAYDAY}, across ${OUTLINERS.length} outliners.</p></div>
    <div class="quick"><h2 class="h2">Quick links</h2><a class="row" href="#/d/brief-new">${ic('plus')}<div class="rmain rt">Create a brief</div>${ic('right', 'sm')}</a><a class="row" href="#/d/review">${ic('check')}<div class="rmain rt">Open the review queue</div>${ic('right', 'sm')}</a><a class="row" href="#/d/library">${ic('grid')}<div class="rmain rt">Open the library</div>${ic('right', 'sm')}</a></div></aside></div>
  <section class="band desk-shelf" aria-labelledby="ip"><div class="sec-h"><h2 class="h2" id="ip">On the desk</h2><a href="#/d/books">All books</a></div><div class="shelf-row">${ab.map(b => `<a href="#/d/book/${b.id}">${book3d(BRIEF(b.brief), 'sm')}<span class="rt">${esc(titleOf(b))}</span><span class="small muted">${esc(OUT(b.by).name)}</span></a>`).join('')}</div></section>` };
};

/* ---------- requests ---------- */
R['d/requests'] = () => {
  const rq = pendingReqs(), done = S.reqs.filter(r => r.st === 'declined' && r.dec === todayL());
  return { nav: 'requests', crumb: 'Requests', body: `<div class="phead"><div><h1>Requests</h1><p>Outliners asking to write an open brief. Approving sets the deadline, creates the book and unlocks the premise for that outliner.</p></div></div>
  ${rq.length ? `<div class="paper ledger rows-p">${rq.map(r => { const o = OUT(r.by), b = BRIEF(r.brief), rivals = rq.filter(x => x.brief === r.brief).length - 1; return `<div class="row req">${avatar(o)}<div class="rmain"><div class="rt">${esc(o.name)} <span class="muted" style="font-weight:400">wants</span> <a href="#/d/briefs">${esc(b.t)}</a></div><div class="rec"><span><b>${esc(apprTxt(o))}</b></span><span><b>${o.chapters}</b> chapters approved</span><span><b>${o.late}</b> late</span><span>${esc(activeOf(o))}</span><span>Requested ${esc(r.ago || r.at)}</span></div>${rivals ? `<div class="small" style="color:var(--coral-ink);margin-top:4px">${rivals} other request${rivals > 1 ? 's' : ''} for this brief</div>` : ''}</div><div class="rend"><button class="btn sm" data-act="decline" data-id="${r.id}">Decline</button><button class="btn sm primary" data-act="approveclaim" data-id="${r.id}">Approve</button></div></div>`; }).join('')}</div>`
    : `<div class="empty paper"><img src="${MARK}" alt=""><div class="title-d">No requests waiting</div><p>When an outliner asks for an open brief, it shows up here with their record.</p><a class="btn" style="margin-top:16px" href="#/d/briefs">See the briefs board</a></div>`}
  ${done.length ? `<p class="small muted" style="margin-top:20px">Declined today: ${done.map(r => `${esc(OUT(r.by).name)} for ${esc(BRIEF(r.brief).t)}`).join(' · ')}</p>` : ''}` };
};
A.approveclaim = el => {
  const r = S.reqs.find(x => x.id === el.dataset.id), b = BRIEF(r.brief), o = OUT(r.by);
  sheet(`<h2>Approve ${esc(o.name)}</h2><p class="lede">${esc(b.t)}. ${esc(fname(r.by))} gets a notification, the premise unlocks and the deadline starts today.</p>
    <div class="field"><label for="due-btn">Deadline</label>${dueSel('due', b.days)}<div class="hint">The brief allows ${b.days} days. Change it if you agreed something else.</div><div class="err" id="due-e" role="alert" hidden></div></div>`,
    { foot: `<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="approveok" data-id="${r.id}">Approve claim</button>` });
};
const declineOthers = (briefId, keep) => S.reqs.filter(x => x.brief === briefId && x.st === 'pending' && x !== keep).forEach(x => { x.st = 'declined'; x.dec = todayL(); x.reason = 'Claire picked another outliner for this brief. Watch the board for the next one.'; notify(x.by, 'info', `${BRIEF(briefId).t} went to another outliner`, '#/w/books'); });
A.approveok = el => {
  const r = S.reqs.find(x => x.id === el.dataset.id), due = $('#due').value;
  if (!due || due <= TODAY_ISO) { showErr('due', 'Pick a date after today.'); $('#due').focus(); return; }
  const b = makeBook(r.brief, r.by, due, 'approved the claim'); r.st = 'approved'; declineOthers(r.brief, r);
  notify(r.by, 'check', `Claire approved your claim on ${titleOf(b)}. Deadline ${dateLabel(due)}`, '#/w/book/' + b.id);
  closeSheet(); rerender(); toast(`Claim approved. ${fname(r.by)} has been notified.`);
};
A.decline = el => {
  const r = S.reqs.find(x => x.id === el.dataset.id);
  sheet(`<h2>Decline this request</h2><p class="lede">${esc(OUT(r.by).name)} for ${esc(BRIEF(r.brief).t)}. They see your reason in My books.</p><div class="field"><label for="rsn">Reason</label><textarea class="ta" id="rsn" placeholder="For example: I need someone with more mafia plots for this one. Try the next werewolf brief."></textarea><div class="err" id="rsn-e" role="alert" hidden></div></div>`,
    { foot: `<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="declineok" data-id="${r.id}">Decline request</button>` });
};
A.declineok = el => {
  const r = S.reqs.find(x => x.id === el.dataset.id), v = $('#rsn').value.trim();
  if (!v) { showErr('rsn', 'Give a short reason so the outliner knows what to try next.'); $('#rsn').focus(); return; }
  r.st = 'declined'; r.dec = todayL(); r.reason = v; notify(r.by, 'info', `Your request for ${BRIEF(r.brief).t} was declined`, '#/w/books');
  closeSheet(); rerender(); toast('Request declined');
};

/* ---------- review queue ---------- */
let lastSent = null;
R['d/review'] = ([id, kind]) => {
  const OLDD = { A: 'moon', B: 'don' };
  if (OLDD[id]) { location.replace(`#/d/review/${OLDD[id]}/${location.hash.includes('chapters') ? 'chapters' : 'outline'}`); return { raw: '' }; }
  if (id) return reviewPage(id, kind);
  const q = queue();
  return { nav: 'review', crumb: 'Review', body: `<div class="phead"><div><h1>Review queue</h1><p>General outlines and chapter batches waiting for you, oldest first.</p></div></div>
  ${q.length ? `<div class="paper ledger rows-p">${q.map(x => `<a class="row" href="${x.href}">${cover(BRIEF(x.b.brief), 'xs')}<div class="rmain"><div class="rt">${esc(titleOf(x.b))}</div><div class="rs">${esc(x.what)} · ${esc(OUT(x.b.by).name)}</div></div><div class="rend"><span class="small ${ageOf(x.at).match(/^[3-9]|\d\d/) ? 'late' : 'muted'}">Waiting ${ageOf(x.at)}</span><span class="btn sm primary">Review</span></div></a>`).join('')}</div>`
    : `<div class="empty paper"><img src="${MARK}" alt=""><div class="title-d">The queue is empty</div><p>When an outliner submits a general outline or a chapter batch, it lands here.</p><a class="btn" style="margin-top:16px" href="#/d/books">See all books</a></div>`}` };
};
function reviewControls(bk, k, st) {
  if (st === 'draft') return `<p class="locked-note">${ic('clock', 'sm')} Not submitted yet.</p>`;
  if (st !== 'submitted' && st !== 'editreq') return '';
  const d = stg(bk)[k], a = `data-bk="${bk}" data-k="${k}"`;
  if (d) return `<div class="decide-sec">${chip(d.d === 'changes' ? 'changes' : 'approved', d.d === 'approved' ? (st === 'editreq' ? 'Keep approved, ready to send' : 'Approval ready to send') : d.d === 'draft' ? 'Reopen, ready to send' : 'Changes ready to send')}${d.tag ? `<span class="stdtag">${esc(d.tag)}</span>` : ''}${d.note ? `<span class="small muted">${esc(d.note)}</span>` : ''}<button class="btn sm quiet" data-act="undo" ${a}>Undo</button></div>`;
  if (st === 'editreq') return `<div class="decide-sec"><button class="btn sm primary" data-act="reopen" ${a}>Reopen for editing</button><button class="btn sm" data-act="approve" ${a}>Keep approved</button></div>`;
  return `<div class="decide-sec"><button class="btn sm primary" data-act="approve" ${a}>${ic('check', 'sm')} Approve</button><button class="btn sm" data-act="chg" ${a}>Request changes</button></div>`;
}
A.approve = el => { stg(el.dataset.bk)[el.dataset.k] = { d: 'approved' }; rerender(); };
A.reopen = el => { stg(el.dataset.bk)[el.dataset.k] = { d: 'draft' }; rerender(); };
A.undo = el => { delete stg(el.dataset.bk)[el.dataset.k]; rerender(); };
A.chg = el => {
  const k = el.dataset.k, nm = /^ch\d/.test(k) ? 'chapter ' + k.slice(2) : SEC.find(s => s.id === k).n.toLowerCase();
  sheet(`<h2>Request changes</h2><p class="lede">Tell the outliner what to change in ${esc(nm)}. They see this note at the top of it.</p><div class="field"><label for="cn">Your note</label><textarea class="ta" id="cn" placeholder="Be specific: what is missing, and what would make it work?"></textarea><div class="err" id="cn-e" role="alert" hidden></div></div>${stdSelect('ctag')}`,
    { foot: `<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="chgok" data-bk="${el.dataset.bk}" data-k="${k}">Add to decisions</button>` });
};
A.chgok = el => { const v = $('#cn').value.trim(); if (!v) { showErr('cn', 'Add a note so the outliner knows what to fix.'); $('#cn').focus(); return; } stg(el.dataset.bk)[el.dataset.k] = { d: 'changes', note: v, tag: $('#ctag').value }; closeSheet(); rerender(); toast('Added to decisions'); };
A.rest = el => { const b = BK(el.dataset.bk); (el.dataset.t === 'ch' ? reviewChaps(b).filter(c => c.status === 'submitted').map(c => 'ch' + c.n) : secOf(b, 'submitted').map(s => s.id)).forEach(k => { if (!stg(b.id)[k]) stg(b.id)[k] = { d: 'approved' }; }); rerender(); };
A.senddec = el => {
  const b = BK(el.dataset.bk), kind = el.dataset.t, st = stg(b.id), keys = Object.keys(st).filter(k => kind === 'ch' ? /^ch\d/.test(k) : !/^ch\d/.test(k)), who = fname(b.by);
  const ok = [], chg = [], reo = [];
  for (const k of keys) {
    const d = st[k];
    if (kind === 'ch') { const c = b.chap[Number(k.slice(2)) - 1]; if (c.status === 'submitted' && d.d === 'approved' && !b.prob) c.ap = MONTH; c.status = d.d; if (d.note) b.chapNote[c.n] = { t: d.note, tag: d.tag }; else if (d.d !== 'changes') delete b.chapNote[c.n]; (d.d === 'approved' ? ok : d.d === 'draft' ? reo : chg).push(c); }
    else { b.sec[k] = d.d; if (d.note) b.secNote[k] = { t: d.note, tag: d.tag }; (d.d === 'approved' ? ok : chg).push(SEC.find(s => s.id === k)); }
    delete st[k];
  }
  const link = kind === 'ch' ? `#/w/book/${b.id}/chapters` : `#/w/book/${b.id}/outline`;
  if (kind === 'ch') {
    if (ok.length) { hist(b, 'claire', `approved ${chRange(ok).toLowerCase()}`, 'check'); notify(b.by, 'check', `Claire approved ${chRange(ok).toLowerCase()} of ${titleOf(b)}`, link); }
    if (chg.length) { hist(b, 'claire', `asked for changes to ${chRange(chg).toLowerCase()}`, 'flag'); notify(b.by, 'flag', `Claire asked for changes to ${chRange(chg).toLowerCase()} of ${titleOf(b)}`, `#/w/book/${b.id}/ch/${chg[0].n}`); }
    if (reo.length) { hist(b, 'claire', `reopened ${chRange(reo).toLowerCase()} for editing`, 'pen'); notify(b.by, 'pen', `Claire reopened ${chRange(reo).toLowerCase()} for editing`, `#/w/book/${b.id}/ch/${reo[0].n}`); }
    if (b.chap.every(c => c.status === 'approved')) { b.st = 'complete'; b.done = todayL(); hist(b, '', b.prob ? 'Probation work approved: general outline and chapters 1 to 5' : 'Every chapter outline is approved. Book complete', 'check'); if (b.prob) notify('d', 'check', `${OUT(b.by).name} finished probation. Offer a contract or end probation`, '#/d/outliner/' + b.by); }
  } else {
    const names = a => a.length === SEC.length ? 'the general outline' : a.length > 2 ? `${a.length} sections` : a.map(s => s.n.toLowerCase()).join(' and ');
    if (unlocked(b)) { hist(b, 'claire', 'approved the general outline. Chapters unlocked', 'check'); notify(b.by, 'check', `Claire approved your general outline of ${titleOf(b)}. Chapters are unlocked`, `#/w/book/${b.id}/chapters`); }
    else { if (ok.length) hist(b, 'claire', `approved ${names(ok)}`, 'check'); if (chg.length) { hist(b, 'claire', `asked for changes to ${names(chg)}`, 'flag'); notify(b.by, 'flag', `Claire asked for changes to ${names(chg)} of ${titleOf(b)}`, link); } else if (ok.length) notify(b.by, 'check', `Claire approved ${names(ok)} of ${titleOf(b)}`, link); }
  }
  lastSent = { bk: b.id, kind: kind === 'ch' ? 'chapters' : 'outline', n: keys.length, who };
  rerender(); toast(`Decisions sent to ${who}`);
};
const decisionBar = (b, items, t) => {
  const st = stg(b.id), done = items.filter(k => st[k]).length, left = items.length - done;
  if (!items.length) return '';
  return `<div class="decide glass" role="region" aria-label="Decisions"><div class="txt"><b>${done} of ${items.length} decided</b><small>${left ? `${left} still waiting on you` : `Ready to send to ${esc(fname(b.by))}`}</small></div>${left ? `<button class="btn sm" data-act="rest" data-bk="${b.id}" data-t="${t}">Approve the rest</button>` : ''}<button class="btn primary" data-act="senddec" data-bk="${b.id}" data-t="${t}" ${done ? '' : 'disabled'}>Send decisions</button></div>`;
};
function chapterReview(b, c) {
  const ch = chapOf(b, c.n), wc = chWords(ch), req = c.status === 'editreq' ? b.chapNote[c.n] : null;
  return `<section class="msec"><div class="msec-h"><div><h2>Chapter ${c.n}. ${esc(ch.t || 'Untitled')}</h2><div class="sub">${wc} words · point of view: ${esc(ch.pov || 'not set')}${ch.sw ? `, switching to ${esc(ch.pov2 || 'another character')} at beat ${ch.sw}` : ''}</div></div>${chip(c.status === 'editreq' ? 'changes' : 'submitted', STATUS[c.status])}</div>
    ${req ? `<div class="changes-note">${ic('flag', 'sm')}<div>${esc(req.t || req)}</div></div>` : ''}${wc < CH_MIN ? `<p class="locked-note">${ic('alert', 'sm')} Under the ${CH_MIN}-word minimum.</p>` : ''}
    ${ch.beats.map((x, i) => `<h3 class="beat-l">Beat ${i + 1}</h3><p>${esc(x)}</p>`).join('')}${ch.notes ? `<h3 class="beat-l">Notes for the writer</h3><p>${esc(ch.notes)}</p>` : ''}<h3 class="beat-l">Final hook</h3><p>${esc(ch.hook || 'Missing')}</p>${reviewControls(b.id, 'ch' + c.n, c.status)}</section>`;
}
function reviewPage(id, kind) {
  const b = BK(id);
  if (!b) return nf('d', 'Book not found', 'This book may have been released, or the link is old.', '#/d/review', 'Back to the queue');
  kind = kind === 'chapters' ? 'chapters' : 'outline';
  const items = kind === 'chapters' ? reviewChaps(b).map(c => 'ch' + c.n) : secOf(b, 'submitted').map(s => s.id), at = b.sub[kind === 'chapters' ? 'chapters' : 'outline'];
  const head = `${bc([['Review', '#/d/review'], [titleOf(b), '#/d/book/' + b.id], [kind === 'chapters' ? 'Chapters' : 'General outline']])}<div class="phead"><div><h1>${esc(titleOf(b))}</h1><p>${esc(OUT(b.by).name)} · ${kind === 'chapters' ? (items.length ? chRange(reviewChaps(b)) : 'Chapters') : 'General outline'}${items.length && at ? ` · waiting ${ageOf(at)}` : ''}</p></div><div class="acts"><a class="btn sm" href="#/d/book/${b.id}">Book page</a></div></div>`;
  if (!items.length) {
    const nx = queue()[0], sent = lastSent && lastSent.bk === b.id && lastSent.kind === kind ? lastSent : null;
    return { nav: 'review', crumb: 'Review', back: '#/d/review', body: head + `<div class="empty paper">${ic('check', 'lg')}<div class="title-d">${sent ? `Decisions sent to ${esc(sent.who)}` : 'Nothing waiting here'}</div><p>${sent ? 'They have been notified and can see your notes now.' : `No ${kind === 'chapters' ? 'chapter outlines' : 'general outline sections'} from this book are waiting for review.`} ${nx ? `${queue().length} more item${queue().length > 1 ? 's' : ''} in the queue.` : 'The queue is empty.'}</p><div class="acts" style="justify-content:center;margin-top:20px">${nx ? `<a class="btn primary" href="${nx.href}">Next in queue: ${esc(titleOf(nx.b))}</a>` : ''}<a class="btn" href="#/d/review">Back to the queue</a></div></div>` };
  }
  const main = kind === 'chapters' ? `<article class="sheet-page">${reviewChaps(b).map(c => chapterReview(b, c)).join('')}</article>` : manuscript(b, 'review');
  return { nav: 'review', crumb: 'Review', wide: true, back: '#/d/review', dock: 'decide', body: head + `
    <div class="rev-grid"><div>${main}</div><aside class="side" aria-label="Comments and standards"><section><h3>Comments</h3>${kind === 'chapters' ? '<p class="small muted">Use Request changes on a chapter to send a note, tagged with a standard.</p>' : threadsPanel(b.id)}</section><section><h3>How to review</h3><p class="small muted">${kind === 'chapters' ? 'Approve or request changes per chapter. Approved chapters count toward the outliner\'s pay.' : 'Select any passage to comment on it and tag the standard it is about. Approve or request changes per section.'} Nothing reaches ${esc(fname(b.by))} until you send.</p></section><section>${standardsPanel().replace('<a class="small" href="#/w/guide">Read the full guidelines</a>', '')}</section></aside></div>${decisionBar(b, items, kind === 'chapters' ? 'ch' : 's')}`,
    after: () => { if (isPhone()) $$('.msec').forEach(m => m.classList.remove('off')); } };
}

/* ---------- create brief ---------- */
/* ---------- create brief ---------- */
let newCover = '';
R['d/brief-new'] = () => ({ nav: 'briefs', crumb: 'New brief', back: '#/d/briefs', body: `<div class="phead"><div><h1>Create a brief</h1><p>Outliners see only the theme, tropes, lead and length until you approve them. The premise stays private.</p></div></div>
  <form data-form="brief" novalidate class="paper form-paper"><div class="form-grid">
  <div class="field full"><label for="bt">Working title</label><input class="in" id="bt" name="t" placeholder="My farmer husband is the city's richest man"><div class="err" id="bt-e" role="alert" hidden></div></div>
  <div class="field full"><label for="bth">Theme line</label><input class="in" id="bth" name="theme" placeholder="One sentence readers see on the carousel"><div class="hint">Shown on the carousel with tropes, lead and length. No spoilers.</div></div>
  <div class="field full"><label for="bp">Premise</label><textarea class="ta" id="bp" name="premise" rows="4" placeholder="What happens, who it happens to, and what the twist is. Only approved outliners see this."></textarea><div class="err" id="bp-e" role="alert" hidden></div></div>
  <div class="field full"><label for="bf">Creative freedom</label><textarea class="ta" id="bf" name="free" rows="3" placeholder="One question per line. For example: Why is he hiding as a farmer?"></textarea></div>
  <div class="field"><label for="tr">Tropes</label><div class="chipin" id="tropes"><input id="tr" placeholder="Type a trope, press Enter" aria-label="Tropes"></div></div>
  <div class="field"><label for="td">Trends</label><div class="chipin" id="trends"><input id="td" placeholder="Type a trend, press Enter" aria-label="Trends"></div></div>
  <div class="field"><label for="bl-btn">Lead</label>${dd({ id: 'bl', opts: [['Female lead', 'Female lead'], ['Male lead', 'Male lead'], ['Dual lead', 'Dual lead']], attrs: 'name="lead"', label: 'Lead' })}</div>
  <div class="field"><label for="bc">Chapters</label>${num({ id: 'bc', name: 'len', value: 60, min: 10, max: 200, label: 'chapters' })}</div>
  <div class="field"><label for="bd-btn">Deadline</label>${dueSel('bd', 30, 'due')}<div class="hint">Counted from approval. You can change it for any outliner later.</div></div>
  <div class="field"><span class="lbl">Cover image</span><label class="cover-up dropzone" id="cup" tabindex="0"><span>${ic('upload')}<br>Drop a cover here or choose a file<br><span class="small">PNG or JPG, portrait works best</span></span><input type="file" accept="image/*" class="sr" id="cfile"></label></div></div>
  <div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap"><button class="btn" type="submit" data-pub="0">Save as draft</button><button class="btn primary" type="submit" data-pub="1">Publish to open board</button></div></form>` });
const addChip = (box, v) => { v = v.trim().replace(/,$/, ''); if (!v) return; const t = document.createElement('span'); t.className = 'tag'; t.dataset.v = v; t.innerHTML = `${esc(v)}<button type="button" aria-label="Remove ${esc(v)}">x</button>`; box.insertBefore(t, $('input', box)); };
document.addEventListener('keydown', e => { if (e.target.matches('.chipin input') && (e.key === 'Enter' || e.key === ',')) { e.preventDefault(); addChip(e.target.parentNode, e.target.value); e.target.value = ''; } if (e.key === 'Enter' && e.target.id === 'cup') $('#cfile').click(); });
document.addEventListener('click', e => { const b = e.target.closest('.chipin .tag button'); if (b) b.parentNode.remove(); });
document.addEventListener('change', e => { if (e.target.id !== 'cfile') return; const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { newCover = r.result; const c = $('#cup'); c.style.backgroundImage = `url(${r.result})`; $('span', c).innerHTML = ''; c.setAttribute('aria-label', 'Cover uploaded: ' + f.name); }; r.readAsDataURL(f); });
FORMS.brief = (f, ev) => {
  const pub = (ev.submitter?.dataset.pub ?? '1') === '1';
  const t = f.t.value.trim(), pr = f.premise.value.trim();
  showErr('bt', t ? '' : 'Give the brief a working title.'); showErr('bp', pr ? '' : 'Add the premise so editors know what they are posting.');
  if (!t || !pr) { $('[aria-invalid=true]', f)?.focus(); return; }
  const chips = id => $$('.tag', $('#' + id)).map(x => x.dataset.v);
  const due = Math.max(7, Math.round((new Date(f.due.value) - TODAY) / 864e5)) || 30;
  S.briefs.push({ id: 'n' + Date.now(), t, theme: f.theme.value.trim() || 'New brief', tropes: chips('tropes'), lead: f.lead.value, len: Number(f.len.value) || 60, status: pub ? 'open' : 'draft', posted: pub ? todayL() : '', pal: S.briefs.length % 8, days: due, min: 1500, premise: pr, free: f.free.value.split('\n').map(s => s.trim()).filter(Boolean), trends: chips('trends'), ...(newCover ? { img: newCover } : {}) });
  newCover = ''; persist(); toast(pub ? 'Published to the open board' : 'Saved as a draft'); location.hash = '#/d/briefs';
};


/* ---------- books (active work; the library holds developed books) ---------- */
const DGROUPS = [['General outline', b => isOpen(b) && !unlocked(b)], ['Chapters', b => isOpen(b) && unlocked(b)], ['Complete', b => b.st === 'complete'], ['Closed', b => b.st === 'expired' || b.st === 'released']];
R['d/books'] = () => ({ nav: 'books', crumb: 'Books', wide: true, body: `<div class="phead"><div><h1>Books</h1><p>Every book an outliner is writing or has written, by stage. Developed books live in the <a href="#/d/library">library</a>.</p></div></div>
  ${DGROUPS.map(([t, f]) => { const bs = ALLBOOKS().filter(f).sort((a, c) => a.due.localeCompare(c.due)); return bs.length ? `<section class="mb-group"><h2 class="h2">${t} <span class="muted small">${bs.length}</span></h2><div class="paper ledger">${bs.map(b => `<a class="row" href="#/d/book/${b.id}">${cover(BRIEF(b.brief), 'xs')}<div class="rmain"><div class="rt">${esc(titleOf(b))}</div><div class="rs">${esc(OUT(b.by).name)} · ${esc(stageText(b, 'e'))}</div></div><div class="rend">${overdue(b) ? `<span class="chip changes">${-daysLeft(b.due)} days late</span>` : isOpen(b) ? `<span class="small muted">Due ${dateLabel(b.due)}</span>` : ''}${ic('right', 'sm')}</div></a>`).join('')}</div></section>` : ''; }).join('')}` });
R['d/book'] = ([id]) => {
  const b = BK(id);
  if (!b) return LB(id) ? libBook(id) : nf('d', 'Book not found', 'There is no book with that link. It may have been reassigned.', '#/d/books', 'Back to books');
  const q = queue().filter(x => x.b === b), o = OUT(b.by);
  return { nav: 'books', crumb: titleOf(b), back: '#/d/books', wide: true, body: `${bc([['Books', '#/d/books'], [titleOf(b)]])}${bookHead(b, '', 'e')}
    ${q.length ? `<div class="banner">${ic('check')}<p><b>Waiting for you:</b> ${q.map(x => esc(x.what)).join(' · ')}</p>${q.map(x => `<a class="btn sm primary" href="${x.href}">Review ${x.kind === 'outline' ? 'outline' : 'chapters'}</a>`).join('')}</div>` : ''}
    <div class="acts dbk-acts">${isOpen(b) ? `<button class="btn" data-act="extend" data-id="${b.id}">${ic('clock', 'sm')} Change deadline</button><button class="btn" data-act="reassign" data-id="${b.id}">${ic('swap', 'sm')} Reassign</button><button class="btn" data-act="release" data-id="${b.id}">${ic('out', 'sm')} Release</button>` : ''}${b.st === 'complete' && !b.sent ? `<button class="btn primary" data-act="sendwa" data-bk="${b.id}">${ic('arrow', 'sm')} Send to WordArchitect</button>` : b.sent ? chip('approved', 'Sent to WordArchitect') : ''}${S.msgs[o.id] ? `<button class="btn quiet" data-act="chatopen" data-t="${o.id}">${ic('chat', 'sm')} Message ${esc(fname(o.id))}</button>` : ''}</div>
    <div class="dbk-grid"><div class="paper hist-paper"><h2 class="h2">How this book got here</h2>${timeline(b, 'e')}</div>
    <aside><div class="paper dbk-card"><h3 class="h2" style="font-size:20px">General outline</h3>${SEC.map(s => `<div class="sumline"><span>${s.s || s.n}</span>${chip(b.sec[s.id])}</div>`).join('')}</div>
    <div class="paper dbk-card"><h3 class="h2" style="font-size:20px">Chapters</h3><div class="facts" style="margin:8px 0 12px;gap:24px"><div><b>${chapN(b, 'approved')} of ${b.chap.length}</b><span>approved</span></div><div><b>${money(earned(b))}</b><span>earned at ${money(o.rate)}</span></div></div><div class="bar"><i style="width:${pct(chapN(b, 'approved'), b.chap.length)}%"></i></div>${unlocked(b) ? '' : `<p class="small muted" style="margin-top:10px">Locked until the general outline is approved.</p>`}</div></aside></div>` };
};
A.extend = el => { const b = BK(el.dataset.id); sheet(`<h2>Change the deadline</h2><p class="lede">${esc(titleOf(b))} is due ${dateLabel(b.due)}. ${esc(fname(b.by))} is notified of the new date.</p><div class="field"><label for="nd-btn">New deadline</label>${dueSel('nd', Math.max(7, daysLeft(b.due) + 7))} TODAY_ISO ? isoPlus(Math.max(1, daysLeft(b.due)) + 7) : isoPlus(14)}"><div class="err" id="nd-e" role="alert" hidden></div></div>`, { foot: `<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="extendok" data-id="${b.id}">Change deadline</button>` }); };
A.extendok = el => { const b = BK(el.dataset.id), v = $('#nd').value; if (!v || v <= TODAY_ISO) { showErr('nd', 'Pick a date after today.'); $('#nd').focus(); return; } b.due = v; hist(b, 'claire', `moved the deadline to ${dateLabel(v)}`, 'clock'); notify(b.by, 'clock', `Claire moved the deadline of ${titleOf(b)} to ${dateLabel(v)}`, '#/w/book/' + b.id); closeSheet(); rerender(); toast(`Deadline changed to ${dateLabel(v)}`); };
A.release = el => { const b = BK(el.dataset.id); sheet(`<h2>Release this book</h2><p class="lede">${esc(titleOf(b))} goes back to the open board. ${esc(fname(b.by))} loses access and sees your reason. Approved chapters stay paid.</p><div class="field"><label for="rr">Reason</label><textarea class="ta" id="rr" placeholder="For example: no progress for three weeks and no reply to messages."></textarea><div class="err" id="rr-e" role="alert" hidden></div></div>`, { foot: `<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="releaseok" data-id="${b.id}">Release book</button>` }); };
A.releaseok = el => { const b = BK(el.dataset.id), v = $('#rr').value.trim(); if (!v) { showErr('rr', 'Give a reason; the outliner sees it.'); $('#rr').focus(); return; } b.st = 'released'; b.closed = v; const br = BRIEF(b.brief); br.status = 'open'; delete br.by; hist(b, 'claire', 'released the book. The brief went back to the board', 'out'); notify(b.by, 'info', `Claire released ${titleOf(b)}`, '#/w/book/' + b.id); closeSheet(); rerender(); toast('Book released'); };
A.reassign = el => { const b = BK(el.dataset.id); sheet(`<h2>Reassign this book</h2><p class="lede">${esc(titleOf(b))} moves to another outliner with everything written so far. ${esc(fname(b.by))} is notified.</p>${OUTLINERS.filter(o => o.id !== b.by).map((o, i) => `<label class="pick"><input type="radio" name="who" value="${o.id}" ${i ? '' : 'checked'}>${avatar(o, 'sm')}<span><b>${o.name}</b><br><span class="small muted">${esc(apprTxt(o))} · ${esc(activeOf(o))}</span></span></label>`).join('')}`, { foot: `<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="reassignok" data-id="${b.id}">Reassign book</button>` }); };
A.reassignok = el => {
  const b = BK(el.dataset.id), who = $('[name=who]:checked').value, nb = JSON.parse(JSON.stringify(b));
  nb.id = b.brief + '-' + who + '-' + (Object.keys(S.books).length + 1); nb.by = who; S.books[nb.id] = nb; BRIEF(b.brief).by = who;
  b.st = 'released'; b.closed = 'Claire reassigned this book to another outliner.'; hist(b, 'claire', `reassigned the book to ${OUT(who).name}`, 'swap');
  hist(nb, 'claire', `reassigned the book from ${OUT(b.by).name} to ${OUT(who).name}`, 'swap');
  notify(b.by, 'info', `Claire reassigned ${titleOf(b)}`, '#/w/book/' + b.id); notify(who, 'check', `Claire assigned you ${titleOf(nb)}`, '#/w/book/' + nb.id);
  closeSheet(); toast(`Book reassigned to ${OUT(who).name}`); location.hash = '#/d/book/' + nb.id;
};
A.sendwa = el => {
  const b = BK(el.dataset.bk);
  sheet(`<h2>Send to WordArchitect</h2><p class="lede">This creates a book in WordArchitect for editors to draft. The outliner does not see it.</p>
  <div class="sumline"><span>Book</span><b style="font-size:19px">${esc(titleOf(b))}</b></div><div class="sumline"><span>Approved chapter outlines</span><b>${chapN(b, 'approved')}</b></div><div class="sumline"><span>Cast profiles</span><b>${b.chars.length}</b></div>`,
    { foot: `<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="sendok" data-bk="${b.id}">${ic('arrow', 'sm')} Send to WordArchitect</button>` });
};
A.sendok = el => { const b = BK(el.dataset.bk); b.sent = true; hist(b, 'claire', 'sent the outline to WordArchitect', 'arrow'); closeSheet(); rerender(); toast(`Sent to WordArchitect`); };
R['d/send'] = ([bk]) => { location.replace('#/d/book/' + ({ B: 'don', A: 'moon' }[bk] || bk)); return { raw: '' }; };

/* ---------- briefs board ---------- */
let col = 'open';
const BCOLS = [['draft', 'Draft'], ['open', 'Open'], ['requested', 'Requested'], ['assigned', 'Assigned']];
const bcol = b => b.status === 'open' && pendingReqs().some(r => r.brief === b.id) ? 'requested' : b.status;
R['d/briefs'] = (p, q) => {
  if (q.get('tab') === 'claims') { location.replace('#/d/requests'); return { raw: '' }; }
  const board = `<div class="only-m" style="margin-bottom:16px"><div class="seg" role="group" aria-label="Brief status">${BCOLS.map(c => `<button data-act="col" data-c="${c[0]}" aria-pressed="${col === c[0]}">${c[1]} ${S.briefs.filter(b => bcol(b) === c[0]).length}</button>`).join('')}</div></div>
   <div class="board">${BCOLS.map(([k, l]) => { const bs = S.briefs.filter(b => bcol(b) === k); return `<section class="col ${k === col ? 'on' : ''}" aria-label="${l}"><h3>${l}<span>${bs.length}</span></h3>${bs.map(b => { const n = pendingReqs().filter(r => r.brief === b.id).length; return `<button class="bcard" data-act="binfo" data-id="${b.id}">${cover(b)}<div style="min-width:0"><span class="rt">${esc(b.t)}</span><span class="rs small muted" style="display:block;margin-top:4px">${k === 'assigned' && b.by ? esc(OUT(b.by).name) : n ? `${n} request${n > 1 ? 's' : ''}` : b.len + ' chapters'}</span></div></button>`; }).join('') || `<p class="small muted" style="padding:20px 0">Nothing here yet.</p>`}</section>`; }).join('')}</div>`;
  return { nav: 'briefs', crumb: 'Briefs', wide: true, body: `<div class="phead"><div><h1>Briefs</h1><p>${S.briefs.length} briefs. Open briefs are on the outliners' board; requested ones wait in <a href="#/d/requests">Requests</a>.</p></div><div class="acts"><a class="btn primary" href="#/d/brief-new">${ic('plus', 'sm')} Create a brief</a></div></div>${board}` };
};
A.col = el => { col = el.dataset.c; render(); };
A.binfo = el => {
  const b = BRIEF(el.dataset.id), reqs = pendingReqs().filter(r => r.brief === b.id), bk = ALLBOOKS().find(k => k.brief === b.id && (isOpen(k) || k.st === 'complete')), k = bcol(b);
  sheet(`<div style="display:flex;gap:18px;margin-bottom:16px"><div style="width:84px;flex:none">${cover(b)}</div><div><h2 style="font-size:24px;margin-bottom:6px">${esc(b.t)}</h2><div class="small muted">${b.lead} · ${b.len} chapters · ${BCOLS.find(c => c[0] === k)[1]}</div></div></div>
   <p style="margin-bottom:12px">${esc(b.theme)}</p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">${b.tropes.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
   ${bk ? `<p class="small muted">Writer: <b>${esc(OUT(bk.by).name)}</b> · ${esc(stageText(bk, 'e'))}</p>` : ''}${reqs.length ? `<p class="small muted">${reqs.map(r => esc(OUT(r.by).name)).join(', ')} requested this brief.</p>` : ''}`,
    { foot: `<button class="btn" data-act="close">Close</button>${b.status === 'draft' ? `<button class="btn primary" data-act="publish" data-id="${b.id}">Publish to open board</button>` : b.status === 'open' ? `${reqs.length ? `<a class="btn" href="#/d/requests" data-act="go" data-to="#/d/requests">See requests</a>` : ''}<button class="btn primary" data-act="assign" data-id="${b.id}">Assign to an outliner</button>` : bk ? `<a class="btn primary" href="#/d/book/${bk.id}" data-act="go" data-to="#/d/book/${bk.id}">Open the book</a>` : ''}` });
};
A.publish = el => { const b = BRIEF(el.dataset.id); b.status = 'open'; b.posted = todayL(); closeSheet(); rerender(); toast('Published to the open board'); };
A.assign = el => {
  const id = el.dataset.id, b = BRIEF(id); sheet(`<h2>Assign directly</h2><p class="lede">${esc(b.t)}. The outliner is notified and the brief unlocks for them straight away.</p>${OUTLINERS.map((o, i) => `<label class="pick"><input type="radio" name="who" value="${o.id}" ${i ? '' : 'checked'}>${avatar(o, 'sm')}<span><b>${o.name}</b><br><span class="small muted">${esc(apprTxt(o))} · ${esc(activeOf(o))}</span></span></label>`).join('')}<div class="field" style="margin-top:16px"><label for="due-btn">Deadline</label>${dueSel('due', b.days)}<div class="err" id="due-e" role="alert" hidden></div></div>`,
    { foot: `<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="assignok" data-id="${id}">Assign</button>` });
};
A.assignok = el => {
  const who = $('[name=who]:checked').value, due = $('#due').value; if (!due || due <= TODAY_ISO) { showErr('due', 'Pick a date after today.'); $('#due').focus(); return; }
  const b = makeBook(el.dataset.id, who, due, `assigned the book to ${OUT(who).name}`); const r = S.reqs.find(x => x.brief === el.dataset.id && x.by === who && x.st === 'pending'); if (r) r.st = 'approved'; declineOthers(el.dataset.id, r);
  notify(who, 'check', `Claire assigned you ${titleOf(b)}. Deadline ${dateLabel(due)}`, '#/w/book/' + b.id); closeSheet(); rerender(); toast(`Assigned to ${OUT(who).name}`);
};

/* selecting text to comment */
let pending = null, selTimer;
document.addEventListener('selectionchange', () => {
  clearTimeout(selTimer); selTimer = setTimeout(() => {
    $('.pop')?.remove(); pending = null;
    const sel = getSelection(); if (!sel.rangeCount || sel.isCollapsed || !$('[data-review]')) return;
    const r = sel.getRangeAt(0), el = (r.commonAncestorContainer.nodeType === 3 ? r.commonAncestorContainer.parentElement : r.commonAncestorContainer).closest?.('.para[data-bk]');
    if (!el) return;
    const pre = document.createRange(); pre.selectNodeContents(el); pre.setEnd(r.startContainer, r.startOffset);
    const s = pre.toString().length, quote = sel.toString().trim(); if (!quote || quote.length > 300) return;
    pending = { book: el.dataset.bk, sec: el.dataset.sec, p: Number(el.dataset.p), s, e: s + sel.toString().length, quote: sel.toString() };
    const rc = r.getBoundingClientRect(), pop = document.createElement('div'); pop.className = 'pop glass';
    pop.innerHTML = `<button data-act="newcm">${ic('comment', 'sm')} Comment</button>`;
    pop.style.left = Math.max(12, Math.min(innerWidth - 150, rc.left + rc.width / 2 - 62)) + 'px'; pop.style.top = Math.max(70, rc.top - 56) + 'px';
    pop.addEventListener('mousedown', e => e.preventDefault()); document.body.append(pop);
  }, 180);
});
A.newcm = () => {
  const c = pending; $('.pop')?.remove(); if (!c) return;
  sheet(`<h2>Add a comment</h2><q style="display:block;font:italic 17px/1.5 var(--read);color:var(--muted);margin-bottom:16px">${esc(c.quote.trim())}</q><div class="field"><label for="cmt">Your comment</label><textarea class="ta" id="cmt" placeholder="What should the outliner think about here?"></textarea><div class="err" id="cmt-e" role="alert" hidden></div></div>${stdSelect('cmtag')}`,
    { foot: `<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="cmok">Add comment</button>` });
  A.cmok = () => { const v = $('#cmt').value.trim(); if (!v) { showErr('cmt', 'Write a comment first.'); $('#cmt').focus(); return; } S.comments.push({ id: 'c' + Date.now(), book: c.book, sec: c.sec, p: c.p, s: c.s, e: c.e, quote: c.quote.trim(), tag: $('#cmtag').value, thread: [{ by: EDITOR.name, role: 'e', t: v, at: 'Just now' }], resolved: false }); getSelection().removeAllRanges(); closeSheet(); rerender(); toast('Comment added'); };
};

/* ---------- outliners ---------- */
/* ---------- outliners ---------- */
R['d/outliners'] = () => ({ nav: 'outliners', crumb: 'Outliners', wide: true, body: `<div class="phead"><div><h1>Outliners</h1><p>${OUTLINERS.length} outliners. Rates are set per person between $0.50 and $20.00 per approved chapter outline.</p></div><div class="acts"><a class="btn" href="#/d/contracts">${ic('pen', 'sm')} Contracts</a><a class="btn" href="#/d/applications">${ic('download', 'sm')} Applications</a>${isOwner() ? `<button class="btn primary" data-act="invite">${ic('plus', 'sm')} Invite an outliner</button>` : `<button class="btn" disabled title="Only the owner can invite">Invite an outliner</button>`}</div></div>
  ${isOwner() ? '' : `<p class="small muted" style="margin:-16px 0 24px">Only the owner can invite people. Ask Claire.</p>`}
  <div class="paper tbl-wrap"><table class="tbl stack"><thead><tr><th>Name</th><th>Status</th><th class="num">Rate</th><th class="num">Approval</th><th>Active book</th><th class="num">This month</th><th class="num">Chapter limit</th></tr></thead><tbody>${OUTLINERS.map(o => `<tr class="link" tabindex="0" data-act="go" data-to="#/d/outliner/${o.id}"><td><div class="person">${avatar(o)}<div><b>${o.name}</b>${o.late ? ' <span class="chip changes plain" style="height:20px">Late</span>' : ''}<div class="small muted">Joined ${o.joined}</div></div></div></td><td data-l="Status"><span class="chip ${contracted(o.id) ? 'approved' : 'submitted'} plain">${esc(STAGES[stageOf(o.id)])}</span></td><td class="num" data-l="Rate">${contracted(o.id) ? money(o.rate) : 'Not set'}</td><td class="num" data-l="Approval">${o.appr == null ? 'New' : o.appr + '%'}</td><td data-l="Active">${esc(activeOf(o))}</td><td class="num" data-l="This month">${money(monthN(o) * o.rate)}</td><td class="num" data-l="Chapter limit"><span class="lim ${atLimit(o.id) ? 'full' : ''}">${usedOf(o.id)} of ${limitOf(o.id)}</span>${atLimit(o.id) ? ` <span class="chip changes plain" style="height:20px">At limit</span> <button class="btn sm" data-act="raise" data-id="${o.id}">Raise by 10 this month</button>` : ''}</td></tr>`).join('')}</tbody></table></div>` });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('tr[data-act]')) e.target.click(); });
A.invite = () => sheet(`<h2>Invite an outliner</h2><p class="lede">They get an email with a link to create their password. They will only see outliner screens.</p><form data-form="invite" id="invf" novalidate><div class="field"><label for="ie">Email</label><input class="in" id="ie" type="email" placeholder="name@example.com"><div class="err" id="ie-e" role="alert" hidden></div></div><div class="field"><label for="ir">Starting rate per approved chapter outline</label>${num({ id: 'ir', value: '0.50', step: 0.25, min: 0.5, max: 20, label: 'rate' })}<div class="hint">Between $0.50 and $20.00.</div></div></form>`, { foot: `<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="inviteok">Send invite</button>` });
A.inviteok = () => { const v = $('#ie').value.trim(), r = Number($('#ir').value); if (!okMail(v)) { showErr('ie', 'That email looks incomplete.'); $('#ie').focus(); return; } if (r < 0.5 || r > 20) { toast('Rate must be between $0.50 and $20.00'); return; } closeSheet(); toast('Invite sent to ' + v); };
R['d/outliner'] = ([id]) => {
  const o = OUT(id); if (!o) return nf('d', 'Outliner not found', 'They may have left the team, or the link is old.', '#/d/outliners', 'Back to outliners');
  const hist = ALLBOOKS().filter(b => b.by === o.id);
  return { nav: 'outliners', crumb: o.name, back: '#/d/outliners', body: `<div class="phead"><div style="display:flex;gap:20px;align-items:center">${avatar(o, 'lg')}<div><h1 style="font-size:36px">${o.name}</h1><p style="margin-top:4px"><span class="chip ${contracted(o.id) ? 'approved' : 'submitted'}">${esc(standing(o.id))}</span> Joined ${o.joined} · ${esc(activeOf(o))}</p></div></div><div class="acts">${S.msgs[o.id] ? `<button class="btn" data-act="chatopen" data-t="${o.id}">${ic('chat', 'sm')} Message</button>` : ''}</div></div>
  <p style="font-size:17px;max-width:62ch;margin-bottom:32px">${esc(o.bio)}</p>
  ${S.people[o.id]?.heard ? `<p class="small muted" style="margin:-20px 0 28px">Heard about dramreads from: <b>${esc(S.people[o.id].heard)}</b></p>` : ''}${probationPanel(o)}<div class="facts" style="margin-top:24px"><div><b>${contracted(o.id) ? money(o.rate) : 'Not set'}</b><span>Rate per chapter outline</span></div><div><b>${o.appr == null ? 'New' : o.appr + '%'}</b><span>Approval rate</span></div><div><b>${o.chapters}</b><span>Chapters approved</span></div><div><b>${money(monthN(o) * o.rate)}</b><span>This month</span></div></div>
  <div class="band" style="margin-top:32px"><h2 class="h2">Monthly chapter limit</h2><p class="quota ${atLimit(o.id) ? 'full' : ''}" style="margin-top:8px">${ic('clock', 'sm')} ${limitLine(o.id)}${S.limits.extra[o.id] ? ` · includes +${S.limits.extra[o.id]} for this month` : ''}${atLimit(o.id) ? ' · at the limit, submitting is blocked' : ''}</p>
    <div class="limrow"><div class="field" style="margin:0"><label for="lim">Limit for ${esc(o.name.split(' ')[0])}</label>${num({ id: 'lim', value: S.limits.per[o.id] ?? S.limits.def, min: 1, max: 500, label: 'monthly limit' })}<div class="hint">${S.limits.per[o.id] != null ? `Overrides the default of ${S.limits.def}.` : `Uses the default of ${S.limits.def}.`}</div></div><button class="btn" data-act="limsave" data-id="${o.id}">Save limit</button>${S.limits.per[o.id] != null ? `<button class="btn quiet" data-act="limreset" data-id="${o.id}">Use the default</button>` : ''}<button class="btn ${atLimit(o.id) ? 'primary' : ''}" data-act="raise" data-id="${o.id}">Raise by 10 this month</button></div></div>
  <div class="band" style="margin-top:32px"><div class="sec-h"><h2 class="h2">Contracts</h2>${contracted(o.id) ? `<button class="btn sm" data-act="senddoc" data-id="${o.id}">Send a document</button>` : ''}</div>${docsTable(o.id)}</div>
  ${contracted(o.id) ? '' : '<!--'}<div class="band" style="margin-top:32px"><h2 class="h2">Rate</h2>${isOwner() ? `<form data-form="rate" data-id="${o.id}" style="display:flex;gap:10px;align-items:flex-end;margin-top:12px;flex-wrap:wrap"><div class="field" style="margin:0"><label for="rt" class="sr">Rate</label>${num({ id: 'rt', name: 'rate', value: o.rate.toFixed(2), step: 0.25, min: 0.5, max: 20, label: 'rate' })}</div><button class="btn" type="submit">Update rate</button></form><div class="err" id="rt-e" role="alert" hidden></div>` : `<p class="muted small" style="margin-top:8px">Only the owner can change rates.</p>`}</div>${contracted(o.id) ? '' : '-->'}
  <div class="band" style="margin-top:40px"><h2 class="h2">Books</h2>${hist.length ? `<div class="rows" style="margin-top:8px">${hist.map(b => `<a class="row" href="#/d/book/${b.id}">${cover(BRIEF(b.brief), 'xs')}<div class="rmain"><div class="rt">${esc(titleOf(b))}</div><div class="rs">${esc(stageText(b, 'e'))}</div></div>${ic('right', 'sm')}</a>`).join('')}</div>` : `<p class="muted" style="margin-top:8px">No books yet. <a href="#/d/briefs">Assign a brief</a> or approve one of their requests.</p>`}</div>` };
};
FORMS.rate = f => { const v = Number(f.rate.value); if (!(v >= 0.5 && v <= 20)) { showErr('rt', 'Rates run from $0.50 to $20.00.'); return; } OUT(f.dataset.id).rate = v; (S.people[f.dataset.id] ||= { stage: 'contracted' }).rate = v; persist(); toast('Rate updated to ' + money(v)); render(); };

/* ---------- library ---------- */
const LB = id => LIB.find(b => b.id === id);
const lcover = b => cover({ t: b.t, pal: b.pal, by: b.by });
const chText = (b, n) => S.readEdits[b.id + '.' + n] || [0, 1, 2, 3].map(i => b.pool[(n * 2 + i - 2) % b.pool.length]);
R['d/library'] = () => ({ nav: 'library', crumb: 'Library', body: `<div class="phead"><div><h1>Library</h1><p>Developed books from WordArchitect. Editors only; outliners never see this room.</p></div></div>
  ${S.newBook && !S.merged ? `<div class="banner">${ic('download')}<p>New draft available from WordArchitect: <b>My Husband Owns the Rain</b>. Review and merge.</p><a class="btn sm primary" href="#/d/lib/rain">Review and merge</a></div>` : ''}
  <div class="shelf">${LIB.map(b => `<a href="#/d/lib/${b.id}">${book3d({ t: b.t, pal: b.pal, by: b.by })}<span class="rt">${esc(b.t)}</span><span class="small muted">${b.by} · ${b.done} of ${b.total} chapters</span>${b.banner && !S.merged ? '<span class="chip changes">New draft</span>' : ''}</a>`).join('')}<i class="shelf-board" aria-hidden="true"></i></div>` });
const libBook = id => {
  const b = LB(id), vs = S.versions[id];
  return { nav: 'library', crumb: b.t, back: '#/d/library', top: `<button class="btn sm hide-m" data-act="export" data-id="${id}">${ic('download', 'sm')} Export</button>`, body: `${b.banner && !S.merged ? `<div class="banner">${ic('download')}<p><b>New draft available from WordArchitect:</b> review and merge. 2 chapters changed.</p><button class="btn sm primary" data-act="merge" data-id="${id}">Review and merge</button></div>` : ''}
  <div class="bookpage"><div class="book-stage">${book3d({ t: b.t, pal: b.pal, by: b.by })}</div><div><h1 class="figure" style="font-size:46px;line-height:1.1;text-wrap:balance">${esc(b.t)}</h1><p class="muted" style="margin-top:8px">Outlined by ${b.by} · ${b.done} of ${b.total} chapters drafted${vs ? ` · ${vs.length} versions` : ''}</p>
    <p class="blurb">${esc(b.blurb)}</p><div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:40px"><a class="btn primary" href="#/d/read/${id}/1">Start reading</a><button class="btn" data-act="export" data-id="${id}">${ic('download', 'sm')} Export PDF or DOCX</button></div>
    <h2 class="h2">Chapters</h2><div class="toc" style="margin-top:10px">${b.chs.map((c, i) => `<a href="#/d/read/${id}/${i + 1}"><span class="n">${i + 1}</span><b>${esc(c)}</b>${i + 1 > b.done ? chip('draft', 'Not drafted') : ''}</a>`).join('')}</div></div></div>` };
};
A.merge = el => sheet(`<h2>Review and merge</h2><p class="lede">WordArchitect has a newer draft. Check what changed, then merge. Your edits are kept as a version you can restore.</p>
  <div class="field"><span class="lbl">Chapter 3 · The Harbour Light</span><div class="diff">She stood at the end of the pier, <del>watching nothing</del><ins>counting the ships that never came in</ins>. The rain had <del>stopped</del><ins>eased to a rumour</ins>.</div></div>
  <div class="field"><span class="lbl">Chapter 7 · The Wrong Kind of Quiet</span><div class="diff"><ins>He did not say her name. He did not need to.</ins> The kettle ticked as it cooled.</div></div>`,
  { foot: `<button class="btn" data-act="close">Later</button><button class="btn primary" data-act="mergeok" data-id="${el.dataset.id}">Merge into library</button>` });
A.mergeok = el => { S.merged = true; S.versions.rain.unshift({ id: 'v4', label: 'Merged from WordArchitect', who: 'Claire Hobbs', at: 'Just now' }); closeSheet(); rerender(); toast('Merged. Previous text saved as a version.'); };
A.export = el => {
  const b = LB(el.dataset.id);
  sheet(`<h2>Export</h2><p class="lede">Branded with the dramreads title page.</p><div style="display:grid;grid-template-columns:200px minmax(0,1fr);gap:28px;align-items:start" class="exgrid"><div class="tp" aria-label="Title page preview"><img src="${MARK}" alt=""><hr><div class="t">${esc(b.t)}</div><div class="s">${esc(b.by)}</div><div class="s" style="margin-top:14px">dramreads</div></div>
  <div><div class="seg" role="group" aria-label="Format" style="margin-bottom:16px"><button data-act="fmt" data-f="PDF" aria-pressed="true">PDF</button><button data-act="fmt" data-f="DOCX" aria-pressed="false">DOCX</button></div>
  <label class="check" style="margin-bottom:12px"><input type="checkbox" checked>Branded title page</label><label class="check" style="margin-bottom:12px"><input type="checkbox" checked>Table of contents</label><label class="check"><input type="checkbox" checked>Page numbers</label></div></div>`, { wide: true, foot: `<button class="btn" data-act="close">Cancel</button><button class="btn primary" id="exbtn" data-act="exok">${ic('download', 'sm')} Download PDF</button>` });
};
A.fmt = el => { $$('[data-act=fmt]').forEach(b => b.setAttribute('aria-pressed', b === el)); $('#exbtn').lastChild.textContent = ' Download ' + el.dataset.f; };
A.exok = () => { closeSheet(); toast('Export ready (prototype: nothing is downloaded)'); };
let editing = false;
R['d/lib'] = ([id]) => LB(id) ? libBook(id) : nf('d', 'Book not found', 'That book is not in the library.', '#/d/library', 'Back to the library');
R['d/read'] = ([id, n], q) => {
  const b = LB(id); n = Number(n); if (!b || !(n >= 1 && n <= b.done)) return nf('d', 'Chapter not found', b ? `${b.t} has ${b.done} drafted chapters.` : 'That book is not in the library.', b ? '#/d/lib/' + id : '#/d/library', b ? 'Back to the book' : 'Back to the library'); const ps = chText(b, n), ver = S.versions[id] || [{ id: 'v1', label: 'Current', who: 'WordArchitect', at: 'Nov 10, 14:00' }];
  return { nav: 'library', crumb: b.t, back: '#/d/lib/' + id, top: `<button class="btn sm" data-act="edit" aria-pressed="${editing}">${ic('pen', 'sm')} ${editing ? 'Done editing' : 'Edit'}</button><button class="btn sm hide-m" data-act="export" data-id="${id}">${ic('download', 'sm')} Export</button>`,
    body: `<div class="rd-wrap"><div class="reader"><div class="kick">Chapter ${n} of ${b.total}</div><h1>${esc(b.chs[(n - 1) % b.chs.length])}</h1>
    <div class="body" ${editing ? 'contenteditable="true" role="textbox" aria-multiline="true" aria-label="Chapter text"' : ''} data-read="${id}.${n}">${ps.map(p => `<p>${esc(p)}</p>`).join('')}</div>
    <nav class="rd-nav" aria-label="Chapters">${n > 1 ? `<a href="#/d/read/${id}/${n - 1}"><small>Previous</small><b>${esc(b.chs[(n - 2) % b.chs.length])}</b></a>` : '<span></span>'}${n < b.done ? `<a href="#/d/read/${id}/${n + 1}"><small>Next</small><b>${esc(b.chs[n % b.chs.length])}</b></a>` : ''}</nav></div>
    ${editing ? `<aside class="side" style="display:block" aria-label="Version history"><section><h3>Version history <button class="btn sm" data-act="savever" data-id="${id}">Save version</button></h3>${ver.map(v => `<div class="ver"><div style="flex:1"><div class="rt">${esc(v.label)}</div><div class="tiny muted">${esc(v.who)} · ${esc(v.at)}</div></div>${v.label === 'Current' || v.id === ver[0].id ? chip('approved', 'Latest') : `<button class="btn sm quiet" data-act="restore">Restore</button>`}</div>`).join('')}</section></aside>` : ''}</div>` };
};
document.addEventListener('input', e => { const r = e.target.closest?.('[data-read]'); if (r) { S.readEdits[r.dataset.read] = $$('p', r).map(p => p.innerText.trim()).filter(Boolean); persist(); } });
A.edit = () => { editing = !editing; render(); if (editing) $('.body')?.focus(); else toast('Edits saved'); };
A.savever = el => { (S.versions[el.dataset.id] ||= [{ id: 'v1', label: 'Current', who: 'WordArchitect', at: 'Nov 10, 14:00' }]).unshift({ id: 'v' + Date.now(), label: 'Saved version', who: EDITOR.name, at: 'Just now' }); rerender(); toast('Version saved'); };
A.restore = () => toast('Restored. The text above is now that version.');

/* ---------- messages, payroll, team ---------- */
let win = 'nov';
R['d/payroll'] = () => {
  const rows = OUTLINERS.filter(o => contracted(o.id)).map(o => ({ o, n: win === 'nov' ? monthN(o) : o.month ? Math.round(o.month * 1.1) : approvedIn(o.id, '2026-10'), paid: win === 'oct' || S.paid[o.id] })), tot = rows.reduce((a, r) => a + r.n * r.o.rate, 0), open = rows.filter(r => !r.paid);
  return { nav: 'payroll', crumb: 'Payroll', wide: true, body: `<div class="phead"><div><h1>Payroll</h1><p>Approved chapter outlines are paid in the month after approval, between the 25th and the 30th.</p></div><div class="acts"><button class="btn primary" data-act="payall" ${open.length ? '' : 'disabled'}>Mark all paid</button></div></div>
  <div class="tabs" role="tablist"><button role="tab" aria-selected="${win === 'nov'}" data-act="win" data-w="nov">November · pays 25 to 30 Dec</button><button role="tab" aria-selected="${win === 'oct'}" data-act="win" data-w="oct">October · paid 27 Nov</button></div>
  <div class="facts" style="margin-top:0"><div><b>${fig(tot, 'money')}</b><span>${win === 'nov' ? 'Total for this window' : 'Total paid'}</span></div><div><b>${rows.length - open.length} of ${rows.length}</b><span>paid</span></div></div>
  <div class="paper tbl-wrap"><table class="tbl stack"><thead><tr><th>Outliner</th><th class="num">Approved</th><th class="num">Rate</th><th class="num">Amount</th><th class="num">Status</th></tr></thead><tbody>${rows.map(r => `<tr><td><div class="person">${avatar(r.o)}<b>${r.o.name}</b></div></td><td class="num" data-l="Approved">${r.n}</td><td class="num" data-l="Rate">${money(r.o.rate)}</td><td class="num" data-l="Amount"><b>${money(r.n * r.o.rate)}</b></td><td class="num">${r.paid ? chip('approved', 'Paid') : `<button class="btn sm" data-act="pay" data-id="${r.o.id}">Mark paid</button>`}</td></tr>`).join('')}</tbody></table></div>` };
};
A.win = el => { win = el.dataset.w; render(); };
A.pay = el => { S.paid[el.dataset.id] = true; rerender(); toast(OUT(el.dataset.id).name + ' marked paid'); };
A.payall = () => { OUTLINERS.forEach(o => S.paid[o.id] = true); rerender(); toast('All paid for November'); };
R['d/team'] = () => {
  const team = [['Claire Hobbs', 'CH', 'Owner', 'claire@dramreads.test'], ['Ravi Menon', 'RM', 'Editor', 'ravi@dramreads.test'], ['Ines Duarte', 'ID', 'Editor', 'ines@dramreads.test · invite pending']];
  return { nav: 'team', crumb: 'Team', body: `<div class="phead"><div><h1>Team</h1><p>Editors review, approve and read developed books. Only the owner invites people and changes rates.</p></div><div class="seg" role="group" aria-label="Preview as"><button data-act="role" data-r="owner" aria-pressed="${isOwner()}">View as owner</button><button data-act="role" data-r="editor" aria-pressed="${!isOwner()}">View as editor</button></div></div>
  <div class="paper ledger rows-p">${team.map(t => `<div class="row">${avatar({ ini: t[1], c: t[2] === 'Owner' ? 'c1' : 'c2' })}<div class="rmain"><div class="rt">${t[0]}</div><div class="rs">${t[3]}</div></div>${t[2] === 'Owner' ? '<span class="chip plain" style="background:var(--walnut);color:#fff">Owner</span>' : '<span class="chip plain">Editor</span>'}</div>`).join('')}</div>
  <div class="band" style="max-width:520px"><h2 class="h2">Monthly chapter limit</h2><p class="small muted" style="margin:8px 0 14px">How many chapter outlines each outliner can submit per month, so review stays manageable. Set an override on an outliner's page.</p><div class="limrow"><div class="field" style="margin:0"><label for="limdef">Default for everyone</label>${num({ id: 'limdef', value: S.limits.def, min: 1, max: 500, label: 'default limit' })}</div><button class="btn" data-act="limdef">Save default</button></div></div>
  <div class="band" style="max-width:520px"><h2 class="h2">Invite a team member</h2>${isOwner() ? `<form data-form="team" novalidate style="margin-top:14px"><div class="field"><label for="te">Email</label><input class="in" id="te" type="email" placeholder="name@example.com"><div class="err" id="te-e" role="alert" hidden></div></div><div class="field"><label for="tro-btn">Role</label>${dd({ id: 'tro', opts: [['Editor', 'Editor', 'Reviews, approves and reads the library'], ['Finance', 'Finance', 'Read-only payroll']], label: 'Role' })}</div><button class="btn primary" type="submit">Send invite</button></form>` : `<div class="note plain" style="margin-top:14px">${ic('lock')}<div>Only the owner can invite team members. Ask Claire if someone needs access.</div></div>`}</div>` };
};
A.role = el => { S.role = el.dataset.r; rerender(); };
FORMS.team = f => { const v = $('#te').value.trim(); if (!okMail(v)) { showErr('te', 'Enter a full email address.'); $('#te').focus(); return; } toast('Invite sent to ' + v); f.reset(); };

/* ---------- applications (from the public site) ---------- */
R['d/applications'] = () => {
  const nw = S.apps.filter(a => a.st === 'new'), done = S.apps.filter(a => a.st !== 'new');
  const card = a => `<article class="paper app-card"><div class="app-top">${avatar({ ini: a.name.split(' ').map(x => x[0]).join(''), c: 'c2' })}<div class="rmain"><h3>${esc(a.name)}</h3><div class="small muted">${esc(a.email)} · applied ${esc(a.at)}</div></div>${a.st === 'new' ? chip('submitted', 'New') : a.st === 'approved' ? chip('approved', a.who && S.people[a.who]?.created ? 'Joined' : 'Invited') : chip('locked', 'Rejected')}</div>
    <div class="app-facts"><div><span class="small muted">Book</span><b>${esc(a.book)}</b><span class="small muted">${esc(a.link)} · ${a.views.toLocaleString()} views</span></div><div><span class="small muted">Genres</span><div class="tags">${a.genres.map(g => `<span class="tag">${esc(g)}</span>`).join('')}</div></div>
    <div><span class="small muted">Sample, chapter outlines 1 to 3</span><button class="linkbtn inline" data-act="sample" data-id="${a.id}">${ic('clip', 'sm')} ${esc(a.sample)}</button></div>
    <div><span class="small muted">No-AI declaration</span><b class="small noai-d">${a.noai ? `${ic('check', 'sm')}<span>Declared the sample is their own work</span>` : 'Not declared'}</b></div></div>
    ${a.st === 'new' ? `<div class="app-acts"><button class="btn sm" data-act="sample" data-id="${a.id}">View sample</button><span class="grow"></span><button class="btn sm" data-act="appno" data-id="${a.id}">Reject</button><button class="btn sm primary" data-act="appyes" data-id="${a.id}">Approve and invite</button></div>`
      : a.st === 'approved' ? `<p class="small muted app-acts">Invitation sent ${esc(a.dec)} to ${esc(a.email)}. ${a.who && S.people[a.who]?.created ? `<a href="#/d/outliner/${a.who}">Open their profile</a>` : `The link works once. <a href="#/w/invite/${a.who}">Open the invite link as ${esc(a.name.split(' ')[0])}</a> (prototype).`}</p>`
      : `<p class="small muted app-acts">Rejected ${esc(a.dec)}${a.reason ? `: ${esc(a.reason)}` : '.'}</p>`}</article>`;
  return { nav: 'applications', crumb: 'Applications', body: `<div class="phead"><div><h1>Applications</h1><p>Writers who applied on the public site with a sample of chapter outlines 1 to 3. Approving sends a one-time invite link; their first book is a probation brief.</p></div></div>
    ${nw.length ? `<div class="app-list">${nw.map(card).join('')}</div>` : `<div class="empty paper"><img src="${MARK}" alt=""><div class="title-d">No new applications</div><p>New applications from the public site land here.</p></div>`}
    ${done.length ? `<section class="band"><h2 class="h2" style="margin-bottom:14px">Decided</h2><div class="app-list">${done.map(card).join('')}</div></section>` : ''}` };
};
A.sample = el => { const a = S.apps.find(x => x.id === el.dataset.id); sheet(`<h2>${esc(a.sample)}</h2><p class="lede">${esc(a.name)} · ${esc(a.book)}. Preview of the uploaded file.</p><div class="pdf" role="img" aria-label="Preview of the sample: three chapter outline pages">${[1, 2, 3].map(n => `<div class="pdf-page"><div class="pdf-h">Chapter ${n}</div><div class="pdf-s">Point of view: the heroine</div>${[94, 99, 88, 97, 70, 0, 96, 91, 84, 60].map(w => w ? `<i style="width:${w}%"></i>` : '<b></b>').join('')}<div class="pdf-n">${n}</div></div>`).join('')}</div>`, { wide: true, foot: `<button class="btn" data-act="close">Close</button>${a.st === 'new' ? `<button class="btn primary" data-act="appyes" data-id="${a.id}">Approve and invite</button>` : ''}` }); };
A.appyes = el => { const a = S.apps.find(x => x.id === el.dataset.id); sheet(`<h2>Approve ${esc(a.name)}</h2><p class="lede">We email a one-time invite link to <b>${esc(a.email)}</b>. It opens Create your password. A welcome message from you waits in their chat, and their first book is a probation brief you assign.</p>`, { foot: `<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="appyesok" data-id="${a.id}">Send invitation</button>` }); };
A.appyesok = el => {
  const a = S.apps.find(x => x.id === el.dataset.id), id = a.name.split(' ')[0].toLowerCase().normalize('NFD').replace(/[^a-z]/g, '') + (OUT(a.name.split(' ')[0].toLowerCase()) ? Date.now() % 1000 : '');
  const o = { id, name: a.name, email: a.email, ini: a.name.split(' ').map(x => x[0]).join(''), c: 'c2', rate: 0, appr: null, month: 0, chapters: 0, joined: 'Nov 2026', late: 0, bio: `Applied with ${a.book} (${a.genres.join(', ').toLowerCase()}).` };
  (S.extraOut ||= []).push(o); S.people[id] = { stage: 'invited', created: false }; S.msgs[id] = [WELCOME(a.name.split(' ')[0])]; S.unread['o_' + id] = 1; S.notes[id] = [{ id: 'n' + Date.now(), ic: 'chat', t: 'Claire sent you a welcome message', at: 'Just now', to: '#/w/messages' }];
  a.st = 'approved'; a.who = id; a.dec = todayL(); syncOut();
  closeSheet(); rerender(); toast(`Invitation sent to ${a.email}`);
};
A.appno = el => { const a = S.apps.find(x => x.id === el.dataset.id); sheet(`<h2>Reject ${esc(a.name)}</h2><p class="lede">They get a short email. A reason is optional and only goes to them if you write one.</p><div class="field"><label for="arsn">Reason <span class="muted" style="font-weight:400">(optional)</span></label><textarea class="ta" id="arsn" placeholder="For example: the beats were too thin. You are welcome to apply again in three months."></textarea></div>`, { foot: `<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="appnook" data-id="${a.id}">Reject application</button>` }); };
A.appnook = el => { const a = S.apps.find(x => x.id === el.dataset.id); a.st = 'rejected'; a.dec = todayL(); a.reason = $('#arsn').value.trim(); closeSheet(); rerender(); toast('Application rejected'); };

/* ---------- probation and contracts (desk side) ---------- */
A.probassign = el => { const id = el.dataset.id, ps = S.briefs.filter(b => b.status === 'probation'); sheet(`<h2>Assign a probation brief</h2><p class="lede">${esc(OUT(id).name)} writes the general outline and chapter outlines 1 to 5. They cannot pick briefs until they are contracted.</p>${ps.map((b, i) => `<label class="pick"><input type="radio" name="pb" value="${b.id}" ${i ? '' : 'checked'}><span><b>${esc(b.t)}</b><br><span class="small muted">${esc(b.theme)}</span></span></label>`).join('')}<div class="field" style="margin-top:16px"><label for="due-btn">Deadline</label>${dueSel('due', 21)}<div class="err" id="due-e" role="alert" hidden></div></div>`, { foot: `<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="probok" data-id="${id}">Assign probation brief</button>` }); };
A.probok = el => {
  const id = el.dataset.id, due = $('#due').value; if (!due || due <= TODAY_ISO) { showErr('due', 'Pick a date after today.'); $('#due').focus(); return; }
  const b = makeBook($('[name=pb]:checked').value, id, due, 'assigned the probation brief. Scope: general outline and chapters 1 to 5', true);
  S.people[id].stage = 'probation'; notify(id, 'brief', `Your probation brief is here: ${titleOf(b)}`, '#/w/book/' + b.id);
  closeSheet(); rerender(); toast('Probation brief assigned');
};
A.offer = el => { const id = el.dataset.id; sheet(`<h2>Offer a contract</h2><p class="lede">${esc(OUT(id).name)} gets a Work for Hire agreement and a Non-Disclosure Agreement to sign. When both are signed they are contracted and the brief board opens.</p><div class="field"><label for="orate">Rate per approved chapter outline</label>${num({ id: 'orate', value: '1.00', step: 0.25, min: 0.5, max: 20, label: 'rate' })}<div class="hint">Between $0.50 and $20.00, based on the quality of the probation outlines.</div><div class="err" id="orate-e" role="alert" hidden></div></div>`, { foot: `<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="offerok" data-id="${id}">Send contract</button>` }); };
A.offerok = el => {
  const id = el.dataset.id, r = Number($('#orate').value); if (!(r >= 0.5 && r <= 20)) { showErr('orate', 'Rates run from $0.50 to $20.00.'); $('#orate').focus(); return; }
  const p = S.people[id]; p.stage = 'offered'; p.offer = r;
  ['wfh', 'nda'].forEach(t => S.docs.push({ id: 'dc' + Date.now() + t, who: id, type: t, st: 'pending', sent: todayL() + ', 2026' }));
  const b = probBook(id); if (b) hist(b, 'claire', `offered a contract at ${money(r)} per approved chapter outline`, 'pen');
  notify(id, 'pen', `Claire offered you a contract at ${money(r)}. Sign it to open the brief board`, '#/w/contracts');
  closeSheet(); rerender(); toast('Contract sent');
};
A.endprob = el => { const id = el.dataset.id; sheet(`<h2>End probation</h2><p class="lede">${esc(OUT(id).name)} loses access to new work. They see your reason.</p><div class="field"><label for="erz">Reason</label><textarea class="ta" id="erz" placeholder="For example: the beats stayed thin after two rounds of changes."></textarea><div class="err" id="erz-e" role="alert" hidden></div></div>`, { foot: `<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="endok" data-id="${id}">End probation</button>` }); };
A.endok = el => { const id = el.dataset.id, v = $('#erz').value.trim(); if (!v) { showErr('erz', 'Give a reason; the outliner sees it.'); $('#erz').focus(); return; } const p = S.people[id]; p.stage = 'ended'; p.reason = v; const b = probBook(id); if (b) { if (isOpen(b)) { b.st = 'released'; b.closed = 'Probation ended.'; } hist(b, 'claire', 'ended the probation', 'out'); } notify(id, 'info', 'Claire ended your probation', '#/w/home'); closeSheet(); rerender(); toast('Probation ended'); };
A.senddoc = el => { const id = el.dataset.id; sheet(`<h2>Send a document</h2><p class="lede">${esc(OUT(id).name)} reads it and signs with their full name.</p>${Object.entries(DOCS).map(([k, d], i) => `<label class="pick"><input type="radio" name="dt" value="${k}" ${i === 2 ? 'checked' : ''}><span><b>${esc(d.t)}</b><br><span class="small muted">${esc(d.sum)}</span></span></label>`).join('')}<div class="field" style="margin-top:16px"><label for="dbk-btn">For a book <span class="muted" style="font-weight:400">(optional)</span></label>${dd({ id: 'dbk', opts: [['', 'No book'], ...ALLBOOKS().filter(b => b.by === id && isOpen(b)).map(b => [b.id, titleOf(b)])], label: 'Book' })}</div>`, { foot: `<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="senddocok" data-id="${id}">Send document</button>` }); };
A.senddocok = el => { const id = el.dataset.id, t = $('[name=dt]:checked').value, bk = $('#dbk').value; S.docs.push({ id: 'dc' + Date.now(), who: id, type: t, st: 'pending', sent: todayL() + ', 2026', ...(bk ? { book: bk } : {}) }); notify(id, 'pen', `Claire sent you a ${DOCS[t].t} to sign`, '#/w/contracts'); closeSheet(); rerender(); toast('Document sent'); };
const docsTable = id => { const ds = S.docs.filter(d => d.who === id); return ds.length ? `<div class="paper ledger">${ds.map(d => `<div class="row">${ic(d.st === 'signed' ? 'check' : 'clock')}<div class="rmain"><div class="rt">${esc(DOCS[d.type].t)}${d.book && BK(d.book) ? ` · ${esc(titleOf(BK(d.book)))}` : ''}</div><div class="rs">${d.st === 'signed' ? `Signed ${esc(d.signed)} as ${esc(d.name)}` : `Sent ${esc(d.sent)} · not signed yet`}</div></div>${chip(d.st === 'signed' ? 'approved' : 'changes', d.st === 'signed' ? 'Signed' : 'Waiting')}</div>`).join('')}</div>` : `<p class="muted small">No documents yet.</p>`; };
R['d/contracts'] = () => ({ nav: 'outliners', crumb: 'Contracts', back: '#/d/outliners', body: `${bc([['Outliners', '#/d/outliners'], ['Contracts']])}<div class="phead"><div><h1>Contracts</h1><p>Every outliner's signed and pending documents.</p></div></div>
  ${OUTLINERS.filter(o => S.docs.some(d => d.who === o.id) || ['offered', 'probation', 'invited'].includes(stageOf(o.id))).map(o => `<section class="mb-group"><div class="sec-h"><h2 class="h2"><a href="#/d/outliner/${o.id}" style="color:inherit;text-decoration:none">${esc(o.name)}</a> <span class="chip ${contracted(o.id) ? 'approved' : 'submitted'}">${esc(standing(o.id))}</span></h2>${contracted(o.id) ? `<button class="btn sm" data-act="senddoc" data-id="${o.id}">Send a document</button>` : ''}</div>${docsTable(o.id)}</section>`).join('')}` });
function probationPanel(o) {
  const st = stageOf(o.id), b = probBook(o.id);
  if (st === 'contracted') return '';
  const ready = b && b.st === 'complete';
  return `<div class="band paper prob-card"><div class="sec-h"><h2 class="h2">Probation</h2><span class="chip submitted">${esc(STAGES[st])}</span></div>
    ${st === 'invited' && !b ? `<p>${S.people[o.id]?.created ? 'They have set their password.' : 'Invite sent; they have not opened it yet.'} Assign a probation brief to start.</p><div class="acts" style="margin-top:12px"><button class="btn primary" data-act="probassign" data-id="${o.id}">Assign a probation brief</button></div>`
    : st === 'ended' ? `<p>${esc(S.people[o.id].reason || '')}</p>`
    : st === 'offered' ? `<p>Contract offered at ${money(S.people[o.id].offer)}. Waiting for them to sign ${pendingDocs(o.id).length} document${pendingDocs(o.id).length === 1 ? '' : 's'}.</p>`
    : `${b ? `<p><a href="#/d/book/${b.id}">${esc(titleOf(b))}</a> · ${esc(stageText(b, 'e'))}</p>` : ''}<p class="small muted" style="margin-top:6px">${ready ? 'The general outline and chapters 1 to 5 are approved. Decide now.' : 'Offer a contract once the general outline and chapters 1 to 5 are reviewed. You can end probation at any time.'}</p>
      <div class="acts" style="margin-top:12px"><button class="btn primary" data-act="offer" data-id="${o.id}" ${ready ? '' : 'disabled'}>Offer a contract</button><button class="btn" data-act="endprob" data-id="${o.id}">End probation</button></div>`}</div>`;
}

/* ---------- monthly chapter limits ---------- */
const limOk = v => Number.isInteger(v) && v >= 1 && v <= 500;
A.raise = el => { const id = el.dataset.id; S.limits.extra[id] = (S.limits.extra[id] || 0) + 10; checkLimit(id); notify(id, 'check', `Claire raised your limit to ${limitOf(id)} chapter outlines this month`, '#/w/books'); rerender(); toast(`Limit raised to ${limitOf(id)} for this month`); };
A.limsave = el => { const id = el.dataset.id, v = Number($('#lim').value); if (!limOk(v)) { toast('Enter a whole number from 1 to 500'); $('#lim').focus(); return; } S.limits.per[id] = v; checkLimit(id); rerender(); toast(`Limit set to ${v}`); };
A.limreset = el => { delete S.limits.per[el.dataset.id]; checkLimit(el.dataset.id); rerender(); toast(`Limit set to the default of ${S.limits.def}`); };
A.limdef = () => { const v = Number($('#limdef').value); if (!limOk(v)) { toast('Enter a whole number from 1 to 500'); $('#limdef').focus(); return; } S.limits.def = v; OUTLINERS.forEach(o => checkLimit(o.id)); rerender(); toast(`Default limit set to ${v}`); };
