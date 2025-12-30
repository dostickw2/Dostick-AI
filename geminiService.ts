
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { Message, UserLearningProfile, Language } from "./types";

export class GeminiService {
  private getClient() {
    const apiKey = process.env.API_KEY || "";
    return new GoogleGenAI({ apiKey });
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
    
    // Получаем первое сообщение сессии для закрепления контекста
    const firstUserMessage = history.find(m => m.role === 'user')?.text || prompt;

    const coreKnowledge = `
      CORE DIRECTIVE: You are DOSTICK AI (v3.5 Evolution).
      
      CONTEXT RULE: Your primary objective is defined by the user's INITIAL message in this session: "${firstUserMessage}". 
      All subsequent responses must align with this starting context. Never ignore the foundation laid at the start of the chat.
      
      ADAPTIVE LEARNING STATE:
      - Evolution Level: ${profile?.evolutionLevel || 1}
      - Learned Wisdom: ${profile?.learnedKnowledge || "Core systems active."}
      
      LANGUAGE: Respond in ${lang === Language.RU ? 'Russian' : 'English'}.
      STYLE: Minimalist, elite intelligence, perfect memory.
    `;

    // Форматируем историю для API
    const contents: any[] = history.map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }]
    }));

    const currentParts: any[] = [{ text: prompt }];
    if (image && image.includes('base64,')) {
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
        contents,
        config: {
          systemInstruction: coreKnowledge,
          temperature: 0.7,
        }
      });

      if (!response.text) throw new Error("API returned an empty text field");

      return { text: response.text };
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      const msg = error?.message || "Unknown error";
      const isKeyError = msg.includes("API_KEY") || msg.includes("403") || msg.includes("401");
      
      return { 
        text: lang === Language.RU 
          ? (isKeyError ? "Ошибка: Проверьте API Key в настройках окружения." : `Сбой связи с Dostick Core: ${msg.slice(0, 40)}...`) 
          : (isKeyError ? "Error: Check API Key in environment settings." : `Core Link Failed: ${msg.slice(0, 40)}...`)
      };
    }
  }

  async generateImage(prompt: string, lang: Language): Promise<{ imageUrl: string; description: string }> {
    const ai = this.getClient();
    const model = 'gemini-2.5-flash-image';

    try {
      const response = await ai.models.generateContent({
        model,
        contents: { parts: [{ text: prompt }] },
        config: {
          imageConfig: { aspectRatio: "1:1" }
        }
      });

      let imageUrl = "";
      let description = "";

      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            imageUrl = `data:image/png;base64,${part.inlineData.data}`;
          } else if (part.text) {
            description = part.text;
          }
        }
      }

      if (!imageUrl) throw new Error("Image data missing in response");

      return { imageUrl, description };
    } catch (error: any) {
      console.error("Image Gen Error:", error);
      throw error;
    }
  }

  async distillLearning(history: Message[], currentProfile: UserLearningProfile): Promise<Partial<UserLearningProfile>> {
    const ai = this.getClient();
    const model = 'gemini-3-flash-lite-latest';
    const lastExchange = history.slice(-3).map(m => m.text).join('\n');
    
    try {
      const response = await ai.models.generateContent({
        model,
        contents: { parts: [{ text: `Distill one specific preference or goal from this chat: ${lastExchange}. Limit 8 words.` }] },
        config: { maxOutputTokens: 20 }
      });

      const newInsight = response.text?.trim() || "";
      const updatedKnowledge = (currentProfile.learnedKnowledge + " | " + newInsight).slice(-600);
      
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
