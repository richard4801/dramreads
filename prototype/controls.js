/* Designed form controls. A hidden input keeps the value (and the data-* attributes callers read), so forms and input handlers work unchanged.
   dd(): combobox button + listbox popover (bottom sheet on phones). num(): number field with - and + buttons. dueSel(): deadline as a dropdown of dates. */
const ddId = () => 'dd' + Math.random().toString(36).slice(2, 8);
/* opts: [[value, label, sub?]] ; attrs go on the hidden input (id, name, data-*) */
function dd({ id = ddId(), opts, value = opts[0]?.[0], attrs = '', label = '', disabled = false, cls = '' }) {
  const cur = opts.find(o => String(o[0]) === String(value)) || opts[0];
  return `<div class="dd ${cls}"><input type="hidden" id="${id}" value="${esc(cur[0])}" ${attrs}>
    <button type="button" class="dd-btn" id="${id}-btn" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}-lb" ${label ? `aria-label="${esc(label)}"` : ''} data-dd="${id}" ${disabled ? 'disabled' : ''}><span class="dd-v">${esc(cur[1])}</span>${ic('right', 'sm dd-car')}</button>
    <ul class="dd-lb" role="listbox" id="${id}-lb" ${label ? `aria-label="${esc(label)}"` : ''} hidden>${opts.map((o, i) => `<li role="option" id="${id}-o${i}" data-v="${esc(o[0])}" aria-selected="${o === cur}"><span class="dd-t"><span>${esc(o[1])}</span>${o[2] ? `<small>${esc(o[2])}</small>` : ''}</span>${ic('check', 'sm dd-ck')}</li>`).join('')}</ul></div>`;
}
const num = ({ id, name = '', value, step = 1, min = 0, max = 999, label = '', attrs = '', w = 150 }) => `<div class="numstep" style="max-width:${w}px"><button type="button" class="num-b" data-num="${id}" data-d="-1" aria-label="Decrease${label ? ' ' + esc(label) : ''}" tabindex="-1">−</button><input class="in" id="${id}" ${name ? `name="${name}"` : ''} type="number" inputmode="decimal" step="${step}" min="${min}" max="${max}" value="${value}" ${attrs}><button type="button" class="num-b" data-num="${id}" data-d="1" aria-label="Increase${label ? ' ' + esc(label) : ''}" tabindex="-1">+</button></div>`;
/* deadlines: a list of dates rather than a browser date picker */
const dueSel = (id, days, name = '') => { const ds = [...new Set([7, 10, 14, 21, 28, 30, 35, 42, 45, 60, 75, 90, days])].filter(d => d > 0).sort((a, b) => a - b), lab = iso => new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', ...(iso > '2026-12-31' ? { year: 'numeric' } : {}) }); return dd({ id, opts: ds.map(d => [isoPlus(d), lab(isoPlus(d)), `${d} days from today${d === days ? ' · default' : ''}`]), value: isoPlus(days), attrs: name ? `name="${name}"` : '', label: 'Deadline' }); };

let ddOpen = null, ddTA = '', ddTAt;
function ddShow(btn) {
  ddTA = '';
  ddClose();
  const lb = $('#' + btn.getAttribute('aria-controls')); if (!lb) return;
  lb.hidden = false; btn.setAttribute('aria-expanded', 'true'); btn.closest('.dd').classList.add('open'); ddOpen = btn;
  const sel = $('[aria-selected=true]', lb) || $('[role=option]', lb); ddFocus(sel);
  /* desktop: fixed to the button so scroll areas (sheets) never clip it, flipping up when there is no room; phones get a bottom sheet from CSS */
  lb.classList.remove('inline');
  if (isPhone()) { lb.style.cssText = ''; return; }
  /* inside a sheet (its backdrop blur traps fixed children) the list opens inline and the sheet scrolls */
  if (btn.closest('dialog')) { lb.style.cssText = ''; lb.classList.add('inline'); requestAnimationFrame(() => lb.scrollIntoView({ block: 'nearest' })); return; }
  const r = btn.getBoundingClientRect(), up = innerHeight - r.bottom < Math.min(300, lb.scrollHeight + 16) && r.top > innerHeight - r.bottom;
  lb.style.cssText = `position:fixed;left:${Math.min(r.left, innerWidth - 16 - Math.max(r.width, lb.offsetWidth))}px;min-width:${r.width}px;${up ? `bottom:${innerHeight - r.top + 6}px;top:auto` : `top:${r.bottom + 6}px;bottom:auto`};max-height:${Math.max(160, Math.min(300, (up ? r.top : innerHeight - r.bottom) - 20))}px`;
}
function ddClose(refocus) { if (!ddOpen) return; const b = ddOpen; ddOpen = null; const lb = $('#' + b.getAttribute('aria-controls')); if (lb) lb.hidden = true; b.setAttribute('aria-expanded', 'false'); b.removeAttribute('aria-activedescendant'); b.closest('.dd')?.classList.remove('open'); if (refocus) b.focus(); }
function ddFocus(o) { if (!o || !ddOpen) return; $$('[role=option]', o.parentNode).forEach(x => x.classList.toggle('act', x === o)); ddOpen.setAttribute('aria-activedescendant', o.id); const lb = o.parentNode; if (o.offsetTop < lb.scrollTop) lb.scrollTop = o.offsetTop - 6; else if (o.offsetTop + o.offsetHeight > lb.scrollTop + lb.clientHeight) lb.scrollTop = o.offsetTop + o.offsetHeight - lb.clientHeight + 6; }
function ddPick(o) {
  const b = ddOpen, w = b.closest('.dd'), inp = $('input[type=hidden]', w);
  $$('[role=option]', w).forEach(x => x.setAttribute('aria-selected', x === o));
  $('.dd-v', b).textContent = $('.dd-t span', o).textContent; inp.value = o.dataset.v;
  ddClose(true); inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true }));
}
document.addEventListener('click', e => {
  const b = e.target.closest('.dd-btn'), o = e.target.closest('.dd-lb [role=option]');
  if (o && ddOpen) { ddPick(o); return; }
  if (b) { b === ddOpen ? ddClose() : ddShow(b); return; }
  if (ddOpen && !e.target.closest('.dd')) ddClose();
  const n = e.target.closest('.num-b'); if (n) { const i = $('#' + n.dataset.num); const st = Number(i.step) || 1, v = Math.round(((Number(i.value) || 0) + st * Number(n.dataset.d)) * 100) / 100; i.value = Math.min(Number(i.max), Math.max(Number(i.min), v)).toFixed(st < 1 ? 2 : 0); i.dispatchEvent(new Event('input', { bubbles: true })); }
});
document.addEventListener('keydown', e => {
  const b = e.target.closest?.('.dd-btn'); if (!b) return;
  const open = ddOpen === b, lb = $('#' + b.getAttribute('aria-controls')), os = $$('[role=option]', lb), act = os.find(x => x.classList.contains('act')), i = os.indexOf(act);
  if (!open) { if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); ddShow(b); } return; }
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); ddClose(true); return; }
  if (e.key === 'ArrowDown') { e.preventDefault(); ddFocus(os[Math.min(os.length - 1, i + 1)]); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); ddFocus(os[Math.max(0, i - 1)]); }
  else if (e.key === 'Home') { e.preventDefault(); ddFocus(os[0]); } else if (e.key === 'End') { e.preventDefault(); ddFocus(os.at(-1)); }
  else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (act) ddPick(act); }
  else if (e.key === 'Tab') ddClose();
  else if (e.key.length === 1 && /\S/.test(e.key)) { clearTimeout(ddTAt); ddTA += e.key.toLowerCase(); ddTAt = setTimeout(() => { ddTA = ''; }, 700); const hit = os.find(x => x.textContent.trim().toLowerCase().startsWith(ddTA)); if (hit) ddFocus(hit); }
}, true);
addEventListener('hashchange', () => ddClose());
addEventListener('scroll', e => { if (ddOpen && !isPhone() && !e.target.closest?.('.dd-lb, dialog')) ddClose(); }, true);
addEventListener('resize', () => ddClose());

/* drop zones: a label with a hidden file input; dragging a file over highlights it and dropping fills the input */
document.addEventListener('dragover', e => { const z = e.target.closest?.('.dropzone'); if (z) { e.preventDefault(); z.classList.add('over'); } });
document.addEventListener('dragleave', e => { const z = e.target.closest?.('.dropzone'); if (z && !z.contains(e.relatedTarget)) z.classList.remove('over'); });
document.addEventListener('drop', e => {
  const z = e.target.closest?.('.dropzone'); if (!z) return; e.preventDefault(); z.classList.remove('over');
  const inp = $('input[type=file]', z), f = e.dataTransfer?.files; if (!inp || !f?.length) return;
  try { inp.files = f; } catch (x) { /* older browsers: the change event below still carries the name */ }
  inp.dispatchEvent(new Event('change', { bubbles: true }));
});
