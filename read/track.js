// dramreads reading-page tracker. Anonymous: no cookies, no IP stored, a random visitor id in localStorage.
// Usage: <script src="/read/track.js" data-page="barbarian" defer></script> after the chapters are rendered as section.chapter#chN.
// Sends: view, chapter N opened, 25/50/75/100% of each chapter, and whatever the page reports with drTrack(kind).
// Campaign and ad come from ?c= and &a= in the URL and are remembered for later visits.
(function () {
  var SB = 'https://oeecporfwmmzsepcbqvm.supabase.co/rest/v1/rpc/', KEY = 'sb_publishable_ZioQdK21ValYkWu48obB-Q_NSVYz5Fl';
  var me = document.currentScript, page = me && me.dataset.page;
  if (!page) return;
  var store = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return v; };
  var uuid = function () {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, function () { return (Math.random() * 16 | 0).toString(16); });
  };
  var visitor = store('dr_v') || store('dr_v', uuid());
  var q = new URLSearchParams(location.search), tag = function (v) { return v && /^[a-z0-9][a-z0-9_-]{0,59}$/i.test(v) ? v.toLowerCase() : null; };
  if (tag(q.get('c'))) { store('dr_c', tag(q.get('c'))); store('dr_a', tag(q.get('a')) || ''); }
  var campaign = store('dr_c') || null, ad = store('dr_a') || null;

  function rpc(fn, body) {
    return fetch(SB + fn, { method: 'POST', keepalive: true, headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  }
  var sent = {};
  window.drTrack = function (kind, chapter, depth) {
    var k = kind + '|' + (chapter || '') + '|' + (depth || '');
    if (sent[k] && kind !== 'goodnovel_tap') return;
    sent[k] = 1;
    rpc('studio_track', { p_visitor: visitor, p_page: page, p_kind: kind, p_chapter: chapter || null, p_depth: depth || null, p_campaign: campaign, p_ad: ad }).catch(function () {});
  };
  // Resolves true when the email is saved, false when it isn't.
  window.drJoin = function (email) {
    return rpc('studio_join', { p_email: email, p_consent: true, p_page: page, p_visitor: visitor, p_campaign: campaign, p_ad: ad })
      .then(function (r) { return r.ok; }, function () { return false; });
  };

  drTrack('view');

  // Invisible markers: chapter opened (its heading) and 25/50/75/100% through its paragraphs.
  var marks = [];
  function mark(el, ch, d) { el.style.cssText = 'display:block;height:1px'; marks.push({ el: el, ch: ch, d: d }); }
  document.querySelectorAll('section.chapter[id^="ch"]').forEach(function (sec) {
    var ch = +sec.id.slice(2), ps = sec.querySelectorAll('p');
    if (!ch || !ps.length) return;
    marks.push({ el: sec.querySelector('h2') || sec, ch: ch, d: 0 });
    [25, 50, 75].forEach(function (d) { var i = document.createElement('i'); ps[Math.min(ps.length - 1, Math.floor(ps.length * d / 100))].before(i); mark(i, ch, d); });
    var end = document.createElement('i'); sec.append(end); mark(end, ch, 100);
  });
  // A marker counts once it's on screen (or just above it). A jump across many screens (the chapter list) doesn't count what it skipped.
  var ticking = false;
  function check() {
    ticking = false;
    var h = innerHeight;
    marks = marks.filter(function (m) {
      var r = m.el.getBoundingClientRect();
      if (r.top < h && r.bottom > -h * 1.5) { m.d ? drTrack('depth', m.ch, m.d) : drTrack('chapter', m.ch); return false; }
      return true;
    });
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(check); } }, { passive: true });
  check();
})();
