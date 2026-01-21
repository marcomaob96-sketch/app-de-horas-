
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const askLegalAssistant = async (question: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Eres un experto en legislación laboral española especializado en el registro de jornada (Art 34.9 del ET). 
      El usuario te pregunta sobre cumplimiento en una clínica dental. 
      Responde de forma concisa, técnica y legalmente precisa. 
      Cita el Estatuto de los Trabajadores o guías de la Inspección de Trabajo cuando sea relevante.
      
      Pregunta: ${question}`,
      config: {
        temperature: 0.3,
      }
    });
    return response.text || "No se pudo obtener una respuesta en este momento.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error al conectar con el asistente legal. Por favor, revisa la conexión.";
  }
};
