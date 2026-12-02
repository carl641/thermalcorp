(function () {
    var IMG = '../images/';

    var TERM = {
      pt: { name: 'Post Terminals', desc: 'Post terminals' },
      hose: { name: 'Stainless Steel Hose', desc: 'Leads in stainless steel hose' },
      braid: { name: 'Stainless Steel Braid', desc: 'Leads in stainless steel braid' }
    };
    var CLOSURE = { nuts: 'Barrel Nuts', lt: 'Latch & Trunnion', tabs: 'Clamping Tabs' };

    // n, termination, closure, piece (one|two)
    var CONFIGS = [
      [602,'pt','nuts','one'],   [603,'pt','nuts','two'],
      [604,'pt','lt','one'],     [605,'pt','lt','two'],
      [606,'pt','tabs','one'],   [607,'pt','tabs','two'],
      [614,'hose','lt','one'],   [615,'hose','lt','two'],
      [616,'braid','lt','one'],  [617,'braid','lt','two'],
      [618,'braid','tabs','one'],[619,'braid','tabs','two'],
      [620,'hose','tabs','one'], [621,'hose','tabs','two'],
      [622,'braid','nuts','one'],[623,'braid','nuts','two'],
      [624,'hose','nuts','one'], [625,'hose','nuts','two']
    ];

    // name, image path, description
    var OPTIONS = [
      ['3 Phase or Dual Voltage','CBHO-3Phase-1.jpg','Available on most heaters with leads or post terminals. Minimum-size restrictions apply.'],
      ['European Connector','CBHO-EuroConnect.jpg','Two-pole cup-type plug on most configurations. Minimum heater inside diameter and width apply.'],
      ['Holes or Notches','CBHO-HolesNotches.jpg','Any reasonable size and location on custom heaters. Call for feasibility.'],
      ['Ground Terminal or Ground Wire','CBHO-GroundTermGroundWire-2.jpg','May be added to most configurations.'],
      ['Non-Standard Lead or Terminal Location','CBHO-NonStandardLoc-2.jpg','Leads or terminals placed anywhere reasonable along the heater where standard connections would be inaccessible.'],
      ['Bayonet Adapter','CBHO-Bayonet.jpg','Standard bayonet adapter soldered to a bracket above a 3/8″ hole. Specify adapter length.'],
      ['Copper Elbow with Stainless Hose','CBHO-CopperElbowSSHose.jpg','Flexible stainless hose soldered to an elbow on some configurations. Specify elbow orientation.'],
      ['Copper Elbow with Stainless Overbraid','CBHO-CopperElbowSSBraid.jpg','Stainless overbraid crimped to an elbow on some configurations. Specify elbow orientation.'],
      ['Terminal Box','CBHO-TermBox-2.jpg','Available for configurations with post terminals.'],
      ['Extra Wide Gap','CBHO-ExtraWideGap.jpg','A lower-cost alternative to holes for thermocouple access. Specify the "G" dimension when ordering. Restrictions apply with mounting flanges.'],
      ['Spring Clamps / Screws','CBHO-SpringClamps-1-e1564674461783.jpg','Recommended at 10″ heater inside diameter and above to maintain clamping action.'],
      ['Strain Relief Spring','CBHO-StrainReliefSpring-2.jpg','Roughly 4″ of spring over the overbraid from the lead exit. Configurations 616, 617, 618, 619, 622, 623.'],
      ['Vented Outer Sheath','unnamed-1.png','For high-temperature heating and cooling extrusion processes.']
    ];

    // ---- Render configurations ----
    var grid = document.getElementById('tc-configs');
    var empty = document.getElementById('tc-config-empty');
    var count = document.getElementById('tc-config-count');
    var frag = document.createDocumentFragment();

    CONFIGS.forEach(function (c) {
      var t = TERM[c[1]];
      var build = c[3] === 'one' ? 'One-piece' : 'Two-piece';
      var exit = c[3] === 'one' ? '180°' : '90°';
      var a = document.createElement('a');
      a.className = 'tc-config';
      a.href = '../request-a-quote/?config=' + c[0];
      a.dataset.num = c[0];
      a.dataset.term = c[1];
      a.dataset.closure = c[2];
      a.dataset.piece = c[3];
      a.innerHTML =
        '<div class="tc-config-img"><img decoding="async" loading="lazy" src="' + IMG + 'CBH-Config' + c[0] + '.jpg" alt="Diagram of ceramic band heater configuration ' + c[0] + '"></div>' +
        '<div class="tc-config-top"><div class="tc-config-num">' + c[0] + '</div><div class="tc-config-piece">' + build + '</div></div>' +
        '<div class="tc-config-fam">' + t.name + ' with ' + CLOSURE[c[2]] + '</div>' +
        '<div class="tc-config-desc">' + t.desc + ' exiting ' + exit + ' from the gap, ' + CLOSURE[c[2]].toLowerCase() + ' closure.</div>' +
        '<div class="tc-config-range"><div>Leads exit<strong>' + exit + ' from gap</strong></div><div>Insulation<strong>Std / HS / Vented</strong></div></div>';
      frag.appendChild(a);
    });
    grid.insertBefore(frag, empty);

    // ---- Filters ----
    var state = { term: 'all', closure: 'all', piece: 'all', q: '' };
    var cards = grid.querySelectorAll('.tc-config');

    function apply() {
      var shown = 0;
      cards.forEach(function (card) {
        var ok = (state.term === 'all' || card.dataset.term === state.term) &&
                 (state.closure === 'all' || card.dataset.closure === state.closure) &&
                 (state.piece === 'all' || card.dataset.piece === state.piece) &&
                 (!state.q || card.dataset.num.indexOf(state.q) === 0);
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
        '<div class="tc-option-img"><img decoding="async" loading="lazy" src="' + IMG + o[1] + '" alt="Diagram of ' + o[0] + ' option on a ceramic band heater"></div>' +
        '<div class="tc-option-name">' + o[0] + '</div>' +
        '<div class="tc-option-desc">' + o[2] + '</div>';
      optFrag.appendChild(d);
    });
    optGrid.appendChild(optFrag);
  })();
