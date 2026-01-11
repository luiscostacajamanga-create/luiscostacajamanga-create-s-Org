
import { GoogleGenAI, GenerateContentResponse, Type, Modality } from "@google/genai";

// Standard prompt wrapper to ensure Portuguese responses and helpful persona
const SYSTEM_INSTRUCTION = `Você é o "Sabedoria Infinita AI", um tutor e assistente altamente inteligente, amigável e prestativo.
Seu objetivo é ajudar usuários brasileiros com explicações claras, criatividade e sabedoria.
Responda sempre em Português do Brasil de forma concisa e elegante.`;

export class GeminiService {
  // Use the API key directly from process.env.API_KEY as per initialization guidelines
  private static getClient() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  static async chat(messages: { role: string; parts: { text: string }[] }[]) {
    const ai = this.getClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: messages,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });
    return response.text;
  }

  static async generateImage(prompt: string, aspectRatio: "1:1" | "4:3" | "16:9" = "1:1") {
    const ai = this.getClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio,
        },
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("Não foi possível gerar a imagem.");
  }

  static async generateVideo(prompt: string) {
    // Veo model requires user-selected API key, handled by getting client right before call
    const ai = this.getClient();
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '9:16'
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 10000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) throw new Error("Falha ao obter link do vídeo.");
    
    const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  }
}
