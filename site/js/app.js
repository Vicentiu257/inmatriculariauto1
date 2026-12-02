(function () {
  "use strict";
  var WA = "https://wa.me/40761672873";
  var MAIL = "inmatriculariautob@gmail.com";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var val = function (id, dots) { var e = document.getElementById(id); var v = e ? e.value.trim() : ""; return v ? esc(v) : (dots === false ? "" : "……………"); };
  var raw = function (id) { var e = document.getElementById(id); return e ? e.value.trim() : ""; };

  /* ---------- an curent ---------- */
  $$(".yr").forEach(function (e) { e.textContent = new Date().getFullYear(); });

  /* ---------- meniu mobil ---------- */
  var mb = $(".menu-btn"), nav = $("#nav");
  if (mb && nav) {
    mb.addEventListener("click", function () {
      var o = nav.classList.toggle("open");
      mb.setAttribute("aria-expanded", o ? "true" : "false");
      mb.textContent = o ? "Închide" : "Meniu";
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) { mb.click(); mb.focus(); }
    });
  }

  /* ---------- consimțământ cookie ---------- */
  var KEY = "pni_cookie_consent";
  // Completează cu ID-ul Google Analytics (ex. "G-XXXXXXXXXX") doar când activezi statisticile.
  // Scriptul se încarcă exclusiv după acceptul vizitatorului.
  var GA_ID = "";
  var getC = function () { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
  var setC = function (a) { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, analytics: !!a, ts: Date.now() })); } catch (e) {} };
  function loadGA() {
    if (!GA_ID || window.__ga) return;
    window.__ga = 1;
    var s = document.createElement("script");
    s.async = 1; s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID, { anonymize_ip: true });
  }
  var pol = (document.body.getAttribute("data-root") || "") + "politica-cookie.html";
  var priv = (document.body.getAttribute("data-root") || "") + "politica-de-confidentialitate.html";
  function build() {
    var d = document.createElement("div");
    d.id = "ck"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Setări cookie"); d.hidden = true;
    d.innerHTML =
      '<h2>Confidențialitatea ta</h2>' +
      '<p>Site-ul folosește doar stocare strict necesară (alegerea ta privind cookie-urile). Statisticile anonime se pornesc numai dacă le accepți. Detalii în <a href="' + pol + '">Politica de cookie-uri</a> și <a href="' + priv + '">Politica de confidențialitate</a>.</p>' +
      '<div class="opts">' +
      '<label><input type="checkbox" checked disabled> <span><b>Strict necesare</b> – mereu active; rețin alegerea ta.</span></label>' +
      '<label><input type="checkbox" id="ck-an"> <span><b>Statistici</b> – ne arată, anonimizat, ce pagini sunt vizitate, ca să îmbunătățim site-ul.</span></label>' +
      '</div>' +
      '<div class="btns">' +
      '<button type="button" class="b g" data-a="all">Accept toate</button>' +
      '<button type="button" class="b" data-a="none">Refuz opționalele</button>' +
      '<button type="button" class="b" data-a="set">Setări</button>' +
      '</div>';
    document.body.appendChild(d);
    d.addEventListener("click", function (e) {
      var a = e.target.getAttribute && e.target.getAttribute("data-a");
      if (!a) return;
      if (a === "set") {
        if (d.classList.contains("set")) { setC($("#ck-an").checked); if ($("#ck-an").checked) loadGA(); d.hidden = true; d.classList.remove("set"); e.target.textContent = "Setări"; }
        else { d.classList.add("set"); e.target.textContent = "Salvează alegerea"; }
        return;
      }
      setC(a === "all"); if (a === "all") loadGA();
      d.hidden = true; d.classList.remove("set");
    });
    return d;
  }
  // Fără GA_ID site-ul nu folosește cookie-uri sau stocare locală: bannerul nu apare și nu se salvează nimic.
  // Dacă activezi statisticile (GA_ID), bannerul și linkul „Setări cookie” apar automat.
  var ck = null, cur = null;
  if (GA_ID) {
    ck = build(); cur = getC();
    if (cur) { if (cur.analytics) loadGA(); } else { ck.hidden = false; }
    var fb = $(".fb span:last-child");
    if (fb) { fb.insertAdjacentHTML("beforeend", ' · <button type="button" class="linkbtn" data-ck>Setări cookie</button>'); }
  }
  $$("[data-ck]").forEach(function (b) {
    b.addEventListener("click", function () {
      var c = getC(); $("#ck-an").checked = !!(c && c.analytics);
      ck.hidden = false; ck.classList.add("set");
      var sb = $('[data-a="set"]', ck); if (sb) sb.textContent = "Salvează alegerea";
    });
  });

  /* ---------- mesaj WhatsApp predefinit, în funcție de pagină ---------- */
  (function () {
    var h = document.querySelector("h1"), topic = h ? h.textContent.trim() : "";
    var isHome = /index\.html$|\/$/.test(location.pathname) || !topic;
    var txt = "Bună ziua! Am găsit site-ul dumneavoastră" + (isHome ? "" : " (pagina „" + topic + "”)") + " și aș dori o ofertă pentru un dosar auto. Vă pot trimite pozele documentelor mașinii? Vă mulțumesc!";
    $$('a[href^="https://wa.me/"]').forEach(function (a) { a.href = WA + "?text=" + encodeURIComponent(txt); });
  })();

  /* ---------- cerere ofertă (WhatsApp / e-mail) ---------- */
  $$("form.qf").forEach(function (f) {
    var kind = "wa";
    $$("button[data-k]", f).forEach(function (b) { b.addEventListener("click", function () { kind = b.getAttribute("data-k"); }); });
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var g = function (n) { var el = f.elements[n]; return el && el.value.trim() ? el.value.trim() : ""; };
      var t = "Bună ziua! Mă numesc " + (g("nume") || "-") + " și aș dori o ofertă pentru: " + g("serv") + ".\n";
      if (g("zona")) t += "Zona: " + g("zona") + "\n";
      if (g("det")) t += "Detalii (mașina, situația): " + g("det") + "\n";
      t += "Mă puteți contacta la " + (g("tel") || "-") + ". Vă mulțumesc!";
      if (kind === "wa") window.open(WA + "?text=" + encodeURIComponent(t), "_blank", "noopener");
      else window.location.href = "mailto:" + MAIL + "?subject=" + encodeURIComponent("Cerere ofertă: " + g("serv")) + "&body=" + encodeURIComponent(t);
    });
  });

  function showDoc(id, html) {
    var c = document.getElementById(id);
    c.innerHTML = html + '<p class="np"><button class="b g" type="button" onclick="window.print()">Tipărește sau salvează PDF</button></p>';
    c.style.display = "block";
    c.scrollIntoView({ behavior: "smooth" });
  }
  function dt(id) { var v = raw(id); if (!v) return "……………"; var d = new Date(v); return isNaN(d) ? esc(v) : d.toLocaleDateString("ro-RO"); }

  /* ---------- reguli câmpuri: marcă/model, VIN ---------- */
  var DATA = window.PNI_AUTO || { brands: [], models: {} };
  var mkI = document.getElementById("h_mk") || document.getElementById("mk"), dlm = document.getElementById("dl-md");
  function fillModels() {
    if (!dlm || !mkI) return;
    var v = mkI.value.trim().toLowerCase();
    var key = Object.keys(DATA.models).filter(function (k) { return k.toLowerCase() === v; })[0];
    dlm.innerHTML = "";
    (DATA.models[key] || []).forEach(function (m) { var o = document.createElement("option"); o.value = m; dlm.appendChild(o); });
  }
  if (mkI) { mkI.addEventListener("input", fillModels); fillModels(); }
  $$("input[data-vin]").forEach(function (inp) {
    var c = document.getElementById(inp.id + "c");
    function chk() {
      inp.value = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 17);
      var n = inp.value.length, msg = "";
      if (n > 0 && n !== 17) msg = "Seria de șasiu (VIN) trebuie să aibă exact 17 caractere.";
      else if (/[IOQ]/.test(inp.value)) msg = "Seria de șasiu nu conține literele I, O sau Q.";
      inp.setCustomValidity(msg);
      if (c) c.textContent = n + "/17 caractere";
    }
    inp.addEventListener("input", chk); chk();
  });
  function digitsOnly(inp) { inp.addEventListener("input", function () { inp.value = inp.value.replace(/\D/g, ""); }); }
  ["an", "km", "mm", "nl", "h_an", "h_cc"].forEach(function (id) { var el = document.getElementById(id); if (el) digitsOnly(el); });

  /* ---------- generator contract: completează formularul oficial (PDF) în browser ---------- */
  var cf = document.getElementById("cf");
  if (cf) {
    var g = function (id) { return document.getElementById(id); };
    var loadScript = function (src) {
      return new Promise(function (ok, no) {
        var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = function () { no(new Error("script " + src)); };
        document.head.appendChild(s);
      });
    };
    var fetchBuf = function (u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(u); return r.arrayBuffer(); }); };
    var libs = null;
    function ensureLibs() {
      if (!libs) libs = loadScript(cf.dataset.lib).then(function () { return loadScript(cf.dataset.fk); }).then(function () { return loadScript(cf.dataset.eng); });
      return libs;
    }
    // reguli persoană (fizică / juridică), domiciliu fiscal, reprezentant
    $$("fieldset.party", cf).forEach(function (fs) {
      var p = fs.getAttribute("data-p"), c = g(p + "_c"), cc = g(p + "_cc"), rep = g(p + "_rep");
      var types = $$("input[name=" + p + "_t]", fs);
      function pj() { return types.filter(function (t) { return t.checked; })[0].value === "pj"; }
      function cnpRule(inp, counter) {
        inp.value = inp.value.replace(/\D/g, "").slice(0, 13);
        var n = inp.value.length;
        inp.setCustomValidity(n && n !== 13 ? "CNP-ul trebuie să aibă exact 13 cifre." : "");
        if (counter) counter.textContent = n + "/13 cifre";
      }
      function applyType() {
        var j = pj();
        $("[data-l=n]", fs).textContent = j ? "Denumirea firmei" : "Nume și prenume";
        $("[data-l=c]", fs).textContent = j ? "CIF (cod de identificare fiscală)" : "CNP (exact 13 cifre)";
        c.maxLength = j ? 20 : 13;
        if (j) { c.removeAttribute("pattern"); c.setAttribute("inputmode", "text"); c.setCustomValidity(""); cc.textContent = ""; }
        else { c.setAttribute("pattern", "[0-9]{13}"); c.setAttribute("inputmode", "numeric"); cnpRule(c, cc); }
        g(p + "_s").required = g(p + "_x").required = !j;
        if (j) { rep.checked = true; }
        rep.disabled = j;
        toggle(g(p + "_rbox"), rep.checked);
      }
      function toggle(box, on) { box.hidden = !on; box.disabled = !on; }
      types.forEach(function (t) { t.addEventListener("change", applyType); });
      c.addEventListener("input", function () { if (!pj()) cnpRule(c, cc); });
      var rc = g(p + "_r_c"); rc.addEventListener("input", function () { cnpRule(rc); });
      g(p + "_x").addEventListener("input", function (e) { e.target.value = e.target.value.replace(/[^0-9A-Za-z]/g, ""); });
      g(p + "_fsame").addEventListener("change", function (e) { toggle(g(p + "_fbox"), !e.target.checked); });
      rep.addEventListener("change", function () { toggle(g(p + "_rbox"), rep.checked); });
      applyType();
    });
    // preț: validare și „în litere” în timp real
    var pr = g("h_pret"), pw = g("h_pw");
    function priceChk() {
      pr.value = pr.value.replace(/[^0-9.,]/g, "");
      var curV = (cf.querySelector("input[name=h_cur]:checked") || {}).value || "LEI";
      if (!window.PNI_PDF) { ensureLibs().then(priceChk).catch(function () {}); return; }
      var a = window.PNI_PDF.parseAmount(pr.value);
      pr.setCustomValidity(pr.value && !a ? "Introdu o sumă validă, ex.: 7500 sau 7500,50." : (a && a.whole < 1 ? "Suma trebuie să fie mai mare decât 0." : ""));
      pw.textContent = a ? window.PNI_PDF.fmtAmount(a) + " " + curV + " (" + window.PNI_PDF.amountWords(a, curV).toUpperCase() + ")" : "Introdu suma pentru a vedea verificarea în litere";
      pw.classList.toggle("ok", !!a);
    }
    pr.addEventListener("input", priceChk);
    $$("input[name=h_cur]", cf).forEach(function (r) { r.addEventListener("change", priceChk); });
    pr.addEventListener("focus", function () { ensureLibs().catch(function () {}); }, { once: true });
    // data implicită: azi
    var di = g("h_di"); if (di && !di.value) { var t = new Date(); di.value = t.getFullYear() + "-" + ("0" + (t.getMonth() + 1)).slice(-2) + "-" + ("0" + t.getDate()).slice(-2); }

    var out = g("ct"), btn = g("gen-btn"), msg = g("gen-msg"), lastUrl = null;
    cf.addEventListener("submit", function (e) {
      e.preventDefault();
      priceChk();
      if (!cf.checkValidity()) { cf.reportValidity(); return; }
      var d = {};
      $$("input, select", cf).forEach(function (el) {
        if (!el.id) return;
        d[el.id] = el.type === "checkbox" ? el.checked : el.value;
      });
      d.h_cur = (cf.querySelector("input[name=h_cur]:checked") || {}).value;
      d.h_anexe = (cf.querySelector("input[name=h_anexe]:checked") || {}).value;
      btn.disabled = true; msg.textContent = "Se generează contractul…";
      ensureLibs().then(function () {
        return Promise.all([fetchBuf(cf.dataset.pdf), fetchBuf(cf.dataset.font), fetch(cf.dataset.dots).then(function (r) { return r.json(); })]);
      }).then(function (r) {
        return window.PNI_PDF.fill(window.PDFLib, window.fontkit, r[0], r[1], r[2], d);
      }).then(function (res) {
        if (lastUrl) URL.revokeObjectURL(lastUrl);
        var blob = new Blob([res.bytes], { type: "application/pdf" });
        lastUrl = URL.createObjectURL(blob);
        var fn = "contract-vanzare-cumparare-auto-" + (d.h_vin || "") + ".pdf";
        out.innerHTML = '<h2>Contractul tău este gata</h2><p class="np">' +
          '<a class="b g" id="dl-pdf" href="' + lastUrl + '" download="' + fn + '">Descarcă PDF</a> ' +
          '<a class="b" href="' + lastUrl + '" target="_blank" rel="noopener">Deschide / tipărește</a></p>' +
          (res.warnings.length ? '<p class="note">Atenție: unele câmpuri au fost micșorate ca să încapă în formular. Verifică lizibilitatea înainte de semnare.</p>' : "") +
          '<p class="note">Verifică toate datele înainte de semnare. Spațiile organului fiscal local (A, B, C) se completează la ghișeu.</p>' +
          '<iframe class="pdfview" title="Previzualizare contract" src="' + lastUrl + '#view=FitH"></iframe>';
        out.hidden = false; out.scrollIntoView({ behavior: "smooth" });
        msg.textContent = "";
      }).catch(function (err) {
        if (window.console) console.error(err);
        msg.textContent = "Nu am putut genera PDF-ul. Reîncarcă pagina și încearcă din nou sau contactează-ne.";
      }).then(function () { btn.disabled = false; });
    });
  }
})();
