(function () {
    var IMG = '../images/';

    var FAMILY = {
      gp: 'General Purpose Plastic Probe', fb: 'Fixed Bayonet Plastic Probe', ub: 'Universal Bayonet Plastic Probe',
      nz: 'Nozzle Plastic Probe', ex: 'Extruder Plastic Probe', uo: 'Underbolt Plastic Probe',
      rf: 'Refractory MI Probe', ot: 'Extensions & Other'
    };
    var BOLTS = 'Bolt sizes: 1/4-28 × 3/8″, 1/4-28 × 1/2″, M6 × 10, M6 × 15, M8 × 10.';
    var MIN = 'Minimum probe length 1-3/4″.';

    // n, RTD number (or null), family, terminals (space-separated), terminal label, description, image file override (optional)
    var CONFIGS = [
      [200,800,'gp','spade','Spade','Straight tip, stainless steel hose.'],
      [201,801,'gp','plug','Plug','Straight tip, stainless steel hose.'],
      [202,802,'gp','spade','Spade','90° bend, stainless steel hose.'],
      [203,803,'gp','plug','Plug','90° bend, stainless steel hose.'],
      [204,804,'gp','spade','Spade','Straight 1/8″ outside-diameter probe.'],
      [205,805,'gp','plug','Male plug','Straight 1/8″ outside-diameter probe.'],
      [229,829,'gp','spade plug','Spade or plug','Straight tip, stainless steel overbraid on leads.'],
      [206,806,'fb','spade','Spade','Straight probe, stainless steel hose, spring loaded with lock-nut. ' + MIN],
      [207,807,'fb','plug','Plug','Straight probe, stainless steel hose, spring loaded with lock-nut. ' + MIN],
      [208,808,'fb','spade','Spade','45° bend, stainless steel hose, spring loaded lock-nut. ' + MIN],
      [209,809,'fb','plug','Plug','45° bend, stainless steel hose, spring loaded lock-nut. ' + MIN],
      [210,810,'fb','spade','Spade','90° bend, stainless steel hose, spring loaded lock-nut. ' + MIN],
      [211,811,'fb','plug','Plug','90° bend. ' + MIN],
      [212,812,'ub','spade','Spade','Stainless steel hose, adjustable lock-nut.'],
      [213,813,'ub','plug','Plug','Stainless steel hose, adjustable lock-nut.'],
      [214,814,'ub','spade','Spade','Stainless steel overbraid with 8″ spring (12″ available), adjustable lock-nut.'],
      [215,815,'ub','plug','Plug','Stainless steel overbraid with 8″ spring (12″ available), adjustable lock-nut.'],
      [216,816,'nz','spade','Spade','Stainless steel overbraid and hex bolt. ' + BOLTS],
      [217,817,'nz','plug','Plug','Stainless steel overbraid and hex bolt. ' + BOLTS],
      [220,820,'ex','plug','Plug','4″ flexible lead. Probe bodies built in standard 3″ and 6″ lengths; other lengths available.'],
      [221,821,'ex','plug','Plug','Rigid lead. Probe bodies built in standard 3″ and 6″ lengths; other lengths available.'],
      [227,null,'uo','spade','Spade','Nickel-plated copper ring terminal, stainless steel overbraid.'],
      [228,null,'uo','plug','Plug','Nickel-plated copper ring terminal, stainless steel overbraid.'],
      [222,null,'rf','spade','Spade','Refractory insulated thermocouple with flexible stainless steel leads.'],
      [223,null,'rf','plug','Plug','Refractory insulated thermocouple with flexible stainless steel leads.'],
      [224,null,'rf','plug','Terminal plug','Refractory insulated thermocouple with terminal plug.'],
      [225,825,'rf','','Aluminum head','Refractory insulated thermocouple with cast aluminum head. Optional 1/2″ × 1/2″ NPT fitting.','T_RTD-Config225-825-1.jpg'],
      [226,null,'rf','','Replacement','Refractory insulated thermocouple replacement probe.'],
      [250,null,'ot','','Adapter','Bayonet adapter: converts 1/8″ outside-diameter probes to bayonet probes. Slide it to position and tighten the nut to attach permanently. Part # CPN 8027.'],
      [253,null,'ot','spade plug','Spade + plug','Thermocouple extension, stainless steel flexible hose, spade terminals on one end and plug on the other.'],
      [254,null,'ot','spade jack','Spade + jack','Thermocouple extension, stainless steel hose, spade terminals on one end and jack on the other.'],
      [255,null,'ot','jack plug','Jack + plug','Thermocouple extension, stainless steel flexible hose, jack on one end and plug on the other.'],
      [258,null,'ot','jack plug','Jack + mini plug','Thermocouple extension, stainless steel overbraid, jack on one end and mini plug on the other.'],
      [259,null,'ot','spade','Spade both ends','Thermocouple extension, stainless steel overbraid, spade terminals at both ends.'],
      [261,null,'ot','','Overbraid leads','Shimstock thermocouple in brass or stainless steel, with stainless steel overbraid leads.'],
      [262,null,'ot','','Overbraid leads','Clamp-type thermocouple with stainless steel overbraid. Hose clamps: 11/16–1-1/4″, 1-3/16–1-3/4″, 1-15/16–2-1/2″, 2-1/2–5-1/2″, 5-5/8–8-1/2″. Give the exact outside diameter of the surface being clamped.']
    ];

    // name, image file, description
    var OPTIONS = [
      ['Cable Clamp on Plugs','T_RTD-CableClamp.jpg','A cable clamp added to plug terminals.'],
      ['Mini Plug in Place of Standard Plug','T_RTD-MiniPlug.jpg','A miniature plug substituted for the standard-size plug.'],
      ['Conduit Connector','T_RTD-ConduitConnector.jpg','A conduit connector added to cable or metal hose.']
    ];

    function imgFor(c) { return c[6] || 'T_RTD-Config' + c[0] + (c[1] ? '-' + c[1] : '') + '.jpg'; }

    // ---- Render configurations ----
    var grid = document.getElementById('tc-configs');
    var empty = document.getElementById('tc-config-empty');
    var count = document.getElementById('tc-config-count');
    var frag = document.createDocumentFragment();

    CONFIGS.forEach(function (c) {
      var a = document.createElement('a');
      a.className = 'tc-config';
      a.href = '../request-a-quote/?config=' + c[0];
      a.dataset.num = c[0] + (c[1] ? ' ' + c[1] : '');
      a.dataset.family = c[2];
      a.dataset.term = c[3];
      a.dataset.rtd = c[1] ? '1' : '';
      a.innerHTML =
        '<div class="tc-config-img"><img decoding="async" loading="lazy" src="' + IMG + imgFor(c) + '" alt="Diagram of thermocouple configuration ' + c[0] + (c[1] ? ' / RTD ' + c[1] : '') + '"></div>' +
        '<div class="tc-config-top"><div class="tc-config-num">' + c[0] + '</div>' +
          (c[1] ? '<div class="tc-config-rtd">RTD ' + c[1] + '</div>' : '<div class="tc-config-rtd tc-config-rtd--none">Thermocouple only</div>') + '</div>' +
        '<div class="tc-config-fam">' + FAMILY[c[2]] + '</div>' +
        '<div class="tc-config-desc">' + c[5] + '</div>' +
        '<div class="tc-config-range"><div>Terminal<strong>' + c[4] + '</strong></div><div>RTD version<strong>' + (c[1] ? c[1] : '—') + '</strong></div></div>';
      frag.appendChild(a);
    });
    grid.insertBefore(frag, empty);

    // ---- Filters ----
    var state = { family: 'all', term: 'all', rtd: false, q: '' };
    var cards = grid.querySelectorAll('.tc-config');

    function apply() {
      var shown = 0;
      cards.forEach(function (card) {
        var nums = card.dataset.num.split(' ');
        var ok = (state.family === 'all' || card.dataset.family === state.family) &&
                 (state.term === 'all' || (' ' + card.dataset.term + ' ').indexOf(' ' + state.term + ' ') > -1) &&
                 (!state.rtd || card.dataset.rtd) &&
                 (!state.q || nums.some(function (n) { return n.indexOf(state.q) === 0; }));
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

    document.getElementById('tc-rtd-only').addEventListener('change', function (e) {
      state.rtd = e.target.checked;
      apply();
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
        '<div class="tc-option-img"><img decoding="async" loading="lazy" src="' + IMG + o[1] + '" alt="Diagram of the ' + o[0] + ' option"></div>' +
        '<div class="tc-option-name">' + o[0] + '</div>' +
        '<div class="tc-option-desc">' + o[2] + '</div>';
      optFrag.appendChild(d);
    });
    optGrid.appendChild(optFrag);
  })();
