/*
 * Completează formularul oficial „Contract de înstrăinare-dobândire a unui mijloc de transport”
 * (PDF cu câmpuri) direct în browser: șterge punctele de pe rândurile editabile și scrie datele cu MAJUSCULE.
 * Restul textului din PDF rămâne neschimbat. Nicio dată nu părăsește browserul.
 *
 * Pentru a schimba modelul (ex.: Model 2026 ITL 054): înlocuiește fișierul PDF și, dacă numele
 * câmpurilor diferă, actualizează tabelele din secțiunea NUME CÂMPURI.
 */
(function (root) {
  "use strict";

  /* ---------- NUME CÂMPURI (numele câmpurilor din PDF) ---------- */
  var ADDR = [["ta", "Tara {w}"], ["jud", "Judet {w}"], ["cp", "CP {w}"], ["loc", "Municipiu/oras/comuna {w}"], ["sat", "Sat/sector {w}"], ["str", "Str {w}"],
    ["nr", "Nr {w}"], ["bl", "Bl {w}"], ["sc", "Sc {w}"], ["et", "Et {w}"], ["ap", "Ap {w}"]];
  var ADDRF = [["ta", "Tara fiscala {w}"], ["jud", "Judet fiscal {w}"], ["cp", "CP fiscal {w}"], ["loc", "Municipiu/oras/comuna fiscal {w}"], ["sat", "Sat/sector fiscal {w}"],
    ["str", "Str fiscala {w}"], ["nr", "Nr fiscal {w}"], ["bl", "Bl fiscal {w}"], ["sc", "Sc fiscal {w}"], ["et", "Et fiscal {w}"], ["ap", "Ap fiscal {w}"]];
  var PERS = [["n", "Nume/denumire {w}"], ["s", "Serie CI {w}"], ["x", "Nr CI {w}"], ["c", "CNP/CIF {w}"], ["tel", "Tel/Fax {w}"], ["mail", "E-mail {w}"]];
  var REP = [["r_n", "Reprezentant {w}"], ["r_s", "Serie CI reprezentant {w}"], ["r_x", "Nr CI reprezentant {w}"], ["r_c", "CNP reprezentant {w}"],
    ["r_tel", "Tel/Fax reprezentant {w}"], ["r_mail", "E-mail reprezentant {w}"], ["r_cal", "Calitate reprezentant {w}"]];
  var VEH = {
    mk: "Marca mijlocului de transport", md: "Tipul mijlocului de transport", vin: "Nr identificare al mijlocului de transport",
    sm: "Seria motorului mijlocului de transport", cc: "Capacitatea cilindrica a motorului mijlocului de transport",
    rem: "Greutatea maxima admisa a remorcii/semiremorcii", nr: "Nr de inmatriculare/inregistrare al mijlocului de transport",
    itp: "Data expirarii ITP", civ: "Seria si nr CIV", an: "An de fabricatie", np: "Norma euro", dd: "Data dobandirii", act: "Actul dobandirii",
    pc: "Pret (cifre)", pl: "Pret (litere)", di: "Data incheierii", li: "Locul incheierii"
  };
  var CB_YES = "Anexe DA", CB_NO = "Anexe NU", CB_OTHER = ["Original", "Copie"];

  /* ---------- text ---------- */
  function up(s) {
    return String(s == null ? "" : s).replace(/[şŞ]/g, function (c) { return c === "ş" ? "ș" : "Ș"; }).replace(/[ţŢ]/g, function (c) { return c === "ţ" ? "ț" : "Ț"; })
      .replace(/\s+/g, " ").trim().toLocaleUpperCase("ro");
  }
  function fdate(v) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ""); return m ? m[3] + "." + m[2] + "." + m[1] : (v || ""); }

  /* ---------- număr în litere (română) ---------- */
  var U_M = ["zero", "unu", "doi", "trei", "patru", "cinci", "șase", "șapte", "opt", "nouă", "zece", "unsprezece", "doisprezece", "treisprezece", "paisprezece", "cincisprezece", "șaisprezece", "șaptesprezece", "optsprezece", "nouăsprezece"];
  var U_F = U_M.slice(); U_F[1] = "una"; U_F[2] = "două"; U_F[12] = "douăsprezece";
  var TENS = ["", "", "douăzeci", "treizeci", "patruzeci", "cincizeci", "șaizeci", "șaptezeci", "optzeci", "nouăzeci"];
  var U_N = U_M.slice(); U_N[2] = "două"; U_N[12] = "douăsprezece";
  function below100(n, fem) {
    var u = fem === "n" ? U_N : (fem ? U_F : U_M);
    if (n < 20) return u[n];
    var t = Math.floor(n / 10), r = n % 10;
    return TENS[t] + (r ? " și " + u[r] : "");
  }
  function below1000(n, fem) { // fem = acord feminin (înaintea lui „mii”); „n” = neutru (înaintea lui „milioane”)
    var h = Math.floor(n / 100), r = n % 100, out = [];
    if (h) out.push(h === 1 ? "o sută" : (U_F[h] + " sute"));
    if (r) out.push(below100(r, fem));
    return out.join(" ");
  }
  function de(n) { var r = n % 100; return (r === 0 || r >= 20) ? " de" : ""; }
  function words(n) {
    n = Math.floor(n);
    if (n === 0) return "zero";
    var parts = [], mil = Math.floor(n / 1e6), th = Math.floor((n % 1e6) / 1000), r = n % 1000;
    if (mil) parts.push(mil === 1 ? "un milion" : (below1000(mil, "n") + de(mil) + " milioane"));
    if (th) parts.push(th === 1 ? "o mie" : (below1000(th, true) + de(th) + " mii"));
    if (r) parts.push(below1000(r, false));
    return parts.join(" ");
  }
  function parseAmount(s) {
    var t = String(s || "").trim().replace(/\s/g, "");
    if (!t) return null;
    if (/,/.test(t) && /\./.test(t)) t = t.replace(/\./g, "").replace(",", ".");        // 1.234,50
    else if (/,/.test(t)) t = t.replace(",", ".");
    else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");                   // 7.500
    if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
    var p = t.split("."); var whole = parseInt(p[0], 10), cents = p[1] ? parseInt((p[1] + "0").slice(0, 2), 10) : 0;
    return { whole: whole, cents: cents };
  }
  function fmtAmount(a) {
    var w = String(a.whole).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return a.cents ? w + "," + (a.cents < 10 ? "0" : "") + a.cents : w;
  }
  function amountWords(a, cur) {
    var unit = cur === "EURO" ? "euro" : "lei", sub = cur === "EURO" ? "cenți" : "bani";
    var s = words(a.whole) + " " + unit;
    if (a.cents) s += " și " + words(a.cents) + " " + sub;
    return s;
  }

  /* ---------- date formular -> valori pe câmpurile PDF ---------- */
  function buildValues(d) {
    var V = {}, o;
    [["v", "vanzator"], ["b", "cumparator"]].forEach(function (pp) {
      var p = pp[0], w = pp[1], pr = function (k) { return d[p + "_" + k] || ""; };
      PERS.forEach(function (f) { V[f[1].replace("{w}", w)] = pr(f[0]); });
      var sameF = !!d[p + "_fsame"];
      ADDR.forEach(function (f, i) {
        V[f[1].replace("{w}", w)] = pr(f[0]);
        V[ADDRF[i][1].replace("{w}", w)] = sameF ? pr(f[0]) : pr("f_" + f[0]);
      });
      var hasRep = !!d[p + "_rep"];
      REP.forEach(function (f) { V[f[1].replace("{w}", w)] = hasRep ? pr(f[0]) : "-"; });
    });
    Object.keys(VEH).forEach(function (k) { V[VEH[k]] = d["h_" + k] || ""; });
    return V;
  }
  // câmpuri la care „România” este deja tipărit în formular: se completează doar țara străină
  function isCountry(name) { return /^Tara /.test(name); }
  function prepare(d) {
    var V = buildValues(d), out = {};
    var cur = d.h_cur === "EURO" ? "EURO" : "LEI";
    var a = parseAmount(d.h_pret);
    var cifre = a ? fmtAmount(a) + (cur === "EURO" ? " EURO" : "") : "";
    var litere = a ? amountWords(a, cur) : "";
    Object.keys(V).forEach(function (name) {
      var v = V[name];
      if (name === VEH.pc) v = cifre;
      else if (name === VEH.pl) v = litere;
      else if (name === VEH.itp || name === VEH.dd || name === VEH.di) v = fdate(v);
      else if (name === VEH.np) v = /^EURO\s*(\d)$/i.test(v) ? RegExp.$1 : (/^ELECTRIC/i.test(v) ? "EL." : (/^HIBRID/i.test(v) ? "HIB." : v));
      v = up(v);
      if (isCountry(name)) { if (/^ROM[ÂA]NIA$/.test(v)) v = ""; }
      else if (!v) v = "-";
      out[name] = v;
    });
    return { values: out, euro: cur === "EURO", anexe: d.h_anexe === "da" };
  }

  /* ---------- completare PDF ---------- */
  async function fill(PDFLib, fontkit, pdfBytes, fontBytes, dots, d) {
    var prep = prepare(d), V = prep.values;
    var doc = await PDFLib.PDFDocument.load(pdfBytes);
    doc.registerFontkit(fontkit);
    var font = await doc.embedFont(fontBytes, { subset: true });
    var form = doc.getForm(), page = doc.getPages()[0], white = PDFLib.rgb(1, 1, 1), black = PDFLib.rgb(0, 0, 0);
    var rectOf = function (field) { return field.acroField.getWidgets()[0].getRectangle(); };
    var warn = [];
    // casete de bifat
    var boxes = {};
    [CB_YES, CB_NO].concat(CB_OTHER).forEach(function (n) { var cb = form.getCheckBox(n); boxes[n] = rectOf(cb); cb.uncheck(); });
    var rects = {};
    Object.keys(V).forEach(function (name) { rects[name] = rectOf(form.getTextField(name)); });
    // elimină câmpurile text (valorile se scriu direct pe pagină) și fixează casetele în pagină
    form.getFields().forEach(function (f) {
      if (f instanceof PDFLib.PDFCheckBox) return;
      f.acroField.getWidgets().forEach(function (w) { var ref = doc.context.getObjectRef(w.dict); if (ref) page.node.removeAnnot(ref); });
      form.acroForm.removeField(f.acroField);
    });
    form.flatten({ updateFieldAppearances: false });
    // 1) șterge punctele (poziții exacte din harta punctelor); 2) scrie datele pe aceeași linie de bază
    Object.keys(V).forEach(function (name) {
      var r = rects[name], dm = dots[name];
      var xa = dm ? dm[0] : r.x, xb = dm ? dm[1] : r.x + r.width, base = dm ? dm[2] : r.y;
      page.drawRectangle({ x: xa - 0.2, y: base - 0.7, width: xb - xa + 0.4, height: 2.9, color: white, borderWidth: 0 });
    });
    if (prep.euro && dots._lei) page.drawRectangle({ x: dots._lei[0] - 0.2, y: dots._lei[2] - 2.4, width: dots._lei[1] - dots._lei[0] + 0.4, height: 10.4, color: white, borderWidth: 0 });
    Object.keys(V).forEach(function (name) {
      var r = rects[name], dm = dots[name], txt = V[name];
      if (!txt) return;
      var xa = dm ? dm[0] : r.x, xb = dm ? dm[1] : r.x + r.width, base = dm ? dm[2] : r.y;
      var pad = xa > 35 ? 2 : 0.3, size = 9.5, avail = (dm ? xb : r.x + r.width) - xa - pad - 0.5;
      var w = font.widthOfTextAtSize(txt, size);
      if (w > avail) { size = Math.max(5.2, size * avail / w); w = font.widthOfTextAtSize(txt, size); if (w > avail + 1) warn.push(name); }
      var x = xa + pad;
      if (name === VEH.pc && prep.euro && dots._lei) x = dots._lei[1] - w;
      page.drawText(txt, { x: x, y: base, size: size, font: font, color: black });
    });
    // Anexe: Da / Nu
    var b = boxes[prep.anexe ? CB_YES : CB_NO], m = 2.6;
    // acoperă X-ul presetat (Nu) din formular, apoi bifează opțiunea aleasă
    page.drawRectangle({ x: boxes[CB_NO].x + 1, y: boxes[CB_NO].y + 1, width: boxes[CB_NO].width - 2, height: boxes[CB_NO].height - 2, color: white, borderWidth: 0 });
    page.drawLine({ start: { x: b.x + m, y: b.y + m }, end: { x: b.x + b.width - m, y: b.y + b.height - m }, thickness: 1, color: black });
    page.drawLine({ start: { x: b.x + m, y: b.y + b.height - m }, end: { x: b.x + b.width - m, y: b.y + m }, thickness: 1, color: black });
    doc.setTitle("Contract de înstrăinare-dobândire a unui mijloc de transport");
    doc.setProducer("Generator contract vânzare-cumpărare auto");
    return { bytes: await doc.save(), warnings: warn };
  }

  var api = { fill: fill, prepare: prepare, words: words, parseAmount: parseAmount, amountWords: amountWords, fmtAmount: fmtAmount, up: up };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.PNI_PDF = api;
})(typeof window !== "undefined" ? window : globalThis);
