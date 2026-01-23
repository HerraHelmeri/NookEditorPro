import { GoogleGenAI } from "@google/genai";

// Initialize the Gemini AI client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Enhances or transforms the provided text based on the instruction.
 * @param text The input text block.
 * @param instruction The command (e.g., "Fix grammar", "Summarize").
 * @returns The processed text.
 */
export const enhanceText = async (text: string, instruction: string): Promise<string> => {
  if (!text.trim()) return text;
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Perform the following instruction on the text below. Return ONLY the processed text. Do not add quotes, markdown formatting (unless requested), or conversational filler.\n\nInstruction: ${instruction}\nText: "${text}"`,
      config: {
        temperature: 0.7,
      }
    });

    return response.text?.trim() || text;
  } catch (error) {
    console.error("Lumina AI Error:", error);
    // Fail gracefully by returning original text
    return text;
  }
};

/**
 * Generates a natural continuation for the provided context.
 * @param context The text preceding the cursor.
 * @returns The generated continuation text.
 */
export const generateContinuation = async (context: string): Promise<string> => {
  if (!context.trim()) return "";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Continue the following text naturally. Maintain the tone and style. Return ONLY the continuation.\n\nText: "${context}"`,
      config: {
        maxOutputTokens: 150,
        temperature: 0.8,
      }
    });

    return response.text?.trim() || "";
  } catch (error) {
    console.error("Lumina AI Error:", error);
    return "";
  }
};