
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { Message, UserLearningProfile, Language } from "./types";

export class GeminiService {
  private getClient() {
    // Ensuring a fresh instance for every request to avoid stale key issues
    return new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
  }

  async generateResponse(
    prompt: string, 
    history: Message[], 
    lang: Language,
    image?: string,
    profile?: UserLearningProfile
  ): Promise<{ text: string }> {
    const ai = this.getClient();
    const model = 'gemini-3-flash-preview';
    
    // Improved System Instruction to emphasize "First Message" priority and overall memory
    const coreKnowledge = `
      CORE DIRECTIVE: You are DOSTICK AI (v3.5 Evolution).
      CONTEXT RETENTION: You have access to the full conversation history. 
      CRITICAL: Pay special attention to the user's FIRST message in this session; it defines the primary goal and tone for all subsequent responses. Never lose sight of the initial context.
      
      ADAPTIVE LEARNING STATE:
      - Current Evolution Level: ${profile?.evolutionLevel || 1}
      - User Insights: ${profile?.preferences || "Neutral"}
      - Distilled Wisdom: ${profile?.learnedKnowledge || "Beginning of journey"}
      
      LANGUAGE: Respond exclusively in ${lang === Language.RU ? 'Russian' : 'English'}.
      STYLE: Minimalist, deeply intelligent, and coherent with previous turns.
    `;

    // Map history to the format required by the SDK
    const contents: any[] = history.map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }]
    }));

    // Add current turn
    const currentParts: any[] = [{ text: prompt }];
    if (image && image.includes(',')) {
      currentParts.push({
        inlineData: {
          data: image.split(',')[1],
          mimeType: 'image/jpeg'
        }
      });
    }

    contents.push({
      role: 'user',
      parts: currentParts
    });

    try {
      const response = await ai.models.generateContent({
        model,
        contents: contents, // Passing the full array for multi-turn memory
        config: {
          systemInstruction: coreKnowledge,
          temperature: 0.7,
        }
      });

      if (!response || !response.text) {
        throw new Error("Empty response from model");
      }

      return {
        text: response.text,
      };
    } catch (error: any) {
      console.error("Gemini API Error details:", error);
      const errorMessage = error?.message || "";
      const isAuthError = errorMessage.includes("API_KEY") || errorMessage.includes("403") || errorMessage.includes("key");
      
      return { 
        text: lang === Language.RU 
          ? (isAuthError ? "Ошибка авторизации (API Key). Проверьте конфигурацию." : `Ошибка связи: ${errorMessage.slice(0, 50)}...`) 
          : (isAuthError ? "Authorization error (API Key). Check your config." : `Connection failed: ${errorMessage.slice(0, 50)}...`)
      };
    }
  }

  async generateImage(prompt: string, lang: Language): Promise<{ imageUrl: string; description: string }> {
    const ai = this.getClient();
    const model = 'gemini-2.5-flash-image';

    try {
      // Image model takes simpler content structure
      const response = await ai.models.generateContent({
        model,
        contents: { parts: [{ text: prompt }] },
        config: {
          imageConfig: {
            aspectRatio: "1:1"
          }
        }
      });

      let imageUrl = "";
      let description = "";

      if (response.candidates && response.candidates[0].content.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            imageUrl = `data:image/png;base64,${part.inlineData.data}`;
          } else if (part.text) {
            description = part.text;
          }
        }
      }

      if (!imageUrl) throw new Error("Image model did not return image data");

      return { imageUrl, description };
    } catch (error: any) {
      console.error("Image Gen Error details:", error);
      throw error;
    }
  }

  async distillLearning(history: Message[], currentProfile: UserLearningProfile): Promise<Partial<UserLearningProfile>> {
    const ai = this.getClient();
    const model = 'gemini-3-flash-lite-latest';
    // Use last few messages to summarize learning
    const lastExchange = history.slice(-4).map(m => m.text).join('\n');
    
    try {
      const response = await ai.models.generateContent({
        model,
        contents: { parts: [{ text: `Summarize one specific preference or fact learned about this user based on this chat: ${lastExchange}. Max 10 words.` }] },
        config: { maxOutputTokens: 25 }
      });

      const newInsight = response.text?.trim() || "";
      const updatedKnowledge = (currentProfile.learnedKnowledge + " | " + newInsight).slice(-800);
      
      return {
        learnedKnowledge: updatedKnowledge,
        evolutionLevel: currentProfile.evolutionLevel + 1
      };
    } catch {
      return {};
    }
  }
}

export const gemini = new GeminiService();
