# Demo Multi-Agente: Asistente de Viajes con Mastra

Demo para charla técnica que ilustra el **patrón Supervisor** usando
[Mastra](https://mastra.ai) — framework TypeScript para sistemas multi-agente.

## Arquitectura

```
Usuario
  │
  ▼
┌─────────────────────────────┐
│   Asistente de Viajes       │  ← SUPERVISOR
│   (sin tools propias)       │    Orquesta y sintetiza
└──────────┬──────────────────┘
           │ delega
    ┌──────┴──────┐
    ▼             ▼
┌───────────┐  ┌──────────────┐
│  Agente   │  │   Agente     │
│  Clima    │  │ Recomendador │
│           │  │              │
│ [tool:    │  │ (sin tools)  │
│  open-    │  │ Solo razona  │
│  meteo]   │  │ sobre clima  │
└───────────┘  └──────────────┘
```

## Requisitos

- **Node.js** >= 22.13.0 (`node --version`)
- **API Key de OpenAI** — [obtener aquí](https://platform.openai.com/api-keys)

## Instalación y arranque

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env
# Editar .env y reemplazar sk-... con tu API key real

# 3. Levantar Mastra Studio
npm run dev
```

Abre [http://localhost:4111](http://localhost:4111) en el navegador.

## Consultas de prueba

En Mastra Studio, seleccionar **"Asistente de Viajes"** y probar:

**Itinerario completo:**
> ¿Qué puedo hacer 3 días en Montevideo?

**Solo clima:**
> ¿Cómo va a estar el clima en Bariloche esta semana?

## Estructura del proyecto

```
src/mastra/
├── index.ts                    # Instancia Mastra + registro de agentes
├── tools/
│   └── clima-tool.ts           # Tool que consulta Open-Meteo (sin API key)
└── agents/
    ├── clima-agent.ts          # Agente especializado en clima
    ├── recomendador-agent.ts   # Agente de recomendaciones (sin tools)
    └── supervisor-agent.ts     # Supervisor que orquesta los otros dos
```

## Conceptos ilustrados

| Concepto | Dónde verlo |
|---|---|
| Tool con inputSchema/outputSchema/execute | `tools/clima-tool.ts` |
| Agente con tool | `agents/clima-agent.ts` |
| Agente sin tools (solo LLM) | `agents/recomendador-agent.ts` |
| Patrón Supervisor (`agents: {}`) | `agents/supervisor-agent.ts` |
| Registro central + storage | `index.ts` |
