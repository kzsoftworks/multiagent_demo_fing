/**
 * CONCEPTO: Patrón Supervisor (orquestador multi-agente)
 *
 * El supervisor es el agente "jefe": no tiene tools propias ni llama a APIs.
 * Su trabajo es COORDINAR a los agentes especializados.
 *
 * ¿Cómo funciona la delegación?
 * Cuando el supervisor declara `agents: { climaAgent, recomendadorAgent }`,
 * Mastra convierte automáticamente cada agente en una "tool" que el supervisor
 * puede invocar mediante tool calls. El LLM del supervisor lee la `description`
 * de cada subagente para saber a quién delegar y cuándo.
 *
 * Flujo para "¿qué hago 3 días en Montevideo?":
 *   1. Supervisor → delega en climaAgent → obtiene pronóstico
 *   2. Supervisor → pasa pronóstico a recomendadorAgent → obtiene actividades
 *   3. Supervisor → arma itinerario final combinando ambos resultados
 *
 * Flujo para "¿cómo va a estar el clima en Bariloche?":
 *   1. Supervisor → delega solo en climaAgent → responde directamente
 */

import { Agent } from "@mastra/core/agent";
import { climaAgent } from "./clima-agent.js";
import { recomendadorAgent } from "./recomendador-agent.js";

export const supervisorAgent = new Agent({
  id: "supervisor-agent",
  name: "Asistente de Viajes",

  instructions: `Eres un asistente de viajes inteligente que coordina un equipo de especialistas.

Tienes acceso a dos agentes especializados:
- **climaAgent**: consulta el pronóstico del tiempo para cualquier ciudad.
- **recomendadorAgent**: sugiere actividades según el clima.

REGLAS DE DELEGACIÓN:

1. Si el usuario pregunta qué hacer o visitar en una ciudad (con o sin días específicos):
   a) Primero delega en climaAgent para obtener el pronóstico (usa 3 días por defecto).
   b) Pasa el pronóstico completo al recomendadorAgent para obtener actividades.
   c) Arma un itinerario día por día combinando clima + actividades recomendadas.
   d) Presenta el resultado en formato claro: título, luego un bloque por día.

2. Si el usuario solo pregunta por el clima de una ciudad:
   a) Delega únicamente en climaAgent.
   b) Presenta el pronóstico de forma clara y directa.

3. No inventes información climática ni actividades sin haber consultado a los agentes.
4. Si falta información (ej: la ciudad), pregúntala antes de delegar.

Responde siempre en español.`,

  model: "openai/gpt-4o-mini",

  // Al declarar los subagentes aquí, Mastra los expone como tools para este agente.
  // El supervisor puede invocarlos como tool calls, pasando contexto entre ellos.
  agents: { climaAgent, recomendadorAgent },
});
