(function () {
    var IMG = '../images/';

    var FAMILY = { std: 'Standard', md: 'Mica Disc', st: 'Teflon Leads', nr: 'Right Angle', ce: 'Copper Elbow' };
    var PROT = { plain: 'Leads', braid: 'Stainless braid', hose: 'Stainless hose', beads: 'Ceramic beads', posts: 'Post terminals' };

    // code, name, family, protection, image file, description
    var CONFIGS = [
      ['CL','Crimped Leads','std','plain','CH-Style-CL.jpg','Flexible stranded lead wire fused to the end of the solid conductor, insulated with 2″ of high-temperature sleeving.'],
      ['CB','Ceramic Bead','std','beads','CH-Style-CB.jpg','Ceramic beads over the solid conductors protect leads above 500°F (260°C), reaching a cooler area where flexible wires attach.'],
      ['SL','Swaged Lead','std','plain','CH-Style-SL.jpg','Internally connected leads flex freely at the cap and can bend sharply right next to the heater.'],
      ['SB','Swaged Braid','std','braid','sb.png','Stainless braid protects leads from abrasion and sharp equipment while staying flexible. With or without an eyelet.'],
      ['SH','Swaged Hose','std','hose','CH-Style-SH.jpg','Stainless hose protects leads from abrasion on sharp equipment while staying flexible.'],
      ['PT','Post Terminals','std','posts','CH-Style-PT.jpg','Threaded 10-24 studs brazed to the nickel conductor for fast connection to ring or spade connectors or bus strips. 5/8″ heater outside diameter and larger only.'],
      ['MD','Mica Disc','md','plain','CH-Style-MD.jpg','Internally swaged leads with a smaller unheated section, allowing shorter heaters.'],
      ['MDB','Mica Disc with Braid','md','braid','mdb.png','Stainless braid protects leads from abrasion and sharp equipment while staying flexible. With or without an eyelet.'],
      ['MDH','Mica Disc with Hose','md','hose','CH-Style-MDH.jpg','Stainless hose protects leads from abrasion on sharp equipment while staying flexible.'],
      ['ST','Teflon Leads','st','plain','CH-Style-ST.jpg','Internally swaged Teflon leads seal out moisture and oil. Rated to 480°F; leave 1/4″ of lead end outside the mold.'],
      ['STB','Teflon Leads with Braid','st','braid','stb.png','Stainless braid protects leads from abrasion and sharp equipment while staying flexible. With or without an eyelet.'],
      ['STH','Teflon Leads with Hose','st','hose','CH-Style-STH.jpg','Stainless hose protects leads from abrasion on sharp equipment while staying flexible.'],
      ['NRL','Right Angle Leads','nr','plain','CH-Style-NRL.jpg','Highly flexible right-angle leads, often used where space is critical.'],
      ['NRB','Right Angle Braid','nr','braid','nrb.png','Stainless braid protects leads from abrasion and sharp equipment while staying flexible. With or without an eyelet.'],
      ['NRH','Right Angle Hose','nr','hose','CH-Style-NRH.jpg','Stainless hose protects leads from abrasion on sharp equipment while staying flexible.'],
      ['CE','Copper Elbow with Leads','ce','plain','CH-Style-CE.jpg','Copper elbow gives a right-angle lead exit where space is less critical.'],
      ['CS','Copper Elbow with Braid','ce','braid','CH-Style-CS.jpg','Stainless braid protects leads from abrasion and sharp equipment while staying flexible.'],
      ['CH','Copper Elbow with Hose','ce','hose','CH-Style-CH.jpg','Stainless hose protects leads from abrasion on sharp equipment while staying flexible.']
    ];

    // name (with code), image file, description
    var OPTIONS = [
      ['Mounting Flanges (MF)','CH-Style-MF_edit.jpg','Made to your specs and brazed to the heater at your insertion length. Any style. 1/16″ thick flange material.'],
      ['Threaded Fittings (TF)','CH-Style-TF.jpg','Fast, removable installation into a threaded hole. Brass (TFB) or stainless (TFS); silicone potting seals available. <a class="tc-link" href="#threaded-fittings">See dimensions</a>.'],
      ['Distributed Wattage (DW)','CH-Style-DW.jpg','Puts extra heat where it\'s needed, such as edges with high heat loss. Specify number of zones, zone lengths and wattage distribution.'],
      ['Multi-Zone (MZ)','CH-Style-MZ-CL.jpg','Up to three independently controlled zones. Styles CL, SB, SH and SL (CL shown).'],
      ['3-Phase (3PH)','CH-Style-3PH.jpg','For high-amp applications. Most styles; some restrictions apply.'],
      ['Internal End Thermocouple (JC)','CH-Style-JC-KC.jpg','Type J junction at the end disc monitors material flowing past the heater end. Grounded unless specified.'],
      ['Internal End Thermocouple (KC)','CH-Style-JC-KC.jpg','Type K junction at the end disc monitors material flowing past the heater end. Grounded unless specified.'],
      ['Internal Sheath Thermocouple (JB)','CH-Style-JB-KB.jpg','Type J junction against the inside sheath monitors the part temperature. Grounded unless specified.'],
      ['Internal Sheath Thermocouple (KB)','CH-Style-JB-KB.jpg','Type K junction against the inside sheath monitors the part temperature. Grounded unless specified.'],
      ['Double Fitting','CH-DoubleFitting.jpg','A removal method. Offered for most heater outside diameters.'],
      ['Strain Relief Spring','CH-StrainReliefSpring.jpg','Used with braid where leads move. Offered for most heater outside diameters.'],
      ['Plugs','CH-AmphenolPlugs.jpg','Attach to most styles. Specify your plug when ordering.'],
      ['Ground Wire','CH-GroundWire.jpg','May be added to most styles.'],
      ['Threaded Knockout','CH-ThreadedKnockout.jpg','A removal method. Can be added to any style.']
    ];

    // ---- Render lead styles ----
    var grid = document.getElementById('tc-configs');
    var empty = document.getElementById('tc-config-empty');
    var count = document.getElementById('tc-config-count');
    var frag = document.createDocumentFragment();

    CONFIGS.forEach(function (c) {
      var a = document.createElement('a');
      a.className = 'tc-config';
      a.href = '../request-a-quote/?style=' + c[0];
      a.dataset.code = c[0];
      a.dataset.family = c[2];
      a.dataset.prot = c[3];
      a.innerHTML =
        '<div class="tc-config-img"><img decoding="async" loading="lazy" src="' + IMG + c[4] + '" alt="Diagram of cartridge heater style ' + c[0] + ', ' + c[1] + '"></div>' +
        '<div class="tc-config-top"><div class="tc-config-code">' + c[0] + '</div><div class="tc-config-piece">' + FAMILY[c[2]] + '</div></div>' +
        '<div class="tc-config-fam">' + c[1] + '</div>' +
        '<div class="tc-config-desc">' + c[5] + '</div>' +
        '<div class="tc-config-range"><div>Style<strong>' + c[0] + '</strong></div><div>Protection<strong>' + PROT[c[3]] + '</strong></div></div>';
      frag.appendChild(a);
    });
    grid.insertBefore(frag, empty);

    // ---- Filters ----
    var state = { family: 'all', prot: 'all', q: '' };
    var cards = grid.querySelectorAll('.tc-config');

    function apply() {
      var shown = 0;
      cards.forEach(function (card) {
        var ok = (state.family === 'all' || card.dataset.family === state.family) &&
                 (state.prot === 'all' || card.dataset.prot === state.prot) &&
                 (!state.q || card.dataset.code.indexOf(state.q) === 0);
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
      state.q = e.target.value.replace(/[^a-z]/gi, '').toUpperCase();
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
        '<div class="tc-option-img"><img decoding="async" loading="lazy" src="' + IMG + o[1] + '" alt="Diagram of the ' + o[0] + ' cartridge heater option"></div>' +
        '<div class="tc-option-name">' + o[0] + '</div>' +
        '<div class="tc-option-desc">' + o[2] + '</div>';
      optFrag.appendChild(d);
    });
    optGrid.appendChild(optFrag);
  })();
