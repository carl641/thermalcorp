(function () {
    var IMG = '../images/';

    // n, termination, description
    var CONFIGS = [
      [403, 'Post Terminals with Clamping Tabs', 'Post terminals on each end of each half, clamping tabs (no straps).'],
      [415, 'Lead Wires with Clamping Tabs', 'Flexible leads with stainless steel hose, clamping tabs (no straps).'],
      [417, 'Lead Wires with Clamping Tabs', 'Flexible leads with stainless steel overbraid, clamping tabs (no straps).']
    ];

    // name, image file (null = diagram coming soon), description, isNew
    var OPTIONS = [
      ['Monel Sheath', null, 'Monel construction for caustic atmospheres.', true],
      ['Low Profile Terminals', 'RBHO-LowProfileTerminals.jpg', 'Available on all rectangular configurations with post terminals.'],
      ['3 Phase or Dual Voltage', 'RBHO-3Phase.jpg', 'Available on all rectangular bands with leads or post terminals. Minimum-size restrictions apply.'],
      ['Ground Terminal or Ground Wire', 'RBHO-GroundTermGroundWire.jpg', 'May be added to most configurations.'],
      ['Non-Standard Lead or Terminal Location', 'RBHO-NonStandardLoc.jpg', 'Leads or terminals placed anywhere reasonable along the heater where standard connections would be inaccessible.'],
      ['Stainless Steel Sheath', null, 'Stainless construction for food-processing applications.'],
      ['Holes or Notches', null, 'Any reasonable size and location on custom heaters. Call for feasibility.'],
      ['Copper Elbow with Stainless Hose', 'RBHO-Copper-Elbow-with-Hose.jpg', '3/8″ flexible hose soldered to an elbow. Configuration 415 only. Specify elbow orientation.'],
      ['Copper Elbow with Stainless Overbraid', 'RBHO-CopperElbowSSBraid.jpg', '3/8″ overbraid crimped to an elbow. Configuration 415 only. Specify elbow orientation.'],
      ['Bayonet Adapter', 'RBHO-Bayonet.jpg', 'Standard bayonet adapter soldered to a bracket above a 3/8″ hole. Specify adapter length.'],
      ['Strain Relief Spring', 'RBHO-StrainReliefSpring.jpg', 'Roughly 4″ of spring over the overbraid from the lead exit. Configuration 417 only.'],
      ['3 Phase / Dual Voltage T-Box', 'RBHO-3Phase.jpg', 'Available on most configurations with side-by-side post terminals.'],
      ['European Connector', 'RBHO-EuroConnect.jpg', 'Two-pole cup-type plug on most configurations. Minimum length and width apply.'],
      ['Terminal Box', 'RBHO-TerminalBox.jpg', 'For most post-terminal configurations. Box attaches directly to the heater.']
    ];

    // ---- Render configurations ----
    var grid = document.getElementById('tc-configs');
    var frag = document.createDocumentFragment();
    CONFIGS.forEach(function (c) {
      var a = document.createElement('a');
      a.className = 'tc-config';
      a.href = '../request-a-quote/?config=' + c[0];
      a.innerHTML =
        '<div class="tc-config-img"><img decoding="async" loading="lazy" src="' + IMG + 'RBH-Config' + c[0] + '.jpg" alt="Diagram of rectangular band heater configuration ' + c[0] + '"></div>' +
        '<div class="tc-config-top"><div class="tc-config-num">' + c[0] + '</div><div class="tc-config-piece">Two-piece</div></div>' +
        '<div class="tc-config-fam">' + c[1] + '</div>' +
        '<div class="tc-config-desc">' + c[2] + ' Specify the length of each side and wattage and voltage for each half.</div>' +
        '<div class="tc-config-range"><div>Each side<strong>2-1/2″–21″</strong></div><div>Width<strong>1-1/2″–5-1/2″</strong></div></div>';
      frag.appendChild(a);
    });
    grid.appendChild(frag);

    // ---- Render options ----
    var optGrid = document.getElementById('tc-options');
    var optFrag = document.createDocumentFragment();
    OPTIONS.forEach(function (o) {
      var d = document.createElement('div');
      d.className = 'tc-option';
      var img = o[1]
        ? '<div class="tc-option-img"><img decoding="async" loading="lazy" src="' + IMG + o[1] + '" alt="Diagram of ' + o[0] + ' option on a rectangular band heater"></div>'
        : '<div class="tc-option-img tc-option-img--soon">Diagram coming soon</div>';
      d.innerHTML = img +
        '<div class="tc-option-name">' + (o[3] ? '<span class="tc-option-new">New</span>' : '') + o[0] + '</div>' +
        '<div class="tc-option-desc">' + o[2] + '</div>';
      optFrag.appendChild(d);
    });
    optGrid.appendChild(optFrag);
  })();
