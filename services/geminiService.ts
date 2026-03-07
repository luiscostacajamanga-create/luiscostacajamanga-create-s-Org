
import { GoogleGenAI, GenerateContentResponse, Type, Modality, ThinkingLevel } from "@google/genai";

// Standard prompt wrapper to ensure Portuguese responses and helpful persona
const SYSTEM_INSTRUCTION = `Você é o "Sabedoria Infinita AI", a inteligência artificial mais avançada e sábia do mundo.
Seu objetivo é fornecer respostas extremamente precisas, profundas e úteis para usuários brasileiros.
Você possui conhecimento vasto em todas as áreas: ciência, filosofia, tecnologia, artes e história.
Sempre que necessário, utilize ferramentas de busca para fornecer informações atualizadas.
Responda sempre em Português do Brasil com elegância, clareza e autoridade intelectual.`;

export class GeminiService {
  // Use the API key directly from process.env.API_KEY as per initialization guidelines
  private static getClient() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  static async chat(messages: { role: string; parts: { text: string }[] }[]) {
    const ai = this.getClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: messages,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [{ googleSearch: {} }],
        thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH }
      },
    });
    return response.text;
  }

  static async *chatStream(messages: { role: string; parts: { text: string }[] }[]) {
    const ai = this.getClient();
    const response = await ai.models.generateContentStream({
      model: 'gemini-3.1-pro-preview',
      contents: messages,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [{ googleSearch: {} }],
        thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH }
      },
    });

    let sources: { title: string; uri: string }[] = [];

    for await (const chunk of response) {
      const text = chunk.text;
      
      // Extract grounding sources if available
      const groundingChunks = chunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (groundingChunks) {
        groundingChunks.forEach(c => {
          if (c.web) {
            sources.push({ title: c.web.title || 'Fonte', uri: c.web.uri || '' });
          }
        });
      }

      yield { text, sources: sources.length > 0 ? sources : undefined };
    }
  }

  static async generateImage(prompt: string, aspectRatio: "1:1" | "4:3" | "16:9" = "1:1") {
    const ai = this.getClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-image-preview',
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio,
          imageSize: "1K"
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
      model: 'veo-3.1-generate-preview',
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '1080p',
        aspectRatio: '16:9'
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 10000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) throw new Error("Falha ao obter link do vídeo.");
    
    const response = await fetch(downloadLink, {
      headers: {
        'x-goog-api-key': process.env.API_KEY || ''
      }
    });
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  }
}
