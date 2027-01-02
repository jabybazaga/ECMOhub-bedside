/* ECMO HUB bedside — © 2026 Luis Javier Pérez Bazaga. Todos los derechos reservados. */
/* Dibujos del circuito para el diseño nuevo. Torso de frente: la derecha del paciente queda a la izquierda de quien mira.
 * VV fémoro-yugular: drenaje en la cava inferior intrahepática y retorno en la aurícula derecha.
 * VA fémoro-femoral: drenaje en la aurícula derecha, retorno retrógrado por la arteria ilíaca y perfusión distal. */
(function () {
  "use strict";
  var n = 0;
  var PIEL = "M226 0C226 26 222 40 208 48C176 60 146 62 134 86C126 104 129 130 136 160C144 196 154 220 156 252C156 280 148 300 146 326C142 366 144 404 148 440H249C250 414 254 394 258 374C262 394 266 414 267 440H368C372 404 374 366 370 326C368 300 360 280 360 252C362 220 372 196 380 160C387 130 390 104 382 86C370 62 340 60 308 48C294 40 290 26 290 0Z";
  var PD = "M225 92C206 74 173 92 159 130C148 160 145 200 149 234C174 221 205 217 231 224C233 200 213 182 215 160C218 130 232 118 225 92Z";
  var PI = "M301 92C321 76 350 94 362 130C373 160 376 200 372 234C358 224 346 221 334 223C340 200 338 176 325 156C309 140 300 126 301 92Z";
  var V = {
    // venas
    cavas: "M232 0C232 26 234 44 239 62C241 80 240 110 240 150M243 184V300M243 298C238 322 214 332 208 356C203 380 201 410 200 440M243 298C250 322 282 334 290 356C298 380 302 410 304 440",
    ramas: "M298 0C298 26 292 50 272 60C260 66 248 68 241 74M172 74C196 62 222 62 238 68",
    hepat: "M198 262C216 250 230 244 241 238M214 276C226 262 234 252 242 244M282 248C268 242 256 238 246 236",
    // arterias
    aorta: "M257 150C251 114 255 86 271 84C289 83 292 100 290 126C288 180 278 230 277 290",
    iliacas: "M277 288C272 318 206 326 194 356C187 380 185 410 184 440M277 288C282 318 308 330 314 356C320 380 322 410 323 440",
    troncos: "M262 90C256 72 250 62 249 44C248 28 247 14 247 0M252 66C228 56 200 58 168 82M271 84C276 60 279 30 279 0M281 87C292 66 316 60 352 82",
    pulm: "M271 150C274 134 277 126 283 118M283 119C296 110 308 110 322 118M282 120C262 116 236 118 212 126"
  };
  var S = {
    vv: {
      dren: "M243 226V298C240 322 214 332 208 356C204 374 203 384 202 396C199 420 182 430 152 426C106 420 96 366 58 366",
      ret: "M58 206C58 110 92 34 168 16C206 7 230 6 233 32C236 52 240 62 240 84V146C240 156 244 163 251 168",
      poros: [238, 250, 262, 274, 286], punta: "M246 161L257 173L243 173Z",
      t: "ECMO venovenosa fémoro-yugular: la sangre sale por la vena femoral, desde la cava inferior, pasa por la bomba y el oxigenador y vuelve por la yugular a la aurícula derecha"
    },
    va: {
      dren: "M241 158C243 176 243 186 243 200V298C250 322 282 334 290 356C296 374 299 386 300 398C299 424 262 434 214 431C142 426 100 366 58 366",
      ret: "M58 206C58 156 136 154 141 214C146 282 126 352 142 392C156 416 180 414 186 388C188 372 190 364 194 356C198 347 207 340 218 334",
      poros: [172, 186, 200, 214, 228, 242, 256], punta: "M229 328L220 339L214 330Z",
      dist: "M135 366C122 402 140 434 168 424C180 420 184 428 184 440",
      t: "ECMO venoarterial fémoro-femoral: la sangre sale por la vena femoral, desde la aurícula derecha, pasa por la bomba y el oxigenador y vuelve por la arteria femoral, a contracorriente en la aorta"
    }
  };
  function vaso(d, w, c, b) { return '<path d="' + d + '" stroke="' + b + '" stroke-width="' + (w + 2.4) + '"/><path d="' + d + '" stroke="' + c + '" stroke-width="' + w + '"/>'; }
  function tubo(d, c, o) { return '<path d="' + d + '" stroke="#060D13" stroke-opacity=".45" stroke-width="11"/><path d="' + d + '" stroke="' + o + '" stroke-width="8.400"/><path d="' + d + '" stroke="' + c + '" stroke-width="6"/><path class="fl" d="' + d + '" stroke="#fff" stroke-opacity=".75" stroke-width="2.200" stroke-dasharray="1 13"/>'; }

  /* m: "vv" o "va". o.rot: con rótulos. o.caja: viewBox (para recortar). o.mudo: decorativo. */
  function soporte(m, o) {
    o = o || {};
    var s = S[m], k = "sd" + (++n), u = function (x) { return "url(#" + k + x + ")"; }, va = m === "va";
    var ven = "#3F6FA3", venB = "#82AEDD", art = "#A33E3C", artB = "#E58B85";
    return '<svg class="n-dib" viewBox="' + (o.caja || "0 0 400 440") + '"' + (o.ajuste ? ' preserveAspectRatio="' + o.ajuste + '"' : "") + (o.mudo ? ' aria-hidden="true"' : ' role="img" aria-label="' + s.t + '"') + '><defs>' +
      '<linearGradient id="' + k + 'p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5B7385" stop-opacity=".62"/><stop offset=".55" stop-color="#3A4E5D" stop-opacity=".5"/><stop offset="1" stop-color="#2A3A47" stop-opacity=".55"/></linearGradient>' +
      '<radialGradient id="' + k + 'l" cx=".45" cy=".35" r=".8"><stop offset="0" stop-color="#E9B3B0" stop-opacity=".72"/><stop offset="1" stop-color="#9A5C62" stop-opacity=".5"/></radialGradient>' +
      '<linearGradient id="' + k + 'd" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#86B0DC"/><stop offset="1" stop-color="#3C6796"/></linearGradient>' +
      '<linearGradient id="' + k + 'i" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#EE8A83"/><stop offset="1" stop-color="#A93230"/></linearGradient>' +
      '<linearGradient id="' + k + 'h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9C6A55" stop-opacity=".75"/><stop offset="1" stop-color="#6E4538" stop-opacity=".6"/></linearGradient>' +
      '<linearGradient id="' + k + 'o" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#4E8FD8"/><stop offset=".45" stop-color="#8A6FB0"/><stop offset="1" stop-color="#E8605A"/></linearGradient></defs>' +
      // cuerpo
      '<path d="' + PIEL + '" fill="' + u("p") + '" stroke="#9DB4C4" stroke-opacity=".7" stroke-width="1.600"/>' +
      '<g class="pu"><path d="' + PD + '" fill="' + u("l") + '"/><path d="' + PI + '" fill="' + u("l") + '"/><g fill="none" stroke="#5E3338" stroke-opacity=".55" stroke-width="1.400" stroke-linecap="round"><path d="M150 176C176 168 198 180 214 204M157 138C178 146 200 150 216 152M364 138C352 166 346 196 340 222"/></g></g>' +
      '<path d="M258 0V74M258 74C244 84 232 92 222 104M258 74C272 84 288 92 304 104" fill="none" stroke="#C4D2DC" stroke-opacity=".5" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M152 244C190 224 246 226 304 238C310 248 292 258 272 264C232 282 192 304 166 292C152 278 148 260 152 244Z" fill="' + u("h") + '"/>' +
      '<g fill="none" stroke-linecap="round" stroke-linejoin="round">' + vaso(V.hepat, 3, ven, venB) + vaso(V.cavas, 13, ven, venB) + vaso(V.iliacas, 8, art, artB) + vaso(V.troncos, 6, art, artB) + vaso(V.aorta, 13, art, artB) + vaso(V.ramas, 7, ven, venB) + '</g>' +
      // corazón
      '<g class="co"><path d="M286 142C290 130 304 130 311 140C314 149 305 152 298 150Z" fill="#B5423F"/><path d="M284 142C301 139 319 152 327 172C333 192 331 209 320 217C316 216 315 214 314 212C306 190 296 166 284 142Z" fill="' + u("i") + '" stroke="#F4B5B0" stroke-width="1.200"/>' +
      '<path d="M236 134C221 141 215 158 218 175C221 191 234 199 247 197C256 180 256 152 250 137Z" fill="' + u("d") + '" stroke="#BCD6F0" stroke-width="1.200"/><path d="M249 139C262 133 276 135 284 142C296 166 306 190 314 212C294 217 262 211 240 197C251 180 253 158 249 139Z" fill="' + u("d") + '" stroke="#BCD6F0" stroke-width="1.200"/>' +
      '<g fill="none" stroke-linecap="round">' + vaso(V.pulm, 10, ven, venB) + '<path d="M257 150C253 128 253 112 257 100" stroke="' + artB + '" stroke-width="15.400"/><path d="M257 150C253 128 253 112 257 98" stroke="' + art + '" stroke-width="13"/><path d="M288 150C297 168 306 190 313 208" stroke="#F4D9A0" stroke-opacity=".8" stroke-width="1.600"/><path d="M252 142C257 160 256 180 246 194" stroke="#1F3F63" stroke-opacity=".55" stroke-width="1.600"/></g></g>' +
      // gas, bomba y oxigenador
      '<path d="M0 248H30" stroke="#8FD1A8" stroke-width="5" stroke-linecap="round"/><path class="fl" d="M0 248H30" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-dasharray="1 13" stroke-linecap="round"/>' +
      '<g fill="none" stroke-linecap="round" stroke-linejoin="round">' + tubo(s.dren, "#3E86DB", "#A9CCF2") + tubo("M35 372C22 352 38 330 38 296", "#3E86DB", "#A9CCF2") + tubo(s.ret, "#DC403A", "#F6B2AD") + (s.dist ? '<path d="' + s.dist + '" stroke="#F6B2AD" stroke-width="5"/><path d="' + s.dist + '" stroke="#DC403A" stroke-width="3.200"/>' : "") + '</g>' +
      '<g fill="#fff">' + s.poros.map(function (y) { return '<circle cx="243" cy="' + y + '" r="1.500"/>'; }).join("") + '</g><path d="' + s.punta + '" fill="#F6B2AD"/>' +
      '<rect x="28" y="204" width="60" height="92" rx="13" fill="' + u("o") + '" stroke="#E6EDF2" stroke-width="2.600"/><path d="M40 216V284M49 216V284M58 216V284M67 216V284M76 216V284" stroke="#fff" stroke-opacity=".42" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="58" cy="366" r="25" fill="#16222C" stroke="#E6EDF2" stroke-width="2.600"/><circle cx="58" cy="366" r="18" fill="#2F6CB3" fill-opacity=".55"/><g class="gi"><path d="M58 366C60 356 66 352 73 354M58 366C66 372 66 380 61 384M58 366C48 367 43 361 44 354" fill="none" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/><circle cx="58" cy="366" r="4" fill="#fff"/></g>' +
      (o.rot ? '<g font-family="Red Hat Text" font-weight="600" font-size="15" fill="#fff"><text x="4" y="236" fill="#A9DDBD">O₂</text><text x="52" y="317" stroke="#15212A" stroke-width="5" paint-order="stroke">Oxigenador</text><text x="58" y="411" text-anchor="middle" stroke="#15212A" stroke-width="5" paint-order="stroke">Bomba</text></g>' : "") + '</svg>';
  }
  // ---------- láminas de las perlas (fondo oscuro, 320 × 240) ----------
  var AZ = "#3E86DB", AZ2 = "#A9CCF2", RO = "#DC403A", RO2 = "#F6B2AD", VE = "#5FC08A";
  function ln(d, c, w, x) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (x || "") + '/>'; }
  function tb(d, c, o, w) { return ln(d, o, w || 13) + ln(d, c, (w || 13) - 3.5) + ln(d, "#fff", 2.4, ' class="fl" stroke-opacity=".7" stroke-dasharray="1 13"'); }
  function oxi(x, y, w, h, id) { var l = ""; for (var i = 1; i < 5; i++) l += "M" + (x + w * i / 5) + " " + (y + 12) + "v" + (h - 24); return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="13" fill="url(#' + id + ')" stroke="#E6EDF2" stroke-width="2.600"/>' + ln(l, "#fff", 3, ' stroke-opacity=".42"'); }
  function bom(x, y, r) { var k = r / 25; return '<g transform="translate(' + x + " " + y + ") scale(" + k + ')"><circle r="25" fill="#16222C" stroke="#E6EDF2" stroke-width="2.600"/><circle r="18" fill="#2F6CB3" fill-opacity=".55"/><g class="gi">' + ln("M0 0C2-10 8-14 15-12M0 0C8 6 8 14 3 18M0 0C-10 1-15-5-14-12", "#fff", 3.4) + '<circle r="4" fill="#fff"/></g></g>'; }
  function t(x, y, s, z, c, a) { return '<text x="' + x + '" y="' + y + '" font-family="Red Hat Display" font-weight="700" font-size="' + (z || 16) + '" fill="' + (c || "#fff") + '" text-anchor="' + (a || "middle") + '">' + s + '</text>'; }
  var LAM = {
    hemofiltro: function (g) { return tb("M-10 156H74", AZ, AZ2) + tb("M110 156H158", AZ, AZ2) + tb("M222 156H266V52H-10", RO, RO2) + bom(92, 156, 25) + oxi(160, 114, 62, 82, g) + tb("M240 156V216H134V156", "#2E9465", "#A9DDBD", 9) + '<rect x="156" y="203" width="64" height="26" rx="13" fill="#DDF3E6"/>' + ln("M172 211v10M184 211v10M196 211v10M206 211v10", "#2E9465", 3); },
    membrana: function (g) { return tb("M-10 166H92", AZ, AZ2) + tb("M224 76H330", RO, RO2) + oxi(92, 40, 132, 160, g) + '<g fill="#3A0D10"><path d="M100 176c8-12 20-4 30-10s16 4 26 2 4 18-8 20-44 8-48-12Z"/><circle cx="182" cy="182" r="7"/><circle cx="199" cy="172" r="4.500"/></g><g fill="#16222C" stroke="#E6EDF2" stroke-width="2.600"><rect x="116" y="96" width="84" height="44" rx="22"/></g>' + t(158, 126, "ΔP", 24) + t(38, 148, "P2", 18, AZ2) + t(276, 58, "P3", 18, RO2); },
    "respirador-vv": function () { return '<g stroke="#2B3C49" stroke-width="1.500"><path d="M0 84H320M0 156H320"/></g>' + ln("M-4 66H28L36 26H84L92 66H148L156 26H204L212 66H268L276 26H330", "#F1C96E", 5) + ln("M-4 122H30V94C40 112 62 120 88 121V150C98 130 118 123 148 122V94C160 112 184 120 208 121V150C218 130 238 123 268 122V94C280 112 300 118 330 121", "#7FB8EC", 5) + ln("M-4 222H30C44 186 64 178 88 176C98 208 118 220 148 222C164 186 184 178 208 176C218 208 238 220 268 222C284 190 300 180 330 178", "#8FDBAE", 5); },
    destete: function () { return '<path d="M0 206H320" stroke="#4A5F6E" stroke-width="2"/>' + [[34, 150], [92, 112], [150, 74], [208, 38]].map(function (b, i) { return '<rect x="' + b[0] + '" y="' + (206 - b[1]) + '" width="44" height="' + b[1] + '" rx="8" fill="#3E86DB" fill-opacity="' + (1 - i * .2) + '"/>'; }).join("") + ln("M34 176C96 168 150 128 206 84C232 64 250 54 274 50", "#F0837D", 6) + '<path d="M292 70C270 54 262 46 262 34c0-9 7-15 15-15 7 0 12 4 15 9 3-5 8-9 15-9 8 0 15 6 15 15 0 12-8 20-30 36Z" fill="#E0504B" class="co"/>'; },
    cavitacion: function () { return tb("M-10 60H120C156 60 168 84 168 118V132", AZ, AZ2, 30) + bom(196, 158, 58) + '<g fill="#DCEBFA" fill-opacity=".92" stroke="#fff" stroke-width="1.500"><circle cx="160" cy="84" r="11"/><circle cx="176" cy="108" r="8"/><circle cx="160" cy="122" r="6"/><circle cx="190" cy="136" r="9"/><circle cx="214" cy="150" r="6"/><circle cx="142" cy="66" r="6"/></g>' + t(52, 112, "P1 −", 22, AZ2); },
    arlequin: function (g) { var c = '<path d="M160 12c15 0 26 12 26 28s-11 29-26 29-26-13-26-29 11-28 26-28ZM146 64v12c-30 5-62 10-68 42l-10 132h184l-10-132c-6-32-38-37-68-42V64Z" fill="'; return '<defs><linearGradient id="' + g + 'a" x1="0" y1="0" x2="0" y2="1"><stop offset=".4" stop-color="#3B6EA8"/><stop offset=".6" stop-color="#8A4A78"/><stop offset=".78" stop-color="#C23D39"/></linearGradient></defs>' + c + 'url(#' + g + 'a)" fill-opacity=".62" stroke="#C9D8E4" stroke-width="2.200"/>' + ln("M150 142C142 104 158 92 170 94C184 96 184 110 182 128", AZ2, 17) + ln("M150 142C142 104 158 92 170 94C184 96 184 110 182 128", AZ, 13) + ln("M181 176V250", RO2, 17) + ln("M181 176V250", RO, 13) + '<circle cx="182" cy="152" r="21" fill="#7E4BA6" stroke="#fff" stroke-width="3"/>' + ln("M182 144v16M174 152h16", "#fff", 3) + '<path class="co" d="M146 184c-20-14-28-22-28-34 0-9 7-15 14-15 6 0 11 3 14 8 3-5 8-8 14-8" fill="#E0504B" fill-opacity=".9"/>'; },
    condensacion: function () { var s = ""; [44, 104, 164].forEach(function (y, i) { s += '<rect x="-20" y="' + y + '" width="360" height="34" rx="17" fill="#2C4453" stroke="#9DB4C4" stroke-width="2"/>' + ln("M0 " + (y + 17) + "H" + (i === 1 ? 126 : 320), VE, 3.4, ' class="fl" stroke-dasharray="1 15"'); }); return '<rect width="320" height="240" fill="#7A2A2C" fill-opacity=".55"/>' + s + '<g fill="#8CC7F2" fill-opacity=".92" stroke="#E3F3FF" stroke-width="1.600"><ellipse cx="164" cy="121" rx="31" ry="14.500"/><circle cx="222" cy="125" r="9"/><circle cx="256" cy="118" r="6"/><path d="M288 200c8 11 12 17 12 23a12 12 0 0 1-24 0c0-6 4-12 12-23Z"/></g>'; }
  };
  function perla(id) {
    var k = "pl" + (++n);
    return LAM[id] ? '<svg class="n-dib n-lam" viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="' + k + '" x1="0" y1=".5" x2="1" y2=".5"><stop offset="0" stop-color="#4E8FD8"/><stop offset=".5" stop-color="#8A6FB0"/><stop offset="1" stop-color="#E8605A"/></linearGradient></defs>' + LAM[id](k) + '</svg>' : "";
  }

  // ---------- el circuito de la ronda: los valores van encima, en HTML ----------
  function circuito() {
    return '<svg class="n-dib" viewBox="0 0 360 150" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="n-cx" x1="0" y1=".5" x2="1" y2=".5"><stop offset="0" stop-color="#4E8FD8"/><stop offset=".5" stop-color="#8A6FB0"/><stop offset="1" stop-color="#E8605A"/></linearGradient></defs>' +
      tb("M-10 86H126", AZ, AZ2) + tb("M126 86H232", AZ, AZ2) + tb("M262 86H370", RO, RO2) + bom(126, 86, 27) + ln("M258 30V46", "#8FD1A8", 5) + oxi(226, 48, 64, 78, "n-cx") + '</svg>';
  }

  // ---------- iconos de las causas de VA (24 × 24, trazo) ----------
  var COR = "M12 20.500S4 15.700 2.800 10.600C2 7 4.200 4.300 7.200 4.300c2.100 0 3.800 1.200 4.800 2.900 1-1.700 2.700-2.900 4.800-2.900 3 0 5.200 2.700 4.400 6.300C20 15.700 12 20.500 12 20.500Z";
  var CAUSA = {
    iam: "M13 7.500l-3 4.500h4l-2.500 4.500", tormenta: null, miocarditis: "M12 9v6M9.400 10.500l5.200 3M14.600 10.500l-5.200 3", takotsubo: null, periparto: null, descompensacion: "M8.500 9.500l3.500 4 3.500-4", postcardiotomia: "M12 8v9M10 10h4M10 12.500h4M10 15h4", injerto: "M9 12.200h6M12 9.200v6", ecpr: null, tep: null, htp: null
  };
  function causa(k) {
    var c = CAUSA[k], x = {
      tormenta: '<path d="M2 13h3l2-7 2.500 12 2.500-14 2.500 13 2-6 1.500 2H22"/>',
      takotsubo: '<path d="M9 3h6l-.8 4.500C18 9 19.500 12 18.600 15.500 17.800 18.800 15 21 12 21s-5.800-2.200-6.600-5.500C4.500 12 6 9 9.800 7.500Z"/><path d="M9.800 7.500h4.400"/>',
      periparto: '<circle cx="11" cy="4.500" r="2"/><path d="M9.500 21v-5.500L8 13l1-4.500h3c2.700.8 4.500 2.600 4.500 4.800s-1.700 3.200-4 3.200V21"/>',
      ecpr: '<path d="M4 20h16"/><path d="M7 16c1.500-2 3-2.500 5-2.500s3.500.5 5 2.500"/><path d="M12 3v8M9 8l3 3 3-3"/>',
      tep: '<path d="M12 3v7M12 10c0 2-2 2.500-3 3.500M12 10c0 2 2 2.500 3 3.500"/><path d="M9 7.500C5.500 8 3 13 3 17c0 2.500 1 4 3 3.700 2.500-.4 4-1.700 4-4V9M15 7.500c3.500.5 6 5.500 6 9.500 0 2.500-1 4-3 3.700-2.500-.4-4-1.700-4-4V9"/><circle cx="6.500" cy="15.500" r="1.400" fill="currentColor"/>',
      htp: '<path d="M4 18a9.500 9.500 0 1 1 16 0"/><path d="M12 14l4.500-5"/><circle cx="12" cy="14" r="1.300" fill="currentColor"/><path d="M6.500 12.500h.01M8.500 8.500h.01M12 7h.01"/>',
      pci: '<path d="M3 8.500h18M3 15.500h18"/><path d="M5 8.500l3.500 7 3.500-7 3.500 7 3.500-7"/>',
      septica: '<circle cx="12" cy="12" r="5"/><path d="M12 3.500V7M12 17v3.500M3.500 12H7M17 12h3.500M6 6l2.500 2.500M15.500 15.500L18 18M18 6l-2.500 2.500M8.500 15.500L6 18"/>',
      toxicos: '<rect x="3" y="8.500" width="18" height="7" rx="3.500" transform="rotate(-40 12 12)"/><path d="M9.700 9.300l4.600 5.400"/>',
      anafilaxia: '<path d="M12 3.500l9 16H3Z"/><path d="M12 10v4.500M12 17h.01"/>',
      hipotermia: '<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500L12 7l2.500-2.500M9.500 19.500L12 17l2.500 2.500"/>',
      vd: '<path d="' + COR + '"/><path d="M12 7.200c-1.500 4.500 1 8 0 13"/>'
    }[k];
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (x || '<path d="' + COR + '"/>' + (c ? '<path d="' + c + '"/>' : "")) + '</svg>';
  }
  window.ECMO_DIBUJOS = { soporte: soporte, perla: perla, circuito: circuito, causa: causa };
})();
