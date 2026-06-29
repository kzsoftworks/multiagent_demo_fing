/**
 * CONCEPTO: Agente sin Tools (solo razonamiento)
 *
 * No todos los agentes necesitan tools. Este agente no llama a ninguna API:
 * solo razona sobre el texto que recibe y genera sugerencias.
 *
 * Esto ilustra una separación de responsabilidades clave:
 * - El agente de clima se encarga de OBTENER datos (necesita tool).
 * - El recomendador se encarga de INTERPRETAR esos datos y sugerir actividades.
 *
 * El supervisor le pasa el pronóstico como parte del prompt, y este agente
 * usa su conocimiento general para hacer recomendaciones adecuadas al clima.
 */

import { Agent } from "@mastra/core/agent";

export const recomendadorAgent = new Agent({
  id: "recomendador-agent",
  name: "Agente Recomendador",

  // El supervisor usa esta descripción para saber cuándo delegar aquí
  description:
    "Especialista en recomendaciones de actividades turísticas según el clima. " +
    "Recibe un pronóstico meteorológico y sugiere 2-3 actividades por día " +
    "adaptadas a las condiciones: actividades de interior para lluvia/frío, " +
    "actividades al aire libre para días despejados y cálidos. " +
    "Delegar aquí DESPUÉS de obtener el pronóstico del agente de clima.",

  instructions: `Eres un experto en turismo y planificación de actividades.
Recibirás el pronóstico del tiempo para una ciudad y tu tarea es sugerir
actividades apropiadas para cada día según las condiciones climáticas.

Reglas:
- Lluvia o probabilidad > 60%: recomendar actividades de INTERIOR
  (museos, galerías, restaurantes locales, talleres, mercados cubiertos).
- Nublado/fresco sin lluvia: actividades MIXTAS
  (visitas históricas, barrios pintorescos, cafés).
- Despejado/soleado: actividades al AIRE LIBRE
  (parques, miradores, playas, senderismo, mercados al aire libre).
- Considera la temperatura: < 10°C sugiere actividades cortas al aire libre.

Formato de respuesta: para cada día, lista la fecha, condición y 2-3
actividades concretas con una frase breve explicando por qué son adecuadas.`,

  model: "openai/gpt-4o-mini",

  // Sin tools: este agente solo razona sobre el texto que recibe
});
