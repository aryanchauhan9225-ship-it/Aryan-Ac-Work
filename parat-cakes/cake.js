// Draws cakes as inline SVG.
(function () {
  var CX = 170, TOP = 68, RX = 128, RY = 40, H = 92;
  var CUT_FROM = 20, CUT_TO = 110; // degrees; the missing front-right quarter

  function point(angle, down) {
    var a = angle * Math.PI / 180;
    return [+(CX + RX * Math.cos(a)).toFixed(1), +(TOP + RY * Math.sin(a) + (down || 0)).toFixed(1)];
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

  function gulabPista() {
    var petals = [[88, 62], [120, 45], [178, 37], [236, 50], [105, 80], [216, 66], [146, 62]];
    var nuts = [[74, 72], [104, 55], [142, 40], [205, 42], [262, 63], [130, 74], [192, 57], [90, 90], [160, 50], [246, 72]];
    return petals.map(function (p, i) {
      return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="10" ry="5.5" fill="' + (i % 2 ? "#C2416B" : "#D9668A") +
        '" transform="rotate(' + (i * 47 % 180) + " " + p + ')"/>';
    }).join("") + nuts.map(function (p, i) {
      return '<rect x="' + p[0] + '" y="' + p[1] + '" width="7" height="4.5" rx="2" fill="#6E8F2F" transform="rotate(' +
        (i * 61 % 180) + " " + p + ')"/>';
    }).join("");
  }

  function escapeText(text) {
    return String(text).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  window.CakeArt = {
    cake: function (options) {
      var topPath = "M" + [CX, TOP] + " L" + point(CUT_TO) + " A" + RX + " " + RY + " 0 1 1 " + point(CUT_FROM) + "Z";
      return '<svg viewBox="0 0 340 262" role="img" aria-label="' + escapeText(options.label) + '">' +
        // brass stand
        '<path fill="#C08A2E" d="M146 200h48l10 46h-68z"/><ellipse cx="170" cy="249" rx="66" ry="10" fill="#C08A2E"/>' +
        '<ellipse cx="170" cy="166" rx="152" ry="47" fill="#8F651F"/><ellipse cx="170" cy="161" rx="152" ry="47" fill="#C08A2E"/>' +
        face(CUT_FROM, options.layers, options.sponge, options.cream, 0) +
        face(CUT_TO, options.layers, options.sponge, options.cream, 0.12) +
        side(0, CUT_FROM, options.cream) + side(CUT_TO, 180, options.cream) +
        '<path fill="' + options.cream + '" stroke="#3A1A12" stroke-opacity=".3" d="' + topPath + '"/>' +
        (options.toppings.indexOf("gulab-pista") > -1 ? gulabPista() : "") +
        // chocolate name plaque
        '<rect x="52" y="208" width="236" height="44" rx="10" fill="#3A1A12" stroke="#C08A2E" stroke-width="2"/>' +
        '<text class="plaque-text" x="170" y="239" text-anchor="middle" fill="#FFF8E8">' + escapeText(options.name) + "</text></svg>";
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
