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

    export default async function handler(req: any, res: any) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Método no permitido' });
    }

    const API_KEY = process.env.GEMINI_API_KEY;
    if (!API_KEY) {
        return res.status(500).json({ error: 'Falta configurar GEMINI_API_KEY en el servidor' });
    }

    const { goal } = req.body;
    if (!goal || typeof goal !== 'string') {
        return res.status(400).json({ error: 'Debes enviar un objetivo válido' });
    }

    const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${API_KEY}`;

    const requestBody = {
        contents: [
        {
            parts: [
            { text: SYSTEM_PROMPT },
            { text: `Objetivo del usuario: ${goal}` }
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
        const response = await fetch(GEMINI_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
        return res.status(response.status).json({ error: `Error HTTP de Gemini: ${response.status}` });
        }

        const data = await response.json();
        const rawJsonString = data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!rawJsonString) {
        return res.status(500).json({ error: 'La IA devolvió una respuesta vacía.' });
        }

        const parsedResponse = JSON.parse(rawJsonString);
        return res.status(200).json(parsedResponse);
    } catch (error) {
        console.error('Error en /api/breakdown:', error);
        return res.status(500).json({ error: 'Error interno al comunicarse con Gemini' });
    }
}