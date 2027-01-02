/* ECMO HUB bedside — © 2026 Luis Javier Pérez Bazaga. Todos los derechos reservados. */
/* Diseño nuevo: barra flotante, menú a pantalla completa, portada y «¿Cumple indicaciones mi paciente?».
 * Solo arranca si está elegido. Navegación, datos y cálculos son los de app.js y reglas.js. */
(function () {
  "use strict";
  var E = window.ECMO, R = window.ECMO_REGLAS, DIB = window.ECMO_DIBUJOS;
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
    duda: '<path d="M9 9.200a3 3 0 1 1 4.300 2.700c-.9.500-1.300 1-1.300 2.100M12 17.500h.01"/>', alto: '<circle cx="12" cy="12" r="8.500"/><path d="M6 6l12 12"/>', igual: '<path d="M6 12h12"/>', sube: '<path d="M12 19V5M6 11l6-6 6 6"/>', baja: '<path d="M12 5v14M6 13l6 6 6-6"/>'
  };
  function ic(k) { return '<svg class="n-ic" viewBox="0 0 24 24" aria-hidden="true">' + P[k] + '</svg>'; }
  var LOGO = '<svg viewBox="0 0 30 18" aria-hidden="true"><path d="M2 9a7 7 0 0 1 7-7h6" fill="none" stroke="#5E9BE0" stroke-width="3.400" stroke-linecap="round"/><path d="M28 9a7 7 0 0 1-7 7h-6" fill="none" stroke="#E0504B" stroke-width="3.400" stroke-linecap="round"/><path d="M15 2v14" stroke="currentColor" stroke-width="3.400"/></svg>';
  // Lo que falla en cada caso: pulmón, corazón o pulso.
  var D = {
    pulmon: '<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M32 6v20M32 26c0 5-5 6-8 9M32 26c0 5 5 6 8 9" stroke="#DDE9F5" stroke-width="4" stroke-linecap="round"/><path d="M25 21c-9 0-18 13-18 27 0 8 3 10 8 9 7-1 12-4 12-11V25c0-2-1-4-2-4Z" fill="#8FBDEB"/><path d="M39 21c9 0 18 13 18 27 0 8-3 10-8 9-7-1-12-4-12-11V25c0-2 1-4 2-4Z" fill="#5C96D3"/></svg>',
    corazon: '<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M36 20V9c0-3 5-5 9-3M28 20v-9" stroke="#F6D5D2" stroke-width="5" stroke-linecap="round"/><path d="M33 23c6-9 23-7 23 8 0 14-15 21-24 28C22 52 8 46 8 31c0-14 18-18 25-8Z" fill="#E9716B"/><path d="M33 23c-4 8 2 15-3 22" stroke="#9E2622" stroke-width="3" stroke-linecap="round"/></svg>',
    parada: '<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M4 36h11l6-20 9 34 6-20 4 6h20" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  var ORG = [["vv", "pulmon", "ECMO VV", "Hipoxemia o hipercapnia refractarias", "#1D4674"],
    ["va", "corazon", "ECMO VA", "Shock cardiogénico refractario", "#74211F"],
    ["ecpr", "parada", "ECPR", "PCR refractaria", "#333E44"]];
  // Por dónde sale y vuelve la sangre en el dibujo de cada guía
  var VIA = { vv: ["Vena femoral, con la punta en la cava inferior", "Vena yugular, hasta la aurícula derecha"], va: ["Vena femoral, con la punta en la aurícula derecha", "Arteria femoral, con perfusión distal de la pierna"] };
  function leyenda(m) { return '<dl class="n-ley"><div><dt class="az">Drenaje</dt><dd>' + VIA[m][0] + '</dd></div><div><dt class="ro">Retorno</dt><dd>' + VIA[m][1] + '</dd></div></dl>'; }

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
  function dib(i) { return D[ORG[i][1]].replace("<svg ", '<svg style="background:' + ORG[i][4] + '" '); }
  function panelSoporte() {
    var vv = subSop === "vv";
    return '<div class="n-sub"><button type="button" aria-pressed="' + vv + '" data-sop="vv">ECMO VV</button><button type="button" aria-pressed="' + !vv + '" data-sop="va">ECMO VA</button></div><div class="n-pila">' +
      (vv ? fila("Guía de ECMO VV", "Soporte respiratorio", 'data-n="vv"', dib(0), "dib") +
        fila("Fémoro-yugular", "Esquema de canulación", 'data-esquema="vv-femoro-yugular"', "img/vv-femoro-yugular.svg", "alto") + fila("Fémoro-femoral", "Esquema de canulación", 'data-esquema="vv-femoro-femoral"', "img/vv-femoro-femoral.svg", "alto")
        : fila("Guía de ECMO VA", "Soporte circulatorio", 'data-n="va"', dib(1), "dib") +
        fila("Fémoro-femoral", "Esquema de canulación", 'data-esquema="va-femoro-femoral"', "img/va-femoro-femoral.svg", "alto") + fila("Fémoro-axilar", "Esquema de canulación", 'data-esquema="va-femoro-axilar"', "img/va-femoro-axilar.svg", "alto")) + '</div>';
  }
  function filasPerlas(n) {
    return E.perlas().slice(0, n || 99).map(function (p) { var m = p.media || {}; return fila(p.titulo, p.resumen, 'data-perla="' + esc(p.id) + '"', DIB.perla(p.id) || m.poster || (m.tipo !== "video" && m.src) || "", "dib"); }).join("");
  }
  function filasMaletas() {
    return E.maletas().map(function (m) { return fila(m.t, m.n === m.total ? "Completa" : m.n + " de " + m.total + " revisados", 'data-maleta-ir="' + m.id + '"', m.svg); }).join("");
  }
  var MENU = [
    ["¿Cumple indicaciones?", function () { return '<div class="n-pila">' + ORG.map(function (o) { return fila(o[2], o[3], 'data-ind="' + o[0] + '"'); }).join("") + '</div>'; }],
    ["Soporte VV y VA", panelSoporte],
    ["Anticoagulación", function () { return '<div class="n-pila">' + [["Calculadora", "Heparina y bivalirudina, según el peso", ""], ["Pauta de heparina", "Bolo, perfusión y dianas", "Pauta de heparina"], ["Ajuste de la perfusión", "Según ACT y TTPa", "Ajuste de la perfusión"], ["Bivalirudina", "Cuándo y cómo", "Bivalirudina"], ["Hemoderivados", "Umbrales de transfusión", "Umbrales de hemoderivados"]].map(function (x) { return fila(x[0], x[1], 'data-n="anticoag" data-sec="' + x[2] + '"'); }).join("") + '</div>'; }],
    ["Complicaciones", function () { return '<div class="n-pila">' + fila("Emergencias", "Paso a paso, con reloj", 'data-n="complicaciones"') + [["Fallo del circuito", "Detección precoz", "Detección precoz"], ["Hemólisis", "Qué vigilar", "Hemólisis"], ["Del paciente", "Sangrado, trombosis e isquemia", "Complicaciones del paciente"]].map(function (x) { return fila(x[0], x[1], 'data-n="complicaciones" data-sec="' + x[2] + '"'); }).join("") + '</div>'; }],
    ["Calculadoras y escalas", function () { return '<div class="n-pila">' + [["Heparina y bivalirudina", "Bolo y dosis en UI/kg/h", "hep"], ["DO₂ y VO₂", "Aporte y consumo de oxígeno", "o2"], ["Recirculación", "Con las tres saturaciones", "recirc"], ["RESP", "Supervivencia en ECMO respiratorio", "resp"], ["SAVE", "Supervivencia en ECMO VA", "save"]].map(function (x) { return fila(x[0], x[1], 'data-n="calc" data-tab-ir="' + x[2] + '"'); }).join("") + fila("Escalas", "Murray, APSS, SCAI e INTERMACS", 'data-n="escalas"') + '</div>'; }],
    ["Maletas", function () { return '<div class="n-pila">' + filasMaletas() + '</div>'; }],
    ["Perlas", function () { return '<div class="n-pila">' + filasPerlas() + '</div>'; }],
    ["Informes y datos", function () { return '<div class="n-pila">' + fila("Informes", "Resúmenes guardados de la ronda", 'data-n="informes"') + fila("Supervivencia", "Registro ELSO, RESP y SAVE", 'data-n="datos"') + fila("Fuentes", "Guías y artículos citados", 'data-n="fuentes"') + '</div>'; }],
    ["Ajustes", panelAjustes]
  ];
  // Lo que más se cambia, sin salir del menú y con efecto al momento. El resto, en la pantalla de Ajustes.
  var AJ = [["tema", "Tema", [["auto", "Auto"], ["claro", "Claro"], ["oscuro", "Oscuro"], ["noche", "Noche"]]],
    ["letra", "Tamaño de letra", [["0", "Normal"], ["1", "Grande"], ["2", "Muy grande"], ["3", "Máximo"]]],
    ["densidad", "Casillas de la ronda", [["compacta", "Compactas"], ["comoda", "Amplias"]]]];
  function panelAjustes() {
    return AJ.map(function (a) {
      return '<div class="n-aj n-aj-' + a[0] + '" role="group" aria-label="' + a[1] + '"><span>' + a[1] + '</span><div>' + a[2].map(function (o) {
        return '<button type="button" data-aj="' + a[0] + '" data-v="' + o[0] + '" aria-pressed="' + (String(E.ajustes[a[0]]) === o[0]) + '">' + o[1] + '</button>'; }).join("") + '</div></div>';
    }).join("") + '<p class="n-nota">Auto sigue el modo del móvil. Noche baja el brillo para no deslumbrar en el box.</p><button type="button" class="n-pill o" data-n="ajustes">Todos los ajustes</button>';
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-aj]");
    if (!b) return;
    var k = b.dataset.aj;
    E.ajusta(k, k === "letra" ? +b.dataset.v : b.dataset.v); E.vibrar();
    $$('[data-aj="' + k + '"]').forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    b.scrollIntoView({ block: "nearest" }); controles();
  });
  function pintaMenu() {
    ent.innerHTML = '<button type="button" class="n-lk" data-n="ronda">Ronda diaria</button>' + MENU.map(function (m, i) {
      return '<div class="n-ac"><button type="button" aria-expanded="' + (i === abierto) + '" data-ac="' + i + '">' + m[0] + ic("mas") + '</button><div class="pn">' + (i === abierto ? m[1]() : "") + '</div></div>';
    }).join("") + '<div class="n-lks"><button type="button" class="n-lk" data-n="acerca">' + ic("info") + 'Acerca de</button></div>';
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
  // La imagen de la tarjeta se convierte en la cabecera de la pantalla que abre.
  function conImagen(im, n, hacer) {
    var h = $("#screen-" + n + " .hdr");
    if (!im || !h || !document.startViewTransition || quieto.matches) return hacer();
    var raiz = document.documentElement;
    raiz.classList.add("n-vt"); im.style.viewTransitionName = "portada";
    var fin = function () { raiz.classList.remove("n-vt"); im.style.viewTransitionName = h.style.viewTransitionName = ""; };
    document.startViewTransition(function () { im.style.viewTransitionName = ""; h.style.viewTransitionName = "portada"; hacer(); }).finished.then(fin, fin);
  }
  function normal(t) { return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function aSeccion(s, texto) {
    setTimeout(function () {
      var h = $$("#screen-" + s + " h3.rh, #screen-" + s + " h2.h2").filter(function (x) { return normal(x.textContent).indexOf(normal(texto)) === 0; })[0];
      if (!h) return;
      var c = h.closest(".content");
      c.scrollTo({ top: Math.max(0, (h.getBoundingClientRect().top - c.getBoundingClientRect().top) / E.escala(c) + c.scrollTop - (parseFloat(getComputedStyle(c).scrollPaddingTop) || 10)), behavior: "smooth" });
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
      var art = b.closest(".n-ficha,.n-herr");
      conImagen(art && $(".im,.ph", art), d.n, function () {
        ir(d.n);
        if (d.tabIr) E.selectCalcTab(d.tabIr);
        if (d.sec) aSeccion(d.n, d.sec);
      });
      return;
    }
    if (b.parentNode && b.parentNode.classList.contains("n-ctl")) {
      var c = document.getElementById(b.parentNode.dataset.c);
      c.scrollBy({ left: (b === b.parentNode.firstElementChild ? -1 : 1) * paso(c), behavior: "smooth" });
      return;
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
  function ficha(i, sub) {
    var o = ORG[i];
    return '<article class="n-ficha"><div class="im" style="--oc:' + o[4] + '">' + D[o[1]] + '</div><div class="bd"><h3>' + o[2] + '</h3><p>' + sub + '</p><button type="button" class="n-pill b" data-n="' + o[0] + '" aria-label="Abrir la guía de ' + o[2] + '">Abrir la guía</button></div></article>';
  }
  function herr(ph, t, p, b, a, c) { return '<article class="n-herr' + (c ? " " + c : "") + '"><div class="ph">' + ph + '</div><div class="bd"><h3>' + t + '</h3><p>' + p + '</p><button type="button" class="n-pill b" ' + a + '>' + b + '</button></div></article>'; }
  function img(n) { return '<img src="' + IMG + n + '.webp" alt="" loading="lazy">'; }
  var ESC = '<svg viewBox="0 0 200 130" aria-hidden="true">' + [["A", 26, "#8FB59C"], ["B", 44, "#D9C26B"], ["C", 62, "#E3A13F"], ["D", 80, "#C95D2E"], ["E", 100, "#BF3430"]].map(function (x, i) {
    return '<rect x="' + (16 + i * 35) + '" y="' + (114 - x[1]) + '" width="30" height="' + x[1] + '" rx="5" fill="' + x[2] + '"/><text x="' + (31 + i * 35) + '" y="108" text-anchor="middle" font-family="Red Hat Display" font-weight="700" font-size="17" fill="' + (i > 2 ? "#fff" : "#1E2325") + '">' + x[0] + '</text>'; }).join("") + '</svg>';
  ini.innerHTML =
    '<div class="n-hero"><div class="n-pista" tabindex="-1">' +
      '<section class="n-sl">' + foto("portada", "portada-ancha", "Consola de ECMO con su pantalla, el oxigenador y los dos tubos") + '<div class="tx"><h1 id="n-h-t">Ronda diaria</h1><p id="n-h-d"></p></div><div class="ac"><button type="button" class="n-pill w" data-n="ronda" id="n-h-b">Empezar la ronda</button></div></section>' +
      '<section class="n-sl alta">' + foto("colibri", "colibri-ancha", "Consola portátil de ECMO con oxigenador cilíndrico") + '<div class="tx"><h2>¿Cumple indicaciones mi paciente?</h2><p>VV, VA o ECPR, criterio a criterio</p></div><div class="ac"><button type="button" class="n-pill w" data-n="indicaciones">Comprobarlo</button></div></section>' +
      '<section class="n-sl">' + foto("maletas", "maletas-ancha", "Maleta roja de UCI, maleta azul de ECMO y bolsa de canulación") + '<div class="tx"><h2>Maletas listas</h2><p>Abre cada mochila y ve tachando lo que lleva</p></div><div class="ac"><button type="button" class="n-pill w" data-n="checklists">Ver las maletas</button></div></section>' +
    '</div><div class="n-dots" aria-hidden="true"><i class="on"></i><i></i><i></i></div></div>' +
    '<section class="n-sec" id="n-favs" hidden><h2>Tus favoritos</h2><div class="n-favs"></div></section>' +
    '<section class="n-sec"><h2>¿Cumple indicaciones mi paciente?</h2><p>Elige el soporte y contesta paso a paso.</p><div class="n-tres">' + ORG.map(function (o) {
      return '<button type="button" class="n-org" data-ind="' + o[0] + '"><span class="il" style="--oc:' + o[4] + '">' + D[o[1]] + '</span><span><b>' + o[2] + '</b><small>' + o[3] + '</small></span>' + ic("der") + '</button>'; }).join("") + '</div></section>' +
    '<section class="n-sec"><h2>Guías</h2><p>Del inicio al destete, paso a paso.</p><div class="n-sop">' +
      ficha(0, "Soporte respiratorio") + ficha(1, "Soporte circulatorio") + '</div></section>' +
    '<section class="n-osc"><h2>Herramientas</h2><div class="n-carr" id="n-c2">' +
      herr(img("heparina"), "Anticoagulación", "Calculadora de heparina y bivalirudina, y debajo la pauta.", "Calcular y ver la pauta", 'data-n="anticoag"') +
      herr(img("calculadora"), "Calculadoras", "DO₂ y VO₂, recirculación, heparina, RESP y SAVE.", "Calcular", 'data-n="calc"') +
      herr(img("maletas-mini"), "Maletas", "Mochilas virtuales para comprobar el material.", "Abrir las maletas", 'data-n="checklists"') +
      herr(ESC, "Escalas", "Murray, APSS, SCAI SHOCK, INTERMACS, RESP y SAVE.", "Ver escalas", 'data-n="escalas"') +
      herr(img("aviso") + '<i class="n-luz"></i>', "Complicaciones", "Emergencias paso a paso y vigilancia diaria.", "Ver complicaciones", 'data-n="complicaciones"', "aviso") + '</div>' + ctl("n-c2") + '</section>' +
    '<section class="n-sec n-perl"><h2>Perlas</h2><p>Un problema del circuito en un minuto.</p><div class="n-carr" id="n-c3"></div>' + ctl("n-c3") + '<button type="button" class="n-pill o" data-n="perlas" id="n-todas" hidden></button></section>' +
    '<section class="n-sec"><h2>Informes, datos y ajustes</h2><div class="n-pila"><button type="button" class="n-fila" data-n="informes"><span><b>Informes</b><small>Resúmenes guardados de la ronda</small></span><i class="cu" id="n-inf" hidden style="font-style:normal"></i></button>' + fila("Supervivencia", "Registro ELSO, RESP y SAVE", 'data-n="datos"') + fila("Fuentes", "Guías y artículos citados", 'data-n="fuentes"') + fila("Ajustes", "Modo oscuro, tamaño de letra y más", 'data-n="ajustes"') + '</div></section>' +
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
  function carta(p) {
    var m = p.media || {}, d = DIB.perla(p.id), src = m.poster || (m.tipo !== "video" && m.src);
    return '<button type="button" class="n-herr n-carta" data-perla="' + esc(p.id) + '">' + (d || (src ? '<img src="' + esc(src) + '" alt="" loading="lazy">' : "")) + '<span class="tx"><small>' + esc(p.cat || "") + '</small><b>' + esc(p.titulo) + '</b></span></button>';
  }
  function refrescaPerlas() {
    var l = E.perlas(), b = $("#n-todas");
    $("#n-c3").innerHTML = l.map(carta).join("");
    b.hidden = !l.length; b.textContent = "Ver las " + l.length + " perlas";
    controles();
  }

  function visibles(h) { return $$(".n-herr", h).filter(function (x) { return !x.hidden; }); }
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

  // ---------- la calculadora de heparina, también en Anticoagulación ----------
  // Es la misma: se cambia de sitio al entrar y vuelve a Calculadoras al salir, con sus valores.
  function ponHep(n) {
    var hep = $("#pane-hep");
    if (n === "anticoag") { var l = $("#screen-anticoag .ref-lede"); l.parentNode.insertBefore(hep, l); }
    else if (!hep.closest("#screen-calc")) { var s = $("#pane-resp"); s.parentNode.insertBefore(hep, s); }
  }

  // ---------- portadas en movimiento ----------
  // La foto es el primer fotograma: el vídeo se pone encima cuando ya puede verse, y si no se puede, queda la foto.
  // Se baja entero y se reproduce desde memoria porque el iPhone no acepta vídeos servidos desde la caché sin conexión.
  var quieto = window.matchMedia("(prefers-reduced-motion:reduce)"), ancho = window.matchMedia("(orientation:landscape) and (min-width:700px)"), vids = [];
  function activa() { return !quieto.matches && !document.hidden && E.actual() === "inicio" && menu.hidden; }
  function mueve() {
    vids.forEach(function (v) {
      if (!v.ve || !activa()) { if (v.el) v.el.pause(); return; }
      var f = v.n + (ancho.matches ? "-ancha" : "");
      if (v.f !== f) carga(v, f); else if (v.el) toca(v);
    });
  }
  function toca(v) { var p = v.el.play(); if (p && p.catch) p.catch(function () { /* ahorro de batería: queda la foto */ }); }
  function carga(v, f) {
    v.f = f;
    if (v.el) { URL.revokeObjectURL(v.el.src); v.el.remove(); v.el = null; }
    fetch(IMG + f + ".mp4").then(function (r) { if (!r.ok) throw r.status; return r.blob(); }).then(function (b) {
      if (v.f !== f) return;
      var e = document.createElement("video");
      e.muted = true; e.loop = true; e.playsInline = true; e.setAttribute("muted", ""); e.setAttribute("playsinline", ""); e.setAttribute("aria-hidden", "true"); e.tabIndex = -1; e.disablePictureInPicture = true;
      e.addEventListener("playing", function () { e.classList.add("on"); });
      e.src = URL.createObjectURL(b.type === "video/mp4" ? b : new Blob([b], { type: "video/mp4" }));
      v.el = e; v.pic.appendChild(e); mueve();
    }).catch(function () { /* sin conexión: queda la foto */ });
  }
  if (window.IntersectionObserver) {
    [["portada", 0], ["colibri", 1]].forEach(function (x) {
      var v = { n: x[0], pic: $$(".n-sl picture", ini)[x[1]], ve: false, f: "" };
      vids.push(v);
      // Tras cargar la página: sin la hoja de estilos las portadas se apilan y parecerían visibles las dos.
      var mira = function () { new IntersectionObserver(function (e) { v.ve = e[e.length - 1].isIntersecting; mueve(); }, { threshold: .25 }).observe(v.pic); };
      if (document.readyState === "complete") mira(); else window.addEventListener("load", mira);
    });
    document.addEventListener("ecmo:pantalla", function () { setTimeout(mueve, 50); });
    document.addEventListener("visibilitychange", mueve);
    window.addEventListener("online", function () { vids.forEach(function (v) { if (!v.el) v.f = ""; }); mueve(); });
    new MutationObserver(mueve).observe(menu, { attributes: true, attributeFilter: ["hidden"] });
    [quieto, ancho].forEach(function (x) { if (x.addEventListener) x.addEventListener("change", mueve); });
  }

  // ---------- barra según la pantalla y el desplazamiento ----------
  var TIT = { ronda: "Ronda", calc: "Calculadoras", vv: "ECMO VV", va: "ECMO VA", anticoag: "Anticoagulación", complicaciones: "Complicaciones", escalas: "Escalas", checklists: "Maletas", perlas: "Perlas", datos: "Supervivencia", fuentes: "Fuentes", informes: "Informes", acerca: "Acerca de", buscar: "Buscar", ajustes: "Ajustes", indicaciones: "¿Cumple?" };
  // La cabecera con foto va dentro de lo que se desplaza: sube con el dedo y la barra toma el título cuando ha pasado.
  function enFlujo() {
    $$(".screen,#screen-informes>.pane").forEach(function (s) {
      var c = $$(".content", s).filter(function (x) { return x.parentNode === s; })[0], a = s.firstElementChild;
      if (!c || !a || !a.classList.contains("appbar") || s.id === "screen-buscar" || s.id === "screen-inicio") return;
      if (!a.classList.contains("hdr")) a.classList.add("hdr", "n-corta");
      c.classList.add("n-flujo");
      var v = [];
      while (s.firstElementChild !== c) { v.push(s.firstElementChild); s.removeChild(s.firstElementChild); }
      v.reverse().forEach(function (x) { c.insertBefore(x, c.firstChild); });
    });
    ["vv", "va"].forEach(function (m) {
      var h = $("#screen-" + m + " .hdr");
      h.classList.add("n-guia");
      h.insertAdjacentHTML("afterbegin", '<div class="n-cub">' + DIB.soporte(m, { mudo: 1 }) + '</div>');
      h.insertAdjacentHTML("afterend", leyenda(m));
    });
  }
  var plegado = false;
  function pliega(si) { plegado = si; app.classList.toggle("n-pleg", si); }
  function desplaza(n) { var s = document.getElementById("screen-" + n); return n === "inicio" ? ini : $(".pane.on .content", s) || $(".content", s); }
  function barra() {
    var n = E.actual(), home = n === "inicio", scr = document.getElementById("screen-" + n), c = desplaza(n);
    var hdr = $(".hdr", scr), y = c ? c.scrollTop : 0;
    var si = home ? y > $(".n-hero", ini).offsetHeight - 90 : y > (hdr ? hdr.offsetHeight - 96 : 30);
    if (si !== plegado) pliega(si);
    bar.toggleAttribute("data-int", !home);
    bar.classList.toggle("sol", si || (!home && !hdr));
    $("#n-tit").textContent = home || !si ? "ECMO Hub" : n === "ronda" ? "Ronda " + E.modoRonda().toUpperCase() : TIT[n] || "ECMO Hub";
    var m = $('meta[name="theme-color"]'), t = document.documentElement.getAttribute("data-theme");
    if (m) m.setAttribute("content", t === "noche" ? "#000000" : (home || hdr) && !si ? "#1A262E" : t === "oscuro" ? "#12181B" : "#EDEFF0");
  }
  app.addEventListener("scroll", function (e) {
    var c = e.target;
    if (c === ini || (c.classList && c.classList.contains("content") && c.closest(".screen.on"))) barra();
  }, true);
  document.addEventListener("ecmo:pantalla", function (e) {
    var n = e.detail;
    document.documentElement.classList.remove("n-splash");
    menu.hidden = true; cartel.hidden = true;
    ponHep(n);
    barra(); mueveDibujos();
    $$(".screen").forEach(function (s) { s.inert = s.id !== "screen-" + n; });
    $$("button", dock).forEach(function (b) { var on = b.dataset.n === n; b.classList.toggle("on", on); if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    if (n === "inicio") { refrescaInicio(); controles(); }
    if (n === "indicaciones") pintaInd();
  });
  document.addEventListener("ecmo:ajustes", barra);
  // En la pantalla de Perlas, la misma carta en galería (la lista y los filtros son de app.js).
  function galeria() {
    var h = $("#perlas-host"), l = $(".plist", h);
    if (!l) return;
    var ids = $$("[data-perla]", l).map(function (b) { return b.dataset.perla; });
    l.className = "n-gal";
    l.innerHTML = E.perlas().filter(function (p) { return ids.indexOf(p.id) > -1; }).map(carta).join("");
  }
  new MutationObserver(galeria).observe($("#perlas-host"), { childList: true });
  galeria();
  document.addEventListener("ecmo:perlas", function () { refrescaPerlas(); if (!menu.hidden && !q.value) pintaMenu(); });
  document.addEventListener("click", function (e) { if (e.target.closest("[data-fav],[data-fav-del]")) setTimeout(refrescaFavs, 0); });
  // con el teclado del móvil abierto, los accesos de abajo estorban
  document.addEventListener("focusin", function (e) { document.documentElement.classList.toggle("n-teclado", e.target.matches('input[type="search"],input[type="text"],input[type="number"]')); });
  document.addEventListener("focusout", function () { document.documentElement.classList.remove("n-teclado"); });

  // ---------- ¿Cumple indicaciones mi paciente? ----------
  var MODO = "vv";
  var VA, CP, RX, VV, INEST, NIN, abiertas = {};
  function vacia() {
    // null es «sin contestar», que no es lo mismo que «no»
    RX = null; INEST = null; NIN = {}; VV = { antes: {}, rel: {} }; abiertas = {};
    VA = { scai: "", intermacs: 0, ic: null, perf: null, vol: null, farm: null, abs: {}, rel: {} };
    CP = { edad: "", lugar: "", pres: null, ritmo: "", rosc15: null, ex: {} };
  }
  vacia();
  var cuenta = function (o) { return Object.keys(o).filter(function (k) { return o[k]; }).length; };
  var scr = document.getElementById("screen-indicaciones");
  scr.innerHTML = '<div class="appbar hdr m-ind"><div class="hhead"><div class="htxt"><h1 class="title">¿Cumple indicaciones mi paciente?</h1><div class="hsub">Completa los pasos y mira el resultado</div></div></div></div>' +
    '<div class="n-modos" role="group" aria-label="Qué está fallando">' + ORG.map(function (o) { return '<button type="button" data-modo="' + o[0] + '" aria-pressed="false">' + D[o[1]].replace(/#fff/g, "currentColor") + o[2] + '</button>'; }).join("") + '</div><div class="content"><div id="n-ind"></div></div>';
  var host = $("#n-ind"), LISTO = "";

  function tesela(k) {
    var c = E.campo(k) || { label: k };
    return '<button type="button" class="vt empty" data-edit="' + k + '" data-it="' + k + '"><span class="l"><span>' + c.label + '</span></span><span class="v"><span data-val="' + k + '">—</span><span class="u" data-unit="' + k + '"></span></span></button>';
  }
  function teselas(ks) { return '<div class="vgrid">' + ks.map(tesela).join("") + '</div>'; }
  function seg(id, ops, lab, it) {
    return '<div class="n-it"' + (it === false ? "" : ' data-it="' + id + '"') + '>' + (lab ? '<span class="n-lab" id="l-' + id + '">' + lab + '</span>' : "") + '<div class="n-seg" role="group"' + (lab ? ' aria-labelledby="l-' + id + '"' : "") + '>' + botones(id, ops) + '</div></div>';
  }
  function botones(id, ops) { return ops.map(function (o) { return '<button type="button" data-seg="' + id + '" data-v="' + o[0] + '" aria-pressed="false">' + o[1] + '</button>'; }).join(""); }
  var SN = [["1", "Sí"], ["0", "No"]];
  function chk(id, t, s) { return '<button type="button" class="n-chk" data-chk="' + id + '" aria-pressed="false"><i>' + ic("ok") + '</i><span>' + t + (s ? '<small>' + s + '</small>' : "") + '</span></button>'; }
  // «nin»: la lista hay que contestarla, aunque sea con «Ninguna de estas».
  function chks(pre, l, color, nin) {
    return '<div class="n-chks' + (nin ? ' n-it" data-it="' + pre : "") + '"' + (color ? ' style="--mc:' + color + '"' : "") + '>' + (nin ? '<button type="button" class="n-chk nin" data-nin="' + pre + '" aria-pressed="false"><i>' + ic("ok") + '</i><span>Ninguna de estas</span></button>' : "") + l.map(function (x, i) { return chk(pre + "." + i, x[0], x[1]); }).join("") + '</div>';
  }
  function etapa(n, t, p, h) { return '<section class="n-blo" data-paso="' + n + '"><h2><i class="nu">' + n + '</i><span>' + t + '</span><em class="n-est"></em></h2>' + (p ? '<p>' + p + '</p>' : "") + h + '</section>'; }
  function opc(t, h) { return '<details class="n-blo n-opc"><summary><span>' + t + '</span><em class="n-est">Opcional</em>' + ic("abajo") + '</summary>' + h + '</details>'; }
  var FIN = '<section class="n-fin" id="n-fin"><div class="pg" aria-hidden="true"><i></i></div><b id="n-fin-t" role="status"></b><p id="n-fin-p"></p><button type="button" class="n-pill b" data-fin></button><button type="button" class="n-pill o" data-fin="ya">Ver el resultado con lo que tengo</button></section>';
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
  function cond(k, t, s) { return '<div class="n-cond" data-it="' + k + '">' + IL[k] + '<b>' + t + '</b><small>' + s + '</small><div class="n-seg" role="group" aria-label="' + t + '">' + botones("va." + k, SN) + '</div></div>'; }

  var RELOJ = '<svg class="n-tie" viewBox="0 0 340 108" role="img" aria-label="Minuto 0, parada presenciada. De 10 a 15 minutos de RCP avanzada sin pulso, activar el equipo ECMO. Canulación idealmente en los primeros 30 minutos."><path d="M14 46H326" stroke="var(--surface-3)" stroke-width="14" stroke-linecap="round"/><path d="M114 46H165" stroke="#DFA43A" stroke-width="14"/><path d="M165 46H318" stroke="var(--crit-dot)" stroke-width="14"/><g fill="var(--surface)" stroke="var(--ink)" stroke-width="4"><circle cx="16" cy="46" r="9"/><circle cx="114" cy="46" r="9"/><circle cx="165" cy="46" r="9"/><circle cx="318" cy="46" r="9"/></g><text class="b" x="8" y="24">0</text><text class="b" x="139" y="24" text-anchor="middle">10–15 min</text><text class="b" x="332" y="24" text-anchor="end">30 min</text><text x="8" y="80">Parada</text><text x="8" y="97">presenciada</text><text x="139" y="80" text-anchor="middle">Sin pulso:</text><text x="139" y="97" text-anchor="middle">avisar al equipo</text><text x="332" y="80" text-anchor="end">Canulado,</text><text x="332" y="97" text-anchor="end">idealmente</text></svg>';
  var VACIAR = ["Vaciar los datos", "data-vaciar-ind"];
  var CUERPO = {
    vv: function () {
      return etapa(1, "Oxigenación", "Toca cada casilla y escribe el valor.", PF + teselas(["k-pao2", "k-fio2", "k-ph", "k-paco2"])) +
        etapa(2, "Respirador y paciente", "", teselas(["k-pplat", "k-peep", "k-comp", "k-vm", "k-edad"])) +
        etapa(3, "Radiografía de tórax", "Toca los cuadrantes con infiltrado, o marca que no hay.", '<div class="n-it" data-it="rx">' + RXS + '<div style="margin-top:12px">' + seg("rx0", [["0", "Sin infiltrados"]], "", false) + '</div></div>') +
        opc("Datos para las demás guías", '<p>EOLIA y ECMOnet piden además estos. No cambian el resultado del protocolo.</p>' + teselas(["k-pmedia", "k-fr"]) + seg("dur", [["lt3", "< 3 h"], ["3a6", "3–6 h"], ["gt6", "> 6 h"]], "Tiempo en esta situación") + seg("sitio", [["centro", "Ya en centro ECMO"], ["espera", "Esperando traslado"]], "Dónde está") + seg("inest", SN, "Inestabilidad hemodinámica")) +
        opc("Antes de decidir", '<p>Cumplir un criterio no es una indicación por sí sola: los estudios exigen fallo potencialmente reversible y tratamiento óptimo.</p>' + chks("vvantes", ANTES, "var(--good)")) +
        opc("Contraindicaciones relativas", '<p>En VV no hay absolutas: se valora el riesgo y el beneficio de cada caso.</p>' + chks("vvrel", VVREL, "var(--warn-dot)")) +
        FIN + pies([VACIAR]);
    },
    va: function () {
      return etapa(1, "¿Es un shock refractario?", "Contesta las cuatro. Tienen que ser todas «sí».", '<div class="n-conds">' + cond("ic", "Gasto bajo", "IC < 2,2 L/min/m²") + cond("perf", "Hipotensión o hipoperfusión", "Diuresis < 0,5, frialdad, alteración mental o lactato > 2") + cond("vol", "Volemia optimizada", "Y persiste") + cond("farm", "Fármacos a dosis altas", "NA > 0,5 · adrenalina > 0,1 · dobutamina o dopamina > 10 · milrinona > 0,5 µg/kg/min") + '</div>') +
        etapa(2, "Gravedad", "El protocolo pide SCAI D–E o INTERMACS 1–2. Basta con una de las dos.", '<div class="n-it" data-it="perfil"><span class="n-lab">Etapa SCAI</span><div class="n-scai" role="group" aria-label="Etapa SCAI">' + SCAI.map(function (s) { return '<button type="button" data-seg="scai" data-v="' + s[0] + '" aria-pressed="false" aria-label="SCAI ' + s[0] + ", " + s[1] + '" style="--h:' + s[3] + ";--c:" + s[4] + (s[5] ? ";--t:" + s[5] : "") + '">' + s[0] + '</button>'; }).join("") + '</div><p class="n-exp" id="n-scai-x"></p>' +
          seg("intermacs", INTM.map(function (x) { return [x[0], x[1]]; }), "Perfil INTERMACS", false) + '<p class="n-exp" id="n-intm-x"></p></div>') +
        etapa(3, "Contraindicaciones absolutas", "Una sola basta para no iniciar.", chks("vaabs", VAABS, "var(--crit-dot)", true)) +
        opc("Contraindicaciones relativas", chks("varel", VAREL, "var(--warn-dot)")) +
        opc("Causas recogidas en el protocolo", '<div class="tags" style="margin:14px 0 0">' + ["IAM", "Tormenta arrítmica refractaria", "Miocarditis aguda o fulminante", "Takotsubo", "Miocardiopatía periparto", "Miocardiopatía previa descompensada", "Postcardiotomía", "Disfunción primaria del injerto", "TEP", "HTP"].map(function (x) { return "<span>" + x + "</span>"; }).join("") + '</div>') +
        FIN + pies([VACIAR]);
    },
    ecpr: function () {
      return '<section class="n-blo"><h2>El reloj de la parada</h2>' + RELOJ + '</section>' +
        etapa(1, "Criterios", "Responde a las cinco preguntas.", seg("edad", [["65", "≤ 65"], ["69", "66–69"], ["70", "≥ 70"]], "Edad (años)") + seg("pres", SN, "¿Parada presenciada?") + seg("lugar", [["intra", "En el hospital"], ["extra", "Fuera del hospital"]], "¿Dónde ha sido?") +
          seg("ritmo", [["fv", "FV o TV"], ["tep", "TEP"], ["otro", "Otro ritmo"], ["asistolia", "Asistolia"]], "Ritmo inicial o causa") + seg("rosc15", [["1", "Sí"], ["0", "Todavía no"]], "¿15 min de RCP sin recuperar el pulso?")) +
        etapa(2, "Exclusiones", "Marca las que tenga.", chks("cpex", CPEX, "var(--crit-dot)", true)) + FIN +
        '<p class="note amber">El protocolo no se pone de acuerdo: las indicaciones piden parada intrahospitalaria y ≤ 65 años, pero el «paciente ideal» (PRAGUE-OHCA) admite la extrahospitalaria y < 70. No dice cuál manda.</p>' + pies([VACIAR]);
    }
  };
  var ANTES = [["Causa potencialmente reversible"], ["Tratamiento optimizado", "Ventilación protectora, prono y bloqueo neuromuscular"]];
  var VVREL = [["Hemorragia del SNC reciente o no controlada"], ["Enfermedad maligna terminal o lesión grave del SNC no recuperable"], ["Inmunodepresión", "Neutrófilos < 400/mm³"], ["Edad", "Sin corte fijo: a más edad, más mortalidad"], ["VM > 7 días con parámetros agresivos", "FiO₂ > 90 % con meseta > 30"]];
  var VAABS = [["Enfermedad terminal", "Neoplasia, lesión irreversible del SNC, cirrosis Child B–C, ERC 5 o diálisis, EPOC terminal"], ["Parada en asistolia o no presenciada"], ["Disección aórtica tipo A no reparada"], ["Deseo del paciente"]];
  var VAREL = [["Insuficiencia aórtica grave"], ["Acceso vascular limitado"], ["Sangrado o coagulopatía"], ["Edad"], ["IMC > 45"], ["Shock séptico sin disfunción del VI"]];
  var CPEX = [["Deseo previo de no RCP"], ["No-flujo > 10 min"], ["Enfermedad terminal", "Supervivencia esperada < 1 año"], ["Vasculopatía periférica grave"], ["Deterioro cognitivo moderado o grave"], ["Enfermedad crónica avanzada", "EPOC o neumopatía grave, diálisis, cirrosis"]];
  function marcadas(l, g) { return l.filter(function (x, i) { return g[i]; }).map(function (x) { return x[0]; }); }

  // ---- lo que hay que contestar en cada soporte: [clave, nombre, contestado]
  function dato(k) { var o = $('[data-val="' + k + '"]', host); return !!o && o.textContent !== "—"; }
  function lista(ks) { return ks.map(function (k) { return [k, E.campo(k).label, dato(k)]; }); }
  var NEC = {
    vv: function () { return lista(["k-pao2", "k-fio2", "k-ph", "k-paco2", "k-pplat", "k-peep", "k-comp", "k-vm", "k-edad"]).concat([["rx", "Radiografía", RX !== null]]); },
    va: function () {
      return [["ic", "Gasto bajo", VA.ic !== null], ["perf", "Hipoperfusión", VA.perf !== null], ["vol", "Volemia", VA.vol !== null], ["farm", "Fármacos", VA.farm !== null],
        ["perfil", "SCAI o INTERMACS", indVA().perfil || !!(VA.scai && VA.intermacs)], ["vaabs", "Contraindicaciones absolutas", !!NIN.vaabs || cuenta(VA.abs) > 0]];
    },
    ecpr: function () { return [["edad", "Edad", !!CP.edad], ["pres", "Parada presenciada", CP.pres !== null], ["lugar", "Dónde ha sido", !!CP.lugar], ["ritmo", "Ritmo o causa", !!CP.ritmo], ["rosc15", "15 min de RCP", CP.rosc15 !== null], ["cpex", "Exclusiones", !!NIN.cpex || cuenta(CP.ex) > 0]]; }
  };
  function nMarc(k, g) { return cuenta(g) || (NIN[k] ? 0 : null); }
  function indVA() { return R.indicacionVA({ ic: VA.ic, perf: VA.perf, vol: VA.vol, farm: VA.farm, scai: VA.scai, intermacs: VA.intermacs, abs: nMarc("vaabs", VA.abs), rel: cuenta(VA.rel) }); }
  function indCP() { return R.indicacionECPR({ edad: CP.edad, lugar: CP.lugar, pres: CP.pres, ritmo: CP.ritmo, rosc15: CP.rosc15, ex: nMarc("cpex", CP.ex) }); }

  // «APSS ≥ 3» no cuenta por sí solo: 3 es el mínimo de la escala y lo tiene cualquier paciente.
  function soloAPSS(g) { var t = g.l.filter(function (x) { return x.e === true; }); return g.v === "qz" && t.length === 1 && t[0].t.indexOf("APSS ≥ 3") === 0; }
  // Sin dato no es «no cumple»: si la fuente no llega a un resultado y le faltan valores, se dice.
  function estado(g) { var v = soloAPSS(g) ? "no" : g.v; return v === "no" && g.l.some(function (x) { return x.e === null; }) ? "fd" : v; }
  function chub() { return E.criterios().grupos.filter(function (g) { return g.n === "CHUB"; })[0]; }
  function verdicto() { return MODO === "vv" ? estado(chub()) : MODO === "va" ? indVA().v : indCP().v; }

  // ---- progreso: qué falta, paso a paso
  function pintaFalta() {
    var l = NEC[MODO](), f = l.filter(function (x) { return !x[2]; }), v = verdicto(), hay = f.length < l.length;
    $$(".falta", host).forEach(function (e) { e.classList.remove("falta"); });
    f.forEach(function (x) { $('[data-it="' + x[0] + '"]', host).classList.add("falta"); });
    $$("[data-paso]", host).forEach(function (s) {
      var n = $$(".falta", s).length, e = $("h2 .n-est", s);
      s.classList.toggle("hecho", !n); e.innerHTML = n ? (n === 1 ? "Falta 1" : "Faltan " + n) : ic("ok") + "Completo";
    });
    $(".pg i", host).style.width = (100 * (l.length - f.length) / l.length) + "%";
    $("#n-fin-t").textContent = !f.length ? "Todo contestado" : f.length === 1 ? "Falta 1 dato de " + l.length : "Faltan " + f.length + " datos de " + l.length;
    $("#n-fin-p").textContent = f.length ? f.map(function (x) { return x[1]; }).join(", ") + "." : "Ya puedes ver si cumple criterios.";
    $('[data-fin=""]', host).textContent = v === "fd" && f.length ? "Ir a lo que falta" : "Ver resultado";
    $('[data-fin="ya"]', host).hidden = !(v === "fd" && hay && f.length);
  }
  function aLoQueFalta() {
    var e = $(".falta", host);
    if (!e) return;
    e.scrollIntoView({ block: "center", behavior: "smooth" });
    e.classList.remove("n-ojo"); void e.offsetWidth; e.classList.add("n-ojo");
    (e.matches("button") ? e : $("button", e)).focus({ preventScroll: true });
  }

  // ---- el cartel con el resultado
  var ICV = { si: "ok", qz: "igual", no: "x", ex: "alto", fd: "duda" };
  app.insertAdjacentHTML("beforeend", '<div id="n-cartel" role="dialog" aria-modal="true" aria-labelledby="n-car-t" hidden></div>');
  var cartel = $("#n-cartel");
  function li(t, e, todos) {
    var mal = e === true && t.indexOf("Exclusión") === 0, k = mal || (todos && e === false) ? "x" : e === true ? "y" : e === false ? "n" : "u";
    return '<li class="' + (e || todos ? "on" : "off") + '"><span class="mk ' + k + '">' + (mal ? "!" : e === true ? "✓" : e === false ? (todos ? "✕" : "–") : "?") + '</span><span>' + t + '</span></li>';
  }
  var VT = { si: "Cumple", qz: "Considerar", no: "No cumple", ex: "Exclusión", fd: "Faltan datos" };
  function fuentes() {
    return E.criterios().grupos.slice().reverse().filter(function (g) { return g.n !== "CHUB"; }).map(function (g) {
      var s = estado(g), ab = !!abiertas[g.n];
      return '<div class="n-fu ' + s + '"><button type="button" data-fu="' + g.n + '" aria-expanded="' + ab + '"><i></i><span><b>' + g.n + '</b><small>' + g.sub + '</small></span><em>' + VT[s] + '</em>' + ic("abajo") + '</button>' + (ab ? '<ul class="crit-list">' + g.l.map(function (x) { return li(x.t, x.e); }).join("") + '</ul>' : "") + '</div>';
    }).join("");
  }
  function num(n, uno, varios) { return n === 1 ? "1 " + uno : n + " " + varios; }
  // Devuelve { v, t: titular, s: una frase, l: lista de criterios, x: más contenido, av: avisos, b: botones }
  var RES = {
    vv: function () {
      var c = E.criterios(), ch = chub(), v = estado(ch), av = [], nom = "ECMO venovenosa";
      var otras = c.grupos.filter(function (g) { return g !== ch && g.v === "si"; }).map(function (g) { return g.n; });
      if (v === "si" || v === "qz") {
        if (cuenta(VV.antes) < 2) av.push("Confirma que la causa es potencialmente reversible y que el tratamiento está optimizado.");
        if (cuenta(VV.rel)) av.push("Contraindicaciones relativas: " + marcadas(VVREL, VV.rel).join("; ") + ".");
      }
      if (v === "no" && soloAPSS(ch)) av.push("El APSS ≥ 3 no cuenta por sí solo: 3 es el mínimo de la escala.");
      return { v: v, t: v === "si" ? "Cumple criterios de " + nom : v === "qz" ? "Considerar " + nom : v === "ex" ? "Tiene un criterio de exclusión de " + nom : v === "no" ? "No cumple criterios de " + nom : "Faltan datos para saber si cumple",
        s: v === "si" ? "Mortalidad estimada > 80 %" : v === "qz" ? "Mortalidad estimada > 50 %" : v === "ex" ? "VM > 7 días con FiO₂ > 90 % y meseta > 30" : otras.length ? "Según el protocolo. Sí cumple " + otras.join(", ") + "." : v === "no" ? "Ningún criterio del protocolo lo indica" : "ECMO venovenosa",
        l: ch.l.map(function (x) { return li(x.t, x.e); }).join(""),
        x: '<div class="n-der">' + [["Murray", isFinite(c.murray) ? E.n2(c.murray) : "—"], ["APSS", isFinite(c.ap) ? c.ap + " / 9" : "—"], ["Índice de oxigenación", isFinite(c.io) ? E.n1(c.io) : "—"]].map(function (x) { return "<div><span>" + x[0] + "</span><b>" + x[1] + "</b></div>"; }).join("") + '</div><h3>Según otras guías</h3><div id="n-fuentes">' + fuentes() + '</div>',
        av: av, b: [["Abrir la guía de ECMO VV", 'data-n="vv"', "b"], ["Calcular el RESP", 'data-n="calc" data-tab-ir="resp"']] };
    },
    va: function () {
      var r = indVA(), v = r.v, nom = "ECMO venoarterial", av = [], ab = nMarc("vaabs", VA.abs);
      if (v === "si" && cuenta(VA.rel)) av.push("Contraindicaciones relativas: " + marcadas(VAREL, VA.rel).join("; ") + ".");
      if (v === "si") av.push("Calcula el SAVE al activar.");
      return { v: v, t: v === "si" ? "Cumple criterios de " + nom : v === "ex" ? "Contraindicación absoluta de " + nom : v === "no" ? "No cumple criterios de " + nom : "Faltan datos para saber si cumple",
        s: v === "si" ? "Shock refractario con perfil indicado" : v === "ex" ? marcadas(VAABS, VA.abs).join("; ") : v === "no" ? "No cumple: " + r.no.join(", ") : nom,
        l: li("Gasto bajo: IC < 2,2 L/min/m²", VA.ic, true) + li("Hipotensión o hipoperfusión", VA.perf, true) + li("Volemia optimizada", VA.vol, true) + li("Fármacos a dosis altas", VA.farm, true) +
          li("SCAI D–E o INTERMACS 1–2" + (VA.scai || VA.intermacs ? " (" + [VA.scai && "SCAI " + VA.scai, VA.intermacs && "INTERMACS " + (VA.intermacs === 4 ? "4–7" : VA.intermacs)].filter(Boolean).join(", ") + ")" : ""), r.perfil ? true : VA.scai && VA.intermacs ? false : null, true) + li("Sin contraindicaciones absolutas", ab === null ? null : !ab, true),
        x: "", av: av, b: [["Abrir la guía de ECMO VA", 'data-n="va"', "b"], ["Calcular el SAVE", 'data-n="calc" data-tab-ir="save"']] };
    },
    ecpr: function () {
      var r = indCP(), v = r.v, n = nMarc("cpex", CP.ex), por = [];
      if (CP.pres === false) por.push("Parada no presenciada");
      if (CP.ritmo === "asistolia") por.push("Asistolia inicial");
      por = por.concat(marcadas(CPEX, CP.ex));
      return { v: v, t: v === "si" ? "Cumple criterios de ECPR" : v === "ex" ? "Excluido de ECPR" : v === "qz" ? "Encaja solo en el paciente ideal de ECPR" : v === "no" ? "No cumple criterios de ECPR" : "Faltan datos para saber si cumple",
        s: v === "si" ? "Activa al equipo. La RCP sigue según las guías mientras se canula." : v === "ex" ? por.join("; ") : v === "qz" ? "Cumple PRAGUE-OHCA, no las indicaciones (≤ 65 años e intrahospitalaria)" : v === "no" ? "No cumple: " + r.no.join(", ") : "ECPR",
        l: li(CP.edad === "69" ? "66–69 años: solo en el paciente ideal" : "≤ 65 años", CP.edad ? CP.edad !== "70" : null, true) + li("Parada presenciada", CP.pres, true) + li(CP.lugar === "extra" ? "Fuera del hospital: solo en el paciente ideal" : "En el hospital", CP.lugar ? true : null, true) +
          li("FV, TV o TEP", CP.ritmo ? CP.ritmo === "fv" || CP.ritmo === "tep" : null, true) + li("15 min de RCP sin recuperar el pulso", CP.rosc15, true) + li("Sin exclusiones", n === null ? null : !n, true),
        x: "", av: [], b: [["Abrir la guía de ECPR", 'data-n="va" data-sec="ECPR"', "b"]] };
    }
  };
  function abreCartel() {
    var r = RES[MODO](), f = NEC[MODO]().filter(function (x) { return !x[2]; }).map(function (x) { return x[1]; });
    if (f.length) r.av.push((r.v === "fd" ? "Falta por contestar: " : "Sin contestar, y podría cambiar el resultado: ") + f.join(", ") + ".");
    cartel.className = r.v;
    cartel.innerHTML = '<div class="cab"><button type="button" class="n-cuad" data-cierra-cartel aria-label="Cerrar el resultado">' + ic("x") + '</button><i class="sello">' + ic(ICV[r.v]) + '</i><h2 id="n-car-t">' + r.t + '</h2><p>' + r.s + '</p></div>' +
      '<div class="cue">' + r.av.map(function (x) { return '<p class="note amber">' + x + '</p>'; }).join("") + '<h3>Criterios del protocolo</h3><ul class="crit-list">' + r.l + '</ul>' + r.x +
      '<p class="nota">Ayuda a la decisión. No sustituye al protocolo ni al equipo de ECMO.</p>' + pies(r.b.concat([["Cambiar los datos", "data-cierra-cartel"]])) + '</div>';
    cartel.hidden = false; cartel.scrollTop = 0;
    E.capaAbierta("cartel", cierraCartel); E.vibrar();
  }
  function cierraCartel() { if (cartel.hidden) return; cartel.hidden = true; E.capaCerrada("cartel"); }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !cartel.hidden) cierraCartel(); });

  function pintaVV() {
    var c = E.criterios();
    if (!c || !c.grupos || LISTO !== "vv") return;
    var ok = isFinite(c.pf), a = ok ? (Math.min(400, c.pf) / 400) * 180 - 90 : -90;
    $("#n-aguja").style.transform = "rotate(" + a + "deg)"; $("#n-aguja").style.opacity = ok ? 1 : .25;
    $("#n-pf-v").textContent = ok ? E.n0(c.pf) : "—";
    pintaFalta();
  }
  function pintaVA() {
    var s = SCAI.filter(function (x) { return x[0] === VA.scai; })[0], i = INTM.filter(function (x) { return +x[0] === VA.intermacs; })[0];
    $("#n-scai-x").innerHTML = s ? "<b>" + s[0] + ", " + s[1].toLowerCase() + ".</b> " + esc(s[2]) : "Toca una etapa para ver qué la define.";
    $("#n-intm-x").innerHTML = i ? "<b>INTERMACS " + i[1] + ".</b> " + i[2] : "Toca un perfil para ver qué lo define.";
    pintaFalta();
  }
  function sn(x) { return x === null ? "" : x ? "1" : "0"; }
  var VAL = {
    scai: function () { return VA.scai; }, intermacs: function () { return VA.intermacs ? String(VA.intermacs) : ""; },
    edad: function () { return CP.edad; }, lugar: function () { return CP.lugar; }, ritmo: function () { return CP.ritmo; },
    pres: function () { return sn(CP.pres); }, rosc15: function () { return sn(CP.rosc15); }, inest: function () { return sn(INEST); },
    dur: function () { return $("#k-dur").value; }, sitio: function () { return $("#k-sitio").value; }, rx0: function () { return RX && !RX.some(Boolean) ? "0" : ""; }
  };
  function valor(id) { return id.indexOf("va.") === 0 ? sn(VA[id.slice(3)]) : VAL[id](); }
  var GRUPO = { vvantes: function () { return VV.antes; }, vvrel: function () { return VV.rel; }, vaabs: function () { return VA.abs; }, varel: function () { return VA.rel; }, cpex: function () { return CP.ex; } };
  function pintaMarcas() {
    $$("[data-modo]", scr).forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.modo === MODO)); });
    $$("[data-seg]", host).forEach(function (b) { b.setAttribute("aria-pressed", String(valor(b.dataset.seg) === b.dataset.v)); });
    $$("[data-chk]", host).forEach(function (b) { var p = b.dataset.chk.split("."); b.setAttribute("aria-pressed", String(!!GRUPO[p[0]]()[p[1]])); });
    $$("[data-nin]", host).forEach(function (b) { b.setAttribute("aria-pressed", String(!!NIN[b.dataset.nin])); });
    $$("[data-rx]", host).forEach(function (b) { var on = !!(RX && RX[+b.dataset.rx]); b.setAttribute("aria-pressed", String(on)); $('[data-inf="' + b.dataset.rx + '"]', host).classList.toggle("on", on); });
    if (MODO === "vv") pintaVV(); else if (MODO === "va") pintaVA(); else pintaFalta();
  }
  function pintaInd() {
    if (LISTO !== MODO) { LISTO = MODO; host.innerHTML = CUERPO[MODO](); host.parentNode.scrollTop = 0; E.refrescar(); }
    pintaMarcas(); barra();
  }
  function poner(id, v) { var s = document.getElementById(id); s.value = v; if (v === "") s.selectedIndex = -1; s.dispatchEvent(new Event("change", { bubbles: true })); }
  function pulsa(e) {
    var b = e.target.closest("button");
    if (!b) return;
    var d = b.dataset;
    if (d.modo) { MODO = d.modo; pintaInd(); E.vibrar(); return; }
    if (d.fu) { abiertas[d.fu] = !abiertas[d.fu]; $("#n-fuentes").innerHTML = fuentes(); $('[data-fu="' + d.fu + '"]', cartel).focus({ preventScroll: true }); return; }
    if (d.cierraCartel !== undefined) { cierraCartel(); return; }
    if (d.fin !== undefined) { if (d.fin === "" && verdicto() === "fd") aLoQueFalta(); else abreCartel(); return; }
    if (d.vaciarInd !== undefined) { vacia(); E.vaciarCriterios(); host.parentNode.scrollTop = 0; pintaMarcas(); return; }
    if (d.rx !== undefined) { RX = RX || [false, false, false, false]; RX[+d.rx] = !RX[+d.rx]; if (!RX.some(Boolean)) RX = null; poner("k-rx", RX ? String(RX.filter(Boolean).length) : ""); }
    else if (d.seg) {
      var v = valor(d.seg) === d.v ? "" : d.v, tri = v === "" ? null : v === "1"; // volver a tocar lo elegido lo quita
      if (d.seg === "rx0") { RX = v === "" ? null : [false, false, false, false]; poner("k-rx", v); }
      else if (d.seg === "dur" || d.seg === "sitio") poner("k-" + d.seg, v);
      else if (d.seg === "inest") { INEST = tri; var k = $("#k-inest"); k.checked = !!tri; k.dispatchEvent(new Event("change", { bubbles: true })); }
      else if (d.seg.indexOf("va.") === 0) VA[d.seg.slice(3)] = tri;
      else if (d.seg === "scai") VA.scai = v;
      else if (d.seg === "intermacs") VA.intermacs = +v;
      else if (d.seg === "pres" || d.seg === "rosc15") CP[d.seg] = tri;
      else CP[d.seg] = v;
    } else if (d.nin) {
      NIN[d.nin] = !NIN[d.nin];
      var t = GRUPO[d.nin](); Object.keys(t).forEach(function (x) { delete t[x]; });
    } else if (d.chk) {
      var p = d.chk.split("."), g = GRUPO[p[0]](); g[p[1]] = !g[p[1]]; NIN[p[0]] = false;
    } else return;
    E.vibrar(); pintaMarcas();
  }
  scr.addEventListener("click", pulsa); cartel.addEventListener("click", pulsa);
  document.addEventListener("ecmo:criterios", function () { if (MODO === "vv") pintaVV(); });
  document.addEventListener("ecmo:indicacion", function (e) { MODO = e.detail; pintaInd(); });

  // ---------- ronda diaria ----------
  // Los mismos campos y avisos: cambia cómo se recorren. Un grupo cada vez, con su progreso, en vez de acordeones.
  var GR = [["pac", "Paciente"], ["cir", "Circuito"], ["hem", "Hemod."], ["gas", "Gases"], ["lab", "Analítica"], ["ven", "Ventil."]];
  var ron = $("#screen-ronda"), anillo = '<svg class="an" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20" pathLength="100"/><circle class="p" cx="22" cy="22" r="20" pathLength="100"/></svg>';
  function grupo(g) { return $('.fieldset[data-group="' + g + '"]', ron); }
  function montaRonda() {
    var c = $(".content", ron), pri = grupo("pac");
    var nav = document.createElement("nav");
    nav.className = "n-pasos"; nav.setAttribute("aria-label", "Apartados de la ronda");
    nav.innerHTML = GR.map(function (g) {
      return '<button type="button" data-gr="' + g[0] + '"><span class="ci">' + anillo + $(".gi", grupo(g[0])).innerHTML + '</span><span>' + g[1] + '</span></button>';
    }).join("");
    c.insertBefore(nav, pri);
    GR.forEach(function (g, i) {
      var f = grupo(g[0]), h = $(".fs-head", f), sig = GR[i + 1];
      // El título deja de ser un botón: aquí no se pliega nada.
      var t = document.createElement("div");
      t.className = "fs-head"; t.innerHTML = h.innerHTML; h.parentNode.replaceChild(t, h);
      $(".lbl", t).setAttribute("role", "heading"); $(".lbl", t).setAttribute("aria-level", "2");
      $(".fs-body", f).insertAdjacentHTML("beforeend", '<button type="button" class="n-pill b n-sig" ' + (sig ? 'data-gr="' + sig[0] + '">Seguir con ' + $(".lbl", grupo(sig[0])).textContent.trim().toLowerCase() : 'data-avisos>Ver qué revisar hoy') + '</button>');
    });
    // El circuito, dibujado, con sus valores encima. Tocar uno abre la misma hoja que su casilla.
    var v = function (k, t, cl) { return '<button type="button" class="' + cl + '" data-esp="' + k + '"><small>' + t + '</small><b data-val="' + k + '">—</b></button>'; };
    $(".fs-body", grupo("cir")).insertAdjacentHTML("afterbegin", '<div class="n-circ">' + DIB.circuito() + v("p1", "P1", "a") + v("rpm", "rpm", "b") + v("flujo", "Flujo", "c") + v("p2", "P2", "d") + v("sweep", "Gas", "e") + '<span class="f" data-esp="dpm"><small>ΔP</small><b>—</b></span>' + v("p3m", "P3", "g") + '</div>');
    var ej = $("#r-ejemplo");
    ej.innerHTML = '<span>Toca un valor para escribirlo. Los avisos aparecen según rellenas.</span><button type="button" class="n-pill o" data-ejemplo>Ver un ejemplo</button>';
    abreGrupo("cir");
  }
  function abreGrupo(g, mueve) {
    $$(".fieldset", ron).forEach(function (f) { f.classList.toggle("open", f.dataset.group === g); });
    $$(".n-pasos button", ron).forEach(function (b) { if (b.dataset.gr === g) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
    if (!mueve) return;
    // Midiendo el grupo: la barra de pasos es fija y su posición cambia al desplazar.
    var c = $(".content", ron), nav = $(".n-pasos", ron), z = E.escala(c), y = (grupo(g).getBoundingClientRect().top - c.getBoundingClientRect().top - bar.offsetHeight - bar.offsetTop) / z + c.scrollTop - nav.offsetHeight - 8;
    if (c.scrollTop > y) c.scrollTop = y;
    $(".lbl", grupo(g)).tabIndex = -1; $(".lbl", grupo(g)).focus({ preventScroll: true });
  }
  function pintaRonda() {
    var tot = 0, lle = 0;
    GR.forEach(function (g) {
      var f = grupo(g[0]), m = /(\d+) de (\d+)/.exec($(".fs-cnt", f).textContent) || [0, 0, 1], b = $('.n-pasos [data-gr="' + g[0] + '"]', ron);
      var cr = $(".fs-bdg .crit", f), wa = $(".fs-bdg .warn", f);
      tot += +m[2]; lle += +m[1];
      b.style.setProperty("--p", 100 * m[1] / m[2]);
      b.className = cr ? "crit" : wa ? "warn" : +m[1] ? "ok" : "";
      var nom = $(".lbl", f).textContent;
      b.setAttribute("aria-label", (nom.indexOf(g[1]) === 0 ? nom : g[1] + " " + nom) + ", " + m[1] + " de " + m[2] + " valores" + (cr ? ", " + cr.textContent + " críticos" : "") + (wa ? ", " + wa.textContent + " a vigilar" : ""));
    });
    $$("#r-sum .badge").forEach(function (x) { x.innerHTML = x.textContent.replace(/^(\d+) /, "<b>$1</b> "); });
    $("#r-sum").insertAdjacentHTML("afterbegin", '<span class="n-tot" style="--p:' + 100 * lle / tot + '" role="img" aria-label="' + lle + " de " + tot + ' valores rellenos">' + anillo + '<b>' + lle + '</b></span>');
    $$("[data-esp]", ron).forEach(function (e) {
      var t = e.dataset.esp === "dpm" ? $("#r-dpm") : $('.vt[data-edit="' + e.dataset.esp + '"]', ron);
      if (e.dataset.esp === "dpm") $("b", e).textContent = $("#r-dpm-v").textContent;
      e.classList.toggle("crit", t.classList.contains("crit")); e.classList.toggle("warn", t.classList.contains("warn"));
    });
    var nada = !$$("#r-derived .v").some(function (x) { return x.textContent !== "—"; });
    $("#r-derived").classList.toggle("n-nada2", nada);
  }
  ron.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.esp) $('.vt[data-edit="' + b.dataset.esp + '"]', ron).click();
    else if (b.dataset.gr) { abreGrupo(b.dataset.gr, true); E.vibrar(); }
    else if (b.dataset.avisos !== undefined) $("#r-go-avisos").click();
    else if (b.dataset.ejemplo !== undefined) $('#r-menu [data-act="ejemplo"]').click();
  });
  document.addEventListener("ecmo:ronda", pintaRonda);

  // ---------- guías y pantallas de consulta ----------
  // El texto es el de index.html (el mismo del diseño clásico). Aquí solo se cambia cómo se presenta.
  function titulo(s, t) { return $$("#screen-" + s + " h3.rh").filter(function (h) { return normal(h.textContent).indexOf(normal(t)) === 0; })[0]; }
  function tras(h, sel) { var n = h.nextElementSibling; while (n && !n.matches("h3.rh")) { if (n.matches(sel)) return n; n = n.nextElementSibling; } return null; }
  function puntos(t) { return t.split(" · ").map(function (x) { return "<li>" + x.charAt(0).toUpperCase() + x.slice(1) + "</li>"; }).join(""); }
  function caja(html, cl) { var d = document.createElement("div"); d.className = cl; d.innerHTML = html; return d; }
  // Tarjetas de canulación: el esquema grande y, debajo, su texto.
  function esquemas(h) {
    var def = tras(h, ".deflist"), host2 = caja("", "deflist n-esqs");
    def.parentNode.insertBefore(host2, def);
    $$(".dl-row", def).forEach(function (r) {
      var b = $("[data-esquema]", r);
      if (!b) return;
      r.classList.remove("hl");
      r.insertAdjacentHTML("afterbegin", '<button type="button" class="im" data-esquema="' + b.dataset.esquema + '" aria-label="Ampliar el esquema: ' + b.parentNode.firstChild.textContent.trim().toLowerCase() + '"><img src="img/' + b.dataset.esquema + '.svg" alt="" loading="lazy">' + ic("lupa") + '</button>');
      b.remove(); host2.appendChild(r);
    });
  }
  function perlaFila(id, t, d) { return '<button type="button" class="n-ira" data-perla="' + id + '"><span class="il">' + DIB.perla(id) + '</span><span><b>' + t + '</b><small>' + d + '</small></span>' + ic("der") + '</button>'; }
  var CAUSAS = ["iam", "tormenta", "miocarditis", "takotsubo", "periparto", "descompensacion", "postcardiotomia", "injerto", "ecpr", "tep", "htp"], OTRAS = ["pci", "septica", "toxicos", "anafilaxia", "hipotermia", "vd"];
  function montaGuias() {
    var h, n, x;
    // VV: indicaciones
    h = titulo("vv", "Indicaciones");
    x = tras(h, ".kgrid");
    x.parentNode.insertBefore(caja('<svg class="n-pf" viewBox="-6 -6 332 172" role="img" aria-label="PaO₂/FiO₂: por debajo de 80, indicación; por debajo de 150, considerar">' + arco(0, 80, "var(--crit-dot)") + arco(80, 150, "#DFA43A") + arco(150, 400, "var(--good-line)") + marca(80) + marca(150) + '<text class="num" x="160" y="118" text-anchor="middle">P/F</text><text x="160" y="146" text-anchor="middle" font-size="14.500">PaO₂ / FiO₂</text></svg>', "n-blo n-arco"), x);
    x = tras(h, "h4.rh4").nextElementSibling; x.classList.add("n-desl");
    x.tabIndex = 0; x.setAttribute("role", "group"); x.setAttribute("aria-label", "Criterios de los ensayos");
    esquemas(titulo("vv", "Configuración"));
    // VV: ventilación, con el respirador de la perla
    h = titulo("vv", "Ventilación"); n = caja("", "n-banda");
    h.classList.add("n-enb"); h.parentNode.insertBefore(n, h.nextSibling);
    n.innerHTML = '<div class="pix" id="n-vent"></div>';
    while (n.nextElementSibling && !n.nextElementSibling.matches("h3.rh")) n.appendChild(n.nextElementSibling);
    x = $(".note", n);
    x.outerHTML = '<div class="n-regla"><h4>Regla del 10</h4><div><span><b>10</b>PEEP</span><span><b>10</b>FR</span><span><b>10</b>PC sobre PEEP</span></div><p>Es el arranque, con un pico de 20. Titular desde ahí; no subir el ventilador por una hipoxemia tolerada.</p></div>';
    n.insertAdjacentHTML("beforeend", '<button type="button" class="n-pill w" data-perla="respirador-vv">Abrir la perla del respirador</button>');
    // VV: algoritmo de la hipoxemia, en árbol
    h = titulo("vv", "Hipoxemia"); x = tras(h, "h4.rh4").nextElementSibling;
    x.className = "n-arbol"; x.innerHTML = '<div class="pr"><b>PO₂ postmembrana</b></div><div class="ra"><div class="ho crit"><i>Baja</i><b>Disfunción de membrana</b><span>Recambio</span></div><div class="no"><i>Normal</i><div class="pr"><b>SvO₂ premembrana</b></div><div class="ra"><div class="ho"><i>Alta</i><b>Recirculación</b></div><div class="ho"><i>Normal</i><b>Flujo inadecuado</b><span>Subir rpm; revisar Hb, sedación y temperatura</span></div></div></div></div>';
    titulo("vv", "Destete").parentNode.insertBefore(caja('<button type="button" class="n-pill o" data-n="calc" data-tab-ir="recirc">Calcular la recirculación</button>', "n-pie2"), titulo("vv", "Destete"));
    x = $("#screen-vv .content"); x.appendChild(caja(perlaFila("destete", "Perla: destete paso a paso", "VV con el gas y VA con el flujo"), "n-pie2"));

    // VA: shock refractario
    h = titulo("va", "Shock refractario"); x = tras(h, ".deflist");
    var cond2 = function (k, t, d) { return '<div class="n-cond">' + IL[k] + '<b>' + t + '</b><small>' + d + '</small></div>'; };
    x.outerHTML = '<p class="rp">Se dan las cuatro a la vez:</p><div class="n-conds n-def">' + cond2("ic", "IC < 2,2 L/min/m²", "Gasto bajo") + cond2("perf", "Hipotensión o hipoperfusión", "Diuresis < 0,5 mL/kg/h, frialdad, alteración mental o lactato > 2") + cond2("vol", "Volemia óptima", "Y el shock persiste") + cond2("farm", "Fármacos a dosis altas", "Dopamina o dobutamina > 10, milrinona > 0,5, noradrenalina > 0,5, adrenalina > 0,1 µg/kg/min") + '</div>';
    // VA: la misma escalera SCAI de las indicaciones
    h = titulo("va", "SCAI"); x = tras(h, ".deflist"); var cap = $(".deflist-cap", x).innerHTML.replace("Filas resaltadas = indicación de VA. ", "");
    x.className = "n-blo"; x.innerHTML = '<div class="n-scai" role="group" aria-label="Etapas SCAI">' + SCAI.map(function (s) { return '<button type="button" data-etapa="' + s[0] + '" aria-pressed="false" aria-label="SCAI ' + s[0] + ", " + s[1] + '" style="--h:' + s[3] + ";--c:" + s[4] + (s[5] ? ";--t:" + s[5] : "") + '">' + s[0] + '</button>'; }).join("") + '</div><div class="n-llave"><span>Indicación de VA</span></div><p class="n-exp" id="n-etapa" aria-live="polite"></p><p class="nota">' + cap + '</p>';
    etapaSCAI("D");
    // VA: indicaciones con icono
    h = titulo("va", "Indicaciones");
    var tags = $$(".tags", h.parentNode);
    [CAUSAS, OTRAS].forEach(function (l, k) {
      var t = tags[k];
      t.className = "n-causas" + (k ? " otras" : "");
      $$("span", t).forEach(function (e, i) { e.innerHTML = DIB.causa(l[i]) + '<b>' + e.innerHTML + '</b>'; });
    });
    tras(h, ".n-causas.otras").insertAdjacentHTML("afterend", '<div class="n-pie2"><button type="button" class="n-pill b" data-ind="va">¿Cumple mi paciente?</button></div>');
    // VA: contraindicaciones en dos tarjetas
    h = titulo("va", "Contraindicaciones"); x = tras(h, ".deflist");
    var lis = function (l) { return '<ul>' + l.map(function (y) { return "<li>" + y[0] + (y[1] ? "<small>" + y[1] + "</small>" : "") + "</li>"; }).join("") + '</ul>'; };
    x.className = "n-dos"; x.innerHTML = '<section class="crit"><h4>' + ic("alto") + 'Absolutas</h4>' + lis(VAABS) + '</section><section class="warn"><h4>' + ic("igual") + 'Relativas</h4>' + lis(VAREL) + '<p>Valorar SAVE al activar.</p></section>';
    esquemas(titulo("va", "Canulación"));
    // VA: Arlequín, con su perla
    h = titulo("va", "Síndrome de Arlequín");
    h.parentNode.insertBefore(caja(perlaFila("arlequin", "Ver la perla del síndrome", "Muñeco interactivo: qué sangre llega a cada brazo"), "n-pie2 ar"), h.nextSibling);
    // VA: ECPR con su reloj
    h = titulo("va", "ECPR"); x = tras(h, ".deflist");
    x.parentNode.insertBefore(caja(RELOJ, "n-blo"), x);
    $$(".dl-row", x).forEach(function (f) { var v = $(".dl-v", f); v.innerHTML = '<ul class="n-li">' + puntos(v.innerHTML) + '</ul>'; });
    x.insertAdjacentHTML("afterend", '<div class="n-pie2"><button type="button" class="n-pill b" data-ind="ecpr">¿Cumple criterios de ECPR?</button></div>');

    // Tablas de cifras sueltas: cada una en su casilla
    $$(".deflist.tight").forEach(function (d) {
      var l = $$(".dl-row", d);
      l.forEach(function (f) { f.classList.toggle("ancha", $(".dl-v", f).textContent.length > 15 || $(".dl-k", f).textContent.length > 24); });
      var fin = l.filter(function (f) { return !f.classList.contains("ancha"); });
      if (fin.length % 2) fin[fin.length - 1].classList.add("ancha");
    });
    // Anticoagulación: la tabla de ajuste, con el sentido del cambio
    x = tras(titulo("anticoag", "Ajuste de la perfusión"), ".deflist"); x.className = "deflist n-ajuste";
    $$(".dl-row", x).forEach(function (f) {
      var v = $(".dl-v", f), m = v.textContent.split(" → "), sube = m[0].charAt(0) === "+", baja = m[1] && !sube;
      f.classList.add(sube ? "sube" : baja ? "baja" : "igual");
      $(".dl-k", f).innerHTML = $(".dl-k", f).innerHTML.replace(" · ", "<br>");
      v.innerHTML = m[1] ? '<b>' + m[1] + '</b><small>' + m[0] + '</small>' : '<b>' + m[0] + '</b>';
      f.insertAdjacentHTML("afterbegin", '<i aria-hidden="true">' + ic(sube ? "sube" : baja ? "baja" : "igual") + '</i>');
    });
  }
  function etapaSCAI(l) {
    var s = SCAI.filter(function (x) { return x[0] === l; })[0];
    $$("[data-etapa]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.etapa === l)); });
    $("#n-etapa").innerHTML = "<b>" + s[0] + ", " + s[1].toLowerCase() + ".</b> " + esc(s[2]);
  }
  document.addEventListener("click", function (e) { var b = e.target.closest("[data-etapa]"); if (b) { etapaSCAI(b.dataset.etapa); E.vibrar(); } });

  // El respirador y los dibujos solo se mueven mientras se ven.
  var paraVent = null, vent = null;
  function mueveDibujos() {
    var va = !!vent && vent.ve && E.actual() === "vv" && !document.hidden;
    if (va && !paraVent) paraVent = window.ECMO_PIX.respirador(vent.el) || function () {};
    else if (!va && paraVent) { paraVent(); paraVent = null; }
  }
  function vigila() {
    vent = { el: $("#n-vent"), ve: !window.IntersectionObserver };
    if (!window.IntersectionObserver) return;
    new IntersectionObserver(function (l) { vent.ve = l[l.length - 1].isIntersecting; mueveDibujos(); }).observe(vent.el);
    var o = new IntersectionObserver(function (l) { l.forEach(function (x) { x.target.classList.toggle("mueve", x.isIntersecting); }); });
    $$(".n-ficha .im,.n-cub,.n-circ,.n-org .il,.n-herr.aviso .ph").forEach(function (x) { o.observe(x); });
    document.addEventListener("visibilitychange", mueveDibujos);
  }

  // Arranque: los criterios empiezan vacíos (en el clásico traen valores de ejemplo).
  E.vaciarCriterios();
  $("#screen-checklists .title").textContent = "Maletas";
  // Cada pantalla es el contenido principal mientras se ve, y los apartados cuelgan de su título.
  $$(".screen").forEach(function (s) { s.setAttribute("role", "main"); });
  $$("#screen-vv h3.rh,#screen-va h3.rh,#screen-anticoag h3.rh,#screen-escalas h3.rh,#screen-calc h3,#screen-datos h3").forEach(function (h) { h.setAttribute("aria-level", "2"); });
  enFlujo(); montaRonda(); montaGuias();
  $$("#screen-vv h4,#screen-va h4").forEach(function (h) { h.setAttribute("aria-level", "3"); });
  pintaRonda(); vigila();
  refrescaInicio(); refrescaPerlas(); controles(); pintaMenu(); barra();
})();
