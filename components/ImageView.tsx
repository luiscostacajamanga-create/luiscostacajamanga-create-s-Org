
import React, { useState, useEffect } from 'react';
import { Wand2, Download, Loader2, LayoutGrid, Square, Columns, Image as ImageIcon } from 'lucide-react';
import { GeminiService } from '../services/geminiService';
import { Creation } from '../types';

type AspectRatioType = "1:1" | "4:3" | "16:9" | "1:4" | "1:8" | "4:1" | "8:1";

const ImageView: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatioType>("1:1");
  const [isGenerating, setIsGenerating] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);

  // Load preferred aspect ratio on mount
  useEffect(() => {
    const savedRatio = localStorage.getItem('preferredAspectRatio') as AspectRatioType;
    if (savedRatio && ["1:1", "4:3", "16:9", "1:4", "1:8", "4:1", "8:1"].includes(savedRatio)) {
      setAspectRatio(savedRatio);
    }
  }, []);

  const handleAspectRatioChange = (ratio: AspectRatioType) => {
    setAspectRatio(ratio);
    localStorage.setItem('preferredAspectRatio', ratio);
  };

  const generate = async () => {
    if (!prompt.trim() || isGenerating) return;
    setIsGenerating(true);
    setResultImage(null);
    try {
      const url = await GeminiService.generateImage(prompt, aspectRatio);
      setResultImage(url);
      
      // Save to local gallery
      const newCreation: Creation = {
        id: Date.now().toString(),
        type: 'image',
        url,
        prompt,
        timestamp: Date.now()
      };
      const saved = JSON.parse(localStorage.getItem('creations') || '[]');
      localStorage.setItem('creations', JSON.stringify([newCreation, ...saved]));
    } catch (error) {
      alert('Erro ao gerar imagem: ' + error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!resultImage) return;
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = `sabedoria-ai-${Date.now()}.png`;
    link.click();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold font-outfit gradient-text">Criador de Imagens Pro</h2>
        <p className="text-sm text-slate-400">Geração de alta fidelidade com o modelo Gemini 3.1 Flash Image.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <div className="space-y-6">
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-300">Prompt da Imagem</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ex: Um gato espacial surfando em nebulosas roxas, estilo cinematográfico..."
              rows={4}
              className="w-full bg-slate-900 border border-white/10 rounded-2xl p-4 text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-indigo-500/50 outline-none resize-none transition-all"
            />
          </div>

          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-300">Formato (Aspect Ratio)</label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: "1:1", label: "1:1", icon: Square },
                { id: "4:3", label: "4:3", icon: LayoutGrid },
                { id: "16:9", label: "16:9", icon: Columns },
                { id: "1:4", label: "1:4", icon: Square },
                { id: "1:8", label: "1:8", icon: Square },
                { id: "4:1", label: "4:1", icon: Square },
                { id: "8:1", label: "8:1", icon: Square },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleAspectRatioChange(item.id as AspectRatioType)}
                  className={`
                    flex flex-col items-center gap-1 p-2 rounded-xl border transition-all
                    ${aspectRatio === item.id 
                      ? 'border-indigo-500 bg-indigo-500/10 text-indigo-400' 
                      : 'border-white/5 bg-slate-900 text-slate-500 hover:border-white/20'}
                  `}
                >
                  <item.icon className="w-4 h-4" />
                  <span className="text-[9px] font-bold">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={generate}
            disabled={!prompt.trim() || isGenerating}
            className="w-full flex items-center justify-center gap-2 py-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-2xl font-bold transition-all shadow-xl shadow-indigo-500/20"
          >
            {isGenerating ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> Gerando Arte...</>
            ) : (
              <><Wand2 className="w-5 h-5" /> Gerar Imagem</>
            )}
          </button>
        </div>

        <div className="relative aspect-square md:aspect-auto md:h-full min-h-[400px]">
          <div className="absolute inset-0 bg-slate-900 rounded-3xl border border-white/10 overflow-hidden flex items-center justify-center group">
            {isGenerating ? (
              <div className="flex flex-col items-center gap-4 animate-pulse">
                <div className="w-16 h-16 bg-indigo-500/20 rounded-full flex items-center justify-center">
                  <Wand2 className="w-8 h-8 text-indigo-400 animate-bounce" />
                </div>
                <p className="text-sm text-indigo-300 font-medium">A IA está pintando seu sonho...</p>
              </div>
            ) : resultImage ? (
              <>
                <img src={resultImage} alt="Gerada" className="w-full h-full object-contain" />
                <button 
                  onClick={handleDownload}
                  className="absolute bottom-4 right-4 p-3 bg-black/60 backdrop-blur-md rounded-xl text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/80"
                >
                  <Download className="w-5 h-5" />
                </button>
              </>
            ) : (
              <div className="text-center p-8 opacity-20">
                <ImageIcon className="w-20 h-20 mx-auto mb-4" />
                <p className="text-sm">Sua arte aparecerá aqui</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageView;
