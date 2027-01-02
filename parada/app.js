/* LázaroFlow · interfaz. Guarda los eventos en el propio móvil; no envía nada. */
(function () {
  "use strict";
  var P = PARADA, T = PARADA_TEXTOS, CFG = PARADA_CONFIG;
  var app = document.getElementById("app"), hoja = document.getElementById("hoja"), aviso = document.getElementById("aviso");
  var K = "parada_actual", KH = "parada_informes";

  /* ---------- datos ---------- */
  var mem = {};
  function lee(k, def) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return k in mem ? mem[k] : def; } }
  function guarda(k, v) { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }

  var lugarQR = "";
  try { lugarQR = (new URLSearchParams(location.search).get("u") || "").slice(0, 80); } catch (e) {}
  var c = lee(K, null);              // parada en curso
  var vista = "inicio", verInf = null, sim = false, clave = "";

  function est() { return P.estado(c.ev, c.p, Date.now()); }
  function salva() { guarda(K, c); }

  var ultimoToque = { k: "", t: 0 };
  function apunta(k, x, callado) {
    var t = Date.now(), firma = k + (x && (x.f || x.i || x.x || "") || "");
    if (firma === ultimoToque.k && t - ultimoToque.t < 1200) return null; // doble toque
    ultimoToque = { k: firma, t: t };
    var e = Object.assign({ id: t + "-" + c.ev.length, t: t, k: k }, x || {});
    c.ev.push(e); salva();
    if (navigator.vibrate) navigator.vibrate(30);
    if (!callado) avisa(P.texto(e), e.id);
    return e;
  }
  function borra(id) { c.ev = c.ev.filter(function (e) { return e.id !== id; }); salva(); }

  var tAviso;
  function avisa(txt, id) {
    if (!id && hoja.open) { // dentro de una hoja el aviso de abajo quedaría tapado
      var al = hoja.querySelector("[role=alert]") || hoja.querySelector("header").insertAdjacentElement("afterend", document.createElement("p"));
      al.setAttribute("role", "alert"); al.className = "marcaagua"; al.textContent = txt; return;
    }
    aviso.innerHTML = "<span>" + esc(txt) + "</span>" + (id ? '<button data-a="deshacer" data-v="' + esc(id) + '">Deshacer</button>' : "");
    aviso.className = "on"; clearTimeout(tAviso);
    tAviso = setTimeout(function () { aviso.className = ""; }, id ? 6000 : 3500);
  }

  /* ---------- sonido ---------- */
  var ac = null, metro = { on: false, bpm: lee("parada_bpm", 110), prox: 0 }, pitado = "";
  function audio() {
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== "running") ac.resume(); } catch (e) {}
    return ac;
  }
  function tono(f, cuando, dur, vol) {
    if (!ac) return;
    var o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = f; o.connect(g); g.connect(ac.destination);
    g.gain.setValueAtTime(vol, cuando); g.gain.exponentialRampToValueAtTime(0.001, cuando + dur);
    o.start(cuando); o.stop(cuando + dur);
  }
  setInterval(function () {
    if (!metro.on || !ac || ac.state !== "running") return;
    var paso = 60 / metro.bpm;
    if (metro.prox < ac.currentTime) metro.prox = ac.currentTime + 0.05;
    while (metro.prox < ac.currentTime + 0.2) {
      tono(1000, metro.prox, 0.05, 0.5);
      setTimeout(function () {
        document.querySelectorAll(".pulso").forEach(function (p) { p.classList.add("p"); setTimeout(function () { p.classList.remove("p"); }, 130); });
      }, Math.max(0, (metro.prox - ac.currentTime) * 1000));
      metro.prox += paso;
    }
  }, 60);
  function pitido() { if (ac && ac.state === "running") { var t = ac.currentTime; tono(660, t, 0.18, 0.6); tono(880, t + 0.22, 0.3, 0.6); } if (navigator.vibrate) navigator.vibrate([200, 100, 200]); }

  /* ---------- pantalla siempre encendida ---------- */
  var luz = null;
  function despierta() {
    if (!("wakeLock" in navigator) || !c || document.visibilityState !== "visible" || luz) return;
    navigator.wakeLock.request("screen").then(function (l) { luz = l; l.addEventListener("release", function () { luz = null; }); }).catch(function () {});
  }
  function apaga() { if (luz) luz.release(); metro.on = false; }
  document.addEventListener("visibilitychange", function () { if (c && vista === "parada") { despierta(); if (metro.on) audio(); } });

  /* ---------- piezas ---------- */
  function b(txt, a, cl, v, sub) { return '<button class="b ' + (cl || "") + '" data-a="' + a + '"' + (v != null ? ' data-v="' + esc(v) + '"' : "") + ">" + esc(txt) + (sub ? "<small>" + esc(sub) + "</small>" : "") + "</button>"; }
  function q(txt, a, sub, cl, v) { return '<button class="q ' + (cl || "") + '" data-a="' + a + '"' + (v != null ? ' data-v="' + esc(v) + '"' : "") + ">" + txt + (sub ? "<small>" + esc(sub) + "</small>" : "") + "</button>"; }
  function simBarra() { return c.p.sim ? '<div class="sim">Simulacro</div>' : ""; }
  function botonMetro() { return q('<span class="pulso"></span>Metrónomo', "metro", metro.on ? metro.bpm + "/min, sonando" : "apagado", metro.on ? "on" : ""); }

  function tira(s, papel) {
    var fin = s.fin || Date.now(), u = 26, min = Math.max(1, (fin - s.inicio) / 60000), h = "", ev = P.ordenar(c.ev), seg = [], act = null;
    function x(t) { return ((t - s.inicio) / 60000 * u).toFixed(1); }
    ev.forEach(function (e) {
      var cl = e.k === "ritmo" ? (P.RITMOS[e.r].desf ? "d" : "n") : e.k === "rce" ? "o" : e.k === "choque" ? "d" : e.k === "reparada" ? "n" : null;
      if (cl && (!act || act.cl !== cl)) { if (act) act.b = e.t; act = { cl: cl, a: e.t }; seg.push(act); }
      if (e.k === "choque") h += '<i class="m c" style="left:' + x(e.t) + 'px"></i>';
      if (e.f === "adre") h += '<i class="m" style="left:' + x(e.t) + 'px"></i>';
    });
    seg.forEach(function (g) { h += '<i class="seg ' + g.cl + '" style="left:' + x(g.a) + "px;width:" + (x(g.b || fin) - x(g.a)).toFixed(1) + 'px"></i>'; });
    return '<div class="tira" aria-hidden="true"><div style="--u:' + u * 2 + "px;width:" + Math.round(min * u + 14) + 'px">' + h + "</div></div>";
  }

  /* ---------- vistas ---------- */
  function pinta() {
    clave = "";
    if (vista === "informe") pInforme();
    else if (c && vista === "parada") { var s = est(); s.fase === "svb" ? pPaso(s) : s.fase === "sva" ? pAvanzado(s) : s.fase === "post" ? pPost(s) : 0; despierta(); }
    else pInicio();
    tic();
  }
  function arriba() { window.scrollTo(0, 0); }

  function pInicio() {
    var hist = lee(KH, []);
    app.innerHTML = '<div class="portada"><div class="marca"><span>LázaroFlow</span><span>' + esc(lugarQR) + "</span></div>" +
      "<h1>¿Parada cardiaca?</h1><p>Toca y sigue los pasos. El reloj empieza solo.</p>" +
      '<div class="fila">' + b("Adulto", "empieza", "rojo", "adulto") + b("Niño", "empieza", "rojo", "nino", "o lactante") + "</div>" +
      '<svg viewBox="0 0 400 64" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M0 40H60L68 32L76 40H92L98 46L106 8L114 58L120 40H140L152 28L164 40H230L238 32L246 40H262L268 46L276 8L284 58L290 40H310L322 28L334 40H400"/></svg></div>' +
      "<main>" + (c ? b("Volver a la parada en curso", "seguir", "", null, "Empezó a las " + P.hora(est().inicio || Date.now())) : "") +
      '<label class="casilla"><input type="checkbox" id="sim"' + (sim ? " checked" : "") + "> Es un simulacro</label>" +
      '<ul class="lista"><li><button data-a="guia"><b>Guía de consulta</b></button></li>' +
      hist.map(function (x, i) { var s = P.estado(x.ev, x.p, Date.now()); return '<li><button data-a="abrir" data-v="' + i + '"><span><b>Informe del ' + P.fecha(s.inicio) + ", " + P.hora(s.inicio).slice(0, 5) + "</b><small>" + esc((x.p.sim ? "Simulacro. " : "") + (x.p.lugar || "Sin lugar") + ". " + (s.motivo || "")) + "</small></span></button></li>"; }).join("") + "</ul>" +
      '<p class="nota">Un solo móvil registra la parada. Los datos se quedan en este móvil y no se envían a ningún sitio.</p>' +
      '<p class="nota">Apoyo para profesionales, basado en las guías 2025 del European Resuscitation Council. No sustituye el criterio clínico. No sirve para la reanimación del recién nacido al nacer.</p></main>';
  }

  function cabecera(s) {
    return '<div class="cab">' + '<div class="reloj"><div><span class="e">Tiempo total</span><span class="num" id="t-tot"></span></div>' +
      '<div class="ciclo"><span class="e" id="t-eti">Próximo análisis</span><span class="num" id="t-cic"></span></div></div>' +
      '<div class="barra"><i id="t-bar"></i></div>' +
      (s.fase === "sva" ? '<div class="cuenta"><span class="ch">' + s.choques + (s.choques === 1 ? " choque" : " choques") + '</span><span class="ad">' + s.adre + ' adrenalina<b id="t-adr"></b></span></div>' + tira(s) : "") + "</div>";
  }

  function telefono() {
    var di = '<div class="di"><b>Di: «Parada cardiaca' + (c.p.tipo === "nino" ? " pediátrica" : "") + (c.p.lugar ? " en " + esc(c.p.lugar) : "") + "».</b>" + (c.p.lugar ? "" : "Añade planta y habitación. ") + (CFG.telefono ? "" : "Llama al número de parada de tu centro. En la calle, 112.") + "</div>";
    return di + (CFG.telefono ? '<a class="b" style="display:grid;place-items:center;text-decoration:none" href="tel:' + esc(CFG.telefono) + '">Llamar al ' + esc(CFG.telefono) + "</a>" : "");
  }

  function pPaso(s) {
    var k = c.paso || "responde", x = T.pasos[k], li = x[c.p.tipo] || x.adulto, rcp = s.rcp !== null;
    var bot = x.b;
    if (k === "rcp" && s.ritmo) bot = [["El DESA analiza", "desa", "naranja"]];
    app.innerHTML = simBarra() + (rcp && k !== "conresp" ? cabecera(s) : '<div class="cab"><span class="e">Tiempo total</span><span class="num" id="t-tot"></span></div>') +
      '<main class="paso"><h1>' + esc(x.t) + "</h1><ul>" + li.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul>" +
      (k === "ayuda" ? telefono() : "") + (k === "rcp" ? '<div class="fila">' + botonMetro() + q("Signos de vida", "rce", "respira, se mueve") + "</div>" : "") +
      '<div class="abajo">' + bot.map(function (y) { return b(y[0], "paso", y[2] + (y[2] !== "claro" ? " alto" : ""), y[1]); }).join("") +
      (k !== "responde" ? b("Ya está el equipo de soporte avanzado", "sva", "") : b("Ya hay RCP en marcha: ir a soporte avanzado", "sva", "link")) +
      (k === "responde" ? b("Cancelar", "cancelar", "link") : "") + "</div></main>";
  }

  function pAvanzado(s) {
    app.innerHTML = simBarra() + cabecera(s) + '<main><div id="toca"></div>' +
      '<div class="fila tres">' + q("Analizar ritmo", "ritmo", s.ritmo ? P.RITMOS[s.ritmo].c : "sin analizar") + q("Adrenalina", "adre", P.dosis("adre", c.p, 1).d) + q("Otro fármaco", "farmacos") +
      q("Vía aérea y acceso", "via") + q("4H y 4T", "causas", Object.keys(s.causas).length + " de 8") + q("Guía", "guia") +
      (c.p.tipo === "nino" ? q("Peso", "peso", P.pesoDe(c.p) ? P.num(c.p.kg) + " kg" + (c.p.est ? " est." : "") : "sin poner", P.pesoDe(c.p) ? "" : "on") : q("Constantes", "vital")) + botonMetro() + q("Registro", "registro", c.ev.length + " apuntes") + "</div>" +
      '<div class="rec" id="rec"></div></main>' +
      '<div class="pie">' + b("Recupera pulso", "rce", "verde") + b("Nota", "nota", "claro") + b("Finalizar", "fin", "claro") + "</div>";
    var t = app.querySelector(".tira"); if (t) t.scrollLeft = 99999;
  }

  function pToca(s) {
    var l = P.toca(s, c.p), r = P.recuerda(s), k = JSON.stringify([l, r]);
    if (k === clave) return; clave = k;
    var txt = { choque: "Choque dado", adre: "Adrenalina puesta", amio: "Amiodarona puesta", ritmo: "Parar y ver el ritmo" }, corto = { adre: "Puesta", amio: "Puesta", ritmo: "Ver ritmo", choque: "Dado" };
    document.getElementById("toca").innerHTML = l.map(function (x, i) {
      return '<section class="ya' + (i ? " seg" : "") + '" data-id="' + x.id + '"><h2>' + esc(x.t) + "</h2><p>" + esc(x.d) + "</p>" + (x.a ? b(i ? corto[x.a] : txt[x.a], x.a) : "") + (x.id === "choque" && !s.choques && c.p.tipo === "adulto" ? b("3 choques seguidos", "choque3", "", null, "solo si la parada se vio en un paciente monitorizado") : "") + "</section>";
    }).join("");
    document.getElementById("rec").innerHTML = r.map(function (x) { return '<button data-a="' + x.a + '">' + esc(x.t) + "</button>"; }).join("");
  }

  function pPost(s) {
    app.innerHTML = simBarra() + '<div class="cab" style="background:var(--verde)"><div class="reloj"><div><span class="e" style="color:#fff">Tiempo total</span><span class="num" id="t-tot"></span></div><div class="ciclo"><span class="e" style="color:#fff">Con pulso desde hace</span><span class="num" id="t-rce"></span></div></div></div>' +
      '<main><h1 style="font-size:32px">Ha recuperado el pulso</h1><p>Estabiliza, busca la causa y prepara el traslado.</p>' +
      '<ul class="chk">' + P.POST[c.p.tipo].map(function (x) {
        return "<li><div><b>" + esc(x.t) + "</b>" + (x.d ? "<p>" + esc(x.d) + "</p>" : "") + '</div><div class="op"><button data-a="post" data-v="' + x.i + '" aria-pressed="' + !!s.post[x.i] + '" aria-label="Hecho: ' + esc(x.t) + '">Hecho</button></div></li>';
      }).join("") + "</ul>" +
      '<div class="fila tres">' + q("Constantes", "vital") + q("Otro fármaco", "farmacos") + q("Vía aérea y acceso", "via") + q("4H y 4T", "causas", Object.keys(s.causas).length + " de 8") + q("Guía", "guia") + q("Registro", "registro", c.ev.length + " apuntes") + "</div></main>" +
      '<div class="pie">' + b("Vuelve a parar", "reparada", "rojo") + b("Nota", "nota", "claro") + b("Finalizar", "fin", "claro") + "</div>";
  }

  /* ---------- reloj ---------- */
  function pon(id, v) { var e = document.getElementById(id); if (e && e.textContent !== v) e.textContent = v; }
  function tic() {
    if (!c || vista !== "parada") return;
    var s = est(), cab = app.querySelector(".cab");
    pon("t-tot", P.mmss(s.total));
    if (s.rce) pon("t-rce", P.mmss(Date.now() - s.rce));
    if (document.getElementById("t-cic")) {
      var q2 = P.CICLO - s.cicloMs, color = s.pendiente ? "" : q2 <= 0 || s.cicloMs >= P.ROJO ? "rojo" : s.cicloMs >= P.AMBAR ? "ambar" : "";
      var rel = s.fase === "svb" && !s.ritmo;
      pon("t-eti", s.pendiente ? "Choque pendiente" : rel ? (q2 > 0 ? "Relevo en" : "Relevo: pasan") : q2 > 0 ? "Próximo análisis" : "Analiza: pasan");
      pon("t-cic", P.mmss(q2 > 0 ? q2 + 999 : -q2));
      document.getElementById("t-bar").style.width = Math.min(100, s.cicloMs / P.CICLO * 100) + "%";
      if (cab.dataset.c !== color) cab.dataset.c = color;
      if (q2 <= 0 && !s.pendiente && pitado !== String(s.ciclo)) { pitado = String(s.ciclo); if (q2 > -5000) pitido(); }
    }
    if (s.fase === "sva") {
      pon("t-adr", s.ultAdre ? " hace " + P.mmss(Date.now() - s.ultAdre) : "");
      pToca(s);
    }
    var z = document.getElementById("t-pausa");
    if (z) { var d = Date.now() - c.pausa; z.textContent = Math.floor(d / 1000) + " s"; if (d >= 5000) z.parentNode.dataset.l = 1; }
  }
  setInterval(tic, 250);

  /* ---------- hojas ---------- */
  function abre(t, html) {
    hoja.innerHTML = '<div class="in"><header><h2 id="hoja-t">' + esc(t) + '</h2><button data-a="cierra">Cerrar</button></header>' + html + "</div>";
    if (!hoja.open) hoja.showModal(); hoja.scrollTop = 0;
  }
  function cierra() { if (hoja.open) hoja.close(); }
  hoja.addEventListener("click", function (e) { if (e.target === hoja) cierra(); });
  hoja.addEventListener("close", function () { if (c && c.pausa) { delete c.pausa; salva(); } hoja.innerHTML = ""; });

  function hRitmo() {
    c.pausa = Date.now(); salva();
    abre("¿Qué ritmo hay?", '<div class="pausa"><span>Sin comprimir</span><span class="num" id="t-pausa">0 s</span></div>' +
      '<div class="fila">' + b("FV", "r", "naranja alto", "FV", "fibrilación ventricular") + b("TVSP", "r", "naranja alto", "TVSP", "TV sin pulso") + b("Asistolia", "r", "alto", "ASI") + b("AESP", "r", "alto", "AESP", "eléctrica sin pulso") + "</div>" +
      b("Ritmo organizado y con pulso", "rce", "verde"));
    tic();
  }
  function hFarmacos() {
    var n = c.p.tipo === "nino", s = est(), am = P.dosis("amio", c.p, s.amio + s.lido + 1), li = P.dosis("lido", c.p, s.amio + s.lido + 1), k = P.pesoDe(c.p);
    var l = [["Amiodarona", "amio", am.d, am.prep], ["Lidocaína", "lido", li.d, li.prep]].concat(n ? [
      ["Cristaloide", "Cristaloide", k ? Math.round(k * 10) + " ml" : "10 ml/kg", "Bolo y reevaluar"],
      ["Glucosa al 10 %", "Glucosa al 10 %", k ? Math.round(k * 2) + " ml" : "2 ml/kg", "Solo con hipoglucemia"]
    ] : [
      ["Cloruro cálcico 10 %", "Cloruro cálcico 10 %", "10 ml", "Hiperpotasemia, hipocalcemia o calcioantagonistas"],
      ["Bicarbonato", "Bicarbonato", "50 mmol", "Hiperpotasemia o tricíclicos"],
      ["Magnesio", "Magnesio", "2 g", "Torsade de pointes"],
      ["Cristaloide", "Cristaloide", "500 ml", "Hipovolemia"]
    ]);
    abre("Otro fármaco", '<p class="nota">Toca cuando se haya puesto.</p>' + l.map(function (x) { return '<button class="b claro" data-a="farm" data-v="' + esc(x[1]) + '" data-d="' + esc(x[2]) + '">' + esc(x[0] + " " + x[2]) + "<small>" + esc(x[3]) + "</small></button>"; }).join("") +
      '<label class="c">Otro fármaco y dosis<input id="f-otro" autocomplete="off"></label>' + b("Apuntar", "farmotro", ""));
  }
  function hVia() {
    var l = [["Acceso venoso", { ac: 1 }], ["Acceso intraóseo", { ac: 1 }], ["Bolsa y mascarilla", {}], ["Dispositivo supraglótico", { av: 1 }], ["Intubación orotraqueal", { av: 1 }], ["Compresor mecánico", {}], ["Ecografía", {}], ["Aviso al equipo ECMO", {}]];
    abre("Vía aérea y acceso", '<div class="fila">' + l.map(function (x) { return '<button class="b claro" data-a="acc" data-v="' + esc(JSON.stringify(Object.assign({ x: x[0] }, x[1]))) + '">' + esc(x[0]) + "</button>"; }).join("") + "</div>" +
      '<label class="c">EtCO₂ (mmHg)<input id="f-co2" inputmode="numeric"></label>' + b("Apuntar EtCO₂", "co2", ""));
  }
  function hCausas() {
    var s = est();
    abre("4H y 4T", '<ul class="chk">' + P.CAUSAS.map(function (x) {
      function bt(st, t, cl) { return '<button class="' + cl + '" data-a="causa" data-v="' + x.i + '" data-d="' + st + '" aria-pressed="' + (s.causas[x.i] === st) + '" aria-label="' + esc(x.t + ": " + t) + '">' + t + "</button>"; }
      return "<li><div><b>" + esc(x.t) + "</b><p>" + esc(x.d) + '</p></div><div class="op">' + bt("no", "No", "n") + bt("si", "Tratada", "") + "</div></li>";
    }).join("") + "</ul>");
  }
  function hNota() { abre("Nota", '<label class="c">Queda guardada con la hora actual<textarea id="f-nota"></textarea></label>' + b("Guardar nota", "notaok", "")); document.getElementById("f-nota").focus(); }
  function hVital() {
    abre("Constantes", '<div class="fila">' + [["fc", "FC (lpm)"], ["ta", "TA (mmHg)"], ["spo2", "SpO₂ (%)"], ["etco2", "EtCO₂ (mmHg)"], ["temp", "Temp. (°C)"], ["gluc", "Glucemia (mg/dl)"]].map(function (x) { return '<label class="c">' + x[1] + '<input data-vit="' + esc(x[1]) + '" ' + (x[0] === "ta" ? 'placeholder="120/70"' : 'inputmode="decimal"') + ' autocomplete="off"></label>'; }).join("") + "</div>" + b("Guardar constantes", "vitalok", ""));
  }
  function hPeso() {
    abre("Peso", '<label class="c">Peso en kg<input id="f-kg" inputmode="decimal" value="' + (P.pesoDe(c.p) ? P.num(c.p.kg) : "") + '"></label>' + b("Usar este peso", "pesook", "") +
      '<h3>¿No lo sabes?</h3><p class="nota">Pregunta a la familia o usa la cinta de longitud. Si no puedes, estima por la edad:</p><div class="fila tres">' +
      [["1 mes", 1], ["3 meses", 3], ["6 meses", 6], ["1 año", 12], ["2 años", 24], ["3 años", 36], ["4 años", 48], ["5 años", 60], ["6 años", 72], ["7 años", 84], ["8 años", 96], ["10 años", 120]].map(function (x) { var k = P.pesoPorEdad(x[1]); return q(x[0], "pesoest", P.num(k) + " kg", "", k); }).join("") + "</div>");
  }
  function hMetro() {
    abre("Metrónomo", '<label class="c">Ritmo: <span id="bpm">' + metro.bpm + '/min</span><input type="range" id="f-bpm" min="100" max="120" step="5" value="' + metro.bpm + '"></label><p class="nota">Si no suena, sube el volumen y quita el modo silencio.</p>' + b("Apagar", "metrooff", "claro"));
  }
  function hGuia() {
    abre("Guía de consulta", "<div>" + T.guia.map(function (g) { return "<details><summary>" + esc(g[0]) + "</summary><ul>" + g[1].map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul></details>"; }).join("") + "</div>" +
      '<p class="nota">Fuentes: European Resuscitation Council Guidelines 2025 (Resuscitation 2025;215 Supl. 1). Peso por edad: fórmulas clásicas, no de esas guías. Criterios de ECPR: protocolo ECMO del CHUB.</p>');
  }
  function abreGuia(t) { hoja.querySelectorAll("details").forEach(function (d) { if (d.textContent.indexOf(t) === 0) { d.open = true; d.scrollIntoView(); } }); }
  function crono(editable) {
    return '<div class="cron">' + P.informe(c2(), Date.now()).linea.map(function (l) {
      var f = '<span class="num">' + l.h + '</span><span class="num min">' + l.m + "</span><span>" + esc(l.x) + "</span>";
      return editable ? '<button data-a="edita" data-v="' + esc(l.id) + '">' + f + "</button>" : '<div class="r">' + f + "</div>";
    }).join("") + "</div>";
  }
  function c2() { return vista === "informe" ? verInf : c; }
  function hRegistro() { abre("Registro", '<p class="nota">Toca un apunte para corregir la hora, poner la energía de un choque o borrarlo.</p>' + crono(true)); }
  function hEdita(id) {
    var d = c2(), e = d.ev.filter(function (x) { return x.id === id; })[0]; if (!e) return;
    var fijo = e.k === "inicio";
    abre("Corregir apunte", "<p><b>" + esc(P.texto(e)) + '</b></p><label class="c">Hora<input type="time" step="1" id="f-hora" value="' + P.hora(e.t) + '"></label>' + (e.k === "choque" ? '<label class="c">Energía (J)<input id="f-j" inputmode="numeric" value="' + esc(e.j) + '"></label>' : "") + b("Guardar", "horaok", "", id) +
      (fijo || e.k === "fin" && vista === "informe" ? "" : b("Borrar apunte", "borra", "claro", id)));
  }
  function hFin(m) {
    if (m) return abre("¿Cerrar el registro?", "<p>Motivo: <b>" + esc(m) + "</b></p>" + b("Sí, cerrar y ver el informe", "finok", "rojo", m) + b("Volver", "fin", "claro"));
    abre("Finalizar", '<p class="nota">¿Cómo termina?</p>' + ["Recupera circulación y se traslada", "Fallecimiento, cese de la RCP", "Continúa con ECMO (ECPR)", "Orden previa de no RCP", "No era una parada"].map(function (x) { return b(x, "finm", "claro", x); }).join(""));
  }

  /* ---------- informe ---------- */
  function pInforme() {
    var i = P.informe(verInf, Date.now()), d = verInf.datos = verInf.datos || {};
    function campo(k, t, op) { return '<label class="c">' + t + (op ? '<select data-dato="' + k + '"><option value="">Sin registrar</option>' + op.map(function (o) { return "<option" + (d[k] === o ? " selected" : "") + ">" + o + "</option>"; }).join("") + "</select>" : '<input data-dato="' + k + '" value="' + esc(d[k]) + '" autocomplete="off">') + "</label>"; }
    app.innerHTML = '<main class="inf">' + '<div class="solo-papel pegatina">Pegatina del paciente</div>' + (verInf.p.sim ? '<p class="marcaagua">Simulacro. No es un paciente real.</p>' : "") +
      "<h1>Informe de parada cardiorrespiratoria</h1>" +
      '<section class="no-papel datos"><h2>Completa los datos</h2><label class="c">Lugar<input data-lugar value="' + esc(verInf.p.lugar) + '"></label><div class="fila">' + campo("edad", "Edad") + campo("sexo", "Sexo", ["Mujer", "Hombre"]) + campo("pres", "¿Presenciada?", ["Sí", "No"]) + campo("mon", "¿Monitorizado?", ["Sí", "No"]) + "</div>" +
      campo("causa", "Causa probable") + '<div class="fila">' + campo("destino", "Destino") + campo("lider", "Líder del equipo") + '</div><label class="c">Observaciones<textarea data-dato="notas">' + esc(d.notas) + "</textarea></label>" +
      '<p class="nota">No escribas nombre ni número de historia. En el papel hay un hueco para la pegatina.</p></section>' +
      '<section><h2>Resumen</h2><dl id="res"></dl></section>' +
      '<section id="obs"></section><section><h2>Cronología</h2><p class="nota no-papel">Toca un apunte para corregirlo o poner la energía de un choque.</p>' + crono(true) + "</section>" +
      '<div class="solo-papel"><div class="firma"><span>Líder del equipo</span><span>Registro</span></div><p style="margin-top:6mm">Horas tomadas del reloj del móvil y apuntadas a mano durante la parada.</p></div>' +
      '<div class="no-papel abajo">' + b("Imprimir o guardar en PDF", "imprime", "rojo") + '<div class="fila">' + b("Copiar texto", "copia", "claro") + (navigator.share ? b("Compartir", "comparte", "claro") : "") + "</div>" + b("Volver al inicio", "inicio", "") + (!c && Date.now() - i.s.fin < 72e5 ? b("Cerrado por error: seguir con la parada", "reabre", "claro") : "") + b("Borrar este informe", "borrainf", "link") + "</div></main>";
    pResumen();
  }
  function pResumen() {
    var i = P.informe(verInf, Date.now());
    document.getElementById("res").innerHTML = i.resumen.map(function (r) { return "<dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd>"; }).join("");
    document.getElementById("obs").innerHTML = i.notas ? "<h2>Observaciones</h2><p>" + esc(i.notas) + "</p>" : "";
  }
  function salvaInf() { var h = lee(KH, []); h = h.map(function (x) { return x.id === verInf.id ? verInf : x; }); guarda(KH, h); }

  /* ---------- acciones ---------- */
  function pasoA(v) {
    if (v === "noresp") { apunta("noresp", null, 1); c.paso = "ayuda"; }
    else if (v === "ayuda") { apunta("ayuda", null, 1); c.paso = "respira"; }
    else if (v === "norespira") { apunta("nr", null, 1); if (c.p.tipo === "nino") c.paso = "insufla"; else { apunta("rcp", null, 1); c.paso = "rcp"; } }
    else if (v === "insufla") { apunta("insufla", null, 1); apunta("rcp", null, 1); c.paso = "rcp"; }
    else if (v === "desachoque") { if (apunta("choque", { desa: 1 })) c.paso = "rcp"; }
    else if (v === "desano") { if (apunta("ritmo", { r: "DESA_NO" })) c.paso = "rcp"; }
    else if (v === "volver") c.paso = "respira";
    else if (v === "fin") return hFin();
    else c.paso = v;
    salva(); pinta(); arriba();
  }
  var A = {
    empieza: function (v) {
      if (c) return abre("Hay una parada en curso", b("Volver a la que está en curso", "seguir", "rojo") + b("Cerrarla y empezar otra", "otra", "claro", v));
      c = { id: String(Date.now()), p: { tipo: v, lugar: lugarQR, sim: sim }, ev: [], datos: {}, paso: "responde" };
      vista = "parada"; apunta("inicio", null, 1); audio(); pinta(); arriba();
    },
    otra: function (v) { apunta("fin", { m: "Registro sin cerrar" }, 1); archiva(); cierra(); A.empieza(v); },
    seguir: function () { cierra(); vista = "parada"; audio(); pinta(); arriba(); },
    cancelar: function () { c = null; guarda(K, null); apaga(); vista = "inicio"; pinta(); arriba(); },
    paso: pasoA,
    sva: function () { apunta("sva"); audio(); pinta(); arriba(); if (c.p.tipo === "nino" && !P.pesoDe(c.p)) hPeso(); },
    ritmo: hRitmo,
    r: function (v) { var d = Date.now() - c.pausa; if (apunta("ritmo", { r: v, pausa: d < 120000 ? d : 0 })) { cierra(); pinta(); arriba(); } },
    choque: function () { if (apunta("choque")) { pinta(); arriba(); } },
    choque3: function () { if (apunta("choque", { n: 3 })) { pinta(); arriba(); } },
    adre: function () { var s = est(); if (apunta("farm", { f: "adre", d: P.dosis("adre", c.p, s.adre + 1).d })) pinta(); },
    amio: function () { var s = est(); if (apunta("farm", { f: "amio", d: P.dosis("amio", c.p, s.amio + s.lido + 1).d })) pinta(); },
    farmacos: hFarmacos,
    farm: function (v, d) { if (apunta("farm", { f: v, d: d })) { cierra(); pinta(); } },
    farmotro: function () { var x = document.getElementById("f-otro").value.trim(); if (x) { apunta("farm", { f: x }); cierra(); pinta(); } },
    via: hVia,
    acc: function (v) { if (apunta("acc", JSON.parse(v))) { cierra(); pinta(); } },
    co2: function () { var x = document.getElementById("f-co2").value.trim(); if (x) { apunta("vital", { x: "EtCO₂ " + x + " mmHg" }); cierra(); pinta(); } },
    causas: hCausas,
    causa: function (v, st) { apunta("causa", { i: v, st: st }, 1); var y = hoja.scrollTop; hCausas(); hoja.scrollTop = y; if (vista === "parada") pinta(); },
    nota: hNota,
    notaok: function () { var x = document.getElementById("f-nota").value.trim(); if (x) apunta("nota", { x: x }); cierra(); pinta(); },
    vital: hVital,
    vitalok: function () {
      var x = []; hoja.querySelectorAll("[data-vit]").forEach(function (i) { if (i.value.trim()) x.push(i.dataset.vit.replace(/ \((.*)\)/, " " + i.value.trim() + " $1")); });
      if (x.length) apunta("vital", { x: x.join(", ") }); cierra(); pinta();
    },
    peso: hPeso,
    pesook: function () { var k = parseFloat(document.getElementById("f-kg").value.replace(",", ".")); if (!(k > 0 && k < 150)) return avisa("Pon un peso entre 0 y 150 kg"); c.p.kg = k; c.p.est = false; salva(); cierra(); pinta(); },
    pesoest: function (v) { c.p.kg = parseFloat(v); c.p.est = true; salva(); cierra(); pinta(); },
    metro: function () { if (metro.on) return hMetro(); audio(); metro.on = true; metro.prox = 0; pinta(); },
    metrooff: function () { metro.on = false; cierra(); pinta(); },
    guia: hGuia,
    refractaria: function () { hGuia(); abreGuia("FV refractaria"); },
    cese: function () { hGuia(); abreGuia("Cuándo parar"); },
    registro: hRegistro,
    edita: hEdita,
    horaok: function (id) {
      var d = c2(), e = d.ev.filter(function (x) { return x.id === id; })[0], m = /^(\d\d):(\d\d)(?::(\d\d))?/.exec(document.getElementById("f-hora").value); if (!m) return;
      var n = new Date(e.t); n.setHours(+m[1], +m[2], +(m[3] || 0), 0); var t = n.getTime();
      if (P.hora(t) === P.hora(e.t)) t = e.t;                     // sin cambios: conserva los milisegundos
      if (t - e.t > 432e5) t -= 864e5; if (e.t - t > 432e5) t += 864e5;      // cruce de medianoche
      if (t > Date.now()) return avisa("Esa hora aún no ha llegado");
      var ini = d.ev.filter(function (x) { return x.k === "inicio"; })[0];
      if (e.k === "inicio") { if (d.ev.some(function (x) { return x !== e && x.t < t; })) return avisa("Ya hay apuntes antes de esa hora"); }
      else if (t < ini.t) return avisa("Es anterior al inicio. Corrige primero la hora de inicio");
      var j = document.getElementById("f-j"); if (j) { j = parseFloat(j.value); if (j > 0) e.j = j; else delete e.j; }
      e.t = t; tras();
    },
    borra: function (id) { var d = c2(); d.ev = d.ev.filter(function (e) { return e.id !== id; }); tras(); },
    deshacer: function (id) { aviso.className = ""; if (!c) return; borra(id); ultimoToque.k = ""; if (!est().ritmo && c.paso === "rcp" && est().fase === "svb") c.paso = "desa"; salva(); pinta(); },
    post: function (v) {
      var s = est();
      if (s.post[v]) { c.ev = c.ev.filter(function (e) { return !(e.k === "post" && e.i === v); }); salva(); ultimoToque.k = ""; }
      else apunta("post", { i: v, x: P.POST[c.p.tipo].filter(function (x) { return x.i === v; })[0].t }, 1);
      pinta();
    },
    rce: function () { if (apunta("rce")) { metro.on = false; cierra(); pinta(); arriba(); } },
    reparada: function () { if (apunta("reparada")) { pinta(); arriba(); } },
    fin: function () { hFin(); },
    finm: hFin,
    finok: function (m) { apunta("fin", { m: m }, 1); cierra(); archiva(); vista = "informe"; pinta(); arriba(); },
    abrir: function (v) { verInf = lee(KH, [])[+v]; vista = "informe"; pinta(); arriba(); },
    inicio: function () { verInf = null; vista = "inicio"; pinta(); arriba(); },
    reabre: function () {
      c = verInf; c.ev = c.ev.filter(function (e) { return e.k !== "fin"; });
      guarda(KH, lee(KH, []).filter(function (x) { return x.id !== c.id; }));
      verInf = null; vista = "parada"; salva(); audio(); pinta(); arriba();
    },
    imprime: function () { window.print(); },
    copia: function () {
      var t = P.textoPlano(verInf, Date.now());
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { avisa("Informe copiado"); }, function () { abre("Copia el texto", '<textarea readonly style="min-height:50vh">' + esc(t) + "</textarea>"); });
    },
    comparte: function () { navigator.share({ title: "Informe de parada", text: P.textoPlano(verInf, Date.now()) }).catch(function () {}); },
    borrainf: function () { abre("¿Borrar este informe?", "<p>No se puede recuperar.</p>" + b("Sí, borrar", "borrainfok", "rojo") + b("Volver", "cierra", "claro")); },
    borrainfok: function () { guarda(KH, lee(KH, []).filter(function (x) { return x.id !== verInf.id; })); cierra(); A.inicio(); },
    cierra: cierra
  };
  function tras() { if (vista === "informe") { salvaInf(); cierra(); pinta(); } else { salva(); pinta(); hRegistro(); } }
  function archiva() { var h = lee(KH, []); delete c.pausa; h.unshift(c); verInf = c; var ok = guarda(KH, h); c = null; guarda(K, null); apaga(); if (!ok) avisa("No se ha podido guardar en el móvil. Imprime o copia el informe ahora."); }

  document.addEventListener("click", function (e) {
    var x = e.target.closest("[data-a]"); if (!x) return;
    var f = A[x.dataset.a]; if (f) f(x.dataset.v, x.dataset.d);
  });
  document.addEventListener("input", function (e) {
    var x = e.target;
    if (x.id === "sim") sim = x.checked;
    if (x.id === "f-bpm") { metro.bpm = +x.value; guarda("parada_bpm", metro.bpm); document.getElementById("bpm").textContent = metro.bpm + "/min"; }
    if (x.dataset.dato) { verInf.datos[x.dataset.dato] = x.value; salvaInf(); pResumen(); }
    if ("lugar" in x.dataset) { verInf.p.lugar = x.value; salvaInf(); pResumen(); }
  });

  // Si el móvil cerró la página a mitad de una parada, se vuelve a ella.
  if (c && c.ev && c.ev.length) { delete c.pausa; var u = c.ev[c.ev.length - 1].t; if (Date.now() - u < 2 * 36e5) vista = "parada"; } else c = null;
  pinta();

  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    try { navigator.serviceWorker.register("service-worker.js").catch(function () {}); } catch (e) {}
  }
})();
