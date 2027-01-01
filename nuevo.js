/* ECMO HUB bedside — © 2026 Luis Javier Pérez Bazaga. Todos los derechos reservados. */
/* Diseño nuevo: barra flotante, menú a pantalla completa, portada y «¿Cumple indicaciones mi paciente?».
 * Solo arranca si está elegido. Navegación, datos y cálculos son los de app.js y reglas.js. */
(function () {
  "use strict";
  var E = window.ECMO, R = window.ECMO_REGLAS;
  if (!E || !E.nuevo) return;

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var esc = E.esc, app = document.getElementById("app"), IMG = "img/nuevo/";

  // ---------- iconos ----------
  var P = {
    atras: '<path d="M15 5l-7 7 7 7"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    lupa: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.700-4.700"/>', der: '<path d="M9 5l7 7-7 7"/>', izq: '<path d="M15 5l-7 7 7 7"/>', abajo: '<path d="M6 9l6 6 6-6"/>',
    ok: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', mas: '<path d="M4 12h16"/><path class="v" d="M12 4v16"/>',
    casa: '<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1Z"/>',
    ronda: '<path d="M9 3h6a1 1 0 0 1 1 1v1H8V4a1 1 0 0 1 1-1Z"/><rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 12h6M9 16h4"/>',
    calc: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 12h1M12 12h1M16 12h.1M8 16h1M12 16h1M16 16h.1"/>',
    maleta: '<rect x="3" y="8" width="18" height="12" rx="2.500"/><path d="M8.500 8V5.500A1.500 1.500 0 0 1 10 4h4a1.500 1.500 0 0 1 1.500 1.500V8M12 11.500v5M9.500 14h5"/>',
    ajustes: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.600"/><circle cx="8" cy="17" r="2.600"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.500h.01"/>',
    duda: '<path d="M9 9.200a3 3 0 1 1 4.300 2.700c-.9.500-1.300 1-1.300 2.100M12 17.500h.01"/>', alto: '<circle cx="12" cy="12" r="8.500"/><path d="M6 6l12 12"/>', igual: '<path d="M6 12h12"/>'
  };
  function ic(k) { return '<svg class="n-ic" viewBox="0 0 24 24" aria-hidden="true">' + P[k] + '</svg>'; }
  var LOGO = '<svg viewBox="0 0 30 18" aria-hidden="true"><path d="M2 9a7 7 0 0 1 7-7h6" fill="none" stroke="#5E9BE0" stroke-width="3.400" stroke-linecap="round"/><path d="M28 9a7 7 0 0 1-7 7h-6" fill="none" stroke="#E0504B" stroke-width="3.400" stroke-linecap="round"/><path d="M15 2v14" stroke="currentColor" stroke-width="3.400"/></svg>';
  var D = {
    pulmon: '<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M32 6v20M32 26c0 5-5 6-8 9M32 26c0 5 5 6 8 9" stroke="#DDE9F5" stroke-width="4" stroke-linecap="round"/><path d="M25 21c-9 0-18 13-18 27 0 8 3 10 8 9 7-1 12-4 12-11V25c0-2-1-4-2-4Z" fill="#8FBDEB"/><path d="M39 21c9 0 18 13 18 27 0 8-3 10-8 9-7-1-12-4-12-11V25c0-2 1-4 2-4Z" fill="#5C96D3"/></svg>',
    corazon: '<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M36 20V9c0-3 5-5 9-3M28 20v-9" stroke="#F6D5D2" stroke-width="5" stroke-linecap="round"/><path d="M33 23c6-9 23-7 23 8 0 14-15 21-24 28C22 52 8 46 8 31c0-14 18-18 25-8Z" fill="#E9716B"/><path d="M33 23c-4 8 2 15-3 22" stroke="#9E2622" stroke-width="3" stroke-linecap="round"/></svg>',
    parada: '<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M4 36h11l6-20 9 34 6-20 4 6h20" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  var ORG = [["vv", "pulmon", "Falla el pulmón", "ECMO VV: hipoxemia o hipercapnia refractarias", "#1D4674", "Pulmón"],
    ["va", "corazon", "Falla el corazón", "ECMO VA: shock cardiogénico refractario", "#74211F", "Corazón"],
    ["ecpr", "parada", "Está en parada", "ECPR: RCP sin recuperar el pulso", "#333E44", "Parada"]];

  // ---------- barra, accesos y menú ----------
  app.insertAdjacentHTML("beforeend",
    '<header id="n-bar"><button type="button" class="n-cuad" id="n-atras" aria-label="Volver">' + ic("atras") + '</button>' +
    '<button type="button" class="n-marca" data-n="inicio" aria-label="ECMO Hub, ir a Inicio">' + LOGO + '<span id="n-tit">ECMO Hub</span></button>' +
    '<button type="button" class="n-emer" data-n="complicaciones">Emergencias</button><button type="button" class="n-cuad" id="n-abre" aria-label="Abrir menú" aria-haspopup="dialog">' + ic("menu") + '</button></header>' +
    '<nav id="n-dock" aria-label="Accesos rápidos">' + [["inicio", "casa", "Inicio"], ["ronda", "ronda", "Ronda"], ["calc", "calc", "Calcular"], ["checklists", "maleta", "Maletas"]].map(function (d) {
      return '<button type="button" data-n="' + d[0] + '">' + ic(d[1]) + d[2] + '</button>'; }).join("") + '</nav>' +
    '<div id="n-menu" role="dialog" aria-modal="true" aria-label="Menú" hidden><div class="n-hoja"><div class="n-mh"><button type="button" class="n-marca" data-n="inicio">' + LOGO + '<span>ECMO Hub</span></button>' +
    '<button type="button" class="n-emer" data-n="complicaciones">Emergencias</button><button type="button" class="n-cuad" id="n-cierra" aria-label="Cerrar menú">' + ic("x") + '</button></div>' +
    '<div class="n-mc"><label class="n-bus">' + ic("lupa") + '<input id="n-q" type="search" placeholder="Buscar: recirculación, Arlequín…" aria-label="Buscar en la app" autocomplete="off" enterkeyhint="search"></label><div id="n-ent"></div></div></div></div>');
  var bar = $("#n-bar"), dock = $("#n-dock"), menu = $("#n-menu"), q = $("#n-q"), ent = $("#n-ent");
  document.documentElement.classList.add("n-splash");

  // Fila con miniatura. «a» son los atributos que dicen adónde lleva.
  function fila(t, d, a, img, cls) {
    return '<button type="button" class="n-fila" ' + a + '>' + (img ? '<span class="mi' + (cls ? " " + cls : "") + '">' + (img.charAt(0) === "<" ? img : '<img src="' + img + '" alt="" loading="lazy">') + '</span>' : "") +
      '<span><b>' + esc(t) + '</b>' + (d ? '<small>' + esc(d) + '</small>' : "") + '</span></button>';
  }
  var subSop = "vv", abierto = -1;
  function panelSoporte() {
    var vv = subSop === "vv";
    return '<div class="n-sub"><button type="button" aria-pressed="' + vv + '" data-sop="vv">ECMO VV</button><button type="button" aria-pressed="' + !vv + '" data-sop="va">ECMO VA</button></div><div class="n-pila">' +
      (vv ? fila("Guía de ECMO VV", "Indicaciones, ventilación, hipoxemia y destete", 'data-n="vv"', IMG + "vv.webp") + fila("Recirculación", "Sospecha y qué hacer", 'data-n="vv" data-sec="Recirculación"') +
        fila("Fémoro-yugular", "Esquema de canulación", 'data-esquema="vv-femoro-yugular"', "img/vv-femoro-yugular.svg", "alto") + fila("Fémoro-femoral", "Esquema de canulación", 'data-esquema="vv-femoro-femoral"', "img/vv-femoro-femoral.svg", "alto")
        : fila("Guía de ECMO VA", "Shock refractario, distensión del VI y destete", 'data-n="va"', IMG + "va.webp") + fila("Síndrome de Arlequín", "Detección y escalado", 'data-n="va" data-sec="Síndrome de Arlequín"') + fila("ECPR", "Indicaciones y exclusiones", 'data-n="va" data-sec="ECPR"') +
        fila("Fémoro-femoral", "Esquema de canulación", 'data-esquema="va-femoro-femoral"', "img/va-femoro-femoral.svg", "alto") + fila("Fémoro-axilar", "Esquema de canulación", 'data-esquema="va-femoro-axilar"', "img/va-femoro-axilar.svg", "alto")) + '</div>';
  }
  function filasPerlas(n) {
    return E.perlas().slice(0, n || 99).map(function (p) { var m = p.media || {}; return fila(p.titulo, p.resumen, 'data-perla="' + esc(p.id) + '"', m.poster || (m.tipo !== "video" && m.src) || ""); }).join("");
  }
  function filasMaletas() {
    return E.maletas().map(function (m) { return fila(m.t, m.n === m.total ? "Completa" : m.n + " de " + m.total + " revisados", 'data-maleta-ir="' + m.id + '"', m.svg); }).join("");
  }
  var MENU = [
    ["¿Cumple indicaciones?", function () { return '<div class="n-pila">' + ORG.map(function (o) { return fila(o[2], o[3], 'data-ind="' + o[0] + '"'); }).join("") + '</div>'; }],
    ["Soporte VV y VA", panelSoporte],
    ["Anticoagulación", function () { return '<div class="n-pila">' + [["Pauta de heparina", "Bolo, perfusión y dianas", "Pauta de heparina"], ["Ajuste de la perfusión", "Según ACT y TTPa", "Ajuste de la perfusión"], ["Bivalirudina", "Cuándo y cómo", "Bivalirudina"], ["Hemoderivados", "Umbrales de transfusión", "Umbrales de hemoderivados"]].map(function (x) { return fila(x[0], x[1], 'data-n="anticoag" data-sec="' + x[2] + '"'); }).join("") + '</div>'; }],
    ["Complicaciones", function () { return '<div class="n-pila">' + fila("Emergencias", "Paso a paso, con reloj", 'data-n="complicaciones"') + [["Fallo del circuito", "Detección precoz", "Detección precoz"], ["Hemólisis", "Qué vigilar", "Hemólisis"], ["Del paciente", "Sangrado, trombosis e isquemia", "Complicaciones del paciente"]].map(function (x) { return fila(x[0], x[1], 'data-n="complicaciones" data-sec="' + x[2] + '"'); }).join("") + '</div>'; }],
    ["Calculadoras y escalas", function () { return '<div class="n-pila">' + [["Heparina y bivalirudina", "Bolo y dosis en UI/kg/h", "hep"], ["Recirculación", "Con las tres saturaciones", "recirc"], ["RESP", "Supervivencia en ECMO respiratorio", "resp"], ["SAVE", "Supervivencia en ECMO VA", "save"]].map(function (x) { return fila(x[0], x[1], 'data-n="calc" data-tab-ir="' + x[2] + '"'); }).join("") + fila("Escalas", "Murray, APSS, SCAI e INTERMACS", 'data-n="escalas"') + '</div>'; }],
    ["Maletas", function () { return '<div class="n-pila">' + filasMaletas() + '</div>'; }],
    ["Perlas", function () { return '<div class="n-pila">' + filasPerlas() + '</div>'; }],
    ["Informes y datos", function () { return '<div class="n-pila">' + fila("Informes", "Resúmenes guardados de la ronda", 'data-n="informes"') + fila("Supervivencia", "Registro ELSO, RESP y SAVE", 'data-n="datos"') + fila("Fuentes", "Guías y artículos citados", 'data-n="fuentes"') + '</div>'; }]
  ];
  function pintaMenu() {
    ent.innerHTML = '<button type="button" class="n-lk" data-n="ronda">Ronda diaria</button>' + MENU.map(function (m, i) {
      return '<div class="n-ac"><button type="button" aria-expanded="' + (i === abierto) + '" data-ac="' + i + '">' + m[0] + ic("mas") + '</button><div class="pn">' + (i === abierto ? m[1]() : "") + '</div></div>';
    }).join("") + '<div class="n-lks"><button type="button" class="n-lk" data-n="ajustes">' + ic("ajustes") + 'Ajustes</button><button type="button" class="n-lk" data-n="acerca">' + ic("info") + 'Acerca de</button></div>';
  }
  var resultados = [];
  function pintaBusqueda() {
    var v = q.value.trim();
    if (!v) { pintaMenu(); return; }
    resultados = E.buscar(v);
    ent.innerHTML = resultados.length ? '<div class="n-pila" style="padding-top:8px">' + resultados.slice(0, 25).map(function (r, i) { return fila(r.t, r.p, 'data-res="' + i + '"'); }).join("") + '</div>'
      : '<p class="n-nada">Nada para «' + esc(v) + '». Prueba con otra palabra o un sinónimo.</p>';
  }
  q.addEventListener("input", pintaBusqueda);
  q.addEventListener("keydown", function (e) { if (e.key === "Enter") q.blur(); });
  function abreMenu() {
    q.value = ""; abierto = -1; pintaMenu();
    menu.hidden = false; $(".n-mc", menu).scrollTop = 0;
    E.capaAbierta("menu", cierraMenu);
    setTimeout(function () { if (!menu.hidden) $("#n-cierra").focus({ preventScroll: true }); }, 80);
  }
  function cierraMenu() {
    if (menu.hidden) return;
    menu.hidden = true;
    E.capaCerrada("menu");
  }

  // ---------- ir a cualquier sitio ----------
  function ir(n) { if (n === E.actual()) cierraMenu(); else E.go(n); }
  function normal(t) { return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function aSeccion(s, texto) {
    setTimeout(function () {
      var h = $$("#screen-" + s + " h3.rh, #screen-" + s + " h2.h2").filter(function (x) { return normal(x.textContent).indexOf(normal(texto)) === 0; })[0];
      if (!h) return;
      var c = h.closest(".content");
      c.scrollTo({ top: Math.max(0, h.getBoundingClientRect().top - c.getBoundingClientRect().top + c.scrollTop - 10), behavior: "smooth" });
    }, 90);
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var d = b.dataset;
    if (b.id === "n-abre") return abreMenu();
    if (b.id === "n-cierra") return cierraMenu();
    if (b.id === "n-atras") return history.back();
    if (d.ac !== undefined) {
      abierto = +d.ac === abierto ? -1 : +d.ac; pintaMenu();
      var h = $('[data-ac="' + d.ac + '"]', ent); h.focus({ preventScroll: true });
      if (abierto > -1) h.scrollIntoView({ block: "start", behavior: "smooth" });
      return;
    }
    if (d.sop) { subSop = d.sop; pintaMenu(); $('[data-sop="' + subSop + '"]', ent).focus({ preventScroll: true }); return; }
    if (d.res !== undefined) { var r = resultados[+d.res]; if (r.s === E.actual()) cierraMenu(); E.irA(r); return; }
    if (d.maletaIr) { E.abrirMaleta(d.maletaIr); return; }
    if (d.ind) { MODO = d.ind; ir("indicaciones"); pintaInd(); return; }
    if (d.n) {
      if (d.n === "inicio" && E.actual() === "inicio") { cierraMenu(); ini.scrollTo({ top: 0, behavior: "smooth" }); return; }
      ir(d.n);
      if (d.tabIr) E.selectCalcTab(d.tabIr);
      if (d.sec) aSeccion(d.n, d.sec);
      return;
    }
    if (b.parentNode.classList.contains("n-ctl")) {
      var c = document.getElementById(b.parentNode.dataset.c);
      c.scrollBy({ left: (b === b.parentNode.firstElementChild ? -1 : 1) * paso(c), behavior: "smooth" });
      return;
    }
    if (d.filt !== undefined) {
      $$("[data-filt]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      $$("#n-c1 .n-ficha").forEach(function (x) { x.hidden = !!d.filt && x.dataset.t !== d.filt; });
      $("#n-c1").scrollLeft = 0; controles();
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !menu.hidden && $("#viewer").hidden) cierraMenu();
  });

  // ---------- Inicio ----------
  var ini = document.createElement("div");
  ini.id = "n-inicio";
  function foto(n, ancha, alt) { return '<picture>' + (ancha ? '<source media="(orientation:landscape) and (min-width:700px)" srcset="' + IMG + ancha + '.webp">' : "") + '<img src="' + IMG + n + '.webp" alt="' + alt + '"></picture>'; }
  function ctl(id) { return '<div class="n-ctl" data-c="' + id + '"><button type="button" aria-label="Anterior">' + ic("izq") + '</button><span></span><button type="button" aria-label="Siguiente">' + ic("der") + '</button></div>'; }
  function ficha(t, sub, titulo, p, k, tit2) {
    return '<article class="n-ficha" data-t="' + t + '"><span class="t">' + sub + '</span><h3>' + titulo + '</h3><p>' + p + '</p><button type="button" class="im" data-esquema="' + k + '" aria-label="Ampliar el esquema ' + titulo + '"><img src="img/' + k + '.svg" alt="" loading="lazy"></button>' +
      '<div class="n-dos"><button type="button" class="n-pill b" data-n="' + t + '">Ver guía</button><button type="button" class="n-pill o" data-ind="' + t + '">' + tit2 + '</button></div></article>';
  }
  function herr(ph, t, p, b, a) { return '<article class="n-herr"><div class="ph">' + ph + '</div><div class="bd"><h3>' + t + '</h3><p>' + p + '</p><button type="button" class="n-pill b" ' + a + '>' + b + '</button></div></article>'; }
  function img(n) { return '<img src="' + IMG + n + '.webp" alt="" loading="lazy">'; }
  var mal = E.maletas();
  function bolsa(id) { return (mal.filter(function (m) { return m.id === id; })[0] || mal[0]).svg; }
  var ESC = '<svg viewBox="0 0 200 130" aria-hidden="true">' + [["A", 26, "#8FB59C"], ["B", 44, "#D9C26B"], ["C", 62, "#E3A13F"], ["D", 80, "#C95D2E"], ["E", 100, "#BF3430"]].map(function (x, i) {
    return '<rect x="' + (16 + i * 35) + '" y="' + (114 - x[1]) + '" width="30" height="' + x[1] + '" rx="5" fill="' + x[2] + '"/><text x="' + (31 + i * 35) + '" y="108" text-anchor="middle" font-family="Red Hat Display" font-weight="700" font-size="17" fill="' + (i > 2 ? "#fff" : "#1E2325") + '">' + x[0] + '</text>'; }).join("") + '</svg>';
  ini.innerHTML =
    '<div class="n-hero"><div class="n-pista" tabindex="-1">' +
      '<section class="n-sl">' + foto("portada", "portada-ancha", "Consola de ECMO con su pantalla, el oxigenador y los dos tubos") + '<div class="tx"><h1 id="n-h-t">Ronda diaria</h1><p id="n-h-d"></p></div><div class="ac"><button type="button" class="n-pill w" data-n="ronda" id="n-h-b">Empezar la ronda</button></div></section>' +
      '<section class="n-sl alta">' + foto("colibri", "colibri-ancha", "Consola portátil de ECMO con oxigenador cilíndrico") + '<div class="tx"><h2>¿Cumple indicaciones mi paciente?</h2><p>VV, VA o ECPR, criterio a criterio</p></div><div class="ac"><button type="button" class="n-pill w" data-n="indicaciones">Comprobarlo</button></div></section>' +
      '<section class="n-sl">' + foto("vacio", "", "") + '<div class="n-bolsas" aria-hidden="true">' + bolsa("uci") + bolsa("canulacion") + '</div><div class="tx"><h2>Maletas listas</h2><p>Abre cada mochila y ve tachando lo que lleva</p></div><div class="ac"><button type="button" class="n-pill w" data-n="checklists">Ver las maletas</button></div></section>' +
    '</div><div class="n-dots" aria-hidden="true"><i class="on"></i><i></i><i></i></div></div>' +
    '<section class="n-sec" id="n-favs" hidden><h2>Tus favoritos</h2><div class="n-favs"></div></section>' +
    '<section class="n-sec"><h2>¿Cumple indicaciones mi paciente?</h2><p>Empieza por lo que está fallando.</p><div class="n-tres">' + ORG.map(function (o) {
      return '<button type="button" class="n-org" data-ind="' + o[0] + '" style="--oc:' + o[4] + '"><span class="il">' + D[o[1]] + '</span><span><b>' + o[2] + '</b><small>' + o[3] + '</small></span>' + ic("der") + '</button>'; }).join("") + '</div></section>' +
    '<section class="n-sec"><h2>Elige el soporte</h2><div class="n-filt" role="group" aria-label="Filtrar"><button type="button" aria-pressed="true" data-filt="">Todos</button><button type="button" aria-pressed="false" data-filt="vv">ECMO VV</button><button type="button" aria-pressed="false" data-filt="va">ECMO VA</button></div>' +
      '<div class="n-carr" id="n-c1">' + ficha("vv", "Soporte respiratorio", "VV fémoro-yugular", "Poca recirculación basal y flujo estable.", "vv-femoro-yugular", "¿Cumple?") + ficha("vv", "Soporte respiratorio", "VV fémoro-femoral", "Inserción más segura, útil en transporte.", "vv-femoro-femoral", "¿Cumple?") +
      ficha("va", "Soporte circulatorio", "VA fémoro-femoral", "La más frecuente. Perfusión distal desde el inicio.", "va-femoro-femoral", "¿Cumple?") + ficha("va", "Soporte circulatorio", "VA fémoro-axilar", "Sin acceso femoral o si hace falta flujo anterógrado.", "va-femoro-axilar", "¿Cumple?") + '</div>' + ctl("n-c1") + '</section>' +
    '<section class="n-osc"><h2>Herramientas</h2><div class="n-carr" id="n-c2">' +
      herr(img("bomba"), "Anticoagulación", "Heparina, bivalirudina y umbrales de hemoderivados.", "Ver la pauta", 'data-n="anticoag"') +
      herr(img("mando"), "Calculadoras", "Heparina en UI/kg/h, recirculación, RESP y SAVE.", "Calcular", 'data-n="calc"') +
      herr(bolsa("maleta"), "Maletas", "Mochilas virtuales para comprobar el material.", "Abrir las maletas", 'data-n="checklists"') +
      herr(ESC, "Escalas", "Murray, APSS, SCAI SHOCK, INTERMACS, RESP y SAVE.", "Ver escalas", 'data-n="escalas"') +
      herr(img("asa"), "Complicaciones", "Emergencias paso a paso y vigilancia diaria.", "Ver complicaciones", 'data-n="complicaciones"') + '</div>' + ctl("n-c2") + '</section>' +
    '<section class="n-sec"><h2>Perlas</h2><div class="n-pila" id="n-perlas"></div></section>' +
    '<section class="n-sec"><h2>Informes y datos</h2><div class="n-pila"><button type="button" class="n-fila" data-n="informes"><span><b>Informes</b><small>Resúmenes guardados de la ronda</small></span><i class="cu" id="n-inf" hidden style="font-style:normal"></i></button>' + fila("Supervivencia", "Registro ELSO, RESP y SAVE", 'data-n="datos"') + fila("Fuentes", "Guías y artículos citados", 'data-n="fuentes"') + '</div></section>' +
    '<footer class="n-pie"><p><b>No sustituye al protocolo.</b> Consulta rápida a pie de cama; ante cualquier duda, el documento original.</p><p>© 2026 Luis Javier Pérez Bazaga</p><button type="button" data-n="acerca">Acerca de</button><button type="button" data-n="ajustes">Ajustes</button><button type="button" data-diseno-ir="clasico">Volver al diseño clásico</button></footer>';
  $("#screen-inicio").appendChild(ini);

  function refrescaInicio() {
    var t = $("#hero-t").textContent, sigue = /^Continuar/.test(t);
    $("#n-h-t").textContent = "Ronda diaria";
    $("#n-h-d").textContent = sigue ? (t.replace("Continuar ronda", "").replace(" · ", "") + " · " + $("#hero-d").textContent).replace(/^ · /, "") : "Valores de hoy y avisos automáticos";
    $("#n-h-b").textContent = sigue ? "Continuar la ronda" : "Empezar la ronda";
    var c = $("#inf-count"), n = $("#n-inf");
    n.hidden = !c || c.hidden; if (c) n.textContent = c.textContent;
    refrescaFavs();
  }
  function refrescaFavs() {
    var f = $$("#fav-host [data-fav-go]");
    $("#n-favs").hidden = !f.length;
    $(".n-favs", ini).innerHTML = f.map(function (b) { return '<button type="button" data-fav-go="' + b.dataset.favGo + '">' + (b.dataset.favGo === "checklists" ? "Maletas" : esc($(".t", b).textContent)) + '</button>'; }).join("");
  }
  function refrescaPerlas() { $("#n-perlas").innerHTML = filasPerlas(3) + (E.perlas().length > 3 ? '<button type="button" class="n-pill o" data-n="perlas" style="margin-top:6px">Ver las ' + E.perlas().length + ' perlas</button>' : ""); }

  function visibles(h) { return $$(".n-ficha, .n-herr", h).filter(function (x) { return !x.hidden; }); }
  function paso(h) { var v = visibles(h); return v.length > 1 ? v[1].offsetLeft - v[0].offsetLeft : h.clientWidth; }
  function controles() {
    $$(".n-ctl").forEach(function (c) {
      var h = document.getElementById(c.dataset.c), n = visibles(h).length, i = Math.max(0, Math.min(n - 1, Math.round(h.scrollLeft / (paso(h) || 1))));
      if (n > 1 && h.scrollLeft > 4 && h.scrollLeft + h.clientWidth >= h.scrollWidth - 4) i = n - 1;
      c.children[1].textContent = (i + 1) + " de " + n;
      c.firstElementChild.disabled = i === 0; c.lastElementChild.disabled = i === n - 1;
    });
  }
  $$(".n-carr", ini).forEach(function (h) { h.addEventListener("scroll", controles, { passive: true }); });
  window.addEventListener("resize", controles);
  var pista = $(".n-pista", ini);
  pista.addEventListener("scroll", function () {
    var i = Math.round(pista.scrollLeft / pista.clientWidth);
    $$(".n-dots i", ini).forEach(function (d, k) { d.classList.toggle("on", k === i); });
  }, { passive: true });

  // ---------- barra según la pantalla y el desplazamiento ----------
  var TIT = { ronda: "Ronda", calc: "Calculadoras", vv: "ECMO VV", va: "ECMO VA", anticoag: "Anticoagulación", complicaciones: "Complicaciones", escalas: "Escalas", checklists: "Maletas", perlas: "Perlas", datos: "Supervivencia", fuentes: "Fuentes", informes: "Informes", acerca: "Acerca de", buscar: "Buscar", ajustes: "Ajustes", indicaciones: "¿Cumple?" };
  var plegado = false;
  function pliega(si) { plegado = si; app.classList.toggle("n-pleg", si); }
  function barra() {
    var n = E.actual(), home = n === "inicio", scr = document.getElementById("screen-" + n);
    var hdr = $(".hdr", scr);
    bar.toggleAttribute("data-int", !home);
    bar.classList.toggle("sol", home ? ini.scrollTop > $(".n-hero", ini).offsetHeight - 90 : plegado || !hdr);
    $("#n-tit").textContent = home || !plegado ? "ECMO Hub" : n === "ronda" ? "Ronda " + E.modoRonda().toUpperCase() : TIT[n] || "ECMO Hub";
    var m = $('meta[name="theme-color"]'), t = document.documentElement.getAttribute("data-theme");
    if (m) m.setAttribute("content", t === "noche" ? "#000000" : home || hdr ? "#35424A" : t === "oscuro" ? "#12181B" : "#EDEFF0");
  }
  app.addEventListener("scroll", function (e) {
    var c = e.target;
    if (c === ini) { barra(); return; }
    if (!c.classList || !c.classList.contains("content") || !c.closest(".screen.on")) return;
    // Se recoge solo si queda recorrido de sobra: así no rebota en las pantallas cortas.
    if (!plegado && c.scrollTop > 36 && c.scrollHeight - c.clientHeight > 260) { pliega(true); barra(); }
    else if (plegado && c.scrollTop <= 2) { pliega(false); barra(); }
  }, true);
  document.addEventListener("ecmo:pantalla", function (e) {
    var n = e.detail;
    document.documentElement.classList.remove("n-splash");
    menu.hidden = true;
    pliega(false); barra();
    $$(".screen").forEach(function (s) { s.inert = s.id !== "screen-" + n; });
    $$("button", dock).forEach(function (b) { var on = b.dataset.n === n; b.classList.toggle("on", on); if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    if (n === "inicio") { refrescaInicio(); controles(); }
    if (n === "indicaciones") pintaInd();
  });
  document.addEventListener("ecmo:ajustes", barra);
  document.addEventListener("ecmo:perlas", function () { refrescaPerlas(); if (!menu.hidden && !q.value) pintaMenu(); });
  document.addEventListener("click", function (e) { if (e.target.closest("[data-fav],[data-fav-del]")) setTimeout(refrescaFavs, 0); });
  // con el teclado del móvil abierto, los accesos de abajo estorban
  document.addEventListener("focusin", function (e) { document.documentElement.classList.toggle("n-teclado", e.target.matches('input[type="search"],input[type="text"],input[type="number"]')); });
  document.addEventListener("focusout", function () { document.documentElement.classList.remove("n-teclado"); });

  // ---------- ¿Cumple indicaciones mi paciente? ----------
  var MODO = "vv";
  var VA, CP, RX, VV, abiertas = {};
  function vacia() {
    RX = null; VV = { antes: {}, rel: {} }; abiertas = {};
    VA = { scai: "", intermacs: 0, ic: false, perf: false, vol: false, farm: false, abs: {}, rel: {} };
    CP = { edad: "", lugar: "", pres: null, ritmo: "", rosc15: null, ex: {} };
  }
  vacia();
  var cuenta = function (o) { return Object.keys(o).filter(function (k) { return o[k]; }).length; };
  var scr = document.getElementById("screen-indicaciones");
  scr.innerHTML = '<div class="appbar hdr m-ind"><div class="hhead"><div class="htxt"><h1 class="title">¿Cumple indicaciones mi paciente?</h1><div class="hsub">Los criterios del protocolo, uno a uno</div></div></div></div>' +
    '<div class="n-modos" role="group" aria-label="Qué está fallando">' + ORG.map(function (o) { return '<button type="button" data-modo="' + o[0] + '" aria-pressed="false">' + D[o[1]].replace(/#fff/g, "currentColor") + o[5] + '</button>'; }).join("") + '</div><div class="content" id="n-ind"></div>';
  var host = $("#n-ind"), LISTO = "";

  function tesela(k) {
    var c = E.campo(k) || { label: k };
    return '<button type="button" class="vt empty" data-edit="' + k + '"><span class="l"><span>' + c.label + '</span></span><span class="v"><span data-val="' + k + '">—</span><span class="u" data-unit="' + k + '"></span></span></button>';
  }
  function teselas(ks) { return '<div class="vgrid">' + ks.map(tesela).join("") + '</div>'; }
  function seg(id, ops, lab) {
    return (lab ? '<span class="n-lab" id="l-' + id + '">' + lab + '</span>' : "") + '<div class="n-seg" role="group"' + (lab ? ' aria-labelledby="l-' + id + '"' : "") + '>' + ops.map(function (o) { return '<button type="button" data-seg="' + id + '" data-v="' + o[0] + '" aria-pressed="false">' + o[1] + '</button>'; }).join("") + '</div>';
  }
  function chk(id, t, s) { return '<button type="button" class="n-chk" data-chk="' + id + '" aria-pressed="false"><i>' + ic("ok") + '</i><span>' + t + (s ? '<small>' + s + '</small>' : "") + '</span></button>'; }
  function chks(pre, l, color) { return '<div class="n-chks"' + (color ? ' style="--mc:' + color + '"' : "") + '>' + l.map(function (x, i) { return chk(pre + "." + i, x[0], x[1]); }).join("") + '</div>'; }
  function blo(t, p, h) { return '<section class="n-blo"><h2>' + t + '</h2>' + (p ? '<p>' + p + '</p>' : "") + h + '</section>'; }
  var VER = '<div class="n-ver fd" role="status" id="n-ver"></div>';
  function pies(l) { return '<div class="n-pies">' + l.map(function (x) { return '<button type="button" class="n-pill ' + (x[2] || "o") + '" ' + x[1] + '>' + x[0] + '</button>'; }).join("") + '</div>'; }

  // P/F en arco: 0–400, con los cortes del anexo de indicaciones (80 y 150)
  function punto(v, r) { var a = Math.PI * (1 - Math.min(400, Math.max(0, v)) / 400); return [160 + r * Math.cos(a), 150 - r * Math.sin(a)]; }
  function arco(a, b, c) { var p = punto(a, 124), s = punto(b, 124); return '<path d="M' + p[0].toFixed(1) + " " + p[1].toFixed(1) + "A124 124 0 0 1 " + s[0].toFixed(1) + " " + s[1].toFixed(1) + '" stroke="' + c + '" stroke-width="22" fill="none"/>'; }
  function marca(v) { var p = punto(v, 147); return '<text x="' + p[0].toFixed(0) + '" y="' + (p[1] + 2).toFixed(0) + '" text-anchor="middle" font-size="14" font-weight="600">' + v + '</text>'; }
  var PF = '<svg class="n-pf" viewBox="-6 -6 332 172" role="img" aria-label="Relación PaO₂/FiO₂">' + arco(0, 80, "var(--crit-dot)") + arco(80, 150, "#DFA43A") + arco(150, 400, "var(--good-line)") + marca(80) + marca(150) +
    '<g class="ag" id="n-aguja"><path d="M160 46V17" stroke="var(--ink)" stroke-width="7" stroke-linecap="round"/></g><text class="num" x="160" y="132" text-anchor="middle" id="n-pf-v">—</text><text x="160" y="156" text-anchor="middle" font-size="14.500">PaO₂ / FiO₂</text></svg>';
  var PUL = ["M140 40C96 44 58 96 52 150H144V58C144 46 146 40 140 40Z", "M160 40C204 44 242 96 248 150H156V58C156 46 154 40 160 40Z", "M52 150C46 184 42 214 54 232C78 222 120 222 144 236V150Z", "M248 150C254 184 258 214 246 232C228 222 200 220 178 232C164 214 156 196 156 176V150Z"];
  var RXS = '<div class="n-rx"><svg viewBox="0 0 300 270" aria-hidden="true"><defs><radialGradient id="n-rg" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#8D989D"/><stop offset=".7" stop-color="#586368"/><stop offset="1" stop-color="#161C1F"/></radialGradient><filter id="n-bl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter><filter id="n-b2" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .93 0 0 0 0 .95 0 0 0 0 .96 1.100 0 0 0 .22"/><feComposite in2="SourceGraphic" operator="in"/><feGaussianBlur stdDeviation="5"/></filter></defs>' +
    '<rect width="300" height="270" fill="url(#n-rg)"/><g filter="url(#n-bl)" fill="#12181B">' + PUL.map(function (p) { return '<path d="' + p + '"/>'; }).join("") + '</g><g stroke="#AEB9BE" stroke-opacity=".28" stroke-width="7" fill="none">' + [66, 96, 126, 156, 186, 214].map(function (y, i) { return '<path d="M146 ' + (y - 16) + 'C110 ' + (y - 26) + ' ' + (64 - i * 3) + ' ' + (y - 4) + ' ' + (48 - i * 2) + ' ' + (y + 26) + '"/><path d="M154 ' + (y - 16) + 'C190 ' + (y - 26) + ' ' + (236 + i * 3) + ' ' + (y - 4) + ' ' + (252 + i * 2) + ' ' + (y + 26) + '"/>'; }).join("") + '</g>' +
    '<path d="M150 0V262" stroke="#D5DDE0" stroke-opacity=".5" stroke-width="17" stroke-dasharray="11 3"/><path d="M150 0V62" stroke="#151B1E" stroke-width="10"/><path d="M128 128C150 120 206 160 204 226C180 240 140 236 124 224C114 190 116 150 128 128Z" fill="#C6D0D4" fill-opacity=".62" filter="url(#n-bl)"/>' +
    PUL.map(function (p, i) { return '<path class="inf" data-inf="' + i + '" d="' + p + '" fill="#fff" filter="url(#n-b2)"/>'; }).join("") + '</svg>' +
    ["Superior derecho", "Superior izquierdo", "Inferior derecho", "Inferior izquierdo"].map(function (t, i) { return '<button type="button" data-rx="' + i + '" aria-pressed="false" aria-label="Infiltrado en el cuadrante ' + t.toLowerCase() + '">' + (i === 0 ? "D" : i === 1 ? "I" : "") + '</button>'; }).join("") + '</div>';

  var SCAI = [["A", "En riesgo", "Bien perfundido, lactato normal, PAS > 100.", "26%", "#8FB59C"], ["B", "Inestabilidad", "PAS < 90, PAM < 60 o caída > 30, con FC > 100 y lactato normal.", "44%", "#D9C26B"], ["C", "Shock clásico", "Lactato > 2, IC < 2,2, PCP > 15, diuresis < 30 mL/h, frío y sudoroso.", "62%", "#E3A13F"],
    ["D", "Deteriorándose", "Lactato persistente > 2 y deterioro con vasopresores o dispositivo ya puestos.", "81%", "#B9501F", "#fff"], ["E", "In extremis", "Casi sin pulso, inconsciente, lactato > 8, pH < 7,2, RCP.", "100%", "#A62C28", "#fff"]];
  var INTM = [["1", "1", "Inestable pese a catecolaminas crecientes o soporte mecánico, con hipoperfusión crítica de órganos."], ["2", "2", "Con inotrópicos y tensión aceptable, pero deterioro rápido de la función renal, el estado nutricional o la congestión."], ["3", "3", "Estable con inotrópicos a dosis bajas o intermedias que no se pueden retirar."], ["4", "4–7", "Desde recaídas frecuentes sin inotrópicos hasta clase funcional II–III estable."]];
  var IL = {
    ic: '<svg class="il" viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M10 46a24 24 0 0 1 44 0" stroke="var(--line-2)" stroke-width="7" stroke-linecap="round"/><path d="M10 46a24 24 0 0 1 9-11" stroke="var(--va)" stroke-width="7" stroke-linecap="round"/><path d="M32 48L19 40" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="48" r="5" fill="var(--ink)"/></svg>',
    perf: '<svg class="il" viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M22 58V36L14 24c-2-4 3-7 6-3l6 8V11c0-5 7-5 7 0v14-17c0-5 7-5 7 0v18-13c0-5 7-5 7 0v25c0 9-4 12-4 20Z" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="3.500" stroke-linejoin="round"/><path d="M53 15c5 6 7 9 7 12a5 5 0 0 1-10 0c0-3 1-7 3-12Z" fill="var(--va)"/></svg>',
    vol: '<svg class="il" viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M20 8h24v30a6 6 0 0 1-6 6H26a6 6 0 0 1-6-6Z" fill="var(--surface)" stroke="var(--ink-2)" stroke-width="3.500"/><path d="M22 20h20v18a4 4 0 0 1-4 4H26a4 4 0 0 1-4-4Z" fill="var(--accent)" fill-opacity=".55"/><path d="M28 8V4h8v4M32 44v8M32 52v8" stroke="var(--ink-2)" stroke-width="3.500" stroke-linecap="round"/></svg>',
    farm: '<svg class="il" viewBox="0 0 64 64" fill="none" aria-hidden="true"><g transform="rotate(-38 32 32)"><rect x="14" y="24" width="32" height="16" rx="4" fill="var(--surface)" stroke="var(--ink-2)" stroke-width="3.500"/><rect x="16" y="26" width="19" height="12" rx="2" fill="var(--va)" fill-opacity=".75"/><path d="M46 32h12M14 32H4M4 25v14" stroke="var(--ink-2)" stroke-width="3.500" stroke-linecap="round"/></g></svg>'
  };
  function cond(k, t, s) { return '<button type="button" class="n-cond" data-chk="va.' + k + '" aria-pressed="false">' + IL[k] + '<span class="ma">' + ic("ok") + '</span><b>' + t + '</b><small>' + s + '</small></button>'; }

  var CUERPO = {
    vv: function () {
      return VER + blo("Oxigenación", "Toca un valor para escribirlo.", PF + teselas(["k-pao2", "k-fio2", "k-ph", "k-paco2"])) +
        blo("Respirador", "", teselas(["k-peep", "k-pplat", "k-pmedia", "k-comp", "k-fr", "k-vm"]) + '<div class="n-der" id="n-der"></div>') +
        blo("Radiografía de tórax", "Toca los cuadrantes con infiltrado.", RXS + '<div style="margin-top:12px">' + seg("rx0", [["0", "Sin infiltrados"]]) + '</div>') +
        blo("Paciente y situación", "", teselas(["k-edad"]) + seg("dur", [["lt3", "< 3 h"], ["3a6", "3–6 h"], ["gt6", "> 6 h"]], "Tiempo en esta situación") + seg("sitio", [["centro", "Ya en centro ECMO"], ["espera", "Esperando traslado"]], "Dónde está") + '<div class="n-chks" style="margin-top:14px">' + chk("inest", "Inestabilidad hemodinámica") + '</div>') +
        blo("Qué criterio cumple", "Toca cada fuente para ver el detalle.", '<div id="n-fuentes"></div>') +
        blo("Antes de decidir", "Cumplir un criterio no es una indicación por sí sola: los estudios exigen fallo potencialmente reversible y tratamiento óptimo.", chks("vvantes", [["Causa potencialmente reversible"], ["Tratamiento optimizado", "Ventilación protectora, prono y bloqueo neuromuscular"]], "var(--good)")) +
        blo("Contraindicaciones relativas", "En VV no hay absolutas: se valora el riesgo y el beneficio de cada caso.", chks("vvrel", [["Hemorragia del SNC reciente o no controlada"], ["Enfermedad maligna terminal o lesión grave del SNC no recuperable"], ["Inmunodepresión", "Neutrófilos < 400/mm³"], ["Edad", "Sin corte fijo: a más edad, más mortalidad"], ["VM > 7 días con parámetros agresivos", "FiO₂ > 90 % con meseta > 30"]], "var(--warn-dot)")) +
        pies([["Calcular el RESP", 'data-n="calc" data-tab-ir="resp"', "b"], ["Abrir la guía de ECMO VV", 'data-n="vv"'], ["Vaciar los datos", "data-vaciar-ind"]]);
    },
    va: function () {
      return VER + blo("¿Es un shock refractario?", "Marca lo que cumple. Hacen falta las cuatro.", '<div class="n-conds">' + cond("ic", "Gasto bajo", "IC < 2,2 L/min/m²") + cond("perf", "Hipotensión o hipoperfusión", "Diuresis < 0,5, frialdad, alteración mental o lactato > 2") + cond("vol", "Volemia optimizada", "Y persiste") + cond("farm", "Fármacos a dosis altas", "NA > 0,5 · adrenalina > 0,1 · dobutamina o dopamina > 10 · milrinona > 0,5 µg/kg/min") + '</div>') +
        blo("Etapa SCAI", "El protocolo indica VA en D y E.", '<div class="n-scai" role="group" aria-label="Etapa SCAI">' + SCAI.map(function (s) { return '<button type="button" data-seg="scai" data-v="' + s[0] + '" aria-pressed="false" aria-label="SCAI ' + s[0] + ", " + s[1] + '" style="--h:' + s[3] + ";--c:" + s[4] + (s[5] ? ";--t:" + s[5] : "") + '">' + s[0] + '</button>'; }).join("") + '</div><p class="n-exp" id="n-scai-x"></p>') +
        blo("Perfil INTERMACS", "El protocolo indica VA en 1 y 2.", '<div style="margin-top:14px">' + seg("intermacs", INTM.map(function (x) { return [x[0], x[1]]; })) + '</div><p class="n-exp" id="n-intm-x"></p>') +
        blo("Causas recogidas en el protocolo", "", '<div class="tags" style="margin:14px 0 0">' + ["IAM", "Tormenta arrítmica refractaria", "Miocarditis aguda o fulminante", "Takotsubo", "Miocardiopatía periparto", "Miocardiopatía previa descompensada", "Postcardiotomía", "Disfunción primaria del injerto", "TEP", "HTP"].map(function (x) { return "<span>" + x + "</span>"; }).join("") + '</div>') +
        blo("Contraindicaciones absolutas", "Una sola basta para no iniciar.", chks("vaabs", [["Enfermedad terminal", "Neoplasia, lesión irreversible del SNC, cirrosis Child B–C, ERC 5 o diálisis, EPOC terminal"], ["Parada en asistolia o no presenciada"], ["Disección aórtica tipo A no reparada"], ["Deseo del paciente"]], "var(--crit-dot)")) +
        blo("Contraindicaciones relativas", "", chks("varel", [["Insuficiencia aórtica grave"], ["Acceso vascular limitado"], ["Sangrado o coagulopatía"], ["Edad"], ["IMC > 45"], ["Shock séptico sin disfunción del VI"]], "var(--warn-dot)")) +
        pies([["Calcular el SAVE", 'data-n="calc" data-tab-ir="save"', "b"], ["Abrir la guía de ECMO VA", 'data-n="va"'], ["Vaciar los datos", "data-vaciar-ind"]]);
    },
    ecpr: function () {
      return VER + blo("El reloj de la parada", "", '<svg class="n-tie" viewBox="0 0 340 108" role="img" aria-label="Minuto 0, parada presenciada. De 10 a 15 minutos de RCP avanzada sin pulso, activar el equipo ECMO. Canulación idealmente en los primeros 30 minutos."><path d="M14 46H326" stroke="var(--surface-3)" stroke-width="14" stroke-linecap="round"/><path d="M114 46H165" stroke="#DFA43A" stroke-width="14"/><path d="M165 46H318" stroke="var(--crit-dot)" stroke-width="14"/><g fill="var(--surface)" stroke="var(--ink)" stroke-width="4"><circle cx="16" cy="46" r="9"/><circle cx="114" cy="46" r="9"/><circle cx="165" cy="46" r="9"/><circle cx="318" cy="46" r="9"/></g><text class="b" x="8" y="24">0</text><text class="b" x="139" y="24" text-anchor="middle">10–15 min</text><text class="b" x="332" y="24" text-anchor="end">30 min</text><text x="8" y="80">Parada</text><text x="8" y="97">presenciada</text><text x="139" y="80" text-anchor="middle">Sin pulso:</text><text x="139" y="97" text-anchor="middle">avisar al equipo</text><text x="332" y="80" text-anchor="end">Canulado,</text><text x="332" y="97" text-anchor="end">idealmente</text></svg>') +
        blo("Criterios", "Responde a las cinco.", seg("edad", [["65", "≤ 65"], ["69", "66–69"], ["70", "≥ 70"]], "Edad (años)") + seg("pres", [["1", "Sí"], ["0", "No"]], "¿Parada presenciada?") + seg("lugar", [["intra", "En el hospital"], ["extra", "Fuera del hospital"]], "¿Dónde ha sido?") +
          seg("ritmo", [["fv", "FV o TV"], ["tep", "TEP"], ["otro", "Otro ritmo"], ["asistolia", "Asistolia"]], "Ritmo inicial o causa") + seg("rosc15", [["1", "Sí"], ["0", "Todavía no"]], "¿15 min de RCP sin recuperar el pulso?")) +
        blo("Exclusiones", "Marca las que tenga.", chks("cpex", [["Deseo previo de no RCP"], ["No-flujo > 10 min"], ["Enfermedad terminal", "Supervivencia esperada < 1 año"], ["Vasculopatía periférica grave"], ["Deterioro cognitivo moderado o grave"], ["Enfermedad crónica avanzada", "EPOC o neumopatía grave, diálisis, cirrosis"]], "var(--crit-dot)")) +
        '<p class="note amber">El protocolo no se pone de acuerdo: las indicaciones piden parada intrahospitalaria y ≤ 65 años, pero el «paciente ideal» (PRAGUE-OHCA) admite la extrahospitalaria y < 70. No dice cuál manda.</p>' +
        pies([["Abrir la guía de ECPR", 'data-n="va" data-sec="ECPR"', "b"], ["Vaciar los datos", "data-vaciar-ind"]]);
    }
  };

  var ICV = { si: "ok", qz: "igual", no: "x", ex: "alto", fd: "duda" };
  function ver(v, t, s) { var e = $("#n-ver"), h = '<i>' + ic(ICV[v]) + '</i><span><b>' + t + '</b><small>' + s + '</small></span>'; if (e._h === v + h) return; e._h = v + h; e.className = "n-ver " + v; e.innerHTML = h; }
  // Sin dato no es «no cumple»: si la fuente no llega a un resultado y le faltan valores, se dice.
  // «APSS ≥ 3» no cuenta por sí solo: 3 es el mínimo de la escala y lo tiene cualquier paciente.
  function soloAPSS(g) { var t = g.l.filter(function (x) { return x.e === true; }); return g.v === "qz" && t.length === 1 && t[0].t.indexOf("APSS ≥ 3") === 0; }
  function estado(g) { var v = soloAPSS(g) ? "no" : g.v; return v === "no" && g.l.some(function (x) { return x.e === null; }) ? "fd" : v; }
  function faltan(ks) { return ks.filter(function (k) { var o = $('[data-val="' + k + '"]', host); return o && o.textContent === "—"; }).map(function (k) { return E.campo(k).label; }); }

  function pintaVV() {
    var c = E.criterios();
    if (!c || !c.grupos || LISTO !== "vv") return;
    var ok = isFinite(c.pf), a = ok ? (Math.min(400, c.pf) / 400) * 180 - 90 : -90;
    $("#n-aguja").style.transform = "rotate(" + a + "deg)"; $("#n-aguja").style.opacity = ok ? 1 : .25;
    $("#n-pf-v").textContent = ok ? E.n0(c.pf) : "—";
    $("#n-der").innerHTML = [["Murray", isFinite(c.murray) ? E.n2(c.murray) : "—"], ["APSS", isFinite(c.ap) ? c.ap + " / 9" : "—"], ["Índice de oxigenación", isFinite(c.io) ? E.n1(c.io) : "—"]].map(function (x) { return "<div><span>" + x[0] + "</span><b>" + x[1] + "</b></div>"; }).join("");
    var ch = c.grupos.filter(function (g) { return g.n === "CHUB"; })[0], v = estado(ch);
    var otras = c.grupos.filter(function (g) { return g !== ch && g.v === "si"; }).map(function (g) { return g.n; });
    var tam = otras.length ? " También: " + otras.join(", ") + "." : "";
    if (v === "si") ver("si", "Cumple criterios de ECMO VV", "Mortalidad estimada > 80 %." + tam + (cuenta(VV.antes) < 2 ? " Confirma abajo que es reversible y está optimizado." : "") + (cuenta(VV.rel) ? " Hay " + cuenta(VV.rel) + (cuenta(VV.rel) === 1 ? " contraindicación relativa." : " contraindicaciones relativas.") : ""));
    else if (v === "qz") ver("qz", "Considerar ECMO VV", "Mortalidad estimada > 50 %." + tam);
    else if (v === "ex") ver("ex", "Criterio de exclusión", "VM > 7 días con FiO₂ > 90 % y meseta > 30.");
    else if (v === "fd") {
      var f = faltan(["k-pao2", "k-fio2", "k-ph", "k-paco2", "k-pplat", "k-peep", "k-comp", "k-edad"]);
      if (RX === null) f.push("Rx");
      ver("fd", !ok && !otras.length ? "Empieza por la PaO₂ y la FiO₂" : otras.length ? "Cumple " + otras.join(", ") : "Aún no cumple", "Faltan datos: " + (f.length ? f.slice(0, 5).join(", ") + (f.length > 5 ? " y " + (f.length - 5) + " más" : "") : "revisa abajo el detalle") + ".");
    } else ver("no", otras.length ? "No cumple el protocolo" : "No cumple criterios", otras.length ? "Sí cumple: " + otras.join(", ") + "." : "Con estos datos, ninguna fuente lo indica." + (soloAPSS(ch) ? " El APSS ≥ 3 no cuenta solo: es el mínimo de la escala." : ""));
    var VT = { si: "Cumple", qz: "Considerar", no: "No cumple", ex: "Exclusión", fd: "Faltan datos" };
    $("#n-fuentes").innerHTML = c.grupos.slice().reverse().map(function (g) {
      var s = estado(g), ab = !!abiertas[g.n];
      return '<div class="n-fu ' + s + '"><button type="button" data-fu="' + g.n + '" aria-expanded="' + ab + '"><i></i><span><b>' + (g.n === "CHUB" ? "Protocolo" : g.n) + '</b><small>' + g.sub + '</small></span><em>' + VT[s] + '</em>' + ic("abajo") + '</button>' + (ab ? '<ul class="crit-list">' + g.l.map(function (x) {
        var mal = x.e === true && x.t.indexOf("Exclusión") === 0, k = mal ? "x" : x.e === true ? "y" : x.e === false ? "n" : "u";
        return '<li class="' + (x.e ? "on" : "off") + '"><span class="mk ' + k + '">' + (mal ? "!" : x.e === true ? "✓" : x.e === false ? "–" : "?") + '</span><span>' + x.t + '</span></li>';
      }).join("") + '</ul>' : "") + '</div>';
    }).join("");
  }
  function pintaVA() {
    var r = R.indicacionVA({ ic: VA.ic, perf: VA.perf, vol: VA.vol, farm: VA.farm, scai: VA.scai, intermacs: VA.intermacs, abs: cuenta(VA.abs), rel: cuenta(VA.rel) }), nr = cuenta(VA.rel);
    if (r.v === "ex") ver("ex", "Contraindicación absoluta", "El protocolo no lo indica, aunque cumpla los demás criterios.");
    else if (r.v === "si") ver("si", "Cumple criterios de ECMO VA", "Shock refractario con perfil indicado." + (nr ? " Valora " + nr + (nr === 1 ? " contraindicación relativa" : " contraindicaciones relativas") + " y el SAVE." : " Calcula el SAVE al activar."));
    else if (r.v === "fd") ver("fd", "Marca lo que cumple tu paciente", "Cuatro condiciones del shock y su perfil SCAI o INTERMACS.");
    else ver("no", "Aún no cumple", "Falta: " + r.falta.join(", ") + ".");
    var s = SCAI.filter(function (x) { return x[0] === VA.scai; })[0], i = INTM.filter(function (x) { return +x[0] === VA.intermacs; })[0];
    $("#n-scai-x").innerHTML = s ? "<b>" + s[0] + ", " + s[1].toLowerCase() + ".</b> " + esc(s[2]) : "Toca una etapa para ver qué la define.";
    $("#n-intm-x").innerHTML = i ? "<b>INTERMACS " + i[1] + ".</b> " + i[2] : "Toca un perfil para ver qué lo define.";
  }
  function pintaCP() {
    var r = R.indicacionECPR({ edad: CP.edad, lugar: CP.lugar, pres: CP.pres, ritmo: CP.ritmo, rosc15: CP.rosc15, ex: cuenta(CP.ex) });
    if (r.v === "ex") ver("ex", "Excluido de ECPR", (CP.pres === false ? "Parada no presenciada. " : "") + (CP.ritmo === "asistolia" ? "Asistolia inicial. " : "") + (cuenta(CP.ex) ? "Tiene " + cuenta(CP.ex) + (cuenta(CP.ex) === 1 ? " exclusión marcada." : " exclusiones marcadas.") : ""));
    else if (r.v === "si") ver("si", "Cumple criterios de ECPR", "Activa al equipo. La RCP sigue según las guías mientras se canula.");
    else if (r.v === "qz") ver("qz", "Encaja solo en el paciente ideal", "Cumple PRAGUE-OHCA, no las indicaciones (≤ 65 años e intrahospitalaria).");
    else if (r.v === "no") ver("no", "No cumple criterios", "Por " + r.no.join(" y ") + ".");
    else ver("fd", r.falta.length === 5 ? "Responde a las cinco preguntas" : "Faltan respuestas", "Falta: " + r.falta.join(", ") + ".");
  }
  var VAL = {
    scai: function () { return VA.scai; }, intermacs: function () { return VA.intermacs ? String(VA.intermacs) : ""; },
    edad: function () { return CP.edad; }, lugar: function () { return CP.lugar; }, ritmo: function () { return CP.ritmo; },
    pres: function () { return CP.pres === null ? "" : CP.pres ? "1" : "0"; }, rosc15: function () { return CP.rosc15 === null ? "" : CP.rosc15 ? "1" : "0"; },
    dur: function () { return $("#k-dur").value; }, sitio: function () { return $("#k-sitio").value; }, rx0: function () { return RX && !RX.some(Boolean) ? "0" : ""; }
  };
  var GRUPO = { vvantes: function () { return VV.antes; }, vvrel: function () { return VV.rel; }, vaabs: function () { return VA.abs; }, varel: function () { return VA.rel; }, cpex: function () { return CP.ex; } };
  function marcado(id) { var p = id.split("."); return id === "inest" ? $("#k-inest").checked : p[0] === "va" ? VA[p[1]] : !!GRUPO[p[0]]()[p[1]]; }
  function pintaMarcas() {
    $$("[data-modo]", scr).forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.modo === MODO)); });
    $$("[data-seg]", host).forEach(function (b) { b.setAttribute("aria-pressed", String(VAL[b.dataset.seg]() === b.dataset.v)); });
    $$("[data-chk]", host).forEach(function (b) { b.setAttribute("aria-pressed", String(marcado(b.dataset.chk))); });
    $$("[data-rx]", host).forEach(function (b) { var on = !!(RX && RX[+b.dataset.rx]); b.setAttribute("aria-pressed", String(on)); $('[data-inf="' + b.dataset.rx + '"]', host).classList.toggle("on", on); });
    if (MODO === "vv") pintaVV(); else if (MODO === "va") pintaVA(); else pintaCP();
  }
  function pintaInd() {
    if (LISTO !== MODO) { LISTO = MODO; host.innerHTML = CUERPO[MODO](); host.scrollTop = 0; if (plegado) pliega(false); E.refrescar(); }
    pintaMarcas(); barra();
  }
  function poner(id, v) { var s = document.getElementById(id); s.value = v; if (v === "") s.selectedIndex = -1; s.dispatchEvent(new Event("change", { bubbles: true })); }
  scr.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var d = b.dataset;
    if (d.modo) { MODO = d.modo; pintaInd(); E.vibrar(); return; }
    if (d.fu) { abiertas[d.fu] = !abiertas[d.fu]; pintaVV(); $('[data-fu="' + d.fu + '"]', host).focus({ preventScroll: true }); return; }
    if (d.vaciarInd !== undefined) { vacia(); E.vaciarCriterios(); host.scrollTop = 0; pintaMarcas(); return; }
    if (d.rx !== undefined) { RX = RX || [false, false, false, false]; RX[+d.rx] = !RX[+d.rx]; poner("k-rx", String(RX.filter(Boolean).length)); }
    else if (d.seg) {
      var v = VAL[d.seg]() === d.v ? "" : d.v; // volver a tocar lo elegido lo quita
      if (d.seg === "rx0") { RX = v === "" ? null : [false, false, false, false]; poner("k-rx", v); }
      else if (d.seg === "dur" || d.seg === "sitio") poner("k-" + d.seg, v);
      else if (d.seg === "scai") VA.scai = v;
      else if (d.seg === "intermacs") VA.intermacs = +v;
      else if (d.seg === "pres" || d.seg === "rosc15") CP[d.seg] = v === "" ? null : v === "1";
      else CP[d.seg] = v;
    } else if (d.chk) {
      var p = d.chk.split(".");
      if (d.chk === "inest") { var k = $("#k-inest"); k.checked = !k.checked; k.dispatchEvent(new Event("change", { bubbles: true })); }
      else if (p[0] === "va") VA[p[1]] = !VA[p[1]];
      else { var g = GRUPO[p[0]](); g[p[1]] = !g[p[1]]; }
    } else return;
    E.vibrar(); pintaMarcas();
  });
  document.addEventListener("ecmo:criterios", function () { if (MODO === "vv") pintaVV(); });
  document.addEventListener("ecmo:indicacion", function (e) { MODO = e.detail; pintaInd(); });

  // Arranque: los criterios empiezan vacíos (en el clásico traen valores de ejemplo).
  E.vaciarCriterios();
  $("#screen-checklists .title").textContent = "Maletas";
  refrescaInicio(); refrescaPerlas(); controles(); pintaMenu(); barra();
})();
