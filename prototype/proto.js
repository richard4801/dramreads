/* Core: state, helpers, router, shell, sheets. Screens live in w.js (workspace) and d.js (desk); chat and notifications in chat.js. */
const KEY = 'dramreads_proto';
let S = (() => { try { const s = JSON.parse(localStorage[KEY]); if (s.v === SEED_VERSION) return s; } catch (e) { /* fresh */ } return SEED(); })();
/* outliners invited during the session live in S.extraOut; S.people holds onboarding stage and agreed rate */
const SEED_OUT = OUTLINERS.length;
function syncOut() {
  OUTLINERS.length = SEED_OUT; (S.extraOut || []).forEach(o => OUTLINERS.push(o));
  OUTLINERS.forEach(o => { const p = S.people[o.id]; if (p && p.rate != null) o.rate = p.rate; });
}
const setMe = () => { syncOut(); ME = OUT(S.me) || OUT('priya'); };
setMe();
const persist = () => { try { localStorage[KEY] = JSON.stringify(S); } catch (e) { /* quota: an uploaded cover can be large, keep running */ } };
const resetDemo = () => { localStorage.removeItem(KEY); S = SEED(); setMe(); persist(); };
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const words = t => (String(t).trim().match(/\S+/g) || []).length;
const money = n => '$' + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const MARK = '../brand/dramreads-mark.svg';
const MARK_REV = '../brand/dramreads-mark-reversed.svg';
const MARK_LIGHT = '../brand/dramreads-mark-mono-light.svg';
const isPhone = () => matchMedia('(max-width:760px)').matches;
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

const IC = {
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10', pen: 'M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4', list: 'M8 6h12M8 12h12M8 18h12M3.5 6h.01M3.5 12h.01M3.5 18h.01',
  chat: 'M4 5.5A1.5 1.5 0 015.5 4h13A1.5 1.5 0 0120 5.5v9a1.5 1.5 0 01-1.5 1.5H10l-4.5 4v-4h0A1.5 1.5 0 014 14.5v-9zM8.5 9.5h7M8.5 12.5h4.5', wallet: 'M3 7h17a1 1 0 011 1v11a1 1 0 01-1 1H4a1 1 0 01-1-1V7zM3 7l12-3v3M16 14h2', clock: 'M12 7v5l3 2M12 21a9 9 0 100-18 9 9 0 000 18z',
  check: 'M5 12.5l4.5 4.5L19 7.5', lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3', plus: 'M12 5v14M5 12h14', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', x: 'M6 6l12 12M18 6L6 18',
  send: 'M4 12l16-8-6 16-3-7-7-1z', clip: 'M20 11l-8.5 8.5a5 5 0 01-7-7L13 4a3.5 3.5 0 015 5l-8.5 8.5a2 2 0 01-3-3L14 7', dots: 'M5 12h.01M12 12h.01M19 12h.01',
  book: 'M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2V5zM4 19a2 2 0 012-2h13', users: 'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20c.5-3.5 3-5.5 6.5-5.5s6 2 6.5 5.5M16 4.5a3.5 3.5 0 010 6.5M18 14.8c1.8.6 3 2.4 3.4 5.2',
  brief: 'M5 3h10l4 4v14H5zM14 3v5h5M8 13h8M8 17h6', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z', flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
  download: 'M12 4v11M7 11l5 5 5-5M5 20h14', history: 'M3 12a9 9 0 109-9 9 9 0 00-7 3.5L3 9M3 4v5h5M12 8v4l3 2', grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  alert: 'M12 4l9 16H3L12 4zM12 10v4M12 17h.01', info: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 11v5M12 8h.01', upload: 'M12 16V4M7 9l5-5 5 5M5 20h14',
  out: 'M9 4H5v16h4M16 8l4 4-4 4M20 12H9', swap: 'M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7', arrow: 'M5 12h14M13 6l6 6-6 6', trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  comment: 'M4 5h16v11H9l-5 4V5z', shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z', bolt: 'M13 3L5 14h6l-1 7 8-11h-6l1-7z', mask: 'M4 8c4-3 12-3 16 0l-1 6c-2 3-5 3-7 1-2 2-5 2-7-1L4 8z',
  bell: 'M6 16v-5a6 6 0 0112 0v5l1.5 2h-15L6 16zM10 20.5a2 2 0 004 0',
};
const ic = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const chip = (s, label) => `<span class="chip ${s}">${esc(label || STATUS[s] || s)}</span>`;
const avatar = (o, c = '') => `<span class="avatar ${o.c || ''} ${c}" aria-hidden="true">${o.ini}</span>`;
/* flat cover: art layer, motif, mark, title. Used for thumbnails and as the face of a 3D book */
const cover = (b, extra = '') => `<div class="cover cv p${b.pal} ${extra}" ${b.img ? `style="--art:url('${b.img}') center/cover"` : ''} aria-hidden="true"><i class="art"></i><img class="wm" src="${MARK_LIGHT}" alt=""><div class="ct">${esc(b.t)}</div><div class="by">${esc((b.by && OUT(b.by)?.name) || b.by || 'dramreads')}</div></div>`;
/* 3D book: front face + spine + page block + floor shadow. --w sets the size */
const book3d = (b, cls = '') => `<div class="b3d ${cls}" aria-hidden="true"><div class="b3d-in"><div class="b3d-front">${cover(b)}</div><i class="b3d-spine p${b.pal}"></i><i class="b3d-pages"></i></div><i class="b3d-floor"></i></div>`;
const daysLeft = iso => Math.ceil((new Date(iso + 'T12:00:00') - TODAY) / 864e5);
const dateLabel = iso => new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const countdown = iso => { const d = daysLeft(iso); return `<span class="left-days ${d <= 7 ? 'soon' : ''}">${d} days left</span>`; };
/* figures count up from zero on arrival; the static text is already the final value */
const fig = (n, fmt = '') => `<span data-count="${n}" data-fmt="${fmt}">${fmt === 'money' ? money(n) : n}</span>`;
function countUp() {
  if (calm()) return;
  $$('[data-count]').forEach(el => {
    const to = Number(el.dataset.count), f = el.dataset.fmt === 'money' ? money : n => String(Math.round(n)), t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / 700); el.textContent = f(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}

/* ---------- toast + sheets ---------- */
function toast(msg) {
  $('.toast')?.remove();
  const t = document.createElement('div');
  t.className = 'toast'; t.setAttribute('role', 'status');
  t.innerHTML = `${ic('check', 'sm')}<span>${esc(msg)}</span>`;
  document.body.append(t); setTimeout(() => t.remove(), 3200);
}
let sheetOpener = null;
function sheet(html, { wide = false, foot = '' } = {}) {
  $('dialog.sheet')?.remove();
  sheetOpener = document.activeElement;
  const d = document.createElement('dialog');
  d.className = 'sheet' + (wide ? ' wide' : '');
  d.setAttribute('aria-modal', 'true');
  d.innerHTML = `<div class="grab"></div><button class="iconbtn x" data-act="close" aria-label="Close">${ic('x')}</button><div class="sheet-in">${html}</div>${foot ? `<div class="sheet-foot">${foot}</div>` : ''}`;
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
  d.addEventListener('close', () => { d.remove(); sheetOpener?.focus?.(); });
  document.body.append(d); d.showModal();
  const first = $('input:not([type=hidden]),textarea,select', d); if (first && !isPhone()) first.focus(); else $('h2', d)?.setAttribute('tabindex', '-1');
  return d;
}
const closeSheet = () => $('dialog.sheet')?.close();

/* ---------- actions (event delegation) ---------- */
const A = {};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const fn = A[el.dataset.act]; if (fn) { if (el.tagName === 'A' && el.dataset.act !== 'noop') e.preventDefault(); fn(el, e); }
});
A.close = closeSheet;
A.go = el => { closeSheet(); location.hash = el.dataset.to; };
A.reset = () => { resetDemo(); closeSheet(); toast('Demo data reset'); location.hash = '#/start'; render(); };
A.switch = el => { location.hash = el.dataset.to; };

/* ---------- autosave ---------- */
let saveTimer;
function touch() {
  const a = $('.autosave'); if (a) { a.classList.add('saving'); $('span', a).textContent = 'Saving'; }
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { persist(); const b = $('.autosave'); if (b) { b.classList.remove('saving'); $('span', b).textContent = 'Saved just now'; } }, 650);
}

/* ---------- shell ---------- */
const NAV = {
  w: [['home', 'Home', 'home'], ['briefs', 'Briefs', 'brief'], ['books', 'My books', 'book'], ['pay', 'Pay', 'wallet'], ['contracts', 'Contracts', 'pen'], ['guide', 'Guidelines', 'shield']],
  d: [['overview', 'Overview', 'home'], ['applications', 'Applications', 'download'], ['requests', 'Requests', 'users'], ['review', 'Review', 'check'], ['books', 'Books', 'book'], ['briefs', 'Briefs', 'brief'], ['outliners', 'Outliners', 'pen'], ['library', 'Library', 'grid'], ['payroll', 'Payroll', 'wallet'], ['team', 'Team', 'shield']],
};
/* phone tabs. The outliner's centre tab jumps to the single next action; guidelines sit on home and beside both editors */
const TABS = {
  w: [['home', 'Home', 'home'], ['briefs', 'Briefs', 'brief'], ['continue', 'Continue', 'arrow', 'continue', 1], ['books', 'My books', 'book'], ['pay', 'Pay', 'wallet']],
  d: [['overview', 'Overview', 'home'], ['requests', 'Requests', 'users'], ['review', 'Review', 'check', 'review', 1], ['books', 'Books', 'book'], ['more', 'More', 'dots']],
};
const MORE = [['applications', 'Applications', 'download'], ['briefs', 'Briefs', 'brief'], ['outliners', 'Outliners', 'pen'], ['library', 'Library', 'grid'], ['payroll', 'Payroll', 'wallet'], ['team', 'Team', 'shield']];
const badge = (r, key) => { const n = r !== 'd' ? (key === 'contracts' ? pendingDocs(S.me).length : 0) : key === 'requests' ? pendingReqs().length : key === 'review' ? queue().length : key === 'applications' ? S.apps.filter(a => a.st === 'new').length : 0; return n ? `<span class="count" aria-label="${n} waiting">${n}</span>` : ''; };
const contHref = () => pendingDocs(S.me).length ? '#/w/contracts' : nextAction()?.n.href || (contracted(S.me) ? '#/w/briefs' : '#/w/books');

function shell(r, o) {
  const who = r === 'w' ? ME : { name: EDITOR.name, ini: EDITOR.ini };
  const href = to => to === 'continue' ? contHref() : `#/${r}/${to}`;
  const nav = NAV[r].map(([to, l, i, key]) => `<a href="${href(to)}" data-l="${l}" ${o.nav === (key || to.split('/')[0]) ? 'aria-current="page"' : ''}>${ic(i)}<span class="l">${l}</span>${badge(r, to)}</a>`).join('');
  const tabs = TABS[r].map(([to, l, i, key, mid]) => {
    const cur = o.nav === (key || to.split('/')[0]) ? 'aria-current="page"' : '';
    const inner = mid ? `<span class="orb">${ic(i)}</span><span class="l">${l}</span>` : `<span class="tic">${ic(i)}</span><span>${l}</span>`;
    return to === 'more' ? `<a href="#/d/more" data-act="more" ${MORE.some(m => m[0] === o.nav) ? 'aria-current="page"' : ''}>${inner}</a>` : `<a href="${href(to)}" class="${mid ? 'mid' : ''}" ${cur}>${inner}${mid ? '' : badge(r, to)}</a>`;
  }).join('');
  return `<a class="skip" href="#main" data-act="skip">Skip to content</a>
  <div class="app" data-role="${r}">
    <aside class="rail"><a class="brand" href="#/${r}/${r === 'w' ? 'home' : 'overview'}" aria-label="dramreads home"><img src="${MARK_REV}" alt=""><span class="wordmark">dram<b>reads</b></span></a>
      <div class="who">${r === 'w' ? 'Outliner workspace' : 'Editor desk'}</div>
      <nav class="nav" aria-label="Main">${nav}</nav>
      <div class="rail-foot"><div class="me">${avatar({ ini: who.ini, c: 'me' })}<div class="me-t"><div class="me-n">${who.name}</div><div class="me-r">${r === 'w' ? esc(standing(S.me)) : S.role === 'owner' ? 'Owner' : 'Editor'}</div></div></div>
        <div class="me-links"><a href="#/${r === 'w' ? 'd/overview' : 'w/home'}" data-l="${r === 'w' ? 'Editor desk' : 'Outliner workspace'}">${ic('swap', 'sm')}<span class="l">${r === 'w' ? 'Editor desk' : 'Outliner view'}</span></a>
        <a href="#/${r === 'w' ? 'w/signin' : 'start'}" data-l="Sign out">${ic('out', 'sm')}<span class="l">Sign out</span></a></div></div></aside>
    <div class="main">
      <header class="top glass">${o.back ? `<a class="iconbtn back" href="${o.back}" aria-label="Back">${ic('left')}</a>` : `<img class="only-m top-mark" src="${MARK}" alt="" width="30" height="30">`}<div class="crumb"><span>${esc(o.crumb)}</span></div><div class="grow"></div>${o.top || ''}${bellBtn(r)}</header>
      <main id="main" tabindex="-1" class="page ${o.wide ? 'wide' : ''}">${o.body}</main>
    </div>
    <nav class="tabbar glass" aria-label="Tabs">${tabs}</nav>
  </div>`;
}
A.skip = () => $('#main').focus();
A.more = () => sheet(`<h2>More</h2><div class="rows" style="margin-top:12px">${MORE.map(([t, l, i]) => `<a class="row" href="#/d/${t}" data-act="go" data-to="#/d/${t}">${ic(i)}<div class="rmain rt">${l}</div>${ic('right', 'sm')}</a>`).join('')}</div>`);

/* ---------- router ---------- */
const R = {};
function render() {
  const raw = location.hash.replace(/^#\/?/, '') || 'start';
  if (raw === 'main') return;
  const [path, query] = raw.split('?');
  const parts = path.split('/');
  const key = parts.slice(0, 2).join('/');
  const fn = R[key] || R[parts[0]];
  const app = $('#app');
  if (!fn) { const r = ['w', 'd'].includes(parts[0]) ? parts[0] : ''; if (!r) { chrome(null); app.innerHTML = `<div class="page">${notFound('That page is not here', 'The link may be old or mistyped.', '#/start', 'Back to the start page')}</div>`; app.dataset.route = path; return; } app.innerHTML = shell(r, { nav: '', crumb: 'Not found', body: notFound('That page is not here', 'The link may be old or mistyped.', r === 'w' ? '#/w/home' : '#/d/overview', 'Go to home') }); app.dataset.route = path; chrome(r); return; }
  const prev = app.dataset.route, same = prev === path;
  const y = scrollY;
  const q = new URLSearchParams(query || '');
  const out = fn(parts.slice(2), q);
  app.innerHTML = out.raw !== undefined ? out.raw : shell(parts[0], out);
  app.dataset.route = path;
  document.body.dataset.dock = out.dock || '';
  document.title = (out.crumb || 'dramreads') + ' · dramreads prototype';
  if (same) scrollTo(0, y); else { scrollTo(0, 0); if (prev) $('#main')?.focus({ preventScroll: true }); }
  chrome(out.raw !== undefined ? null : parts[0]);
  if (q.has('notes') && !same) openNotes();
  out.after?.();
  if (!same) countUp();
}
addEventListener('hashchange', () => { if (!/#main$/.test(location.hash)) { closeSheet(); render(); } });
addEventListener('storage', e => { if (e.key === KEY && e.newValue) { try { S = JSON.parse(e.newValue); setMe(); } catch (x) { return; } if (!document.activeElement?.isContentEditable && !document.activeElement?.closest?.('#ov')) render(); else paintChrome(); } });
const rerender = () => { persist(); render(); };

/* not-found, used for unknown pages, books and chapters */
const notFound = (t, p, to, l) => `<div class="empty nf"><img src="${MARK}" alt=""><div class="title-d">${esc(t)}</div><p>${esc(p)}</p><a class="btn primary" style="margin-top:20px" href="${to}">${esc(l)}</a></div>`;
const nf = (r, t, p, to, l) => ({ nav: '', crumb: 'Not found', body: notFound(t, p, to, l) });

R.start = () => { location.replace('index.html'); return { raw: '' }; };
