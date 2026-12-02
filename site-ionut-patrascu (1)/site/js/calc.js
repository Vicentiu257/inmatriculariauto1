(function () {
  "use strict";
  var D = window.PNI_CALC; if (!D) return;
  var $ = function (i) { return document.getElementById(i); };
  var sel = $("cs"), zone = $("cz"), ditl = $("cd"), res = $("cres"), cx = $("cx");
  var rows = {}; D.rows.forEach(function (r) { rows[r[0]] = r; });
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var cap = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
  var plate = function () { var r = document.querySelector('input[name="cp"]:checked'); return r ? r.value : "keep"; };

  function setup() {
    var r = rows[sel.value];
    $("cp-w").style.display = r[5] ? "" : "none";
    var radios = document.getElementsByName("cp");
    for (var i = 0; i < radios.length; i++) radios[i].checked = radios[i].value === r[6];
    $("cz-w").style.display = r[7] ? "" : "none";
    $("cd").parentNode.parentNode.style.display = r[7] ? "" : "none";
    ditl.checked = !!r[7];
    var ex = r[8], h = "";
    ex.forEach(function (x, i) {
      var lbl = x[0] + (x[1] ? " (+" + x[1] + " €)" : "") + (x[2] ? " (+" + x[2] + " lei)" : "");
      h += '<label class="chk"><input type="checkbox" data-x="' + i + '"><span>' + esc(lbl) + "</span></label>";
    });
    cx.innerHTML = h;
    $("cx-w").style.display = ex.length ? "" : "none";
    calc();
  }

  function calc() {
    var r = rows[sel.value], lei = [], eur = [];
    r[4].forEach(function (t) { lei.push([t[0], t[1]]); });
    if (r[5]) {
      var set = r[5] === "C" ? D.setC : D.setA, pl = r[5] === "C" ? "plăcuță" : "set plăcuțe";
      var m = plate();
      if (m === "std" || m === "pref") lei.push([pl + " de înmatriculare", set]);
      if (m === "pref" && r[0] !== "pref") lei.push(["Atribuire număr preferențial", D.pref]);
    }
    eur.push([r[2], r[3]]);
    Array.prototype.forEach.call(cx.querySelectorAll("input[data-x]"), function (c) {
      if (!c.checked) return;
      var x = r[8][+c.getAttribute("data-x")];
      if (x[1]) eur.push([x[0], x[1]]);
      if (x[2]) lei.push([x[0], x[2]]);
    });
    var zv = +zone.value, zt = zone.options[zone.selectedIndex].text, ditlNote = "";
    if (r[7] && ditl.checked) {
      if (zv > 0) eur.push(["Reprezentare la Impozite și Taxe Locale (" + zt + ")", zv]);
      else ditlNote = "Pentru alte județe stabilim costul reprezentării la ofertă.";
    }
    var tl = 0, te = 0; lei.forEach(function (x) { tl += x[1]; }); eur.forEach(function (x) { te += x[1]; });
    var li = function (a, u) { return a.map(function (x) { return '<li><span>' + esc(cap(x[0])) + '</span><b>' + fmt(x[1]) + " " + u + "</b></li>"; }).join(""); };
    var h = '<div class="rb"><h3>Taxe oficiale (către stat)</h3>' + (lei.length ? "<ul>" + li(lei, "lei") + '</ul><p class="tot">Total taxe: <b>' + fmt(tl) + " lei</b></p>" : '<p class="muted">Nu avem o taxă fixă de afișat pentru această operațiune. O confirmăm la ofertă.</p>') + "</div>";
    h += '<div class="rb"><h3>Onorariul nostru</h3><ul>' + eur.map(function (x) { return '<li><span>' + esc(cap(x[0])) + '</span><b><small>de la</small> ' + x[1] + " €</b></li>"; }).join("") + '</ul><p class="tot">Total onorariu: <b>de la ' + te + " €</b>, plătit la final, fără avans</p>" + (ditlNote ? '<p class="muted">' + ditlNote + "</p>" : "") + "</div>";
    if (r[9]) h += '<p class="note">' + esc(r[9]) + "</p>";
    h += '<p class="note">Nu sunt incluse: asigurarea RCA, ITP, taxele notariale, traducerile autorizate, taxele RAR variabile. Pentru RCA și CASCO putem face recomandări către partenerii noștri, pentru prețuri preferențiale.</p>';
    var msg = "Bună ziua! Am folosit calculatorul de pe site pentru: " + r[2] + ". Estimarea mea: taxe oficiale " + fmt(tl) + " lei, onorariu de la " + te + " €. Aș dori o ofertă exactă. Vă mulțumesc!";
    h += '<div class="btns"><a class="b g" target="_blank" rel="noopener" href="' + D.wa + "?text=" + encodeURIComponent(msg) + '">Trimite estimarea pe WhatsApp</a><a class="b" href="tel:+40761672873">Sună: 0761 672 873</a></div>';
    res.innerHTML = h;
  }

  sel.addEventListener("change", setup);
  zone.addEventListener("change", calc);
  ditl.addEventListener("change", calc);
  $("calc").addEventListener("change", calc);
  setup();
})();
