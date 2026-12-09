// Mängude keel (eesti / inglise). Kasutus:
//   GL.t('eesti tekst', 'English text')  → tekst praeguses keeles
//   <p data-en="English">Eesti</p>       → mängulehtedel vahetatakse automaatselt
// Keel: ?lang=en | ?lang=et, muidu avalehel valitud keel (localStorage 'vf-lang'), muidu eesti.
// Avalehel (index.html) loeb GL.t keelt <html lang>-ist, sest seal saab keelt vahetada lehte laadimata.
(function () {
  var KEY = 'vf-lang';
  function norm(l) { return l === 'et' ? 'et' : (l === 'en' || l === 'fi') ? 'en' : null; }
  function pick() {
    var m = /[?&]lang=([a-z]+)/.exec(location.search);
    if (m) return norm(m[1]) || 'et';
    try { var s = norm(localStorage.getItem(KEY)); if (s) return s; } catch (e) {}
    return 'et';
  }
  var pageLang = pick();
  var isGamePage = !!document.querySelector('script[data-gamelang]');
  function cur() {
    if (isGamePage) return pageLang;
    return norm(document.documentElement.lang) || 'et';
  }
  var GL = window.GL = {
    lang: pageLang,
    cur: cur,
    t: function (et, en) { return cur() === 'en' && en != null ? en : et; }
  };
  if (!isGamePage) return;

  document.documentElement.lang = pageLang;

  function withLang(href, l) {
    try {
      var u = new URL(href, location.href);
      if (u.origin !== location.origin) return href;
      if (l === 'et') u.searchParams.delete('lang'); else u.searchParams.set('lang', l);
      return u.pathname + u.search + u.hash;
    } catch (e) { return href; }
  }

  function apply() {
    var en = pageLang === 'en';
    if (en) {
      document.querySelectorAll('[data-en]').forEach(function (n) { n.innerHTML = n.getAttribute('data-en'); });
      document.querySelectorAll('[data-en-label]').forEach(function (n) { n.setAttribute('aria-label', n.getAttribute('data-en-label')); });
      var t = document.querySelector('meta[name="title-en"]');
      if (t) document.title = t.content;
      var d = document.querySelector('meta[name="description"][data-en-content]');
      if (d) d.content = d.getAttribute('data-en-content');
      // sisemised lingid jäävad inglise keelde
      document.querySelectorAll('a[href]').forEach(function (a) {
        var h = a.getAttribute('href');
        if (!/^(https?:|mailto:|#)/.test(h)) a.setAttribute('href', withLang(h, 'en'));
      });
    }
    // keelenupp tagasilinkide reale
    var nav = document.querySelector('.backlinks, .back');
    if (!nav) return;
    var box = document.createElement('span');
    box.className = 'gl-langs';
    box.setAttribute('aria-label', en ? 'Language' : 'Keel');
    [['et', 'EST'], ['en', 'ENG']].forEach(function (p, i) {
      if (i) box.appendChild(document.createTextNode(' · '));
      var a = document.createElement('a');
      a.textContent = p[1];
      a.href = withLang(location.href, p[0]);
      a.setAttribute('lang', p[0]);
      if (p[0] === pageLang) { a.setAttribute('aria-current', 'true'); a.className = 'on'; }
      a.addEventListener('click', function () { try { localStorage.setItem(KEY, p[0]); } catch (e) {} });
      box.appendChild(a);
    });
    var st = document.createElement('style');
    st.textContent = '.gl-langs{margin-left:auto;font-weight:600;color:var(--muted,#9a9c9f);white-space:nowrap}' +
      '.gl-langs a{color:inherit;text-decoration:none}.gl-langs a.on{color:var(--hazard,#f2c230)}.gl-langs a:hover{color:var(--fg,#ecebe6)}' +
      '.back+.gl-langs,.gl-row{display:flex;align-items:center;gap:12px}';
    document.head.appendChild(st);
    if (nav.classList.contains('back')) {
      var row = document.createElement('div'); row.className = 'gl-row';
      nav.parentNode.insertBefore(row, nav); row.appendChild(nav); row.appendChild(box);
    } else {
      nav.appendChild(box);
      if (getComputedStyle(nav).display !== 'flex') { nav.style.display = 'flex'; nav.style.flexWrap = 'wrap'; nav.style.alignItems = 'center'; }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
})();
