// Pruebas del motor de la app de parada (parada/protocolo.js).
const test = require("node:test");
const assert = require("node:assert/strict");
const P = require("../parada/protocolo.js");

const A = { tipo: "adulto" }, N = { tipo: "nino", kg: 20 };
const m = (x) => x * 60000;
// lista corta: [minuto, tipo, extra]
const ev = (...l) => l.map(([t, k, x], i) => ({ id: i, t: m(t), k, ...x }));
const ids = (e, t, p = A) => P.toca(P.estado(e, p, m(t)), p).map((x) => x.id);
const FV = { r: "FV" }, ASI = { r: "ASI" };
const base = [[0, "inicio"], [0, "sva"]];

test("no desfibrilable: adrenalina en cuanto se ve el ritmo", () => {
  assert.deepEqual(ids(ev(...base), 0.5), ["ritmo1"]);
  assert.deepEqual(ids(ev(...base, [1, "ritmo", ASI]), 1.1), ["adre"]);
});

test("desfibrilable: adrenalina y amiodarona tras el 3.er choque, no antes", () => {
  const dos = [...base, [1, "ritmo", FV], [1, "choque"], [3, "ritmo", FV], [3, "choque"]];
  assert.deepEqual(ids(ev(...dos), 3.5), ["rcp"]);
  const tres = [...dos, [5, "ritmo", FV], [5, "choque"]];
  assert.deepEqual(ids(ev(...tres), 5.1), ["adre", "amio"]);
});

test("segunda amiodarona tras el 5.º choque y ninguna más", () => {
  const l = [...base]; for (let i = 0; i < 4; i++) l.push([1 + 2 * i, "ritmo", FV], [1 + 2 * i, "choque"]);
  l.push([7.1, "farm", { f: "amio" }], [7.1, "farm", { f: "adre" }]);
  assert.equal(P.estado(ev(...l), A, m(8)).anti, 0);
  l.push([9, "ritmo", FV], [9, "choque"]);
  assert.equal(P.estado(ev(...l), A, m(9.1)).anti, 2);
  l.push([9.2, "farm", { f: "lido" }]);
  assert.equal(P.estado(ev(...l), A, m(9.3)).anti, 0);
});

test("con ritmo desfibrilable visto, lo único que toca es el choque", () => {
  assert.deepEqual(ids(ev(...base, [1, "ritmo", ASI], [3, "ritmo", FV]), 3.1), ["choque"]);
});

test("adrenalina cada 3–5 min", () => {
  const e = ev(...base, [1, "ritmo", ASI], [1, "farm", { f: "adre" }]);
  const st = (t) => P.estado(e, A, m(t)).adreEstado;
  assert.equal(st(3.99), "espera"); assert.equal(st(4), "ya"); assert.equal(st(5.99), "ya"); assert.equal(st(6), "tarde");
});

test("en niños la adrenalina se repite a los 4 min", () => {
  const e = ev(...base, [1, "ritmo", ASI], [1, "farm", { f: "adre" }]);
  assert.equal(P.estado(e, N, m(4.9)).adreEstado, "espera"); assert.equal(P.estado(e, N, m(5)).adreEstado, "ya");
});

test("3 choques seguidos: suman 3, pero cuentan como el primero para los fármacos", () => {
  const e = ev(...base, [1, "ritmo", FV], [1, "choque", { n: 3 }], [3, "ritmo", FV], [3, "choque"]);
  let s = P.estado(e, A, m(3.1)); assert.equal(s.choques, 4); assert.equal(s.adreEstado, "no"); assert.equal(s.anti, 0);
  s = P.estado(e.concat(ev([5, "ritmo", FV], [5, "choque"])), A, m(5.1)); assert.equal(s.adreEstado, "ya"); assert.equal(s.anti, 1);
});

test("energía de adulto: 150 J como mínimo y después subir", () => {
  assert.equal(P.energia(A, 1), "150 J o más"); assert.equal(P.energia(A, 2), "a más energía");
});

test("análisis a los 2 min del último choque o ritmo; aviso a 1:45", () => {
  const e = ev(...base, [1, "ritmo", ASI], [1, "farm", { f: "adre" }]);
  assert.deepEqual(ids(e, 2.5), ["rcp"]);
  assert.deepEqual(ids(e, 2.8), ["prepara"]);
  assert.deepEqual(ids(e, 3), ["ritmo"]);
});

test("borrar un choque mal apuntado retira el aviso", () => {
  const e = ev(...base, [1, "ritmo", FV], [1, "choque"], [3, "choque"], [5, "choque"]);
  assert.equal(P.estado(e, A, m(5.1)).adreEstado, "ya");
  assert.equal(P.estado(e.slice(0, -1), A, m(5.1)).adreEstado, "no");
});

test("los choques del DESA cuentan al pasar a soporte avanzado", () => {
  const s = P.estado(ev([0, "inicio"], [0.5, "rcp"], [1, "choque", { desa: 1 }], [3, "choque", { desa: 1 }], [5, "choque", { desa: 1 }], [6, "sva"]), A, m(6.1));
  assert.equal(s.choques, 3); assert.equal(s.adreEstado, "ya"); assert.equal(s.anti, 1);
});

test("RCE para el tiempo de RCP y una nueva parada lo reanuda", () => {
  const e = ev([0, "inicio"], [1, "rcp"], [6, "rce"], [10, "reparada"], [12, "fin", { m: "x" }]);
  const s = P.estado(e, A, m(60));
  assert.equal(s.rcpMs, m(7)); assert.equal(s.total, m(12)); assert.equal(s.fase, "fin");
});

test("dosis pediátricas por peso y con tope", () => {
  assert.deepEqual(P.dosis("adre", N, 1), { d: "0,2 mg", prep: "2 ml de la dilución 1 mg en 10 ml" });
  assert.equal(P.dosis("adre", { tipo: "nino", kg: 120 }, 1).d, "1 mg");
  assert.equal(P.dosis("amio", N, 1).d, "100 mg");
  assert.equal(P.dosis("amio", N, 1).prep, "2 ml de la ampolla de 50 mg/ml");
  assert.equal(P.dosis("amio", { tipo: "nino", kg: 70 }, 1).d, "300 mg");
  assert.equal(P.dosis("amio", { tipo: "nino", kg: 70 }, 2).d, "150 mg");
  assert.equal(P.dosis("adre", { tipo: "nino" }, 1).d, "0,01 mg/kg");
});

test("energía pediátrica: 4 J/kg y, pasados 5 choques, hasta 8 J/kg", () => {
  assert.equal(P.energia(N, 5), "80 J"); assert.equal(P.energia(N, 6), "hasta 160 J");
  assert.equal(P.energia({ tipo: "nino", kg: 60 }, 1), "200 J"); assert.equal(P.energia({ tipo: "nino", kg: 60 }, 6), "hasta 360 J");
});

test("dosis de adulto", () => {
  assert.equal(P.dosis("adre", A, 1).d, "1 mg");
  assert.equal(P.dosis("amio", A, 1).d, "300 mg"); assert.equal(P.dosis("amio", A, 2).d, "150 mg");
  assert.equal(P.dosis("lido", A, 1).d, "100 mg"); assert.equal(P.dosis("lido", A, 2).d, "50 mg");
});

test("peso estimado por edad", () => {
  assert.equal(P.pesoPorEdad(3), 6); assert.equal(P.pesoPorEdad(36), 14); assert.equal(P.pesoPorEdad(200), null);
});

test("el informe recoge tiempos, fármacos y cronología ordenada", () => {
  const c = { p: { tipo: "adulto", lugar: "Planta 5" }, ev: ev([0, "inicio"], [1, "rcp"], [3, "farm", { f: "adre", d: "1 mg" }], [2, "choque"], [5, "rce"], [6, "fin", { m: "RCE mantenida" }]) };
  const r = Object.fromEntries(P.informe(c, m(99)).resumen);
  assert.equal(r["Choques"], "1"); assert.match(r["Primer choque"], /min 02:00/); assert.match(r["Primera adrenalina"], /min 03:00/);
  assert.equal(r["Fármacos"], "Adrenalina: 1 mg"); assert.equal(r["Tiempo en RCP"], "04:00");
  const t = P.textoPlano(c, m(99));
  assert.ok(t.indexOf("Choque") < t.indexOf("Adrenalina 1 mg\n") || t.includes("02:00  Choque"));
});

test("nueva parada tras RCE: primero ver el ritmo", () => {
  const e = ev(...base, [1, "ritmo", FV], [1, "choque"], [1, "farm", { f: "adre" }], [3, "rce"], [20, "reparada"]);
  assert.deepEqual(ids(e, 20.1), ["ritmo1"]);
});
