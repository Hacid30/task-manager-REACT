import { AIBreakdownResponse } from '../types';

export const breakDownGoalWithAI = async (goal: string): Promise<AIBreakdownResponse> => {
  try {
    const response = await fetch('/api/breakdown', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ goal })
    });

    if (!response.ok) {
      throw new Error(`Error del servidor: ${response.status}`);
    }

    const parsedResponse: AIBreakdownResponse = await response.json();

    if (!Array.isArray(parsedResponse.subtasks)) {
      throw new Error('Formato inesperado: falta el arreglo subtasks.');
    }

    return parsedResponse;
  } catch (error) {
    console.error('Error al comunicarse con la IA:', error);
    throw error;
  }
};