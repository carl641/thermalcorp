(function () {
    var IMG = '../images/';
    var BLACK = '<span class="tc-swatch" style="background:#000"></span>Black';
    var YELLOW = '<span class="tc-swatch" style="background:#f5c400"></span>Yellow';
    var GROUP = { gen: 'General accessory', tc: 'Thermocouple accessory' };

    // name, group (gen|tc), image file, description (HTML), table headers, table rows, note (optional)
    var ACCS = [
      ['Contactors','gen','Acc-contactor.jpg',
        'Much longer lifetime than electro-mechanical contactors, for only a small increase in cost. Call for pricing.',
        ['Load / pole','Coil','Single','Double','Triple'],
        [['35A','120V','4002-00','4002-04','4002-08'],['35A','208/240V','4002-01','4002-05','4002-09'],['60A','120V','4002-02','4002-06','4002-10'],['60A','208/240V','4002-03','4002-07','4002-11']]],
      ['Lead wire with ceramic fiber','gen','Acc-CopperWirewCeramicFiber.jpg',
        'Stranded nickel-clad copper wire with ceramic fiber, fiberglass and Teflon insulation, rated at 481°F and 600 VAC. The fiberglass and ceramic fiber hold up at much higher temperatures; the Teflon is what begins to gas off at the rated temperature.',
        ['Wire ga.','Amps','Catalog #'],
        [['16','29','4022-05'],['14','39','4022-06'],['12','40','4022-07'],['10*','66','4021-02']],
        '*10 gauge is rated at only 200°C and 300 volts.'],
      ['High temperature lead wire','gen','Acc-HighTempLeadWire.jpg',
        'For industrial applications up to 1000°F. Flexible stranded 27% nickel-coated copper conductor, mica/glass insulation and a closely woven glass braid jacket.',
        ['Wire ga.','Catalog #'], [['12','4021-00']]],
      ['Fiberglass tape','gen','Acc-FiberglassTape.jpg',
        'High-temperature tape rated −100°F to 365°F. If the adhesive burns out, it leaves a non-conductive ash. 1″ wide, 36 yards per roll.',
        ['Catalog #'], [['4021-01']]],
      ['Conversion adapters','gen','Acc-ConversionAdapter.jpg',
        'Convert metric threads to 1/8″ NPT. Adds 1″ to bayonet adapter length.',
        ['Metric thread','Catalog #'],
        [['10 × 1.5 mm','2015-16'],['12 × 1.0 mm','2015-17'],['12 × 1.5 mm','2015-18'],['14 × 1.5 mm','2015-19'],['14 × 2.0 mm','2015-20']]],
      ['Stainless steel flexible hose','gen','Acc-StainlessSteelFlexHose.jpg',
        'For building thermocouple and RTD assemblies and extension cables. Square-locked construction resists unwrapping while staying very flexible. 3/16″ hose inside diameter, sold in 100 ft rolls.',
        ['Catalog #'], [['2016-18']]],
      ['Ceramic wire connectors','gen','Acc-CeramicWireConn.jpg',
        'Highest-quality electrical ceramic with water absorption under .005. Rated at 300V and 2000°F.',
        ['AWG','Catalog #'], [['18–22','4022-14'],['16–18','4022-15'],['14–16','4022-16'],['10–12','4022-17']]],
      ['Ceramic terminal covers','gen','Acc-CeramicTerminalCover.jpg',
        'For <a class="tc-link" href="../mica-band-heaters/">mica band</a> and <a class="tc-link" href="../strip-heaters/">strip heaters</a> with post terminals, protecting single or double wire connections. The top cap has a 10-24 internal thread and fits either the round or rectangular base. Caps and bases sold separately.',
        ['Catalog #'], [['4019-16'],['4019-17'],['4019-18']]],
      ['Nickel-coated copper ring terminals','gen','Acc-RingTerminals.jpg',
        'For crimp connections on <a class="tc-link" href="../ceramic-band-heaters/">ceramic band heaters</a>. Rated at 900°F; ring accepts a 1/4″ stud. Packs of 100 only.',
        ['AWG','Catalog #'], [['18–22','4022-10']]],
      ['Solid nickel ring terminals','gen','Acc-RingTerminals1.jpg',
        'For crimp connections. Rated at 1200°F; ring accepts a No. 10 stud. Packs of 100.',
        ['AWG','Catalog #'], [['18–22*','4022-11'],['14–16','4022-12'],['10–12','4022-13']],
        '*Nickel-plated.'],
      ['Splice (butt) connectors','gen','Acc-SpliceButtConn.jpg',
        'Nickel-plated, rated at 900°F. Packs of 100.',
        ['AWG','Catalog #'], [['14–16','4022-18'],['10–12','4022-19']]],
      ['Ease/Aid release &amp; heat transfer agent','gen','Acc-EaseAid.jpg',
        'For <a class="tc-link" href="../cartridge-heaters/">cartridge heaters</a>. Improves performance in the hole and eases removal. 4 oz. bottle with dauber in the cap.',
        ['Catalog #'], [['0022-19']]],
      ['Current ring','gen','Acc-CurrentRing.jpg',
        'A safe, economical way to show whether current is flowing. Pass the wire through the center; the LED lights above two amps. The ring hangs on the wire and can be secured with a nylon tie. Optional mounting bracket.',
        ['Product','Catalog #'], [['Current ring','3018-01'],['Mounting bracket','3018-02']]],
      ['Woven fiberglass sleeving','gen','Acc-WovenFiberglassSleeving.jpg',
        'Closely woven 100% fiberglass for temperatures up to 1200°F (Class C), with abrasion resistance and high flexibility. Treated to remove organics and resist fraying; colors may fade above 400°F. Double-wall construction; dielectric strength is only that of the air space it creates. Rated FR-1 and UL component recognized.',
        ['Nominal ID','Length','Catalog #'], [['.133','250 ft','4020-09'],['.263','125 ft','4020-13']]],

      ['Standard connectors','tc','Acc-StandardConnectors.jpg',
        'Quick coupling in the standard industrial size, so they mate with other regular plugs and jacks. Shatterproof, high-impact thermoset plastic with low moisture absorption, good dielectric properties and fungus resistance. Finger grips, ISA color coding and molded + / − symbols.',
        ['Type','Color','Male','Female'],
        [['J · Iron/Constantan',BLACK,'3002-04','3002-09'],['K · Chromel/Alumel',YELLOW,'3002-05','3002-10']]],
      ['Miniature connectors','tc','Acc-MiniConnectors.jpg',
        'For fine wire and small-diameter probes, accepting .001″ wire up to 20 gauge. Polarized pins prevent mismating. Glass-filled thermoset case useful to 400°F, with a removable cap, semi-captive screws and a strain-relief bushing.',
        ['Type','Color','Male','Female'],
        [['J · Iron/Constantan',BLACK,'3002-14','3003-00'],['K · Chromel/Alumel',YELLOW,'3002-15','3003-01']]],
      ['Strain relief clamp','tc','Acc-StrainReliefClamp.jpg',
        'For use with standard connectors on thermocouples and RTDs.',
        ['Catalog #'], [['3028-13']]],
      ['Standard panel jack','tc','Acc-StandPanelJack.jpg',
        'Mounts individually in a 1-1/8″ hole (a standard 3/4″ conduit knockout), installed entirely from the front. Nylon case rated to 400°F; wires attach with screws.',
        ['Type','Color','Catalog #'], [['J · Iron/Constantan',BLACK,'5007-07']]],
      ['Preassembled panel jacks','tc','Acc-PreassemPanelJacks.jpg',
        'Standard size with six circuits, type and circuit number marked on the front. All wiring and installation from the front of the panel. Panel cutout 4-5/16″ × 1-1/4″.',
        ['Type','Color','Catalog #'], [['J · Iron/Constantan',BLACK,'3003-13'],['K · Chromel/Alumel',YELLOW,'3003-14']]],
      ['Bayonet adapters','tc','Acc-BayonetAdapter.jpg',
        'Mating parts for every bayonet probe: configurations 206–215, 250 and 806–815. See the <a class="tc-link" href="../thermocouples-rtds-2/#bayonet">bayonet selection table</a> for fixed-length probes.',
        ['Length','Thread','Catalog #'],
        [['7/8″ (22.2mm)','1/8-27 NPT','2015-10'],['7/8″ (22.2mm)','3/8-24','2015-11'],['1-1/2″ (34.9mm)','1/8-27 NPT','2015-12'],['1-1/2″ (34.9mm)','3/8-24','2015-13'],['2-1/2″ (63.5mm)','1/8-27 NPT','2015-14'],['2-1/2″ (63.5mm)','3/8-24','2015-15']]],
      ['Compression fittings','tc','Acc-CompFittings.jpg',
        'Adjustable adapters for installing sheathed sensors in pipes or tanks. Tightening the cap squeezes the ferrule permanently around the sheath; the assembly then threads into place for a torque-free, leak-proof seal.',
        ['Tube dia.','NPT','Material','Catalog #'],
        [['.125','1/8','Brass','3004-04'],['.188','1/8','Brass','3004-05'],['.250','1/8','Brass','3004-06']]],
      ['Thermocouple wire','tc','Acc-ThermocoupleWire.jpg',
        '<strong>Standard grade</strong> meets or exceeds ISA accuracy; footage includes both legs. For runs over 20–30 feet, use <strong>extension grade</strong> (JX, KX): larger, more heavily insulated wire that matches standard-grade accuracy up to 400°F. Call for pricing.',
        ['Type','GA','Conductor','Insulation','Size','Catalog #'],
        [['J','16','Stranded','Glass braid','.100 × .140','3006-03'],['J','20','Solid','Glass braid','.065 × .115','3006-04'],['JX','16','Solid','Polyvinyl','.121 × .202','3009-09'],['JX','20','Solid','Polyvinyl','.102 × .164','3009-12'],['KX','20','Solid','Polyvinyl','.102 × .164','3009-19']],
        'ISA colors — Iron/Constantan: red (−), white (+), brown overall. Chromel/Alumel: red (−), yellow (+), brown overall. Insulation limits — glass braid 900°F continuous, 1000°F momentary; polyvinyl 221°F.']
    ];

    function table(head, rows) {
      return '<div class="tc-scroll"><table class="tc-table tc-table--grid"><thead><tr>' +
        head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
        rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') +
        '</tbody></table></div>';
    }
    function plain(html) { return html.replace(/<[^>]+>/g, ' ').toLowerCase(); }

    // ---- Render ----
    var grid = document.getElementById('tc-accs');
    var empty = document.getElementById('tc-acc-empty');
    var count = document.getElementById('tc-acc-count');
    var frag = document.createDocumentFragment();

    ACCS.forEach(function (a) {
      var d = document.createElement('div');
      d.className = 'tc-acc';
      d.dataset.group = a[1];
      d.dataset.text = plain(a[0] + ' ' + a[3] + ' ' + a[5].map(function (r) { return r.join(' '); }).join(' '));
      d.innerHTML =
        '<div class="tc-acc-img"><img decoding="async" src="' + IMG + a[2] + '" alt="' + plain(a[0]).trim() + '"></div>' +
        '<div class="tc-acc-body">' +
          '<span class="tc-acc-group">' + GROUP[a[1]] + '</span>' +
          '<div class="tc-acc-name">' + a[0] + '</div>' +
          '<div class="tc-acc-desc">' + a[3] + '</div>' +
          table(a[4], a[5]) +
          (a[6] ? '<div class="tc-table-note">' + a[6] + '</div>' : '') +
        '</div>';
      frag.appendChild(d);
    });
    grid.insertBefore(frag, empty);

    // ---- Filters ----
    var state = { group: 'all', q: '' };
    var cards = grid.querySelectorAll('.tc-acc');

    function apply() {
      var shown = 0;
      cards.forEach(function (card) {
        var ok = (state.group === 'all' || card.dataset.group === state.group) &&
                 (!state.q || card.dataset.text.indexOf(state.q) > -1);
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

    document.getElementById('tc-acc-search').addEventListener('input', function (e) {
      state.q = e.target.value.trim().toLowerCase();
      apply();
    });

    apply();
  })();
