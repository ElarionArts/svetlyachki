// Светлячки: головоломка — правовые страницы: язык, кликабельные «Светлячки: головоломка»
// и слово «ElarionArts», перенос языка между сайтами, корректные пути локально и на Pages.
(function () {
  var root = document.documentElement;
  var isFile = location.protocol === 'file:';
  var STUDIO_BASE = isFile ? '../elarionarts.github.io/index.html' : '../index.html';
  var WORD = 'ElarionArts';

  function norm(v) { return v === 'ru' || v === 'en' ? v : null; }
  function gameHref(l) { return 'index.html?lang=' + (l === 'en' ? 'en' : 'ru'); }
  function studioHref(l) { return STUDIO_BASE + '?lang=' + (l === 'en' ? 'en' : 'ru'); }

  function pick() {
    var l = null;
    try { l = norm(new URLSearchParams(location.search).get('lang')); } catch (e) {}
    if (!l) l = norm((location.hash || '').replace('#', ''));
    if (!l) { try { l = norm(localStorage.getItem('lang')); } catch (e) {} }
    if (!l) l = norm(root.getAttribute('data-lang'));
    return l || ((navigator.language || 'ru').toLowerCase().indexOf('ru') === 0 ? 'ru' : 'en');
  }

  function ensureSwitcher() {
    var box = document.querySelector('.lang');
    if (!box) {
      box = document.createElement('div');
      box.className = 'lang';
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', 'Язык / Language');
      (document.querySelector('header') || document.body).appendChild(box);
    }
    var list = Array.prototype.slice.call(box.querySelectorAll('button'));
    if (!list.length) {
      ['ru', 'en'].forEach(function (code) {
        var b = document.createElement('button');
        b.type = 'button';
        b.dataset.lang = code;
        b.textContent = code.toUpperCase();
        box.appendChild(b);
        list.push(b);
      });
    }
    list.forEach(function (b) {
      if (!norm(b.dataset.lang)) {
        b.dataset.lang = (b.textContent || '').trim().toLowerCase().indexOf('en') === 0 ? 'en' : 'ru';
      }
      b.type = 'button';
      b.removeAttribute('disabled');
      b.style.pointerEvents = 'auto';
    });
    return list;
  }

  var btns = ensureSwitcher();

  function titleFor(l) {
    var d = root.dataset[l === 'ru' ? 'titleRu' : 'titleEn'];
    if (d) return d;
    var h = document.querySelector('.' + l + ' h1, h1.' + l);
    return h ? h.textContent.trim() : null;
  }

  function studioAnchor(l) {
    var a = document.createElement('a');
    a.className = 'studio-link';
    a.setAttribute('href', studioHref(l));
    a.textContent = WORD;
    return a;
  }

  function splitWord(text) {
    var i = (text || '').indexOf(WORD);
    if (i < 0) return { before: text || '', after: '' };
    return { before: text.slice(0, i), after: text.slice(i + WORD.length) };
  }

  function langSpans(ruText, enText) {
    var frag = document.createDocumentFragment();
    var a = document.createElement('span');
    a.className = 'ru';
    a.textContent = ruText;
    var b = document.createElement('span');
    b.className = 'en';
    b.textContent = enText;
    frag.appendChild(a);
    frag.appendChild(b);
    return frag;
  }

  function rebuildBrand(l) {
    var brand = document.querySelector('.brand');
    if (!brand || brand.dataset.rebuilt === '1') return;

    var titleHTML = null;
    var b = brand.querySelector('b, strong, .title');
    if (b && /Светлячки|Fireflies/.test(b.textContent || '')) titleHTML = b.innerHTML;
    if (!titleHTML) {
      var ru = brand.querySelector('span.ru');
      var en = brand.querySelector('span.en');
      if (ru && en && /Светлячки/.test(ru.textContent || '')) titleHTML = ru.outerHTML + en.outerHTML;
    }
    if (titleHTML) {
      var tmp = document.createElement('div');
      tmp.innerHTML = titleHTML;
      tmp.querySelectorAll('a').forEach(function (a) { a.remove(); });
      titleHTML = new RegExp(WORD).test(tmp.textContent || '') ? null : tmp.innerHTML;
    }
    if (!titleHTML) {
      titleHTML = '<span class="ru">Светлячки: головоломка</span><span class="en">Fireflies: Logic Puzzle</span>';
    }

    var src = null;
    var links = Array.prototype.slice.call(brand.querySelectorAll('a'));
    for (var i = 0; i < links.length; i++) {
      if (new RegExp(WORD).test(links[i].textContent || '')) { src = links[i]; break; }
    }
    var ruText = null, enText = null, plain = null;
    if (src) {
      var sru = src.querySelector('.ru'), sen = src.querySelector('.en');
      if (sru || sen) {
        ruText = (sru || sen).textContent;
        enText = (sen || sru).textContent;
      } else {
        plain = src.textContent;
      }
    }
    if (ruText === null && plain === null) {
      var spans = Array.prototype.slice.call(brand.querySelectorAll('span.ru, span.en'))
        .filter(function (s) { return new RegExp(WORD).test(s.textContent || ''); });
      if (spans.length) {
        var sru2 = spans.filter(function (s) { return s.classList.contains('ru'); })[0];
        var sen2 = spans.filter(function (s) { return s.classList.contains('en'); })[0];
        if (sru2 || sen2) {
          ruText = (sru2 || sen2).textContent;
          enText = (sen2 || sru2).textContent;
        } else {
          plain = spans[0].textContent;
        }
      }
    }
    if (ruText === null && plain === null) { ruText = 'от ' + WORD; enText = 'by ' + WORD; }

    brand.innerHTML = '';

    var t = document.createElement('a');
    t.className = 'brand-title';
    t.setAttribute('href', gameHref(l));
    t.innerHTML = '<b>' + titleHTML + '</b>';
    brand.appendChild(t);

    var line = document.createElement('span');
    line.className = 'studio-line';
    if (plain !== null) {
      var p = splitWord(plain);
      if (p.before) line.appendChild(document.createTextNode(p.before));
      line.appendChild(studioAnchor(l));
      if (p.after) line.appendChild(document.createTextNode(p.after));
    } else {
      var pr = splitWord(ruText), pe = splitWord(enText);
      if (pr.before || pe.before) line.appendChild(langSpans(pr.before, pe.before));
      line.appendChild(studioAnchor(l));
      if (pr.after || pe.after) line.appendChild(langSpans(pr.after, pe.after));
    }
    brand.appendChild(line);
    brand.dataset.rebuilt = '1';
  }

  function fixLinks(l) {
    rebuildBrand(l);

    var t = document.querySelector('.brand-title');
    if (t) t.setAttribute('href', gameHref(l));
    var s = document.querySelector('.brand .studio-link');
    if (s) s.setAttribute('href', studioHref(l));

    document.querySelectorAll('a').forEach(function (a) {
      if (a.closest('.brand')) return;
      var txt = (a.textContent || '').trim();
      if (txt === WORD) {
        a.setAttribute('href', studioHref(l));
        a.classList.add('studio-link');
        return;
      }
      if (new RegExp(WORD).test(txt) && !a.querySelector('*')) {
        var p = splitWord(txt);
        var frag = document.createDocumentFragment();
        if (p.before) frag.appendChild(document.createTextNode(p.before));
        frag.appendChild(studioAnchor(l));
        if (p.after) frag.appendChild(document.createTextNode(p.after));
        a.parentNode.replaceChild(frag, a);
      }
    });

    document.querySelectorAll('a.home').forEach(function (a) {
      a.setAttribute('href', gameHref(l));
    });
    document.querySelectorAll('a[href*="privacy-policy.html"], a[href*="terms.html"]').forEach(function (a) {
      var base = (a.getAttribute('href') || '').split(/[?#]/)[0];
      a.setAttribute('href', base + '#' + l);
    });

    document.querySelectorAll('a[href]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (!h || /^[a-z]+:/i.test(h) || h.charAt(0) === '#') return;
      if (h.indexOf('elarionarts.github.io/') !== -1) return;
      if (/[?#]/.test(h)) return;
      var target = h;
      if (isFile && (target === '../' || target.indexOf('../') === 0)) {
        target = '../elarionarts.github.io/' + target.slice(3);
      }
      if (target.charAt(target.length - 1) === '/') target += 'index.html';
      if (target !== h) a.setAttribute('href', target);
    });
  }

  function apply(l, remember) {
    l = norm(l) || 'ru';
    root.setAttribute('data-lang', l);
    root.lang = l;
    var t = titleFor(l);
    if (t) document.title = t;
    btns.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.lang === l));
    });
    if (remember) {
      try { localStorage.setItem('lang', l); } catch (e) {}
      // на Pages — replaceState; локально (file://) он недоступен → #ru/#en
      try { history.replaceState(null, '', location.pathname + location.search + '#' + l); }
      catch (e) { try { location.hash = l; } catch (e2) {} }
    }
    fixLinks(l);
  }

  btns.forEach(function (b) {
    if (b.dataset.bound === '1') return;
    b.dataset.bound = '1';
    b.addEventListener('click', function (e) {
      e.preventDefault();
      apply(b.dataset.lang, true);
    });
  });

  window.addEventListener('hashchange', function () {
    var l = norm((location.hash || '').replace('#', ''));
    if (l) apply(l, false);
  });

  apply(pick(), false);

  // Иконка шапки: мастер icon-512.png; нет файла — слот скрывается, подменных картинок нет.
  var probe = new Image();
  probe.onerror = function () {
    var alt = new Image();
    alt.onload = function () { root.style.setProperty('--icon-fallback', 'url("assets/icon.png")'); };
    alt.onerror = function () { root.classList.add('icon-missing'); };
    alt.src = 'assets/icon.png';
  };
  probe.src = 'icon-512.png';
})();