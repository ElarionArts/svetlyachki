// Светлячки: головоломка — переключатель языка на страницах политики и условий + иконка шапки
(function () {
  var root = document.documentElement;
  var titles = { ru: root.dataset.titleRu, en: root.dataset.titleEn };
  var buttons = document.querySelectorAll('.lang button');
  function apply(l, remember) {
    document.documentElement.setAttribute('data-lang', l);
    document.documentElement.lang = l;
    document.title = titles[l];
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === l)); });
    if (remember) {
      try { localStorage.setItem('lang', l); } catch (e) {}
      try { history.replaceState(null, '', location.pathname + '#' + l); } catch (e) {}
    }
  }
  buttons.forEach(function (b) {
    b.addEventListener('click', function () { apply(b.dataset.lang, true); });
  });
  var fromHash = (location.hash || '').replace('#', '');
  apply(fromHash === 'en' || fromHash === 'ru' ? fromHash : (root.getAttribute('data-lang') || 'ru'), false);

  // Иконка шапки: мастер icon-512.png в корне репо (тот же файл, что на главной и в favicon).
  // Если его нет — пробуем assets/icon.png; если нет и его — показываем исходный svg из разметки,
  // никаких сторонних картинок не подставляется.
  var probe = new Image();
  probe.onerror = function () {
    var alt = new Image();
    alt.onload = function () { root.style.setProperty('--icon-fallback', 'url("assets/icon.png")'); };
    alt.onerror = function () { root.classList.add('icon-missing'); };
    alt.src = 'assets/icon.png';
  };
  probe.src = 'icon-512.png';

  // При открытии с диска папка не открывает index.html сама: дописываем его к ссылкам;
  // студия локально лежит в sibling-папке elarionarts.github.io, на Pages — в корне домена
  if (location.protocol === 'file:') {
    document.querySelectorAll('a[href]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (/^[a-z]+:/i.test(h) || h.charAt(0) === '#') return;
      var target = h;
      if (h === '../' || h.indexOf('../') === 0) target = '../elarionarts.github.io/' + h.slice(3);
      if (target.charAt(target.length - 1) === '/') target += 'index.html';
      if (target !== h) a.setAttribute('href', target);
    });
  }
})();