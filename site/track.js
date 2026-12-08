// Besucherzählung ohne Cookies (GoatCounter, Dashboard: flo.goatcounter.com).
// Zählt Seitenaufrufe (count.js) und hier zusätzlich Klicks und gesehene Bereiche als „Events“.
(function () {
  const q = [];
  const send = (path, title) => {
    const gc = window.goatcounter;
    if (gc && gc.count) gc.count({ path, title: title || path, event: true });
    else q.push([path, title]);
  };
  const flush = () => { while (q.length && window.goatcounter && window.goatcounter.count) send(...q.shift()); };
  window.addEventListener('load', () => setTimeout(flush, 500));

  const txt = (el) => (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  const relDay = (iso) => {
    const [y, m, d] = iso.split('-').map(Number);
    const off = Math.round((new Date(y, m - 1, d) - today()) / 864e5);
    return off === 0 ? 'heute' : off === 1 ? 'morgen' : off < 7 ? `in ${off} Tagen` : off < 31 ? 'in 1–4 Wochen' : 'später';
  };

  document.addEventListener('click', (e) => {
    const el = e.target.closest('a, button');
    if (!el || el.hasAttribute('download')) return;   // interner Download-Link der Kalenderdatei
    const href = el.getAttribute('href') || '';
    const card = el.closest('.card');
    if (el.classList.contains('card-add')) return send(`in-kalender/${card ? txt(card.querySelector('.card-title')) : ''}`);
    if (el.classList.contains('card-link')) return send(`event/${txt(el.querySelector('.card-title'))}`);
    if (el.classList.contains('quick-tile')) return send(`schnellwahl/${el.dataset.range}`);
    if (el.dataset.town) return send(`ort/${el.dataset.town}`);
    if (el.closest('#cats')) return send(`kategorie/${el.dataset.cat || 'alle'}`);
    if (el.dataset.day) return send(`tag/${relDay(el.dataset.day)}`);
    if (el.dataset.range) return send(`zeitraum/${el.dataset.range}`);
    if (href.startsWith('#') && href.length > 1) return send(`menü/${href.slice(1)}`, txt(el));
    if (/^https?:/.test(href) && el.host !== location.host) return send(`extern/${el.host.replace(/^www\./, '')}`, txt(el) || href);
    const sec = el.closest('section[id]');
    send(`klick/${sec ? sec.id + '/' : ''}${el.id || txt(el).replace(/\s*\d+$/, '') || el.className}`);
  }, true);

  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.id === 'f-free' && t.checked) send('filter/eintritt-frei');
    else if (t.tagName === 'SELECT') send(`filter/${t.id || t.name}/${t.value || 'alle'}`);
  }, true);

  // Wie weit wird gescrollt? Jeder Bereich zählt einmal pro Besuch, sobald er die Bildschirmmitte erreicht.
  if ('IntersectionObserver' in window) {
    const seen = new Set();
    const io = new IntersectionObserver((es) => es.forEach((x) => {
      const id = x.target.id;
      if (x.isIntersecting && !seen.has(id)) { seen.add(id); io.unobserve(x.target); send(`bereich-gesehen/${id}`); }
    }), { rootMargin: '-45% 0px -45% 0px' });
    const go = () => document.querySelectorAll('main section[id], body > section[id]').forEach((s) => io.observe(s));
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  }
})();
