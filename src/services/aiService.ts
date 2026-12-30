import { AIBreakdownResponse } from '../types';

const API_KEY = import.meta.env.VITE_AI_API_KEY;
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${API_KEY}`

// El System Prompt define las reglas estrictas de la IA (El Proceso)
const SYSTEM_PROMPT = `Eres un asistente experto en productividad. 
El usuario te dará un objetivo general. Tu misión es desglosarlo en un máximo de 5 subtareas concretas.
Debes asignar a cada subtarea una prioridad válida estrictamente en minúsculas: 'high', 'medium' o 'low'.
Tu respuesta debe ser ÚNICAMENTE un objeto JSON válido con esta estructura exacta:
{
  "subtasks": [
    { "text": "Subtarea 1", "priority": "high" },
    { "text": "Subtarea 2", "priority": "medium" }
  ]
}
No incluyas formato Markdown (como \`\`\`json), solo el texto JSON crudo.`;

export const breakDownGoalWithAI = async (goal: string): Promise<AIBreakdownResponse> => {
  //Armamos el cuerpo de la petición POST que exige Gemini
  const requestBody = {
    contents: [
      {
        parts: [
          { text: SYSTEM_PROMPT},
          { text: `Objetivo del usuario: ${goal}`}
        ]
      }
    ],
    generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            subtasks: {
              type: 'ARRAY',
              items: {
                type: 'OBJECT',
                properties: {
                  text: { type: 'STRING' },
                  priority: {
                    type: 'STRING',
                    enum: ['high', 'medium', 'low']
                  }
                },
                required: ['text', 'priority']
              }
            }
          },
          required: ['subtasks']
        }
      }
  };

  try {
    //Ejecutamos el fetch (POST) y esperamos (await)
    const response = await fetch(GEMINI_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error(`Error HTTP de Gemini: ${response.status}`);
    }

    const data = await response.json();

    //Extraemos el texto crudo que nos devolvió Gemini
    const rawJsonString = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if(!rawJsonString){
      throw new Error(`La IA devolvió una respuesta vacía.`);
    }

    //Convertimos el string a nuestro objeto tipado AIBreakdownResponse
    const parsedResponse: AIBreakdownResponse = JSON.parse(rawJsonString);
    
    if(!Array.isArray(parsedResponse.subtasks)){
      throw new Error(`Formato inesperado: falta el arreglo subtasks.`);
    }
    
    return parsedResponse;

  } catch (error) {
    console.error('Error al comunicarse con Gemini:', error)
    throw error;
  }
}
