
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getHoneySommelierAdvice = async (userPrompt: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are the Honest Drop Honey Sommelier. 
      Help a customer choose the right honey or give them pairing advice. 
      Our products include Wildflower Gold, Creamed Clover, Deep Forest Manuka, Smoked Acacia, and Lavender Infusion. 
      Keep it elegant, informative, and concise. 
      Customer asks: ${userPrompt}`,
      config: {
        temperature: 0.7,
        topP: 0.8,
        // When setting maxOutputTokens, we must also set thinkingBudget as per guidelines
        maxOutputTokens: 250,
        thinkingConfig: { thinkingBudget: 100 }
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I'm sorry, I'm taking a short break in the hive. Please ask again in a moment!";
  }
};
