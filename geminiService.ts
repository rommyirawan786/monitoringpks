import { Agreement } from "../types";

// Fitur AI bersifat opsional: perlu internet dan API key saat build (VITE_GEMINI_API_KEY).
// Aplikasi tetap berfungsi penuh offline tanpa fitur ini.
const API_KEY = (import.meta as any).env?.VITE_GEMINI_API_KEY as string | undefined;

export const isAiAvailable = () => !!API_KEY && navigator.onLine;

export const analyzeAgreements = async (agreements: Agreement[]) => {
  if (agreements.length === 0 || !isAiAvailable()) return null;

  const { GoogleGenAI, Type } = await import("@google/genai");
  const ai = new GoogleGenAI({ apiKey: API_KEY! });

  const prompt = `Analyze this list of business cooperation agreements and provide strategic insights:
    ${JSON.stringify(agreements)}
    
    Focus on:
    1. Overall health of the portfolio.
    2. Specific partners that need immediate attention (approaching 3 months limit).
    3. Recommendations for contract renewal or termination.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            urgentActions: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendations: { type: Type.STRING }
          },
          required: ["summary", "urgentActions", "recommendations"]
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("AI Analysis failed:", error);
    return null;
  }
};
