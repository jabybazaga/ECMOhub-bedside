"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { indicacionVA, indicacionECPR } = require("../reglas.js");

const refr = { ic: true, perf: true, vol: true, farm: true };
const parada = { edad: "65", lugar: "intra", pres: true, ritmo: "fv", rosc15: true, ex: 0 };

test("VA: sin nada marcado pide datos", () => { assert.equal(indicacionVA({}).v, "fd"); assert.equal(indicacionVA().v, "fd"); });
test("VA: shock refractario con SCAI D o E, o INTERMACS 1 o 2, cumple", () => {
  for (const p of [{ scai: "D" }, { scai: "E" }, { intermacs: 1 }, { intermacs: 2 }]) assert.equal(indicacionVA({ ...refr, ...p }).v, "si");
});
test("VA: SCAI A–C o INTERMACS 3–7 no bastan", () => {
  for (const p of [{ scai: "A" }, { scai: "B" }, { scai: "C" }, { intermacs: 3 }, { intermacs: 7 }]) {
    const r = indicacionVA({ ...refr, ...p });
    assert.equal(r.v, "no"); assert.deepEqual(r.falta, ["SCAI D–E o INTERMACS 1–2"]);
  }
});
test("VA: si falta cualquiera de las cuatro condiciones, el shock no es refractario", () => {
  for (const k of Object.keys(refr)) {
    const r = indicacionVA({ ...refr, [k]: false, scai: "E" });
    assert.equal(r.v, "no"); assert.equal(r.refractario, false); assert.equal(r.cumple, 4);
  }
});
test("VA: una contraindicación absoluta manda; las relativas no cambian el resultado", () => {
  assert.equal(indicacionVA({ ...refr, scai: "D", abs: 1 }).v, "ex");
  assert.equal(indicacionVA({ ...refr, scai: "D", rel: 3 }).v, "si");
});

test("ECPR: cumple las indicaciones del protocolo", () => { assert.equal(indicacionECPR(parada).v, "si"); });
test("ECPR: 66–69 años o extrahospitalaria solo encajan en el paciente ideal", () => {
  assert.equal(indicacionECPR({ ...parada, edad: "69" }).v, "qz");
  assert.equal(indicacionECPR({ ...parada, lugar: "extra" }).v, "qz");
});
test("ECPR: 70 años o más, otro ritmo o menos de 15 min no cumplen", () => {
  assert.equal(indicacionECPR({ ...parada, edad: "70" }).v, "no");
  assert.equal(indicacionECPR({ ...parada, ritmo: "otro" }).v, "no");
  assert.equal(indicacionECPR({ ...parada, rosc15: false }).v, "no");
});
test("ECPR: no presenciada, asistolia o cualquier exclusión excluyen; el TEP no", () => {
  assert.equal(indicacionECPR({ ...parada, pres: false }).v, "ex");
  assert.equal(indicacionECPR({ ...parada, ritmo: "asistolia" }).v, "ex");
  assert.equal(indicacionECPR({ ...parada, ex: 1 }).v, "ex");
  assert.equal(indicacionECPR({ ...parada, ritmo: "tep" }).v, "si");
});
test("ECPR: si falta una respuesta lo dice, no da un resultado", () => {
  assert.equal(indicacionECPR({}).v, "fd");
  for (const k of ["edad", "lugar", "pres", "ritmo", "rosc15"]) {
    const o = { ...parada }; delete o[k];
    const r = indicacionECPR(o); assert.equal(r.v, "fd"); assert.equal(r.falta.length, 1);
  }
});
