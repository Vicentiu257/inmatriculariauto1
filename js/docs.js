(function () {
  "use strict";
  var sel = document.getElementById("dt"), res = document.getElementById("dres"); if (!sel || !res) return;
  var secs = Array.prototype.slice.call(res.querySelectorAll(".dsec"));
  var who = function () { var r = document.querySelector('input[name="dw"]:checked'); return r ? r.value : "pf"; };
  function show() {
    var w = who();
    secs.forEach(function (s) {
      s.style.display = s.getAttribute("data-doc") === sel.value ? "" : "none";
      Array.prototype.forEach.call(s.querySelectorAll(".dwho"), function (d) { d.style.display = d.getAttribute("data-who") === w ? "" : "none"; });
    });
    var cur = secs.filter(function (s) { return s.getAttribute("data-doc") === sel.value; })[0];
    var items = Array.prototype.map.call(cur.querySelectorAll('.dwho[data-who="' + w + '"] li'), function (l) { return "- " + l.textContent.trim(); });
    var t = "Bună ziua! Am folosit lista de acte de pe site pentru: " + sel.options[sel.selectedIndex].text + " (" + (w === "pj" ? "firmă" : "persoană fizică") + ").\nAm pregătit sau pregătesc:\n" + items.join("\n") + "\nVă pot trimite pozele documentelor? Vă mulțumesc!";
    document.getElementById("dwa").href = "https://wa.me/40761672873?text=" + encodeURIComponent(t);
  }
  document.getElementById("dl").addEventListener("change", show);
  document.getElementById("dprint").addEventListener("click", function () { window.print(); });
  var h = location.hash.replace("#", "");
  secs.forEach(function (s) { if (s.getAttribute("data-doc") === h) sel.value = h; });
  show();
})();
