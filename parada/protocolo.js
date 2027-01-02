/* LázaroFlow · motor del protocolo.
   Sin pantalla ni reloj propio: recibe la lista de eventos y la hora, y dice
   en qué punto está la parada y qué toca. Todo se recalcula desde los eventos,
   así que borrar o corregir uno corrige también contadores y avisos.
   Pruebas: tests/parada.test.js */
(function (root) {
  "use strict";

  var MIN = 60000;
  var CICLO = 2 * MIN, AVISO_AMBAR = 105000, AVISO_ROJO = 115000;
  var ADRE_MIN = 3 * MIN, ADRE_MAX = 5 * MIN, ADRE_NINO = 4 * MIN;

  var RITMOS = {
    FV: { t: "Fibrilación ventricular", c: "FV", desf: true },
    TVSP: { t: "Taquicardia ventricular sin pulso", c: "TVSP", desf: true },
    ASI: { t: "Asistolia", c: "Asistolia", desf: false },
    AESP: { t: "Actividad eléctrica sin pulso", c: "AESP", desf: false },
    DESA_SI: { t: "DESA: choque indicado", c: "Desfibrilable (DESA)", desf: true },
    DESA_NO: { t: "DESA: choque no indicado", c: "No desfibrilable (DESA)", desf: false }
  };

  function num(n) { return String(Math.round(n * 100) / 100).replace(".", ","); }
  function pesoDe(p) { var k = p && parseFloat(p.kg); return k > 0 && k < 150 ? k : null; }
  function esNino(p) { return !!p && p.tipo === "nino"; }

  // Peso estimado por edad. Solo si no hay peso real ni cinta de longitud.
  function pesoPorEdad(meses) {
    if (!(meses >= 0)) return null;
    if (meses < 12) return Math.round((meses + 9) / 2 * 10) / 10;
    var a = Math.floor(meses / 12);
    return a <= 10 ? (a + 4) * 2 : null;
  }

  // Energía del choque número n. ERC 2025: adulto, 150 J como mínimo y subir si falla;
  // niño, 4 J/kg y, pasados 5 choques, hasta 8 J/kg (máx. 360 J).
  function energia(p, n) {
    if (!esNino(p)) return n <= 1 ? "150 J o más" : "a más energía";
    var k = pesoDe(p), alta = n > 5;
    if (!k) return alta ? "sube hasta 8 J/kg" : "4 J/kg";
    return alta ? "hasta " + Math.min(360, Math.round(k * 8)) + " J" : Math.min(200, Math.round(k * 4)) + " J";
  }

  // Dosis que toca de cada fármaco. n = número de dosis que sería (1, 2…).
  function dosis(f, p, n) {
    var k = pesoDe(p), nino = esNino(p), mg;
    if (f === "adre") {
      if (!nino) return { d: "1 mg", prep: "1 ampolla y 20 ml de suero detrás" };
      if (!k) return { d: "0,01 mg/kg", prep: "0,1 ml/kg de la dilución 1 mg en 10 ml. Máximo 1 mg" };
      mg = Math.min(1, k * 0.01);
      return { d: num(mg) + " mg", prep: num(mg * 10) + " ml de la dilución 1 mg en 10 ml" };
    }
    if (f === "amio") {
      if (!nino) return n >= 2 ? { d: "150 mg", prep: "1 ampolla de 150 mg" } : { d: "300 mg", prep: "2 ampollas de 150 mg" };
      var tope = n >= 2 ? 150 : 300;
      if (!k) return { d: "5 mg/kg", prep: "Máximo " + tope + " mg" };
      mg = Math.min(tope, k * 5);
      return { d: num(mg) + " mg", prep: num(mg / 50) + " ml de la ampolla de 50 mg/ml" };
    }
    if (f === "lido") {
      if (!nino) return n >= 2 ? { d: "50 mg", prep: "Alternativa a amiodarona" } : { d: "100 mg", prep: "Alternativa a amiodarona" };
      return { d: k ? num(Math.min(100, k)) + " mg" : "1 mg/kg", prep: "Alternativa a amiodarona" };
    }
    return { d: "", prep: "" };
  }

  function ordenar(ev) {
    return ev.map(function (e, i) { return [e, i]; })
      .sort(function (a, b) { return a[0].t - b[0].t || a[1] - b[1]; })
      .map(function (x) { return x[0]; });
  }

  function estado(eventos, p, ahora) {
    var s = { fase: "svb", choques: 0, tandas: 0, adre: 0, amio: 0, lido: 0, ritmo: null, ritmo1: null, pendiente: false,
      ciclo: null, ultAdre: null, inicio: null, rcp: null, rce: null, fin: null, motivo: null, avanzada: false,
      acceso: false, causas: {}, post: {}, noDesf: false, rcpMs: 0 };
    var rcpDesde = null;
    function para(t) { if (rcpDesde !== null) { s.rcpMs += t - rcpDesde; rcpDesde = null; } }
    ordenar(eventos).forEach(function (e) {
      switch (e.k) {
        case "inicio": s.inicio = e.t; break;
        case "sva": if (s.fase === "svb") s.fase = "sva"; if (s.rcp === null) { s.rcp = e.t; rcpDesde = e.t; } if (s.ciclo === null) s.ciclo = e.t; break;
        case "rcp": if (s.rcp === null) s.rcp = e.t; if (rcpDesde === null) rcpDesde = e.t; s.ciclo = e.t; s.pendiente = false; break;
        case "ritmo":
          s.ritmo = e.r; if (!s.ritmo1) s.ritmo1 = e.r;
          if (RITMOS[e.r].desf) s.pendiente = true;
          else { s.pendiente = false; s.noDesf = true; s.ciclo = e.t; }
          break;
        case "choque": s.choques += e.n || 1; s.tandas++; // 3 seguidos cuentan como uno para los fármacos
          s.pendiente = false; s.ciclo = e.t; if (e.desa) { s.ritmo = "DESA_SI"; if (!s.ritmo1) s.ritmo1 = "DESA_SI"; } break;
        case "farm":
          if (e.f === "adre") { s.adre++; s.ultAdre = e.t; }
          if (e.f === "amio") s.amio++;
          if (e.f === "lido") s.lido++;
          break;
        case "acc": if (e.av) s.avanzada = true; if (e.ac) s.acceso = true; break;
        case "causa": s.causas[e.i] = e.st; break;
        case "post": s.post[e.i] = e.t; break;
        case "rce": s.fase = "post"; s.rce = e.t; s.pendiente = false; para(e.t); break;
        case "reparada": s.fase = "sva"; s.ciclo = e.t; s.rce = null; s.ritmo = null; s.pendiente = false; s.noDesf = false; rcpDesde = e.t; break;
        case "fin": s.fase = "fin"; s.fin = e.t; s.motivo = e.m; para(e.t); break;
      }
    });
    if (rcpDesde !== null) s.rcpMs += Math.max(0, ahora - rcpDesde);
    s.cicloMs = s.ciclo === null ? 0 : Math.max(0, ahora - s.ciclo);
    s.total = s.inicio === null ? 0 : Math.max(0, (s.fin || ahora) - s.inicio);
    s.desf = !!s.ritmo && RITMOS[s.ritmo].desf;
    s.adreEstado = adrenalina(s, ahora, esNino(p) ? ADRE_NINO : ADRE_MIN);
    s.anti = antiarritmico(s);
    return s;
  }

  // "no" = aún no toca · "espera" = ya dada, faltan minutos · "ya" · "tarde" = pasan de 5 min
  function adrenalina(s, ahora, min) {
    if (s.fase !== "sva" || !s.ritmo) return "no";
    if (!s.adre) return s.noDesf || s.tandas >= 3 ? "ya" : "no";
    var d = ahora - s.ultAdre;
    return d >= ADRE_MAX ? "tarde" : d >= min ? "ya" : "espera";
  }

  // Número de dosis de antiarrítmico que toca ahora (0 = ninguna).
  function antiarritmico(s) {
    if (s.fase !== "sva" || !s.desf) return 0;
    var n = s.amio + s.lido;
    if (n === 0 && s.tandas >= 3) return 1;
    if (n === 1 && s.tandas >= 5) return 2;
    return 0;
  }

  // Qué toca, por orden. La primera es la que se muestra en grande.
  function toca(s, p) {
    var l = [];
    if (s.fase !== "sva") return l;
    if (s.pendiente) {
      l.push({ id: "choque", a: "choque", t: "Descarga " + energia(p, s.tandas + 1), d: "Comprime mientras carga. Oxígeno lejos, nadie toca al paciente." + (esNino(p) ? "" : " ¿Dudas con la energía? Pon la máxima.") });
      return l;
    }
    if (!s.ritmo) l.push({ id: "ritmo1", a: "ritmo", t: "Parches puestos: analiza el ritmo", d: "Sin dejar de comprimir hasta que el monitor esté listo." });
    else if (s.cicloMs >= CICLO) l.push({ id: "ritmo", a: "ritmo", t: "Analiza el ritmo", d: "Pausa de menos de 5 segundos. Cambia a quien comprime." });
    if (s.adreEstado === "ya" || s.adreEstado === "tarde") {
      var x = dosis("adre", p, s.adre + 1);
      l.push({ id: "adre", a: "adre", t: "Adrenalina " + x.d, d: x.prep + (s.adreEstado === "tarde" ? ". Han pasado más de 5 min" : "") });
    }
    if (s.anti) {
      var y = dosis("amio", p, s.anti);
      l.push({ id: "amio", a: "amio", t: "Amiodarona " + y.d, d: y.prep + ". Tras el " + (s.anti === 1 ? "3.er" : "5.º") + " choque" });
    }
    if (s.ritmo && s.cicloMs >= AVISO_AMBAR && s.cicloMs < CICLO) l.push({ id: "prepara", t: "Prepara el análisis", d: "Desfibrilador listo y relevo colocado para comprimir." });
    if (!l.length) l.push({ id: "rcp", t: "Sigue con la RCP", d: ritmoRCP(s, p) });
    return l;
  }

  function ritmoRCP(s, p) {
    if (s.avanzada) return "Compresiones continuas a 100–120/min. " + (esNino(p) ? "Ventilaciones/min: lactante 25, desde 1 año 20, desde 8 años 15, desde 12 años 10." : "Ventila a 10/min.");
    return (esNino(p) ? "15 compresiones y 2 ventilaciones" : "30 compresiones y 2 ventilaciones") + ", a 100–120/min.";
  }

  // Recordatorios que no urgen al segundo.
  function recuerda(s) {
    var l = [];
    if (s.fase !== "sva") return l;
    if (s.desf && s.choques >= 3) l.push({ a: "refractaria", t: "FV refractaria: revisa parches y avisa a ECMO" });
    if (!s.acceso) l.push({ a: "via", t: "Falta acceso IV, o intraóseo si no se consigue" });
    if (Object.keys(s.causas).length < 8) l.push({ a: "causas", t: "Repasa 4H y 4T (" + Object.keys(s.causas).length + " de 8)" });
    if (s.ritmo === "ASI" && s.rcpMs >= 20 * MIN) l.unshift({ a: "cese", t: "Más de 20 min en RCP y en asistolia: el líder valora si continuar" });
    return l;
  }

  var CAUSAS = [
    { i: "hipoxia", t: "Hipoxia", d: "Ventila con oxígeno al 100 %. Comprueba que el tórax sube." },
    { i: "hipovolemia", t: "Hipovolemia", d: "Busca sangrado. Volumen o hemoderivados." },
    { i: "k", t: "Hipo o hiperpotasemia y metabólicas", d: "Gasometría con potasio, calcio y glucosa." },
    { i: "temp", t: "Hipotermia", d: "Mide la temperatura central." },
    { i: "trombosis", t: "Trombosis coronaria o pulmonar", d: "ECG previo, ecografía. Valora fibrinólisis en TEP o coronariografía." },
    { i: "neumo", t: "Neumotórax a tensión", d: "Ausculta y ecografía. Descomprime." },
    { i: "tapon", t: "Taponamiento cardiaco", d: "Ecografía en la pausa de ritmo. Drena." },
    { i: "toxicos", t: "Tóxicos", d: "Revisa la medicación. Antídoto." }
  ];

  var POST = {
    adulto: [
      { i: "aire", t: "Vía aérea segura con capnografía" },
      { i: "o2", t: "SpO₂ 94–98 %", d: "Oxígeno al 100 % hasta que la medida sea fiable. Después, baja la FiO₂." },
      { i: "co2", t: "PaCO₂ 35–45 mmHg", d: "Gasometría arterial. Evita hiperventilar." },
      { i: "pam", t: "PAM por encima de 60–65 mmHg", d: "Línea arterial, volumen y noradrenalina." },
      { i: "ecg", t: "ECG de 12 derivaciones", d: "Si eleva el ST, coronariografía urgente." },
      { i: "causa", t: "Causa buscada", d: "Ecografía. TC si no está clara." },
      { i: "temp", t: "Temperatura de 37,5 °C o menos", d: "Si sigue en coma, evita la fiebre de forma activa 36–72 h. Si está a 32–36 °C, no lo calientes de forma activa." },
      { i: "gluc", t: "Glucemia medida", d: "Evita hipoglucemia e hiperglucemia. Trata por encima de 180 mg/dl." },
      { i: "uci", t: "Cama de UCI avisada" }
    ],
    nino: [
      { i: "aire", t: "Vía aérea segura con capnografía" },
      { i: "o2", t: "SpO₂ 94–98 %" },
      { i: "co2", t: "PaCO₂ 35–45 mmHg" },
      { i: "pam", t: "Presión arterial normal para su edad", d: "Sistólica y media por encima del percentil 10. Volumen y vasoactivos." },
      { i: "causa", t: "Causa buscada" },
      { i: "temp", t: "Sin fiebre", d: "Trátala siempre, con enfriamiento activo." },
      { i: "gluc", t: "Glucemia medida", d: "Corrige la hipoglucemia." },
      { i: "uci", t: "UCI pediátrica avisada" }
    ]
  };

  var NOMBRES = { adre: "Adrenalina", amio: "Amiodarona", lido: "Lidocaína" };
  var ST = { no: "descartada", si: "tratada" };

  function texto(e) {
    switch (e.k) {
      case "inicio": return "Paciente encontrado. Inicio del registro";
      case "ayuda": return "Equipo de parada avisado";
      case "noresp": return "No responde";
      case "nr": return "No respira con normalidad";
      case "insufla": return "5 insuflaciones de rescate";
      case "rcp": return e.sin ? "Continúa la RCP sin choque" : "Inicio de la RCP";
      case "sva": return "Inicio del soporte vital avanzado";
      case "ritmo": return "Ritmo: " + RITMOS[e.r].t + (e.pausa >= 1000 ? " (pausa de " + Math.round(e.pausa / 1000) + " s)" : "");
      case "choque": return (e.n ? e.n + " choques seguidos" : "Choque") + (e.desa ? " con DESA" : "") + (e.j ? ", " + num(e.j) + " J" : "");
      case "farm": return (NOMBRES[e.f] || e.f) + (e.d ? " " + e.d : "");
      case "causa": return "Causa reversible. " + CAUSAS.filter(function (c) { return c.i === e.i; })[0].t + ": " + ST[e.st];
      case "post": return "Post-RCE: " + e.x;
      case "vital": return "Constantes: " + e.x;
      case "rce": return "Recupera circulación espontánea (RCE)";
      case "reparada": return "Nueva parada. Se reinicia la RCP";
      case "fin": return "Fin: " + e.m;
      default: return e.x || "";
    }
  }

  function dosCifras(n) { return (n < 10 ? "0" : "") + n; }
  function mmss(ms) { var s = Math.max(0, Math.floor(ms / 1000)); return dosCifras(Math.floor(s / 60)) + ":" + dosCifras(s % 60); }
  function hora(t) { var d = new Date(t); return dosCifras(d.getHours()) + ":" + dosCifras(d.getMinutes()) + ":" + dosCifras(d.getSeconds()); }
  function fecha(t) { var d = new Date(t); return dosCifras(d.getDate()) + "/" + dosCifras(d.getMonth() + 1) + "/" + d.getFullYear(); }

  // Resumen y cronología para el informe.
  function informe(c, ahora) {
    var ev = ordenar(c.ev), p = c.p, s = estado(ev, p, ahora), d = c.datos || {};
    function primero(f) { var x = ev.filter(f)[0]; return x ? hora(x.t) + " (min " + mmss(x.t - s.inicio) + ")" : "No registrado"; }
    var pausas = ev.filter(function (e) { return e.k === "ritmo" && e.pausa; }).map(function (e) { return e.pausa / 1000; });
    var r1 = s.ritmo1 ? (s.ritmo1.indexOf("DESA") ? RITMOS[s.ritmo1].t : RITMOS[s.ritmo1].c) : "No registrado";
    var farm = {};
    ev.forEach(function (e) { if (e.k === "farm") { var n = NOMBRES[e.f] || e.f; (farm[n] = farm[n] || []).push(e.d || "sin dosis"); } });
    var res = [
      ["Fecha", fecha(s.inicio)],
      ["Lugar", p.lugar || "No registrado"],
      ["Paciente", (esNino(p) ? "Pediátrico" + (pesoDe(p) ? ", " + num(pesoDe(p)) + " kg" + (p.est ? " (estimado)" : "") : "") : "Adulto") + (d.edad ? ", " + d.edad : "") + (d.sexo ? ", " + d.sexo : "")],
      ["Parada presenciada", d.pres || "No registrado"],
      ["Monitorizado", d.mon || "No registrado"],
      ["Ritmo inicial", r1],
      ["Inicio del registro", hora(s.inicio)],
      ["Aviso al equipo", primero(function (e) { return e.k === "ayuda"; })],
      ["Inicio de la RCP", s.rcp === null ? "No registrado" : hora(s.rcp) + " (min " + mmss(s.rcp - s.inicio) + ")"],
      ["Primer choque", s.choques ? primero(function (e) { return e.k === "choque"; }) : "Ninguno"],
      ["Choques", String(s.choques)],
      ["Primera adrenalina", s.adre ? primero(function (e) { return e.f === "adre"; }) : "Ninguna"],
      ["Fármacos", Object.keys(farm).map(function (n) { return n + ": " + farm[n].join(" + "); }).join(". ") || "Ninguno"],
      ["Pausas para ver el ritmo", pausas.length ? "Media " + Math.round(pausas.reduce(function (a, b) { return a + b; }, 0) / pausas.length) + " s, máxima " + Math.round(Math.max.apply(null, pausas)) + " s" : "No medidas"],
      ["Primera RCE", primero(function (e) { return e.k === "rce"; })],
      ["Tiempo en RCP", mmss(s.rcpMs)],
      ["Resultado", s.motivo || "Sin cerrar"],
      ["Causa probable", d.causa || "No registrado"],
      ["Destino", d.destino || "No registrado"],
      ["Líder", d.lider || "No registrado"]
    ];
    return {
      s: s, resumen: res, notas: d.notas || "",
      linea: ev.map(function (e) { return { id: e.id, h: hora(e.t), m: mmss(e.t - s.inicio), x: texto(e), k: e.k }; })
    };
  }

  function textoPlano(c, ahora) {
    var i = informe(c, ahora);
    return (c.p.sim ? "SIMULACRO\n" : "") + "INFORME DE PARADA CARDIORRESPIRATORIA\n\n" +
      i.resumen.map(function (r) { return r[0] + ": " + r[1]; }).join("\n") +
      (i.notas ? "\nObservaciones: " + i.notas : "") +
      "\n\nCRONOLOGÍA\n" + i.linea.map(function (l) { return l.h + "  " + l.m + "  " + l.x; }).join("\n");
  }

  var api = { MIN: MIN, CICLO: CICLO, AMBAR: AVISO_AMBAR, ROJO: AVISO_ROJO, ADRE_MIN: ADRE_MIN, ADRE_MAX: ADRE_MAX,
    RITMOS: RITMOS, CAUSAS: CAUSAS, POST: POST, estado: estado, toca: toca, recuerda: recuerda, energia: energia,
    dosis: dosis, pesoPorEdad: pesoPorEdad, texto: texto, informe: informe, textoPlano: textoPlano, ritmoRCP: ritmoRCP,
    mmss: mmss, hora: hora, fecha: fecha, ordenar: ordenar, num: num, pesoDe: pesoDe };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PARADA = api;
})(typeof self !== "undefined" ? self : this);
