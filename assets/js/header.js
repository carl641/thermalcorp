(function () {
    var header = document.getElementById('tc-header');
    if (!header) return;

    var mobile = window.matchMedia('(max-width: 960px)');
    var groups = header.querySelectorAll('.tc-nav-group');
    var menuBtn = header.querySelector('.tc-menu-toggle');
    var drawer = header.querySelector('.tc-nav-scroll');

    function setGroup(g, open) {
      g.classList.toggle('tc-open', open);
      var btn = g.querySelector('.tc-sub-toggle');
      if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    function closeAll() { groups.forEach(function (g) { setGroup(g, false); }); }

    function sizeDrawer() {
      var bottom = header.getBoundingClientRect().bottom;
      drawer.style.maxHeight = Math.max(240, window.innerHeight - bottom) + 'px';
    }

    function setMenu(open) {
      header.classList.toggle('tc-menu-open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.documentElement.style.overflow = open ? 'hidden' : '';
      if (open) { sizeDrawer(); } else { closeAll(); }
    }

    /* Desktop: hover and keyboard focus open the mega panels */
    groups.forEach(function (g) {
      g.addEventListener('mouseenter', function () {
        if (mobile.matches) return;
        closeAll(); setGroup(g, true);
      });
      g.querySelector('.tc-nav-item').addEventListener('focus', function () {
        if (mobile.matches) return;
        closeAll(); setGroup(g, true);
      });

      /* Mobile: chevron button expands one section at a time */
      var btn = g.querySelector('.tc-sub-toggle');
      if (btn) {
        btn.addEventListener('click', function () {
          var willOpen = !g.classList.contains('tc-open');
          closeAll();
          setGroup(g, willOpen);
        });
      }
    });

    header.addEventListener('mouseleave', function () {
      if (!mobile.matches) closeAll();
    });

    /* Desktop: hovering anything in the header outside a menu group
       (Blog, Contact, logo, quote button) closes an open mega panel */
    header.addEventListener('mouseover', function (e) {
      if (mobile.matches || e.target.closest('.tc-nav-group')) return;
      closeAll();
    });

    /* Keyboard: tabbing onto a plain link (Blog, Contact) closes the panels too */
    header.addEventListener('focusin', function (e) {
      if (mobile.matches || e.target.closest('.tc-nav-group')) return;
      closeAll();
    });

    menuBtn.addEventListener('click', function () {
      setMenu(!header.classList.contains('tc-menu-open'));
    });

    /* Close the drawer after tapping a link (needed for same-page #anchors) */
    drawer.addEventListener('click', function (e) {
      if (mobile.matches && e.target.closest('a')) setMenu(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (header.classList.contains('tc-menu-open')) {
        setMenu(false);
        menuBtn.focus();
      } else {
        closeAll();
      }
    });

    /* Tap outside the header closes the drawer */
    document.addEventListener('click', function (e) {
      if (header.classList.contains('tc-menu-open') && !header.contains(e.target)) setMenu(false);
    });

    window.addEventListener('resize', function () {
      if (header.classList.contains('tc-menu-open')) sizeDrawer();
    });

    /* Reset state when crossing the breakpoint */
    function onBreakpoint() { setMenu(false); closeAll(); }
    if (mobile.addEventListener) mobile.addEventListener('change', onBreakpoint);
    else if (mobile.addListener) mobile.addListener(onBreakpoint);
  })();
