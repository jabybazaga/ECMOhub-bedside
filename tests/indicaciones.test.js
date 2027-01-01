"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { indicacionVA, indicacionECPR, oxigeno, evaluar } = require("../reglas.js");

const refr = { ic: true, perf: true, vol: true, farm: true, abs: 0 };
const parada = { edad: "65", lugar: "intra", pres: true, ritmo: "fv", rosc15: true, ex: 0 };

test("VA: sin nada marcado pide datos", () => { assert.equal(indicacionVA({}).v, "fd"); assert.equal(indicacionVA().v, "fd"); });
test("VA: shock refractario con SCAI D o E, o INTERMACS 1 o 2, cumple", () => {
  for (const p of [{ scai: "D" }, { scai: "E" }, { intermacs: 1 }, { intermacs: 2 }]) assert.equal(indicacionVA({ ...refr, ...p }).v, "si");
});
test("VA: SCAI A–C o INTERMACS 3–7 no bastan", () => {
  for (const scai of ["A", "B", "C"]) for (const intermacs of [3, 4, 7]) {
    const r = indicacionVA({ ...refr, scai, intermacs });
    assert.equal(r.v, "no"); assert.deepEqual(r.no, ["SCAI D–E o INTERMACS 1–2"]);
  }
  // con una sola escala que no llega, la otra aún podría indicarlo
  assert.deepEqual(indicacionVA({ ...refr, scai: "C" }).falta, ["perfil INTERMACS"]);
  assert.equal(indicacionVA({ ...refr, intermacs: 3 }).v, "fd");
});
test("VA: un «no» en cualquiera de las cuatro condiciones es «no cumple»; sin contestar, faltan datos", () => {
  for (const k of ["ic", "perf", "vol", "farm"]) {
    const r = indicacionVA({ ...refr, [k]: false, scai: "E" });
    assert.equal(r.v, "no"); assert.equal(r.refractario, false); assert.equal(r.no.length, 1);
    const q = indicacionVA({ ...refr, [k]: null, scai: "E" }); assert.equal(q.v, "fd"); assert.equal(q.falta.length, 1);
  }
});
test("VA: una contraindicación absoluta manda; las relativas no cambian el resultado", () => {
  assert.equal(indicacionVA({ ...refr, scai: "D", abs: 1 }).v, "ex");
  assert.equal(indicacionVA({ ...refr, scai: "D", rel: 3 }).v, "si");
  assert.equal(indicacionVA({ ...refr, scai: "D", abs: null }).v, "fd");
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
  for (const k of ["edad", "lugar", "pres", "ritmo", "rosc15", "ex"]) {
    const o = { ...parada }; delete o[k];
    const r = indicacionECPR(o); assert.equal(r.v, "fd"); assert.equal(r.falta.length, 1);
  }
});

test("DO₂ y VO₂: cálculo con valores conocidos", () => {
  const r = oxigeno({ hb: 10, sao2: 100, svo2: 75, pao2: 100, gc: 5 });
  assert.ok(Math.abs(r.cao2 - 13.7) < 1e-9); assert.ok(Math.abs(r.do2 - 685) < 1e-9); assert.ok(Math.abs(r.vo2 - 182.5) < 1e-9);
  assert.ok(Math.abs(r.dv - 685 / 182.5) < 1e-9); assert.ok(Math.abs(r.ext - 18250 / 685) < 1e-9);
});
test("DO₂ y VO₂: coincide con los valores derivados de la ronda", () => {
  const v = { hb: 9.1, sao2: 90, svmix: 65, pao2: 72, gc: 6.2 }, d = evaluar(v, "vv", false).datos, r = oxigeno({ ...v, svo2: 65 });
  for (const k of ["cao2", "cvo2", "do2", "vo2", "dv"]) assert.ok(Math.abs(d[k] - r[k]) < 1e-9, k);
});
test("DO₂ y VO₂: con SvO₂ igual o mayor que la SaO₂ no inventa un consumo", () => {
  for (const svo2 of [90, 95]) { const r = oxigeno({ hb: 9, sao2: 90, svo2, pao2: 70, gc: 5 }); assert.ok(isNaN(r.vo2) && isNaN(r.dv) && isNaN(r.ext)); }
});
