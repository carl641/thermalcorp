// Guide pages: highlight the contents entry for the section being read.
(function () {
  var links = document.querySelectorAll('.tc-guide-toc a');
  if (!links.length || !('IntersectionObserver' in window)) return;
  var byId = {};
  links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      links.forEach(function (a) { a.classList.remove('is-current'); });
      var link = byId[entry.target.id];
      if (link) link.classList.add('is-current');
    });
  }, { rootMargin: '-15% 0px -70% 0px' });
  Object.keys(byId).forEach(function (id) {
    var h = document.getElementById(id);
    if (h) observer.observe(h);
  });
})();
