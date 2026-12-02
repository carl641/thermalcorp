(function () {
    var IMG = '../images/';

    var TERM = { pt: 'Post Terminals', lw: 'Lead Wires' };

    // num (string, keeps leading zeros), termination, mounting (slots|none), description, length, width
    var CONFIGS = [
      ['000','pt','none','Post terminals on each end.','2-1/2″–47″','1″–6″'],
      ['001','pt','slots','Post terminals and mounting slots on each end.','4″–47″','1″–6″'],
      ['002','pt','none','Post terminals in line on the same end.','3″–47″','1″–6″'],
      ['003','pt','slots','Post terminals in line on the same end, mounting slots on each end.','4″–47″','1″–6″'],
      ['004','pt','none','Post terminals side by side on the same end.','2″–47″','2″–6″'],
      ['005','pt','slots','Post terminals side by side on one end, mounting slots on each end.','3-1/2″–47″','2″–6″'],
      ['006','pt','none','Post terminals side by side on one end, folded ends allow wider widths.','2-1/2″–47″','3″–10″'],
      ['013','lw','none','Stainless steel overbraid lead wire on each end.','2″–47″','1″–6″'],
      ['014','lw','none','Fiberglass leads inside stainless steel hose on one end.','3″–47″','1-1/2″–6″'],
      ['016','lw','none','Fiberglass leads inside stainless steel braid on one end.','3″–47″','1-1/2″–6″'],
      ['018','lw','none','Fiberglass leads exiting from one end.','3″–47″','1-1/2″–6″'],
      ['020','lw','none','Stainless steel overbraid leads on one end.','3″–47″','1″–6″'],
      ['022','lw','none','Fiberglass leads on one end.','3″–47″','1″–6″']
    ];

    // name, image file, description
    var OPTIONS = [
      ['Terminal Box','SHO-TerminalBox.jpg','Available for most configurations with post terminals.'],
      ['Ground Terminal or Ground Wire','SHO-GroundTermorWire.jpg','May be added to most configurations on custom heaters.'],
      ['3 Phase or Dual Voltage','SHO-3Phase.jpg','Available on most custom heaters with leads or post terminals. Some restrictions apply.'],
      ['Non-Standard Lead or Terminal Location','SHO-NonStandardLoc.jpg','Leads or terminals placed anywhere reasonable along the heater where standard connections would be inaccessible.'],
      ['Stainless Steel Sheath','SHO-SSSheath.jpg','Stainless construction for food-processing applications.'],
      ['Holes or Notches','SHO-HolesNotches.jpg','Available on any custom heater.'],
      ['Low Profile Terminals','SHO-LowProfileTerm.jpg','Available on all heaters with post terminals.'],
      ['90° Bend','SHO-90Bend.jpg','Strip heaters can be custom bent to fit your application.'],
      ['Copper Elbow with Stainless Hose','SHO-CopperElbow.jpg','3/8″ flexible hose soldered to an elbow. Configuration 014. Specify elbow orientation.'],
      ['Copper Elbow with Stainless Braid','SHO-CopperElbowSSBraid.jpg','Stainless braid attached to a copper elbow. Configuration 016. Specify elbow orientation.'],
      ['European Connector','SHO-EuroConnector.jpg','Cup-style plug on most configurations. Some limitations apply.']
    ];

    // ---- Render configurations ----
    var grid = document.getElementById('tc-configs');
    var empty = document.getElementById('tc-config-empty');
    var count = document.getElementById('tc-config-count');
    var frag = document.createDocumentFragment();

    CONFIGS.forEach(function (c) {
      var a = document.createElement('a');
      a.className = 'tc-config';
      a.href = '../request-a-quote/?config=' + c[0];
      a.dataset.num = c[0];
      a.dataset.term = c[1];
      a.dataset.mount = c[2];
      a.innerHTML =
        '<div class="tc-config-img"><img decoding="async" loading="lazy" src="' + IMG + 'SH-Config' + c[0] + '.jpg" alt="Diagram of strip heater configuration ' + c[0] + '"></div>' +
        '<div class="tc-config-top"><div class="tc-config-num">' + c[0] + '</div><div class="tc-config-piece">' + (c[2] === 'slots' ? 'Mounting slots' : '') + '</div></div>' +
        '<div class="tc-config-fam">' + TERM[c[1]] + '</div>' +
        '<div class="tc-config-desc">' + c[3] + '</div>' +
        '<div class="tc-config-range"><div>Length<strong>' + c[4] + '</strong></div><div>Width<strong>' + c[5] + '</strong></div></div>';
      frag.appendChild(a);
    });
    grid.insertBefore(frag, empty);

    // ---- Filters ----
    var state = { term: 'all', mount: 'all', q: '' };
    var cards = grid.querySelectorAll('.tc-config');

    function apply() {
      var shown = 0;
      cards.forEach(function (card) {
        var ok = (state.term === 'all' || card.dataset.term === state.term) &&
                 (state.mount === 'all' || card.dataset.mount === state.mount) &&
                 (!state.q || card.dataset.num.indexOf(state.q) === 0 || String(+card.dataset.num).indexOf(state.q) === 0);
        card.classList.toggle('is-hidden', !ok);
        if (ok) shown++;
      });
      empty.classList.toggle('is-visible', shown === 0);
      count.textContent = shown + ' of ' + cards.length;
    }

    document.querySelectorAll('.tc-content .tc-filter-group').forEach(function (group) {
      var key = group.dataset.filter;
      var chips = group.querySelectorAll('.tc-chip');
      chips.forEach(function (chip) {
        chip.setAttribute('aria-pressed', chip.classList.contains('is-active'));
        chip.addEventListener('click', function () {
          chips.forEach(function (c) { c.classList.remove('is-active'); c.setAttribute('aria-pressed', 'false'); });
          chip.classList.add('is-active');
          chip.setAttribute('aria-pressed', 'true');
          state[key] = chip.dataset.value;
          apply();
        });
      });
    });

    document.getElementById('tc-config-search').addEventListener('input', function (e) {
      state.q = e.target.value.replace(/\D/g, '');
      apply();
    });

    apply();

    // ---- Render options ----
    var optGrid = document.getElementById('tc-options');
    var optFrag = document.createDocumentFragment();
    OPTIONS.forEach(function (o) {
      var d = document.createElement('div');
      d.className = 'tc-option';
      d.innerHTML =
        '<div class="tc-option-img"><img decoding="async" loading="lazy" src="' + IMG + o[1] + '" alt="Diagram of ' + o[0] + ' option on a strip heater"></div>' +
        '<div class="tc-option-name">' + o[0] + '</div>' +
        '<div class="tc-option-desc">' + o[2] + '</div>';
      optFrag.appendChild(d);
    });
    optGrid.appendChild(optFrag);
  })();
