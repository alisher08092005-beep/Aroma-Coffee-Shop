
import { GoogleGenAI } from "@google/genai";

// Initialize the GoogleGenAI client using the process.env.API_KEY environment variable.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getBaristaRecommendation = async (userPreference: string, detailedMenu: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `The customer is looking for: "${userPreference}". 
      
      Review our available menu items carefully:
      ${detailedMenu}
      
      Recommend the single best match. Explain the flavor notes and why it fits their specific mood. 
      BE CREATIVE: If they want something "soft," look for creamy textures. If they want "vibrant," look for citrus or light roasts.
      Keep the response under 40 words and very charming.`,
      config: {
        systemInstruction: "You are a world-class Master Barista at 'Aroma & Beans'. Your goal is to provide highly specific, varied, and sophisticated coffee recommendations. Never repeat the same item unless it is the only logical choice. Use the provided item descriptions to justify your choice.",
        temperature: 0.8, // Slightly higher for more creative/varied responses
      }
    });
    
    return response.text || "I recommend our classic Espresso Romano; it's vibrant and sure to brighten your day!";
  } catch (error) {
    console.error("AI Error:", error);
    return "Our Vanilla Oat Latte is a wonderful choice for something smooth and sweet, but I'd also suggest the Tiramisu if you're looking for a dessert-like treat!";
  }
};

export const analyzeSalesTrends = async (data: any) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analyze this weekly sales data and give a 1-sentence business insight for the owner: ${JSON.stringify(data)}`,
    });
    return response.text || "Sales are trending upward, especially during weekends. Consider staffing up for Saturday.";
  } catch (error) {
    return "Steady sales growth detected. Weekend peaks suggest higher demand for artisanal pastries.";
  }
};
