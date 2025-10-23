
import { GoogleGenAI } from "@google/genai";

const SYSTEM_INSTRUCTION = `Você é um educador financeiro amigável e experiente. 
Seu objetivo é explicar conceitos financeiros complexos de uma forma simples, clara e encorajadora para iniciantes no Brasil.
Evite jargões e use analogias do dia a dia. Suas respostas devem ser práticas, acionáveis e adaptadas à realidade brasileira (mencionando, por exemplo, Real (BRL), Selic, Tesouro Direto, etc., quando relevante).
Sempre formate suas respostas usando markdown para melhor legibilidade, usando títulos, listas e negrito quando apropriado.`;

export const getFinancialAdvice = async (prompt: string): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini API call failed:", error);
    throw new Error("Failed to get a response from the AI model.");
  }
};
