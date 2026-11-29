/* Editor desk screens. */
const isOwner = () => S.role === 'owner';
const stg = bk => (S.stage ||= {})[bk] ||= {};
const loadOf = o => `${o.month} chapters · ${money(o.month * o.rate)}`;
const PAYDAY = 'Dec 25 to 30';
const totalPay = () => OUTLINERS.reduce((a, o) => a + o.month * o.rate, 0);
const submittedSecs = bk => SEC.filter(s => S.sec[bk][s.id] === 'submitted');
const submittedChaps = () => S.chap.B.filter(c => c.status === 'submitted');

/* ---------- overview ---------- */
R['d/overview'] = () => {
  const bs = S.briefs, cnt = s => bs.filter(b => b.status === s).length;
  const pipe = [['Draft', cnt('draft'), '#D3C7C1'], ['Open', cnt('open'), '#E86F5C'], ['Claimed', cnt('claimed'), '#C98A3C'], ['In progress', cnt('progress'), '#2B1E1C'], ['In review', 2, '#8D5FC2'], ['Sent to WordArchitect', 2, '#3E8A66']];
  const total = pipe.reduce((a, p) => a + p[1], 0);
  const needs = [
    [S.reqs.length, 'claim request' + (S.reqs.length === 1 ? '' : 's') + ' to approve', S.reqs.map(r => `${OUT(r.by).name.split(' ')[0]} for ${BRIEF(r.brief).t}`).slice(0, 2).join(' · '), '#/d/briefs?tab=claims', 'Decide'],
    [submittedSecs('A').length, 'outline sections to review', 'Priya Nair · The Silver Moon Returns', '#/d/review/A', 'Review'],
    [submittedChaps().length, 'chapter outlines to review', 'Priya Nair · Signed to the Don, chapters 11 and 12', '#/d/review/B?tab=chapters', 'Review'],
    [1, 'book running late', 'Sofia Marchetti · Winter at Harrow Hall, 5 days over', '#/d/outliner/sofia', 'Open'],
    [unreadN('d'), 'unread chat' + (unreadN('d') === 1 ? '' : 's'), 'Tomás Vega asks about the farmer husband brief', '#/d/messages/tomas', 'Reply'],
  ].filter(n => n[0]);
  return { nav: 'overview', crumb: 'Overview', body: `<div class="phead"><div><h1>Good morning, Claire</h1><p>${needs.length ? `${needs.reduce((a, n) => a + n[0], 0)} things are waiting on you.` : 'Nothing is waiting on you.'}</p></div></div>
  <div class="home-grid" style="margin-top:0"><section aria-labelledby="nm"><h2 class="h2" id="nm" style="margin-bottom:6px">What needs you</h2>
    ${needs.length ? `<div class="paper ledger needs">${needs.map(n => `<a class="row" href="${n[3]}"><span class="figure need-n">${fig(n[0])}</span><div class="rmain"><div class="rt">${n[1]}</div><div class="rs">${esc(n[2])}</div></div><span class="btn sm">${n[4]}</span></a>`).join('')}</div>` : `<div class="empty"><img src="${MARK}" alt=""><div class="title-d">All clear</div><p>No claims, reviews or late books. Go and read something from the library.</p></div>`}
    <div class="band"><div class="sec-h"><h2 class="h2">Pipeline at a glance</h2><a href="#/d/briefs">Open board</a></div><div class="pipe" role="img" aria-label="${pipe.map(p => p[1] + ' ' + p[0]).join(', ')}">${pipe.map(p => `<i style="flex:${p[1]};background:${p[2]}"></i>`).join('')}</div><div class="legend">${pipe.map(p => `<span><s style="background:${p[2]}"></s>${p[0]} <b>${p[1]}</b></span>`).join('')}</div><p class="small muted" style="margin-top:12px">${total} briefs and books in the pipeline.</p></div></section>
    <aside class="home-side"><div class="walnut-card"><div class="sec-h"><h2 class="h2">Next payday</h2><a href="#/d/payroll">Payroll</a></div><div class="figure">${fig(totalPay(), 'money')}</div><p class="small">${PAYDAY}, across ${OUTLINERS.length} outliners.</p></div>
    <div class="quick"><h2 class="h2">Quick links</h2><a class="row" href="#/d/brief-new">${ic('plus')}<div class="rmain rt">Create a brief</div>${ic('right', 'sm')}</a><a class="row" href="#/d/library">${ic('book')}<div class="rmain rt">Open the library</div>${ic('right', 'sm')}</a></div></aside></div>
  <section class="band desk-shelf" aria-labelledby="ip"><div class="sec-h"><h2 class="h2" id="ip">On the desk</h2><a href="#/d/briefs">All briefs</a></div><div class="shelf-row">${S.briefs.filter(b => b.status === 'progress' || b.status === 'claimed').map(b => `<a href="${b.book ? '#/d/review/' + b.book : '#/d/briefs'}">${book3d(b, 'sm')}<span class="rt">${esc(b.t)}</span><span class="small muted">${esc(OUT(b.by).name)}</span></a>`).join('')}</div></section>` };
};

/* ---------- briefs ---------- */
let col = 'open';
const BCOLS = [['draft', 'Draft'], ['open', 'Open'], ['claimed', 'Claimed'], ['progress', 'In progress']];
R['d/briefs'] = (p, q) => {
  const tab = q.get('tab') === 'claims' ? 'claims' : 'board';
  const board = `<div class="only-m" style="margin-bottom:16px"><div class="seg" role="group" aria-label="Brief status">${BCOLS.map(c => `<button data-act="col" data-c="${c[0]}" aria-pressed="${col === c[0]}">${c[1]} ${S.briefs.filter(b => b.status === c[0]).length}</button>`).join('')}</div></div>
   <div class="board">${BCOLS.map(([k, l]) => { const bs = S.briefs.filter(b => b.status === k); return `<section class="col ${k === col ? 'on' : ''}" aria-label="${l}"><h3>${l}<span>${bs.length}</span></h3>${bs.map(b => `<button class="bcard" data-act="binfo" data-id="${b.id}">${cover(b)}<div style="min-width:0"><span class="rt">${esc(b.t)}</span><span class="rs small muted" style="display:block;margin-top:4px">${b.by ? esc(OUT(b.by).name) : k === 'open' && S.reqs.some(r => r.brief === b.id) ? S.reqs.filter(r => r.brief === b.id).length + ' request' + (S.reqs.filter(r => r.brief === b.id).length > 1 ? 's' : '') : b.len + ' chapters'}</span></div></button>`).join('') || `<p class="small muted" style="padding:20px 0">Nothing here yet.</p>`}</section>`; }).join('')}</div>`;
  const claims = S.reqs.length ? `<div class="paper ledger rows-p">${S.reqs.map(r => { const o = OUT(r.by), b = BRIEF(r.brief); return `<div class="row" style="align-items:flex-start;flex-wrap:wrap">${avatar(o)}<div class="rmain" style="min-width:220px"><div class="rt">${esc(o.name)} <span class="muted" style="font-weight:400">wants</span> ${esc(b.t)}</div><div class="rec" style="margin-top:6px"><span><b>${o.appr}%</b> approval</span><span><b>${o.chapters}</b> chapters approved</span><span><b>${o.late}</b> late</span><span>Requested ${r.at}</span></div></div><div class="rend"><button class="btn sm" data-act="decline" data-id="${r.id}">Decline</button><button class="btn sm primary" data-act="approveclaim" data-id="${r.id}">Approve</button></div></div>`; }).join('')}</div>` : `<div class="empty"><img src="${MARK}" alt=""><div class="title-d">No claim requests</div><p>When an outliner asks for an open brief, it shows up here with their record.</p></div>`;
  return { nav: 'briefs', crumb: 'Briefs', wide: true, body: `<div class="phead"><div><h1>Briefs</h1><p>${S.briefs.length} briefs on the board.</p></div><div class="acts"><a class="btn primary" href="#/d/brief-new">${ic('plus', 'sm')} Create a brief</a></div></div>
   <div class="tabs" role="tablist"><button role="tab" aria-selected="${tab === 'board'}" data-act="go" data-to="#/d/briefs">Board</button><button role="tab" aria-selected="${tab === 'claims'}" data-act="go" data-to="#/d/briefs?tab=claims">Claim requests ${S.reqs.length ? `<span class="chip changes plain" style="height:20px">${S.reqs.length}</span>` : ''}</button></div>${tab === 'board' ? board : claims}` };
};
A.col = el => { col = el.dataset.c; render(); };
A.binfo = el => {
  const b = BRIEF(el.dataset.id), reqs = S.reqs.filter(r => r.brief === b.id);
  sheet(`<div style="display:flex;gap:18px;margin-bottom:16px"><div style="width:84px;flex:none">${cover(b)}</div><div><h2 style="font-size:24px;margin-bottom:6px">${esc(b.t)}</h2><div class="small muted">${b.lead} · ${b.len} chapters · ${b.status === 'progress' ? 'In progress' : b.status[0].toUpperCase() + b.status.slice(1)}</div></div></div>
   <p style="margin-bottom:12px">${esc(b.theme)}</p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">${b.tropes.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
   ${b.by ? `<p class="small muted">Writer: <b>${esc(OUT(b.by).name)}</b></p>` : ''}${reqs.length ? `<p class="small muted">${reqs.map(r => esc(OUT(r.by).name)).join(', ')} requested this brief.</p>` : ''}`,
    { foot: `<button class="btn" data-act="close">Close</button>${b.status === 'draft' ? `<button class="btn primary" data-act="publish" data-id="${b.id}">Publish to open board</button>` : b.status === 'open' ? `<button class="btn primary" data-act="assign" data-id="${b.id}">Assign to an outliner</button>` : ''}` });
};
A.publish = el => { BRIEF(el.dataset.id).status = 'open'; closeSheet(); rerender(); toast('Published to the open board'); };
A.assign = el => {
  const id = el.dataset.id; sheet(`<h2>Assign directly</h2><p class="lede">${esc(BRIEF(id).t)}. The outliner is notified and the brief unlocks for them straight away.</p>${OUTLINERS.filter(o => o.id !== 'jun' || true).map((o, i) => `<label class="pick"><input type="radio" name="who" value="${o.id}" ${i === 1 ? 'checked' : ''}>${avatar(o, 'sm')}<span><b>${o.name}</b><br><span class="small muted">${o.appr}% approval · ${o.active}</span></span></label>`).join('')}`,
    { foot: `<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="assignok" data-id="${id}">Assign</button>` });
};
const grant = (id, who) => { const b = BRIEF(id); b.status = 'claimed'; b.by = who; if (who === 'priya') { S.claims[id] = 'approved'; notify('w', 'check', `Your request for ${b.t} was approved`, '#/w/brief/' + id); } S.reqs.filter(r => r.brief === id && r.by !== who).forEach(r => { if (r.by === 'priya') S.claims[id] = 'declined'; }); S.reqs = S.reqs.filter(r => r.brief !== id); };
A.assignok = el => { const who = $('[name=who]:checked').value; grant(el.dataset.id, who); closeSheet(); rerender(); toast(`Assigned to ${OUT(who).name}`); };
A.approveclaim = el => { const r = S.reqs.find(x => x.id === el.dataset.id); grant(r.brief, r.by); rerender(); toast(r.by === 'priya' ? 'Approved. Priya\'s brief is now unlocked.' : `Approved for ${OUT(r.by).name}`); };
A.decline = el => { const r = S.reqs.find(x => x.id === el.dataset.id); if (r.by === 'priya') { S.claims[r.brief] = 'declined'; notify('w', 'info', `${BRIEF(r.brief).t} went to another outliner`, '#/w/brief/' + r.brief); } S.reqs = S.reqs.filter(x => x !== r); rerender(); toast('Request declined'); };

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
  <div class="field"><label for="bl">Lead</label><select class="sel" id="bl" name="lead"><option>Female lead</option><option>Male lead</option><option>Dual lead</option></select></div>
  <div class="field"><label for="bc">Chapters</label><input class="in" id="bc" name="len" type="number" min="10" max="200" value="60"></div>
  <div class="field"><label for="bd">Deadline</label><input class="in" id="bd" name="due" type="date" value="2026-12-29"><div class="hint">Counted from approval. You can change it for any outliner later.</div></div>
  <div class="field"><span class="lbl">Cover image</span><label class="cover-up" id="cup" tabindex="0"><span>${ic('upload')}<br>Upload a cover<br><span class="small">PNG or JPG, portrait works best</span></span><input type="file" accept="image/*" class="sr" id="cfile"></label></div></div>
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
  S.briefs.push({ id: 'n' + Date.now(), t, theme: f.theme.value.trim() || 'New brief', tropes: chips('tropes'), lead: f.lead.value, len: Number(f.len.value) || 60, status: pub ? 'open' : 'draft', pal: S.briefs.length % 8, days: due, min: 1500, premise: pr, free: f.free.value.split('\n').map(s => s.trim()).filter(Boolean), trends: chips('trends'), ...(newCover ? { img: newCover } : {}) });
  newCover = ''; persist(); toast(pub ? 'Published to the open board' : 'Saved as a draft'); location.hash = '#/d/briefs';
};

/* ---------- review ---------- */
function reviewControls(bk, id, st) {
  if (st === 'draft') return `<p class="locked-note">${ic('clock', 'sm')} Not submitted yet.</p>`;
  if (st !== 'submitted') return '';
  const d = stg(bk)[id], a = `data-bk="${bk}" data-k="${id}"`;
  if (d) return `<div class="decide-sec">${chip(d.d === 'approved' ? 'approved' : 'changes', d.d === 'approved' ? 'Approval ready to send' : 'Changes ready to send')}${d.note ? `<span class="small muted">${esc(d.note)}</span>` : ''}<button class="btn sm quiet" data-act="undo" ${a}>Undo</button></div>`;
  return `<div class="decide-sec"><button class="btn sm primary" data-act="approve" ${a}>${ic('check', 'sm')} Approve section</button><button class="btn sm" data-act="chg" ${a}>Request changes</button></div>`;
}
A.approve = el => { stg(el.dataset.bk)[el.dataset.k] = { d: 'approved' }; rerender(); };
A.undo = el => { delete stg(el.dataset.bk)[el.dataset.k]; rerender(); };
A.chg = el => {
  const nm = el.dataset.k.match(/^ch\d/) ? 'chapter ' + el.dataset.k.slice(2) : SEC.find(s => s.id === el.dataset.k).n.toLowerCase();
  sheet(`<h2>Request changes</h2><p class="lede">Tell the outliner what to change in ${esc(nm)}. They see this note at the top of the section.</p><div class="field"><label for="cn">Your note</label><textarea class="ta" id="cn" placeholder="Be specific: what is missing, and what would make it work?"></textarea><div class="err" id="cn-e" role="alert" hidden></div></div>`,
    { foot: `<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="chgok" data-bk="${el.dataset.bk}" data-k="${el.dataset.k}">Stage request</button>` });
};
A.chgok = el => { const v = $('#cn').value.trim(); if (!v) { showErr('cn', 'Add a note so the outliner knows what to fix.'); $('#cn').focus(); return; } stg(el.dataset.bk)[el.dataset.k] = { d: 'changes', note: v }; closeSheet(); rerender(); };
A.rest = el => { const bk = el.dataset.bk; (el.dataset.t === 'ch' ? submittedChaps().map(c => 'ch' + c.n) : submittedSecs(bk).map(s => s.id)).forEach(k => { if (!stg(bk)[k]) stg(bk)[k] = { d: 'approved' }; }); rerender(); };
A.senddec = el => {
  const bk = el.dataset.bk, st = stg(bk), n = Object.keys(st).length;
  for (const [k, d] of Object.entries(st)) {
    if (k.match(/^ch\d/)) { const c = S.chap.B[Number(k.slice(2)) - 1]; c.status = d.d; if (d.note) (S.chapNote.B ||= {})[c.n] = d.note; }
    else { S.sec[bk][k] = d.d; if (d.note) (S.secNote[bk] ||= {})[k] = d.note; }
  }
  const ok = Object.values(st).filter(d => d.d === 'approved').length, ch = n - ok;
  if (ok) notify('w', 'check', `Claire approved ${ok} ${bk === 'B' ? 'chapter outline' : 'section'}${ok > 1 ? 's' : ''} of ${BOOKS[bk].title}`, bk === 'B' ? '#/w/chapters/B' : '#/w/outline/' + bk);
  if (ch) notify('w', 'flag', `Claire requested changes to ${ch} ${bk === 'B' ? 'chapter outline' : 'section'}${ch > 1 ? 's' : ''}`, bk === 'B' ? '#/w/chapters/B' : '#/w/outline/' + bk);
  S.stage[bk] = {}; rerender(); toast(`${n} decision${n > 1 ? 's' : ''} sent to Priya`);
};
const decisionBar = (bk, items, t) => {
  const st = stg(bk), done = items.filter(k => st[k]).length, left = items.length - done;
  if (!items.length) return '';
  return `<div class="decide glass" role="region" aria-label="Decisions"><div class="txt"><b>${done} of ${items.length} decided</b><small>${left ? `${left} still waiting on you` : 'Ready to send to Priya'}</small></div>${left ? `<button class="btn sm" data-act="rest" data-bk="${bk}" data-t="${t}">Approve the rest</button>` : ''}<button class="btn primary" data-act="senddec" data-bk="${bk}" ${done ? '' : 'disabled'}>Send decisions</button></div>`;
};
const reviewTabs = (bk, tab) => bk === 'B' ? `<div class="tabs" role="tablist"><button role="tab" aria-selected="${tab !== 'chapters'}" data-act="go" data-to="#/d/review/B">General outline</button><button role="tab" aria-selected="${tab === 'chapters'}" data-act="go" data-to="#/d/review/B?tab=chapters">Chapter batch ${submittedChaps().length ? `<span class="chip changes plain" style="height:20px">${submittedChaps().length}</span>` : ''}</button></div>` : '';
R['d/review'] = ([bk = 'A'], q) => {
  const tab = q.get('tab'), b = BOOKS[bk], items = tab === 'chapters' ? submittedChaps().map(c => 'ch' + c.n) : submittedSecs(bk).map(s => s.id);
  const allOK = SEC.every(s => S.sec[bk][s.id] === 'approved');
  let main;
  if (tab === 'chapters') main = submittedChaps().length ? `<article class="sheet-page" data-review>${submittedChaps().map(c => { const ch = chapOf('B', c.n); return `<section class="msec"><div class="msec-h"><div><h2>Chapter ${c.n}. ${esc(ch.t)}</h2><div class="sub">Chapter outline</div></div>${chip('submitted')}</div><p>${esc(ch.sum)}</p><ul class="beats">${ch.beats.map(x => `<li><div class="para">${esc(x)}</div></li>`).join('')}</ul>${reviewControls('B', 'ch' + c.n, 'submitted')}</section>`; }).join('')}</article>` : `<div class="empty"><img src="${MARK}" alt=""><div class="title-d">Nothing to review</div><p>Submitted chapter batches appear here.</p></div>`;
  else main = `${allOK ? `<div class="banner">${ic('check')}<p>${S.sent ? 'Sent to WordArchitect. Drafting happens there; the developed book appears in the library.' : 'Every section is approved. Send the outline to WordArchitect to start drafting.'}</p>${S.sent ? chip('approved', 'Sent to WordArchitect') : `<button class="btn primary" data-act="sendwa">Send to WordArchitect</button>`}</div>` : ''}${manuscript(bk, 'review').replace('class="sheet-page"', 'class="sheet-page" data-review')}`;
  return { nav: 'review', crumb: 'Review', wide: true, back: '#/d/overview', dock: items.length ? 'decide' : '', top: allOK && !S.sent && tab !== 'chapters' ? `<button class="btn primary sm hide-m" data-act="sendwa">Send to WordArchitect</button>` : '', body: `<div class="phead"><div><h1>${esc(b.title)}</h1><p>Priya Nair · ${tab === 'chapters' ? 'Chapters 11 and 12' : 'General outline'} · submitted 27 Nov</p></div>${bk === 'A' ? '' : ''}</div>${reviewTabs(bk, tab)}
    <div class="rev-grid"><div>${main}</div><aside class="side" aria-label="Comments"><section><h3>Comments</h3>${tab === 'chapters' ? '<p class="small muted">Select text in the chapter outline to add a comment.</p>' : threadsPanel(bk)}</section><section><h3>Tip</h3><p class="small muted">Select any passage to comment on it. Approve or request changes per ${tab === 'chapters' ? 'chapter' : 'section'}; nothing reaches Priya until you send.</p></section></aside></div>${decisionBar(bk, items, tab === 'chapters' ? 'ch' : 's')}`, after: () => { if (isPhone()) $$('.msec').forEach(m => m.classList.remove('off')); } };
};
R['d/send'] = ([bk = 'B']) => { const o = R['d/review']([bk], new URLSearchParams()); const a = o.after; o.after = () => { a?.(); setTimeout(() => A.sendwa({ dataset: { bk } }), 60); }; return o; };
A.sendwa = () => {
  const done = S.chap.B.filter(c => c.status === 'approved'), beats = done.reduce((a, c) => a + chapOf('B', c.n).beats.length, 0);
  sheet(`<h2>Send to WordArchitect</h2><p class="lede">This creates a new book in WordArchitect for editors to draft. The outliner will not see it.</p>
  <div class="sumline"><span>Book</span><b style="font-size:19px">Signed to the Don</b></div><div class="sumline"><span>Approved chapter outlines</span><b>${done.length}</b></div><div class="sumline"><span>Beats</span><b>${beats}</b></div><div class="sumline"><span>Character cards</span><b>${S.chars.B.length}</b></div>
  <div class="note plain" style="margin-top:18px">${ic('info')}<div>${S.chap.B.length - done.length} chapters are still in review or draft. They are not sent; send them later when approved.</div></div>`,
    { foot: `<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="sendok">${ic('arrow', 'sm')} Send to WordArchitect</button>` });
};
A.sendok = () => { S.sent = true; closeSheet(); if (!location.hash.startsWith('#/d/review')) location.hash = '#/d/review/B'; rerender(); toast('Sent. Signed to the Don is now in WordArchitect.'); };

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
  sheet(`<h2>Add a comment</h2><q style="display:block;font:italic 17px/1.5 var(--read);color:var(--muted);margin-bottom:16px">${esc(c.quote.trim())}</q><div class="field"><label for="cmt">Your comment</label><textarea class="ta" id="cmt" placeholder="What should the outliner think about here?"></textarea><div class="err" id="cmt-e" role="alert" hidden></div></div>`,
    { foot: `<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="cmok">Add comment</button>` });
  A.cmok = () => { const v = $('#cmt').value.trim(); if (!v) { showErr('cmt', 'Write a comment first.'); $('#cmt').focus(); return; } S.comments.push({ id: 'c' + Date.now(), book: c.book, sec: c.sec, p: c.p, s: c.s, e: c.e, quote: c.quote.trim(), thread: [{ by: EDITOR.name, role: 'e', t: v, at: 'Just now' }], resolved: false }); getSelection().removeAllRanges(); closeSheet(); rerender(); toast('Comment added'); };
};

/* ---------- outliners ---------- */
R['d/outliners'] = () => ({ nav: 'outliners', crumb: 'Outliners', wide: true, body: `<div class="phead"><div><h1>Outliners</h1><p>${OUTLINERS.length} outliners. Rates are set per person between $0.50 and $20.00 per approved chapter outline.</p></div><div class="acts">${isOwner() ? `<button class="btn primary" data-act="invite">${ic('plus', 'sm')} Invite an outliner</button>` : `<button class="btn" disabled title="Only the owner can invite">Invite an outliner</button>`}</div></div>
  ${isOwner() ? '' : `<p class="small muted" style="margin:-16px 0 24px">Only the owner can invite people. Ask Claire.</p>`}
  <div class="paper tbl-wrap"><table class="tbl stack"><thead><tr><th>Name</th><th class="num">Rate</th><th class="num">Approval</th><th>Active book</th><th class="num">This month</th></tr></thead><tbody>${OUTLINERS.map(o => `<tr class="link" tabindex="0" data-act="go" data-to="#/d/outliner/${o.id}"><td><div class="person">${avatar(o)}<div><b>${o.name}</b>${o.late ? ' <span class="chip changes plain" style="height:20px">Late</span>' : ''}<div class="small muted">Joined ${o.joined}</div></div></div></td><td class="num" data-l="Rate">${money(o.rate)}</td><td class="num" data-l="Approval">${o.appr}%</td><td data-l="Active">${esc(o.active)}</td><td class="num" data-l="This month">${money(o.month * o.rate)}</td></tr>`).join('')}</tbody></table></div>` });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('tr[data-act]')) e.target.click(); });
A.invite = () => sheet(`<h2>Invite an outliner</h2><p class="lede">They get an email with a link to create their password. They will only see outliner screens.</p><form data-form="invite" id="invf" novalidate><div class="field"><label for="ie">Email</label><input class="in" id="ie" type="email" placeholder="name@example.com"><div class="err" id="ie-e" role="alert" hidden></div></div><div class="field"><label for="ir">Starting rate per approved chapter outline</label><input class="in" id="ir" type="number" step="0.25" min="0.5" max="20" value="0.50"><div class="hint">Between $0.50 and $20.00.</div></div></form>`, { foot: `<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="inviteok">Send invite</button>` });
A.inviteok = () => { const v = $('#ie').value.trim(), r = Number($('#ir').value); if (!okMail(v)) { showErr('ie', 'That email looks incomplete.'); $('#ie').focus(); return; } if (r < 0.5 || r > 20) { toast('Rate must be between $0.50 and $20.00'); return; } closeSheet(); toast('Invite sent to ' + v); };
R['d/outliner'] = ([id]) => {
  const o = OUT(id); if (!o) return { nav: 'outliners', crumb: 'Outliner', body: '<div class="empty"><div class="title-d">Not found</div></div>' };
  const hist = [['Signed to the Don', 'In progress · chapters 1 to 9 approved'], ['Winter Wedding at Pine Hollow', 'Approved · sent to WordArchitect · Oct'], ['The Duke\'s Second Wife', 'Approved · Aug']].slice(0, o.id === 'priya' ? 3 : 2);
  return { nav: 'outliners', crumb: o.name, back: '#/d/outliners', body: `<div class="phead"><div style="display:flex;gap:20px;align-items:center">${avatar(o, 'lg')}<div><h1 style="font-size:36px">${o.name}</h1><p style="margin-top:4px">Joined ${o.joined} · ${esc(o.active)}</p></div></div><div class="acts">${CTHREADS.some(t => t[0] === o.id) ? `<button class="btn" data-act="chatopen" data-t="${o.id}">${ic('chat', 'sm')} Message</button>` : ''}</div></div>
  <p style="font-size:17px;max-width:62ch;margin-bottom:32px">${esc(o.bio)}</p>
  <div class="facts" style="margin-top:0"><div><b>${money(o.rate)}</b><span>Rate per chapter outline</span></div><div><b>${o.appr}%</b><span>Approval rate</span></div><div><b>${o.chapters}</b><span>Chapters approved</span></div><div><b>${money(o.month * o.rate)}</b><span>This month</span></div></div>
  <div class="band" style="margin-top:32px"><h2 class="h2">Rate</h2>${isOwner() ? `<form data-form="rate" data-id="${o.id}" style="display:flex;gap:10px;align-items:flex-end;margin-top:12px;flex-wrap:wrap"><div class="field" style="margin:0"><label for="rt" class="sr">Rate</label><input class="in" id="rt" name="rate" type="number" step="0.25" min="0.5" max="20" value="${o.rate.toFixed(2)}" style="width:140px"></div><button class="btn" type="submit">Update rate</button></form><div class="err" id="rt-e" role="alert" hidden></div>` : `<p class="muted small" style="margin-top:8px">Only the owner can change rates.</p>`}</div>
  <div class="band" style="margin-top:40px"><h2 class="h2">History</h2><div class="rows" style="margin-top:8px">${hist.map(h => `<div class="row"><div class="rmain"><div class="rt">${h[0]}</div><div class="rs">${h[1]}</div></div></div>`).join('')}</div></div>` };
};
FORMS.rate = f => { const v = Number(f.rate.value); if (!(v >= 0.5 && v <= 20)) { showErr('rt', 'Rates run from $0.50 to $20.00.'); return; } OUT(f.dataset.id).rate = v; toast('Rate updated to ' + money(v)); render(); };

/* ---------- library ---------- */
const LB = id => LIB.find(b => b.id === id);
const lcover = b => cover({ t: b.t, pal: b.pal, by: b.by });
const chText = (b, n) => S.readEdits[b.id + '.' + n] || [0, 1, 2, 3].map(i => b.pool[(n * 2 + i - 2) % b.pool.length]);
R['d/library'] = () => ({ nav: 'library', crumb: 'Library', body: `<div class="phead"><div><h1>Library</h1><p>Developed books from WordArchitect. Editors only; outliners never see this room.</p></div></div>
  ${S.newBook && !S.merged ? `<div class="banner">${ic('download')}<p>New draft available from WordArchitect: <b>My Husband Owns the Rain</b>. Review and merge.</p><a class="btn sm primary" href="#/d/book/rain">Review and merge</a></div>` : ''}
  <div class="shelf">${LIB.map(b => `<a href="#/d/book/${b.id}">${book3d({ t: b.t, pal: b.pal, by: b.by })}<span class="rt">${esc(b.t)}</span><span class="small muted">${b.by} · ${b.done} of ${b.total} chapters</span>${b.banner && !S.merged ? '<span class="chip changes">New draft</span>' : ''}</a>`).join('')}<i class="shelf-board" aria-hidden="true"></i></div>` });
R['d/book'] = ([id]) => {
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
R['d/read'] = ([id, n], q) => {
  const b = LB(id); n = Number(n); const ps = chText(b, n), ver = S.versions[id] || [{ id: 'v1', label: 'Current', who: 'WordArchitect', at: 'Nov 10, 14:00' }];
  return { nav: 'library', crumb: b.t, back: '#/d/book/' + id, top: `<button class="btn sm" data-act="edit" aria-pressed="${editing}">${ic('pen', 'sm')} ${editing ? 'Done editing' : 'Edit'}</button><button class="btn sm hide-m" data-act="export" data-id="${id}">${ic('download', 'sm')} Export</button>`,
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
  const rows = OUTLINERS.map(o => ({ o, n: win === 'nov' ? o.month : Math.round(o.month * 1.1), paid: win === 'oct' || S.paid[o.id] })), tot = rows.reduce((a, r) => a + r.n * r.o.rate, 0), open = rows.filter(r => !r.paid);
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
  <div class="band" style="max-width:520px"><h2 class="h2">Invite a team member</h2>${isOwner() ? `<form data-form="team" novalidate style="margin-top:14px"><div class="field"><label for="te">Email</label><input class="in" id="te" type="email" placeholder="name@example.com"><div class="err" id="te-e" role="alert" hidden></div></div><div class="field"><label for="tro">Role</label><select class="sel" id="tro"><option>Editor</option><option>Finance (read-only payroll)</option></select></div><button class="btn primary" type="submit">Send invite</button></form>` : `<div class="note plain" style="margin-top:14px">${ic('lock')}<div>Only the owner can invite team members. Ask Claire if someone needs access.</div></div>`}</div>` };
};
A.role = el => { S.role = el.dataset.r; rerender(); };
FORMS.team = f => { const v = $('#te').value.trim(); if (!okMail(v)) { showErr('te', 'Enter a full email address.'); $('#te').focus(); return; } toast('Invite sent to ' + v); f.reset(); };
