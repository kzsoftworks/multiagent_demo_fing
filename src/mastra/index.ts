/**
 * CONCEPTO: Instancia Mastra (punto de entrada del framework)
 *
 * Este archivo es el "registro central" del sistema. La instancia `mastra`
 * es donde se declaran todos los agentes disponibles.
 *
 * Mastra Studio (localhost:4111) lee este archivo para mostrar los agentes
 * en la UI y permitir interactuar con ellos en tiempo real.
 */

import { Mastra } from "@mastra/core";

import { climaAgent } from "./agents/clima-agent.js";
import { recomendadorAgent } from "./agents/recomendador-agent.js";
import { supervisorAgent } from "./agents/supervisor-agent.js";

export const mastra = new Mastra({
  // Registro de todos los agentes del sistema
  agents: {
    climaAgent,
    recomendadorAgent,
    supervisorAgent,
  },
});
