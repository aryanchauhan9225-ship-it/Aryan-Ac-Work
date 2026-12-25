// Draws cakes as inline SVG.
(function () {
  var CX = 170, H = 92, BASE = 160; // BASE: centre of the cake's bottom
  var TOP = BASE - H, RX = 128, RY = 40;
  var CUT_FROM = 20, CUT_TO = 110; // degrees; the missing front-right quarter

  function point(angle, down, reach) {
    var a = angle * Math.PI / 180, r = reach === undefined ? 1 : reach;
    return [+(CX + RX * r * Math.cos(a)).toFixed(1), +(TOP + RY * r * Math.sin(a) + (down || 0)).toFixed(1)];
  }

  function side(from, to, fill) {
    var arc = " A" + RX + " " + RY + " 0 0 ";
    return '<path fill="' + fill + '" stroke="#3A1A12" stroke-opacity=".3" d="M' + point(from) +
      arc + "1 " + point(to) + " L" + point(to, H) + arc + "0 " + point(from, H) + 'Z"/>';
  }

  // One cut face, striped: cream, sponge, cream, sponge, cream.
  function face(angle, layers, sponge, cream, shade) {
    var end = point(angle);
    function band(from, to, fill, opacity) {
      return '<path fill="' + fill + '" fill-opacity="' + (opacity || 1) + '" d="M' +
        [CX, TOP + from] + " L" + [end[0], end[1] + from] + " L" + [end[0], end[1] + to] + " L" + [CX, TOP + to] + 'Z"/>';
    }
    var cream_h = 11, sponge_h = (H - cream_h * (layers + 1)) / layers, y = 0, out = band(0, H, cream);
    for (var i = 0; i < layers; i++) {
      y += cream_h;
      out += band(y, y + sponge_h, sponge);
      y += sponge_h;
    }
    return out + (shade ? band(0, H, "#3A1A12", shade) : "") +
      '<path fill="none" stroke="#3A1A12" stroke-opacity=".45" d="M' + [CX, TOP] + " L" + end + " v" + H + " L" + [CX, TOP + H] + 'Z"/>';
  }

  // Places on the cake top: [angle, distance from centre]. All are outside the cut.
  var SPOTS = [125, 148, 171, 194, 217, 240, 263, 286, 309, 332, 355].map(function (a) { return [a, .76]; })
    .concat([138, 184, 230, 276, 322].map(function (a) { return [a, .42]; }));

  var PIECES = {
    "fruit": function (i) {
      return [
        '<path d="M0 -10 C10 -10 10 2 0 10 C-10 2 -10 -10 0 -10Z" fill="#C8283A"/><path d="M-5 -9 0 -6 5 -9 0 -12Z" fill="#3F5E2A"/>',
        '<circle r="9" fill="#F29222"/><path d="M-7 0H7M0 -7V7M-5 -5 5 5M5 -5 -5 5" stroke="#FFF3D6" stroke-width="1.2"/>',
        '<circle r="9" fill="#7BA832" stroke="#6B4A1E"/><circle r="3" fill="#F3F0C8"/>'
      ][i % 3];
    },
    "gulab-pista": function (i) {
      return i % 2 ? '<rect x="-7" y="-3" width="7" height="4.5" rx="2" fill="#6E8F2F"/><rect x="2" y="1" width="7" height="4.5" rx="2" fill="#88A83C"/>'
        : '<ellipse rx="10" ry="5.5" fill="' + (i % 4 ? "#C2416B" : "#D9668A") + '"/>';
    },
    "choco-chips": function () {
      return '<path d="M0 -8 C3 -4 7 -1 7 3 C7 8 -7 8 -7 3 C-7 -1 -3 -4 0 -8Z" fill="#3A1A12" stroke="#FFF8E8" stroke-opacity=".5"/>';
    }
  };

  // Chocolate runs along the rim and drips down the uncut sides.
  function drip() {
    var style = ' fill="none" stroke="#4A2112" stroke-linecap="round" stroke-width="';
    var rim = '<path' + style + '9" d="M' + point(CUT_TO) + " A" + RX + " " + RY + " 0 1 1 " + point(CUT_FROM) + '"/>';
    return rim + [4, 16, 116, 128, 141, 153, 164, 175].map(function (angle, i) {
      return '<path' + style + (i % 2 ? 9 : 7) + '" d="M' + point(angle) + " v" + [30, 18, 26, 40, 17, 33, 21, 28][i] + '"/>';
    }).join("");
  }

  // Each kind of topping takes its own spots, so two never sit on each other.
  function toppingArt(chosen) {
    var scale = Math.max(.6, RX / 128);
    var kinds = chosen.filter(function (id) { return PIECES[id]; });
    var scattered = kinds.map(function (id, k) {
      return SPOTS.filter(function (spot, i) { return i % kinds.length === k; }).map(function (spot, i) {
        var at = point(spot[0], 0, spot[1]);
        return '<g transform="translate(' + at + ") scale(" + scale.toFixed(2) + ") rotate(" + ((i * 47) % 60 - 30) + ')">' +
          PIECES[id](i) + "</g>";
      }).join("");
    }).join("");
    return (chosen.indexOf("drip") > -1 ? drip() : "") + scattered;
  }

  function escapeText(text) {
    return String(text).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  window.CakeArt = {
    // options.width: 0 for the smallest size up to 1 for the largest.
    cake: function (options) {
      RX = 72 + 70 * options.width;
      RY = RX * .31;
      var topPath = "M" + [CX, TOP] + " L" + point(CUT_TO) + " A" + RX + " " + RY + " 0 1 1 " + point(CUT_FROM) + "Z";
      return '<svg viewBox="0 0 340 262" role="img" aria-label="' + escapeText(options.label) + '">' +
        // brass stand
        '<path fill="#C08A2E" d="M146 160h48l10 86h-68z"/><ellipse cx="170" cy="249" rx="66" ry="10" fill="#C08A2E"/>' +
        '<ellipse cx="170" cy="166" rx="' + (RX + 22) + '" ry="' + (RY + 8) + '" fill="#8F651F"/>' +
        '<ellipse cx="170" cy="161" rx="' + (RX + 22) + '" ry="' + (RY + 8) + '" fill="#C08A2E"/>' +
        face(CUT_FROM, options.layers, options.sponge, options.cream, 0) +
        face(CUT_TO, options.layers, options.sponge, options.cream, 0.12) +
        side(0, CUT_FROM, options.cream) + side(CUT_TO, 180, options.cream) +
        '<path fill="' + options.cream + '" stroke="#3A1A12" stroke-opacity=".3" d="' + topPath + '"/>' +
        toppingArt(options.toppings) +
        // chocolate name plaque
        '<rect x="52" y="208" width="236" height="44" rx="10" fill="#3A1A12" stroke="#C08A2E" stroke-width="2"/>' +
        '<text class="plaque-text" x="170" y="239" text-anchor="middle" fill="#FFF8E8"></text></svg>';
    },
    slice: function (sponge, cream) {
      return '<svg class="slice" viewBox="0 0 48 40" aria-hidden="true"><path fill="' + cream + '" d="M4 14 30 4l14 10z"/>' +
        '<path fill="' + cream + '" d="M4 14h40v22H4z"/><path fill="' + sponge + '" d="M4 18h40v6H4zM4 28h40v6H4z"/>' +
        '<path fill="none" stroke="#3A1A12" stroke-opacity=".5" d="M4 14 30 4l14 10v22H4zM4 14h40"/></svg>';
    },
    lineCake: function () {
      return '<svg viewBox="0 0 64 48" width="64" height="48" aria-hidden="true" fill="none" stroke="#3A1A12" stroke-width="2" stroke-linejoin="round">' +
        '<path d="M10 22h44v20H10zM10 30q5.5 6 11 0t11 0 11 0 11 0M32 22V12M4 42h56"/><path d="M32 4q4 5 0 8-4-3 0-8z"/></svg>';
    }
  };
})();
