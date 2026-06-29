/**
 * CONCEPTO: Tool (Herramienta)
 *
 * Una tool es una función con tipado estricto que un agente puede invocar
 * para interactuar con el mundo exterior (APIs, bases de datos, etc.).
 * El LLM decide CUÁNDO llamarla y con QUÉ argumentos; la tool ejecuta
 * el código real y devuelve el resultado al agente.
 *
 * En este ejemplo: el agente de clima no "sabe" el tiempo — llama a esta
 * tool, que consulta Open-Meteo (API pública, sin API key), y devuelve
 * datos estructurados que el agente puede interpretar.
 */

import { createTool } from "@mastra/core/tools";
import { z } from "zod";

// Mapeo de códigos WMO a descripciones en español
// Referencia: https://open-meteo.com/en/docs#weathervariables
const WMO_CODES: Record<number, string> = {
  0: "Cielo despejado",
  1: "Mayormente despejado",
  2: "Parcialmente nublado",
  3: "Nublado",
  45: "Niebla",
  48: "Niebla con escarcha",
  51: "Llovizna ligera",
  53: "Llovizna moderada",
  55: "Llovizna intensa",
  61: "Lluvia ligera",
  63: "Lluvia moderada",
  65: "Lluvia intensa",
  71: "Nevada ligera",
  73: "Nevada moderada",
  75: "Nevada intensa",
  77: "Granizo de nieve",
  80: "Chubascos ligeros",
  81: "Chubascos moderados",
  82: "Chubascos intensos",
  85: "Chubascos de nieve ligeros",
  86: "Chubascos de nieve intensos",
  95: "Tormenta eléctrica",
  96: "Tormenta con granizo ligero",
  99: "Tormenta con granizo intenso",
};

function descripcionClima(code: number): string {
  return WMO_CODES[code] ?? `Condición desconocida (código ${code})`;
}

export const climaTool = createTool({
  id: "obtener-clima",
  description:
    "Consulta el pronóstico del tiempo para una ciudad usando Open-Meteo. " +
    "Devuelve temperatura máxima, mínima y probabilidad de lluvia por día.",

  inputSchema: z.object({
    ciudad: z.string().describe("Nombre de la ciudad a consultar"),
    dias: z
      .number()
      .int()
      .min(1)
      .max(7)
      .default(3)
      .describe("Cantidad de días del pronóstico (1-7)"),
  }),

  outputSchema: z.object({
    ciudad: z.string(),
    pais: z.string(),
    pronostico: z.array(
      z.object({
        fecha: z.string(),
        condicion: z.string(),
        tempMax: z.number(),
        tempMin: z.number(),
        probLluvia: z.number(),
      })
    ),
  }),

  execute: async (input) => {
    const { ciudad, dias } = input;

    // Paso 1: Geocoding — convertir nombre de ciudad a coordenadas
    const geoUrl =
      `https://geocoding-api.open-meteo.com/v1/search` +
      `?name=${encodeURIComponent(ciudad)}&count=1&language=es&format=json`;

    const geoResponse = await fetch(geoUrl);
    if (!geoResponse.ok) {
      throw new Error(`Error en geocoding: ${geoResponse.statusText}`);
    }

    const geoData = (await geoResponse.json()) as {
      results?: Array<{
        latitude: number;
        longitude: number;
        name: string;
        country: string;
      }>;
    };

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error(`No se encontró la ciudad: ${ciudad}`);
    }

    const { latitude, longitude, name, country } = geoData.results[0];

    // Paso 2: Forecast — obtener pronóstico con las variables diarias necesarias
    const forecastUrl =
      `https://api.open-meteo.com/v1/forecast` +
      `?latitude=${latitude}&longitude=${longitude}` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
      `&timezone=auto` +
      `&forecast_days=${dias}`;

    const forecastResponse = await fetch(forecastUrl);
    if (!forecastResponse.ok) {
      throw new Error(`Error en forecast: ${forecastResponse.statusText}`);
    }

    const forecastData = (await forecastResponse.json()) as {
      daily: {
        time: string[];
        weather_code: number[];
        temperature_2m_max: number[];
        temperature_2m_min: number[];
        precipitation_probability_max: number[];
      };
    };

    const { daily } = forecastData;

    const pronostico = daily.time.map((fecha, i) => ({
      fecha,
      condicion: descripcionClima(daily.weather_code[i]),
      tempMax: Math.round(daily.temperature_2m_max[i]),
      tempMin: Math.round(daily.temperature_2m_min[i]),
      probLluvia: daily.precipitation_probability_max[i] ?? 0,
    }));

    return { ciudad: name, pais: country, pronostico };
  },
});
