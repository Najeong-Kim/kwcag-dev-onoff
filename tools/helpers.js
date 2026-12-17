// Injected into each page under test. Exposes window.__h.
(() => {
  const vis = el => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden' && !el.closest('[hidden]');
  const txt = el => (el?.innerText || el?.textContent || '').trim().replace(/\s+/g, ' ');
  const byId = ids => (ids || '').split(/\s+/).filter(Boolean).map(i => document.getElementById(i)).filter(Boolean);
  function name(el) {
    if (!el) return '';
    const lb = el.getAttribute('aria-labelledby'); if (lb) return byId(lb).map(txt).join(' ');
    const al = el.getAttribute('aria-label'); if (al && al.trim()) return al.trim();
    if (el.labels && el.labels.length) return [...el.labels].map(txt).join(' ');
    if (el.tagName === 'IMG') return el.getAttribute('alt') ?? '(alt 없음)';
    if (el.tagName === 'INPUT' && ['button', 'submit', 'reset'].includes(el.type)) return el.value;
    // text content, replacing imgs by alt and svg by title / aria-label
    const clone = el.cloneNode(true);
    clone.querySelectorAll('[aria-hidden="true"]').forEach(n => n.remove());
    clone.querySelectorAll('img').forEach(i => i.replaceWith(document.createTextNode(' ' + (i.getAttribute('alt') || '') + ' ')));
    clone.querySelectorAll('svg').forEach(sv => { const t = sv.getAttribute('aria-label') || sv.querySelector('title')?.textContent || ''; sv.replaceWith(document.createTextNode(' ' + t + ' ')); });
    clone.querySelectorAll('.sr-only,.visually-hidden,.blind,.screen-reader-text').forEach(() => {});
    const t = (clone.textContent || '').trim().replace(/\s+/g, ' ');
    return t || el.getAttribute('title') || '';
  }
  const desc = el => byId(el.getAttribute('aria-describedby')).filter(m => txt(m)).map(txt).join(' / ');
  const focusables = (root = document) => [...root.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,summary,[tabindex]:not([tabindex="-1"]),[contenteditable="true"]')].filter(e => !e.disabled && vis(e) && !e.closest('[inert]'));
  const find = (sel, re) => [...document.querySelectorAll(sel)].filter(e => vis(e) && (!re || new RegExp(re).test(name(e) + ' ' + txt(e))));
  const label = el => el ? el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.getAttribute('role') ? `[role=${el.getAttribute('role')}]` : '') + ` "${name(el).slice(0, 40)}"` : 'null';
  const dialog = () => [...document.querySelectorAll('dialog[open],[role=dialog],[role=alertdialog],[aria-modal="true"]')].find(d => vis(d)) || null;
  const lum = c => { const m = c.match(/[\d.]+/g); if (!m) return 1; const [r, g, b] = m.slice(0, 3).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return +((x + 0.05) / (y + 0.05)).toFixed(2); };
  const bg = el => { while (el) { const c = getComputedStyle(el).backgroundColor; if (!/rgba\(.*, 0\)$/.test(c) && c !== 'transparent') return c; el = el.parentElement; } return 'rgb(255, 255, 255)'; };
  const focusStyle = el => { const cs = getComputedStyle(el); return { outline: `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}`, shadow: cs.boxShadow, border: cs.borderColor, bg: cs.backgroundColor }; };
  window.__h = { vis, txt, name, desc, focusables, find, label, dialog, ratio, bg, focusStyle, byId };
})();
