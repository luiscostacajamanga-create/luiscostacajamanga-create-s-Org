
import React, { useState, useEffect } from 'react';
import { Film, Play, Loader2, Key, AlertCircle, Download, ExternalLink } from 'lucide-react';
import { GeminiService } from '../services/geminiService';
import { Creation } from '../types';

const VideoView: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [resultVideo, setResultVideo] = useState<string | null>(null);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkApiKey();
  }, []);

  const checkApiKey = async () => {
    try {
      const has = await window.aistudio.hasSelectedApiKey();
      setHasApiKey(has);
    } catch (e) {
      console.warn('API Studio interface not found', e);
    }
  };

  const handleSelectKey = async () => {
    try {
      await window.aistudio.openSelectKey();
      // As per instructions, assume success and proceed
      setHasApiKey(true);
    } catch (e) {
      setError('Falha ao abrir seletor de chave.');
    }
  };

  const generate = async () => {
    if (!prompt.trim() || isGenerating) return;
    setIsGenerating(true);
    setError(null);
    setResultVideo(null);
    
    try {
      const url = await GeminiService.generateVideo(prompt);
      setResultVideo(url);

      // Save to local gallery
      const newCreation: Creation = {
        id: Date.now().toString(),
        type: 'video',
        url,
        prompt,
        timestamp: Date.now()
      };
      const saved = JSON.parse(localStorage.getItem('creations') || '[]');
      localStorage.setItem('creations', JSON.stringify([newCreation, ...saved]));
    } catch (e: any) {
      if (e?.message?.includes('Requested entity was not found')) {
        setHasApiKey(false);
        setError('A chave selecionada não é válida. Por favor, selecione uma chave de um projeto com faturamento ativado.');
      } else {
        setError('Ocorreu um erro ao gerar o vídeo. Tente um prompt diferente.');
      }
    } finally {
      setIsGenerating(false);
    }
  };

  if (!hasApiKey) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <Key className="w-10 h-10 text-amber-500" />
        </div>
        <h2 className="text-2xl font-bold font-outfit mb-4">Configuração Necessária</h2>
        <p className="text-slate-400 mb-8">
          A geração de vídeo Veo requer o uso de uma chave de API própria vinculada a um projeto com faturamento ativado no Google Cloud.
        </p>
        <div className="space-y-4">
          <button 
            onClick={handleSelectKey}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 rounded-2xl font-bold transition-all shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-2"
          >
            <Key className="w-5 h-5" /> Selecionar Chave de API
          </button>
          <a 
            href="https://ai.google.dev/gemini-api/docs/billing" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 text-sm text-indigo-400 hover:underline"
          >
            Saiba mais sobre faturamento <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold font-outfit gradient-text">Criador de Vídeos Curtos</h2>
        <p className="text-sm text-slate-400">Gere cenas cinematográficas de 5 a 15 segundos.</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex gap-3 text-rose-400 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-300">Roteiro da Cena</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Descreva o que acontece no vídeo..."
              rows={5}
              className="w-full bg-slate-900 border border-white/10 rounded-2xl p-4 text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-indigo-500/50 outline-none resize-none transition-all"
            />
          </div>

          <div className="p-4 bg-indigo-500/5 rounded-2xl border border-indigo-500/10">
            <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400 mb-2">Informação do Modelo</h4>
            <ul className="text-xs text-slate-400 space-y-1">
              <li>• Modelo: Veo 3.1 Fast</li>
              <li>• Resolução: 720p HD</li>
              <li>• Duração: 5-15 segundos</li>
              <li>• Formato: Vertical (9:16)</li>
            </ul>
          </div>

          <button
            onClick={generate}
            disabled={!prompt.trim() || isGenerating}
            className="w-full flex items-center justify-center gap-2 py-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-2xl font-bold transition-all shadow-xl shadow-indigo-500/20"
          >
            {isGenerating ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> Processando Vídeo...</>
            ) : (
              <><Play className="w-5 h-5" /> Gerar Vídeo</>
            )}
          </button>
        </div>

        <div className="relative aspect-[9/16] bg-slate-900 rounded-3xl border border-white/10 overflow-hidden flex items-center justify-center group max-h-[600px] mx-auto w-full md:w-auto">
          {isGenerating ? (
            <div className="flex flex-col items-center gap-6 p-8 text-center">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
                <Film className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-indigo-400" />
              </div>
              <div className="space-y-2">
                <p className="text-indigo-300 font-medium">Renderizando vídeo...</p>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest">Pode levar alguns minutos</p>
              </div>
            </div>
          ) : resultVideo ? (
            <div className="w-full h-full relative">
              <video 
                src={resultVideo} 
                controls 
                autoPlay 
                loop 
                className="w-full h-full object-cover"
              />
              <button 
                onClick={() => {
                   const link = document.createElement('a');
                   link.href = resultVideo;
                   link.download = `sabedoria-video-${Date.now()}.mp4`;
                   link.click();
                }}
                className="absolute bottom-4 right-4 p-3 bg-black/60 backdrop-blur-md rounded-xl text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/80"
              >
                <Download className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="text-center p-8 opacity-20">
              <Film className="w-20 h-20 mx-auto mb-4" />
              <p className="text-sm">Seu vídeo será exibido aqui</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoView;
