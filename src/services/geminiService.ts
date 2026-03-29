import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export async function getTravelRecommendations(preferences: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Suggest 5 travel destinations based on these preferences: ${preferences}. Include a brief description and why it's a good fit.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            destination: { type: Type.STRING },
            description: { type: Type.STRING },
            reason: { type: Type.STRING },
            estimatedPrice: { type: Type.NUMBER, description: "Estimated price in USD" }
          },
          required: ["destination", "description", "reason", "estimatedPrice"]
        }
      }
    }
  });

  return JSON.parse(response.text);
}

export async function getSmartSearchSuggestions(query: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Provide 5 smart travel search suggestions (flights or hotels) for the query: "${query}".`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            suggestion: { type: Type.STRING },
            type: { type: Type.STRING, enum: ["flight", "hotel"] },
            description: { type: Type.STRING }
          },
          required: ["suggestion", "type", "description"]
        }
      }
    }
  });

  return JSON.parse(response.text);
}
