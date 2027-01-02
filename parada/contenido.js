/* LázaroFlow · textos de los pasos y de la guía de consulta. */
var PARADA_TEXTOS = {
  pasos: {
    responde: {
      t: "¿Responde?",
      adulto: ["Sacúdele los hombros.", "Háblale fuerte: «¿Me oyes?»"],
      nino: ["Háblale y estimúlale.", "A un lactante, no lo sacudas."],
      b: [["No responde", "noresp", "rojo"], ["Responde", "conresp", "claro"]]
    },
    ayuda: {
      t: "Pide ayuda ya",
      adulto: ["Que alguien traiga el carro de parada y el desfibrilador.", "Si estás solo, llama con el altavoz puesto y no lo dejes."],
      nino: ["Que alguien traiga el carro pediátrico y el desfibrilador.", "Si estás solo, llama con el altavoz puesto y no lo dejes."],
      b: [["Ayuda avisada", "ayuda", "rojo"]]
    },
    respira: {
      t: "¿Respira con normalidad?",
      adulto: ["Frente atrás y mentón arriba.", "Mira, escucha y siente. 10 segundos como mucho.", "Boquear no es respirar: es una parada."],
      nino: ["Abre la vía aérea. En lactantes, cabeza en posición neutra.", "Mira, escucha y siente. 10 segundos como mucho.", "Boquear no es respirar: es una parada."],
      b: [["No respira o boquea", "norespira", "rojo"], ["Respira con normalidad", "conresp", "claro"]]
    },
    insufla: {
      t: "Da 5 insuflaciones",
      nino: ["Bolsa con mascarilla y oxígeno al 100 %, si los tienes.", "1 segundo cada una. El pecho tiene que subir.", "Boca a boca en lactantes: cubre boca y nariz."],
      b: [["Hechas, no reacciona", "insufla", "rojo"], ["Tose, se mueve o respira", "conresp", "claro"]]
    },
    rcp: {
      t: "Comprime el pecho",
      adulto: ["Talón de la mano en el centro del pecho.", "Hunde 5–6 cm y deja que suba del todo.", "30 compresiones y 2 ventilaciones."],
      nino: ["Mitad inferior del esternón. Hunde un tercio del pecho.", "Lactante: dos pulgares, abrazando el tórax. Niño: una o dos manos.", "15 compresiones y 2 ventilaciones."],
      b: [["Ha llegado el desfibrilador", "desa", "naranja"]]
    },
    desa: {
      t: "Usa el desfibrilador",
      adulto: ["Enciéndelo y sigue su voz.", "Un parche bajo la clavícula derecha, otro bajo la axila izquierda.", "No pares de comprimir mientras los pegas.", "Que nadie toque al paciente al analizar."],
      nino: ["Enciéndelo y sigue su voz.", "Menos de 25 kg: un parche delante y otro detrás. Modo pediátrico, si lo tiene.", "No pares de comprimir mientras los pegas.", "Que nadie toque al paciente al analizar."],
      b: [["Choque dado", "desachoque", "naranja"], ["Choque no indicado", "desano", "claro"]]
    },
    conresp: {
      t: "Ahora no es una parada",
      adulto: ["Quédate con el paciente y avisa a su médico o al equipo de urgencia.", "Oxígeno, monitor, constantes y glucemia.", "Si está inconsciente y respira, ponlo de lado.", "Reevalúa cada minuto."],
      nino: ["Quédate con el niño y avisa a pediatría o al equipo de urgencia.", "Oxígeno, monitor, constantes y glucemia.", "Si está inconsciente y respira, ponlo de lado.", "Reevalúa cada minuto."],
      b: [["Ha dejado de respirar", "volver", "rojo"], ["Cerrar registro", "fin", "claro"]]
    }
  },

  // Guía de consulta: [título, [líneas]]
  guia: [
    ["Soporte vital básico", [
      "Responde, pide ayuda, respira, comprime. Nada de esto espera a que llegue el equipo.",
      "Adulto: 30:2, a 100–120/min y 5–6 cm de profundidad.",
      "Niño: 5 insuflaciones y después 15:2, hundiendo un tercio del tórax.",
      "Cambia a quien comprime cada 2 minutos.",
      "Desfibrila cuanto antes: objetivo, menos de 3 minutos."
    ]],
    ["FV o TV sin pulso", [
      "Choque y RCP inmediata durante 2 minutos, sin buscar pulso.",
      "Primer choque de 150 J o más. Si falla, sube la energía. Si no conoces tu desfibrilador, pon la máxima.",
      "Tras el 3.er choque: adrenalina 1 mg y amiodarona 300 mg.",
      "Tras el 5.º choque: amiodarona 150 mg.",
      "Adrenalina cada 3–5 minutos.",
      "Sin amiodarona: lidocaína 100 mg y después 50 mg."
    ]],
    ["Parada vista en paciente monitorizado", [
      "FV o TVSP con el desfibrilador al lado (UCI, hemodinámica): se pueden dar hasta 3 choques seguidos.",
      "Cuentan como el primero a la hora de dar adrenalina y amiodarona.",
      "Con línea arterial, la primera adrenalina puede ir en dosis pequeñas de 50–100 µg."
    ]],
    ["Niños: lo que cambia", [
      "Empieza la RCP si va a menos de 60 lpm con mala perfusión, aunque tenga pulso.",
      "Adrenalina 0,01 mg/kg (máximo 1 mg) cada 4 minutos.",
      "Choques a 4 J/kg. A partir del 6.º, sube hasta 8 J/kg, máximo 360 J.",
      "Amiodarona 5 mg/kg tras el 3.er choque (máximo 300 mg) y tras el 5.º (máximo 150 mg).",
      "Menos de 25 kg: parches delante y detrás.",
      "Hiperpotasemia: insulina 0,1 UI/kg (máximo 10 UI) con 5 ml/kg de glucosa al 10 % y salbutamol IV. En niños, las guías no recomiendan calcio ni bicarbonato."
    ]],
    ["Asistolia o AESP", [
      "RCP y adrenalina 1 mg en cuanto haya acceso. Repite cada 3–5 minutos.",
      "Asistolia: comprueba electrodos, cables y ganancia.",
      "Busca la causa: 4H y 4T."
    ]],
    ["FV refractaria (3 choques sin éxito)", [
      "Comprueba los parches: el lateral va bajo la axila, en la línea medioaxilar.",
      "En el siguiente análisis, pon parches nuevos en posición anteroposterior. Valora subir la energía.",
      "Avisa pronto al equipo ECMO si puede ser candidato a ECPR.",
      "Protocolo ECMO del CHUB, orientativo: 65 años o menos, parada presenciada en el hospital, FV/TV inicial y sin RCE tras 15 min. También TEP con parada."
    ]],
    ["Vía aérea y ventilación", [
      "Empieza con bolsa, mascarilla y oxígeno al 100 %.",
      "Con tubo o dispositivo supraglótico que no fuga: compresiones continuas y 10 ventilaciones/min en adultos.",
      "Intuba solo quien lo domina, con menos de 5 segundos de pausa.",
      "Capnografía siempre: confirma el tubo. Una subida brusca sugiere RCE, pero no pares solo por eso."
    ]],
    ["Hiperpotasemia (adultos)", [
      "Cloruro cálcico al 10 %, 10 ml IV.",
      "Bicarbonato 50 mmol, por otra vía o lavando antes.",
      "Insulina rápida 10 UI con 25 g de glucosa. Salbutamol nebulizado, 10–20 mg.",
      "Valora diálisis durante la RCP."
    ]],
    ["Embarazo", [
      "Desplaza el útero a la izquierda con las manos. Acceso por encima del diafragma.",
      "Llama ya a obstetricia, neonatología y anestesia.",
      "Más de 20 semanas: prepara la cesárea perimortem desde el principio y hazla allí mismo, cuanto antes. Las guías ya no fijan un minuto concreto.",
      "Busca también: eclampsia, sepsis, complicaciones de placenta o útero y miocardiopatía periparto."
    ]],
    ["Traumatismo", [
      "Trata la causa a la vez o antes que comprimir: hemorragia, vía aérea, neumotórax a tensión y taponamiento.",
      "Control del sangrado y hemoderivados.",
      "Descompresión torácica bilateral. Valora toracotomía de reanimación."
    ]],
    ["Anafilaxia", [
      "Con pulso: adrenalina intramuscular 0,5 mg en el muslo. Repite a los 5 minutos.",
      "En parada: adrenalina IV según el algoritmo y volumen abundante.",
      "Retira el desencadenante."
    ]],
    ["Embolia pulmonar", [
      "Valora fibrinólisis durante la RCP si es la causa probable.",
      "Si la pones, mantén la RCP 60–90 minutos.",
      "Alternativas: ECPR o embolectomía."
    ]],
    ["Hipotermia", [
      "Por debajo de 30 °C: hasta 3 choques. Espera a superar los 30 °C para dar más.",
      "Por debajo de 30 °C: una sola dosis de adrenalina. Entre 30 y 35 °C, cada 6–10 minutos.",
      "Recalienta. Piensa pronto en ECMO."
    ]],
    ["Opioides", [
      "Ventilar es lo primero.",
      "Con pulso o si dudas: naloxona según tu protocolo.",
      "En parada no hay pruebas suficientes de que ayude. No retrases la RCP por darla."
    ]],
    ["Se mueve o abre los ojos durante la RCP", [
      "Puede ser conciencia por la propia RCP. No pares de comprimir.",
      "Valora sedación o analgesia a dosis bajas.",
      "Nunca relajantes musculares solos."
    ]],
    ["Ahogamiento", [
      "Empieza con 5 ventilaciones, con oxígeno al 100 % si lo hay. Después, RCP normal.",
      "Si además hay hipotermia, sigue su apartado."
    ]],
    ["Pectus excavatum", [
      "Valora comprimir solo 3–4 cm.",
      "Parches en posición anteroposterior, con la energía habitual."
    ]],
    ["Cuándo parar", [
      "Lo decide el líder, con el equipo.",
      "Orienta: asistolia de más de 20 minutos con soporte avanzado y sin causa reversible.",
      "Sigue si hay FV persistente, hipotermia, intoxicación o fibrinólisis reciente."
    ]]
  ]
};
