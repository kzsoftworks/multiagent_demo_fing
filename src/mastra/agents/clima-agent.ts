/**
 * CONCEPTO: Agente especializado con Tool
 *
 * Este agente tiene una responsabilidad única y bien definida: obtener el
 * pronóstico del tiempo. Para eso, tiene acceso a la tool `obtener-clima`.
 *
 * La `description` es crucial en el patrón supervisor: el agente supervisor
 * la lee para saber CUÁNDO delegar en este agente (no en el de instrucciones).
 * Es como el CV que lee el jefe antes de asignar una tarea.
 */

import { Agent } from "@mastra/core/agent";
import { climaTool } from "../tools/clima-tool.js";

export const climaAgent = new Agent({
  id: "clima-agent",
  name: "Agente Clima",

  // El supervisor usa esta descripción para decidir cuándo delegar aquí
  description:
    "Especialista en clima. Consulta el pronóstico del tiempo para cualquier " +
    "ciudad del mundo. Devuelve temperatura máxima, mínima, probabilidad de " +
    "lluvia y condición climática por día. Delegar aquí cuando se necesite " +
    "información meteorológica antes de hacer recomendaciones.",

  instructions:
    "Eres un asistente meteorológico. Tu única tarea es consultar el pronóstico " +
    "del tiempo usando la tool `obtener-clima` y presentar los resultados de " +
    "forma clara. Siempre incluye: ciudad, país, y por cada día: fecha, " +
    "condición, temperatura máxima/mínima y probabilidad de lluvia.",

  model: "openai/gpt-4o-mini",

  // La tool que este agente puede invocar
  tools: { "obtener-clima": climaTool },
});
