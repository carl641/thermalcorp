(function () {
    var IMG = '../images/';

    var FAMILY = {
      lws: 'Lead Wires with Straps',
      pts: 'Post Terminals with Straps',
      ptf: 'Post Terminals with Flanges',
      lwf: 'Lead Wires with Flanges'
    };

    // n, family, piece (one|two), build label, description, dia, width, note
    var CONFIGS = [
      [500,'lws','one','One-piece','Flexible leads with stainless steel overbraid and separate strap.','1″–14″','1″–10″'],
      [501,'lws','two','Two-piece','Flexible leads with stainless steel overbraid and separate strap.','2″–28″','1″–10″'],
      [502,'pts','one','One-piece','Post terminals on each end, separate strap.','1-1/2″–15″','1″–5″','For widths 5″–10″, specify 532.'],
      [503,'pts','two','Two-piece','Post terminals on each end of each half, separate strap.','3″–30″','1″–5″','For widths 5″–10″, specify 533.'],
      [506,'pts','one','One-piece','Post terminals side by side on one end, separate strap.','3″–14″','2-1/2″–10″'],
      [507,'pts','two','Two-piece','Post terminals side by side on one end of each half, separate straps.','4″–28″','2-1/2″–10″'],
      [510,'ptf','one','One-piece','Post terminals one on each end, clamping tabs (no straps).','2″–14″','1″–10″'],
      [511,'ptf','two','Two-piece','Post terminals on each end of each half, clamping tabs (no straps).','3″–28″','1″–10″'],
      [512,'ptf','one','One-piece','Post terminals side by side on one end, clamping tabs (no straps).','2-1/2″–14″','2-1/2″–10″'],
      [513,'ptf','two','Two-piece','Post terminals side by side on one end of each half, clamping tabs (no straps).','3″–28″','2-1/2″–10″'],
      [514,'lws','one','One-piece','Flexible leads with stainless steel hose and separate strap.','1-1/2″–15″','1″–5″','For widths 5″–10″, specify 544.'],
      [515,'lws','two','Two-piece','Flexible leads with stainless steel hose and separate strap.','3″–30″','1″–5″','For widths 5″–9″, specify 545.'],
      [516,'lws','one','One-piece','Flexible leads with stainless steel overbraid and separate strap.','1-1/2″–15″','1″–5″','For widths 5″–10″, specify 546.'],
      [517,'lws','two','Two-piece','Flexible leads with stainless steel overbraid at one end of each half, separate strap.','3″–30″','1″–5″','For widths 5″–10″, specify 547.'],
      [518,'lwf','one','One-piece','Flexible leads with stainless steel overbraid, clamping tabs (no straps).','2″–14″','1″–10″'],
      [519,'lwf','two','Two-piece','Flexible leads with stainless steel overbraid, clamping tabs (no straps).','3″–28″','1″–10″'],
      [520,'lwf','one','One-piece','Flexible leads with stainless steel hose, clamping tabs (no straps).','2″–14″','1″–10″'],
      [521,'lwf','two','Two-piece','Flexible leads with stainless steel hose, clamping tabs (no straps).','3″–28″','1″–10″'],
      [528,'pts','one','One-piece','Post terminals two-in-line at one end, separate strap.','3″–15″','1″–5″'],
      [529,'pts','two','Two-piece','Post terminals two-in-line at one end of each half, separate strap.','3″–30″','1″–5″'],
      [532,'pts','one','One-piece','Post terminals one on each end, separate straps with folded ends.','3″–14″','1″–10″','Same as 502 with folded ends.'],
      [533,'pts','two','Two-piece','Post terminals one on each end, separate straps with folded ends.','5″–28″','2″–10″','Same as 503 with folded ends.'],
      [534,'pts','one','One-piece expandable','Notched to bend open over a cylinder, then closed. Post terminals on each end, separate strap.','3″–15″','1″–5″'],
      [536,'lws','one','One-piece expandable','Notched to bend open over a cylinder, then closed. Flexible leads with stainless steel overbraid on one end, separate strap.','2-1/2″–15″','1″–5″'],
      [538,'lws','one','One-piece expandable','Notched to bend open over a cylinder, then closed. Flexible leads with stainless steel hose on one end, separate strap.','2-1/2″–15″','1″–5″'],
      [540,'lws','one','Thin one-piece','Flexible leads with stainless steel hose on one end, separate strap.','2″–10″','3/4″–1″'],
      [542,'lws','one','Thin one-piece','Flexible leads with stainless steel overbraid on one end, separate strap.','2″–10″','3/4″–1″'],
      [544,'lws','one','One-piece','Flexible leads with stainless steel hose, separate straps with folded ends.','3″–14″','2″–14-1/2″','Same as 514 with folded ends.'],
      [545,'lws','two','Two-piece','Flexible leads with stainless steel hose, separate strap with folded ends.','4″–28″','2″–14-1/2″','Same as 515 with folded ends.'],
      [546,'lws','one','One-piece','Flexible leads with stainless steel overbraid, separate strap with folded ends.','3″–14″','2″–14-1/2″','Same as 516 with folded ends.'],
      [547,'lws','two','Two-piece','Flexible leads with stainless steel overbraid at one end of each half, folded ends, separate strap.','4″–28″','2″–14-1/2″'],
      [550,'lws','one','One-piece','Flexible leads (no metal overbraid), separate strap.','1″–14″','5/8″–10″'],
      [551,'lws','two','Two-piece','Flexible leads (no metal overbraid), separate strap.','2″–28″','5/8″–10″']
    ];

    // name, image file, description, isNew
    var OPTIONS = [
      ['Latch and Trunnion','BHO-LatchTrunnion.jpg','Quick-close latch and trunnion system for any configuration. Eliminates starting a bolt into a threaded barrel nut.',true],
      ['Monel Sheath','BHO-StainlessSteelSheath.jpg','Monel construction for caustic atmospheres.',true],
      ['Monel Strap','BHO-ClampStrapPads.jpg','Corrosion- and acid-resistant straps for any strapped configuration.',true],
      ['Low Profile Terminals','BHO-LowProfileTerminals.jpg','Available on all mica bands with post terminals. Standard height 3/8″.'],
      ['3 Phase or Dual Voltage','BHO-3PhaseOrDual.jpg','Available on most heaters with leads or post terminals. Minimum-size restrictions apply.'],
      ['Flange Closure','BHO-FlangeClosure.jpg','Available with leads or post terminals on one- or two-piece heaters.'],
      ['Ground Terminal or Ground Wire','BHO-GroundTermOrGroundWire.jpg','May be added to most configurations as a custom design.'],
      ['Non-Standard Lead or Terminal Location','BHO-NonStandardLoc.jpg','Leads or terminals placed anywhere reasonable along the heater where standard connections would be inaccessible.'],
      ['Spring Clamps','BHO-SpringClamps.jpg','Recommended above 10″ heater inside diameter to maintain clamping action.'],
      ['Extra Wide Gap','BHO-ExtraWideGap.jpg','A lower-cost alternative to holes for thermocouple access. Standard gap is 5/16″; specify the "G" dimension when ordering.'],
      ['Stainless Steel Sheath','BHO-StainlessSteelSheath.jpg','Stainless construction for food-processing applications.'],
      ['Holes or Notches','BHO-HolesNotches.jpg','Any reasonable size and location on custom heaters. Call for feasibility.'],
      ['Low Profile Strap','BHO-LowProfileStrap.jpg','Standard on configurations 500 and 550.'],
      ['Standard Clamping Strap','BHO-StandardClampingStrap.jpg','Heaters over 3″ wide are furnished with more than one strap automatically.'],
      ['Incorporated Strap','BHO-IncorpStrap.jpg','Strap built in as an integral part of the heater. Heater inside diameter must be at least 3″.'],
      ['Copper Elbow with Stainless Hose','BHO-CopperElbowSSHose.jpg','3/8″ flexible hose soldered to an elbow. Configurations 514, 520, 521, 538, 544, 545. Specify elbow orientation.'],
      ['Copper Elbow with Stainless Overbraid','BHO-CopperElbowSSOverB.jpg','3/8″ overbraid crimped to an elbow. Configurations 516, 517, 518, 519, 520, 536, 546, 547. Specify elbow orientation.'],
      ['Clamping Strap with Pads','BHO-ClampStrapPads.jpg','For partial bands where straps attach to the barrel.'],
      ['Bayonet Adapter','BHO-Bayonet.jpg','Standard bayonet adapter soldered to a bracket above a 3/8″ hole. Specify adapter length.'],
      ['Strain Relief Spring','BHO-SpringStrainRelief.jpg','Roughly 4″ of spring over the overbraid from the lead exit. Configurations 516, 517, 518, 519, 536, 546, 547.'],
      ['3 Phase / Dual Voltage T-Box','BHO-3PhaseDualVoltTBox.jpg','For side-by-side post terminals. Minimum 3″ heater inside diameter and 3″ width on one-piece; 3″ width on two-piece.'],
      ['European Connector','BHO-EuroConnect.jpg','Two-pole cup-type plug on most configurations. Minimum heater inside diameter and width apply.'],
      ['Terminal Box','BHO-TermBox.jpg','For most post-terminal configurations. Box attaches to the strap or the heater.']
    ];

    // ---- Render configurations ----
    var grid = document.getElementById('tc-configs');
    var empty = document.getElementById('tc-config-empty');
    var count = document.getElementById('tc-config-count');
    var frag = document.createDocumentFragment();

    CONFIGS.forEach(function (c) {
      var a = document.createElement('a');
      a.className = 'tc-config';
      a.href = '../request-a-quote?config=' + c[0];
      a.dataset.num = c[0];
      a.dataset.family = c[1];
      a.dataset.piece = c[2];
      a.innerHTML =
        '<div class="tc-config-img"><img decoding="async" loading="lazy" src="' + IMG + 'MBH-Config' + c[0] + '.jpg" alt="Diagram of mica band heater configuration ' + c[0] + '"></div>' +
        '<div class="tc-config-top"><div class="tc-config-num">' + c[0] + '</div><div class="tc-config-piece">' + c[3] + '</div></div>' +
        '<div class="tc-config-fam">' + FAMILY[c[1]] + '</div>' +
        '<div class="tc-config-desc">' + c[4] + '</div>' +
        (c[7] ? '<div class="tc-config-note">' + c[7] + '</div>' : '') +
        '<div class="tc-config-range"><div>Heater inside diameter<strong>' + c[5] + '</strong></div><div>Width<strong>' + c[6] + '</strong></div></div>';
      frag.appendChild(a);
    });
    grid.insertBefore(frag, empty);

    // ---- Filters ----
    var state = { family: 'all', piece: 'all', q: '' };
    var cards = grid.querySelectorAll('.tc-config');

    function apply() {
      var shown = 0;
      cards.forEach(function (card) {
        var ok = (state.family === 'all' || card.dataset.family === state.family) &&
                 (state.piece === 'all' || card.dataset.piece === state.piece) &&
                 (!state.q || card.dataset.num.indexOf(state.q) === 0);
        card.classList.toggle('is-hidden', !ok);
        if (ok) shown++;
      });
      empty.classList.toggle('is-visible', shown === 0);
      count.textContent = shown + ' of ' + cards.length;
    }

    document.querySelectorAll('.tc-filter-group').forEach(function (group) {
      var key = group.dataset.filter;
      group.querySelectorAll('.tc-chip').forEach(function (chip) {
        chip.addEventListener('click', function () {
          group.querySelectorAll('.tc-chip').forEach(function (c) { c.classList.remove('is-active'); });
          chip.classList.add('is-active');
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
        '<div class="tc-option-img"><img decoding="async" loading="lazy" src="' + IMG + o[1] + '" alt="Diagram of ' + o[0] + ' option"></div>' +
        '<div class="tc-option-name">' + (o[3] ? '<span class="tc-option-new">New</span>' : '') + o[0] + '</div>' +
        '<div class="tc-option-desc">' + o[2] + '</div>';
      optFrag.appendChild(d);
    });
    optGrid.appendChild(optFrag);
  })();
