
import React, { useState, useEffect } from 'react';
import { Creation } from '../types';
import { Trash2, Download, Image as ImageIcon, Film, Clock } from 'lucide-react';

const GalleryView: React.FC = () => {
  const [creations, setCreations] = useState<Creation[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('creations');
    if (saved) {
      setCreations(JSON.parse(saved));
    }
  }, []);

  const remove = (id: string) => {
    if (confirm('Deseja excluir esta criação?')) {
      const updated = creations.filter(c => c.id !== id);
      setCreations(updated);
      localStorage.setItem('creations', JSON.stringify(updated));
    }
  };

  const download = (url: string, type: 'image' | 'video') => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `sabedoria-ai-${Date.now()}.${type === 'image' ? 'png' : 'mp4'}`;
    link.click();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold font-outfit gradient-text">Biblioteca de Criações</h2>
        <p className="text-sm text-slate-400">Todas as suas artes e vídeos salvos localmente.</p>
      </div>

      {creations.length === 0 ? (
        <div className="text-center py-20 opacity-30">
          <ImageIcon className="w-20 h-20 mx-auto mb-4" />
          <p className="text-lg">Você ainda não criou nada.</p>
          <p className="text-sm">Comece a gerar imagens ou vídeos!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {creations.map((item) => (
            <div key={item.id} className="group relative bg-slate-900 border border-white/10 rounded-2xl overflow-hidden hover:border-indigo-500/50 transition-all">
              <div className="aspect-square relative">
                {item.type === 'image' ? (
                  <img src={item.url} alt={item.prompt} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-slate-800 flex items-center justify-center">
                    <Film className="w-12 h-12 text-slate-600" />
                    <video src={item.url} className="absolute inset-0 w-full h-full object-cover opacity-50" muted />
                  </div>
                )}
                
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity p-4 flex flex-col">
                  <p className="text-xs text-slate-100 line-clamp-3 mb-auto">"{item.prompt}"</p>
                  
                  <div className="flex gap-2 justify-end">
                    <button 
                      onClick={() => download(item.url, item.type)}
                      className="p-2 bg-indigo-600 rounded-lg text-white hover:bg-indigo-500"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => remove(item.id)}
                      className="p-2 bg-rose-600/80 rounded-lg text-white hover:bg-rose-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="absolute top-2 left-2">
                  <div className="bg-black/60 backdrop-blur-md px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider text-white flex items-center gap-1">
                    {item.type === 'image' ? <ImageIcon className="w-3 h-3" /> : <Film className="w-3 h-3" />}
                    {item.type}
                  </div>
                </div>
              </div>
              <div className="p-3 border-t border-white/5 flex items-center justify-between">
                <span className="text-[10px] text-slate-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {new Date(item.timestamp).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default GalleryView;
