/* Book model shared by both apps: stage, next action, timeline, review queue, pay. A book is born when an editor approves a claim. */
const BK = id => S.books[id];
const ALLBOOKS = () => Object.values(S.books);
const mine = () => ALLBOOKS().filter(b => b.by === S.me);
const titleOf = b => BRIEF(b.brief).t;
const TODAY_ISO = '2026-11-29';
const todayL = () => dateLabel(TODAY_ISO);
const isoPlus = d => new Date(TODAY.getTime() + d * 864e5).toISOString().slice(0, 10);
const ageOf = iso => { const d = Math.round((TODAY - new Date(iso + 'T09:00:00')) / 864e5); return d <= 0 ? 'today' : d === 1 ? '1 day' : d + ' days'; };
const secOf = (b, st) => SEC.filter(s => b.sec[s.id] === st);
const chapN = (b, st) => b.chap.filter(c => c.status === st).length;

/* general outline as a whole: empty, draft, submitted, changes, approved */
const outlineState = b => !b.started ? 'empty' : SEC.every(s => b.sec[s.id] === 'approved') ? 'approved' : secOf(b, 'changes').length ? 'changes' : secOf(b, 'draft').length ? 'draft' : 'submitted';
const unlocked = b => outlineState(b) === 'approved';
const isOpen = b => b.st === 'active';
const overdue = b => isOpen(b) && daysLeft(b.due) < 0;

/* lifecycle stepper */
const STEPS = ['Requested', 'Claim approved', 'General outline', 'Chapters', 'Complete'];
const stepIdx = b => !b ? 0 : b.st === 'complete' ? 4 : unlocked(b) ? 3 : 2;
const lifecycle = (i, closed) => `<ol class="lc ${closed ? 'closed' : ''}" aria-label="Stage: ${STEPS[i]}${closed ? ', closed' : ''}">${STEPS.map((s, k) => `<li class="${k < i ? 'done' : k === i ? 'now' : ''}" ${k === i ? 'aria-current="step"' : ''}><i aria-hidden="true"></i><span>${s}</span></li>`).join('')}</ol>`;

const stageText = (b, side = 'o') => {
  if (b.st === 'complete') return b.prob ? 'Probation work complete · general outline and chapters 1 to 5 approved' : `Complete · ${b.chap.length} chapter outlines approved`;
  if (b.st === 'expired') return 'Claim expired';
  if (b.st === 'released') return 'Released by the editor';
  const o = outlineState(b);
  if (o === 'empty') return 'General outline not started';
  if (o === 'draft') return 'General outline in draft';
  if (o === 'submitted') return side === 'o' ? 'General outline with Claire' : 'General outline waiting for review';
  if (o === 'changes') return 'General outline needs changes';
  return `Chapters · ${chapN(b, 'approved')} of ${b.chap.length} approved`;
};

/* the single next thing the outliner should do on a book; p orders urgency, wait means nothing to do */
function nextOf(b) {
  if (!isOpen(b)) return null;
  const u = `#/w/book/${b.id}`, o = outlineState(b);
  if (o === 'changes') return { p: 1, href: u + '/outline', label: 'Fix the general outline', what: `General outline needs changes (${secOf(b, 'changes').length} sections)` };
  if (o === 'empty') return { p: 3, href: u + '/outline', label: 'Start your general outline', what: 'Claim approved · general outline not started' };
  if (o === 'draft') return { p: 2, href: u + '/outline', label: 'Continue the general outline', what: 'General outline in draft' };
  if (o === 'submitted') return { p: 9, wait: 1, href: u + '/outline', label: 'See the general outline', what: 'General outline is with Claire' };
  const ch = b.chap.find(c => c.status === 'changes');
  if (ch) return { p: 1, href: `${u}/ch/${ch.n}`, label: `Open chapter ${ch.n}`, what: `Chapter ${ch.n} needs changes` };
  const d = b.chap.find(c => c.status === 'draft');
  if (d) return { p: 2, href: `${u}/ch/${d.n}`, label: `Continue chapter ${d.n}`, what: `Chapter ${d.n} is a draft` };
  const e = b.chap.find(c => c.status === 'empty');
  if (e) return { p: 3, href: `${u}/ch/${e.n}`, label: `Start chapter ${e.n}`, what: `${chapN(b, 'approved')} of ${b.chap.length} chapters approved` };
  return { p: 9, wait: 1, href: u + '/chapters', label: 'See chapters', what: 'Every remaining chapter is with Claire' };
}
const nextAction = () => mine().map(b => ({ b, n: nextOf(b) })).filter(x => x.n && !x.n.wait).sort((a, c) => a.n.p - c.n.p || a.b.due.localeCompare(c.b.due))[0];

/* timeline */
const hist = (b, who, v, icon) => b.hist.push(h(todayL(), who, v, icon));
const whoName = (who, side) => !who ? '' : who === 'claire' ? (side === 'e' ? 'You' : 'Claire') : who === S.me && side === 'o' ? 'You' : (OUT(who)?.name || who);
const timeline = (b, side) => `<ol class="tl">${b.hist.map((x, i) => { const n = whoName(x.who, side); return `<li class="${i === b.hist.length - 1 ? 'last' : ''}"><span class="tl-ic t-${TONE[x.ic] || 'base'}">${ic(x.ic || 'info', 'sm')}</span><div class="tl-m"><span class="tl-d">${esc(x.d)}</span><p>${n ? `<b>${esc(n)}</b> ` : ''}${esc(x.v)}</p></div></li>`; }).join('')}</ol>`;

/* chapter content, created on first look */
function chapOf(b, n) {
  const c = b.chapText;
  if (!c[n]) {
    const st = b.chap[n - 1].status, src = (b.brief === 'mafia' ? CHAPS_DON : [])[n - 1] || (st === 'empty' ? null : CHAPS_POOL[(n - 1) % CHAPS_POOL.length]);
    const firstDraft = b.chap.find(x => x.status === 'draft')?.n === n, full = src && (st !== 'draft' || firstDraft);
    c[n] = { t: src ? src[0] : '', pov: b.chars[0]?.name || '', sw: 0, pov2: '', beats: !src ? ['', '', ''] : full ? [src[1] + ' ' + BEAT_FILL[0], BEAT_FILL[1], BEAT_FILL[2]] : [src[1]], notes: full ? NOTE_FILL : '', hook: full ? HOOK_FILL : '' };
  }
  return c[n];
}
const chWords = ch => ch.beats.reduce((a, t) => a + words(t), 0) + words(ch.notes) + words(ch.hook);
/* why a chapter cannot be submitted yet, or '' when it can */
const chBlock = ch => { const n = chWords(ch); return n < CH_MIN ? `Add ${CH_MIN - n} more words. Chapter outlines need at least ${CH_MIN}.` : !ch.hook.trim() ? 'Write the final hook before you submit.' : ''; };

/* pay: approved chapter outlines only; the general outline is not paid on its own */
const MONTH = '2026-11';
const approvedIn = (id, ym) => ALLBOOKS().filter(b => b.by === id).reduce((a, b) => a + b.chap.filter(c => c.status === 'approved' && c.ap === ym).length, 0);
const monthN = o => o.month + approvedIn(o.id, MONTH);
const earned = b => chapN(b, 'approved') * OUT(b.by).rate;

/* editor review queue, oldest first */
const chRange = cs => { const ns = cs.map(c => c.n); if (ns.length === 1) return 'Chapter ' + ns[0]; return ns.every((n, i) => !i || n === ns[i - 1] + 1) ? `Chapters ${ns[0]} to ${ns.at(-1)}` : 'Chapters ' + ns.join(', '); };
const reviewChaps = b => b.chap.filter(c => c.status === 'submitted' || c.status === 'editreq');
function queue() {
  const q = [];
  for (const b of ALLBOOKS()) {
    if (!isOpen(b)) continue;
    const s = secOf(b, 'submitted');
    if (s.length) q.push({ b, kind: 'outline', at: b.sub.outline || TODAY_ISO, what: `General outline · ${s.length} section${s.length > 1 ? 's' : ''}`, href: `#/d/review/${b.id}/outline` });
    const c = reviewChaps(b);
    if (c.length) q.push({ b, kind: 'chapters', at: b.sub.chapters || TODAY_ISO, what: chRange(c) + (c.some(x => x.status === 'editreq') ? ' · includes an edit request' : ''), href: `#/d/review/${b.id}/chapters` });
  }
  return q.sort((a, c) => a.at.localeCompare(c.at));
}

/* requests */
const pendingReqs = () => S.reqs.filter(r => r.st === 'pending');
const myReqs = () => S.reqs.filter(r => r.by === S.me);
/* what the signed-in outliner can do with a brief */
function briefState(id) {
  const b = BRIEF(id), own = mine().find(k => k.brief === id && (k.st === 'active' || k.st === 'complete'));
  if (own) return { k: 'own', bk: own };
  if (myReqs().some(r => r.brief === id && r.st === 'pending')) return { k: 'requested' };
  const lost = myReqs().find(r => r.brief === id && r.st === 'declined'), gone = mine().find(k => k.brief === id);
  if (b.status === 'open') return { k: 'none', prior: gone ? gone.st : '' };
  return { k: lost ? 'declined' : 'taken' };
}
/* onboarding: invited, probation, offered, contracted, ended */
const stageOf = id => S.people[id]?.stage || 'contracted';
const contracted = id => stageOf(id) === 'contracted';
const standing = id => contracted(id) ? `Contracted · ${money(OUT(id).rate)}` : STAGES[stageOf(id)];
const pendingDocs = id => S.docs.filter(d => d.who === id && d.st === 'pending');
const probBook = id => ALLBOOKS().find(b => b.by === id && b.prob && b.st !== 'released');
const nowStamp = () => `${dateLabel(TODAY_ISO)}, 2026, ${new Date().toTimeString().slice(0, 5)}`;
const apprTxt = o => o.appr == null ? 'New, no record yet' : o.appr + '% approval';

/* creating a book (claim approved or direct assignment) */
function makeBook(briefId, who, due, how, prob) {
  const br = BRIEF(briefId), id = briefId + '-' + who + '-' + (Object.keys(S.books).length + 1);
  const b = { id, brief: briefId, by: who, st: 'active', started: false, genre: '', claimed: todayL(), due, sec: allSec('draft'), secNote: {}, text: blankText(br.t), chars: [], chap: runs([prob ? 5 : br.len, 'empty']), chapNote: {}, chapText: {}, sub: {}, sent: false, hist: [], ...(prob ? { prob: true } : {}) };
  if (br.posted && !prob) b.hist.push(h(br.posted, 'claire', 'posted the brief', 'brief'));
  const req = S.reqs.find(r => r.brief === briefId && r.by === who && r.st === 'pending');
  if (req) b.hist.push(h(req.at, who, 'requested the brief', 'users'));
  b.hist.push(h(todayL(), 'claire', `${how}. Deadline ${dateLabel(due)}`, 'check'));
  S.books[id] = b; if (!prob) { br.status = 'assigned'; br.by = who; }
  return b;
}

/* monthly chapter limit: every submitted chapter outline counts; drafts never do */
const limitOf = id => (S.limits.per[id] ?? S.limits.def) + (S.limits.extra[id] || 0);
const usedOf = id => S.limits.used[id] || 0;
const leftOf = id => Math.max(0, limitOf(id) - usedOf(id));
const atLimit = id => usedOf(id) >= limitOf(id);
const limitMsg = id => `You've reached this month's limit of ${limitOf(id)}. It resets on 1 December, or your editor can raise it.`;
const limitLine = id => `${usedOf(id)} of ${limitOf(id)} chapter outlines this month`;
function checkLimit(id) {
  const w = (S.limits.warned[id] ||= {}), u = usedOf(id), l = limitOf(id);
  if (u >= l) { if (w.full !== l) { w.full = l; notify(id, 'alert', `You've reached this month's limit of ${l} chapter outlines`, '#/w/books'); } return; }
  delete w.full;
  if (u >= Math.ceil(l * .9)) { if (!w.near) { w.near = 1; notify(id, 'clock', `Heads-up: ${u} of ${l} chapter outlines used this month`, '#/w/books'); } } else delete w.near;
}
const countSubs = (id, n) => { S.limits.used[id] = usedOf(id) + n; checkLimit(id); };
/* why a chapter cannot be submitted: the monthly limit first, then the chapter itself */
const subBlock = (b, ch) => atLimit(b.by) ? limitMsg(b.by) : chBlock(ch);
