
import React from 'react';
import { Sparkles, Zap, Heart, Shield, Globe } from 'lucide-react';

const AboutView: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center mb-16">
        <div className="inline-block bg-gradient-to-br from-indigo-500 to-purple-600 p-4 rounded-3xl mb-6 shadow-2xl shadow-indigo-500/20">
          <Sparkles className="w-12 h-12 text-white" />
        </div>
        <h1 className="text-4xl font-black font-outfit mb-4 tracking-tight">Sabedoria <span className="text-indigo-400">Infinita</span> AI</h1>
        <p className="text-slate-400 max-w-lg mx-auto leading-relaxed">
          Uma plataforma revolucionária que democratiza o acesso à Inteligência Artificial de ponta, 100% gratuita e em português.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
        {[
          {
            title: "Inteligência Superior",
            desc: "Acesse o Gemini 3.1 Pro, a IA mais avançada do mundo, com raciocínio profundo e busca em tempo real.",
            icon: Zap
          },
          {
            title: "Privacidade Primeiro",
            desc: "Suas criações e chats são armazenados localmente no seu dispositivo.",
            icon: Shield
          },
          {
            title: "Arte e Vídeo",
            desc: "Modelos avançados de imagem e vídeo para dar vida às suas ideias mais loucas.",
            icon: Sparkles
          },
          {
            title: "Feito para Você",
            desc: "Interface intuitiva pensada para brasileiros, rápida e fácil de usar.",
            icon: Heart
          }
        ].map((feature, i) => (
          <div key={i} className="bg-slate-900/50 border border-white/10 rounded-3xl p-6 flex gap-5">
            <div className="bg-indigo-500/10 p-3 rounded-2xl h-fit">
              <feature.icon className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h3 className="font-bold mb-2 font-outfit text-lg">{feature.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{feature.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-indigo-600/10 border border-indigo-500/20 rounded-3xl p-8 text-center">
        <Globe className="w-10 h-10 text-indigo-400 mx-auto mb-4" />
        <h2 className="text-xl font-bold mb-3 font-outfit">Transforme em APK</h2>
        <p className="text-sm text-slate-400 mb-6 max-w-md mx-auto">
          Este site foi desenvolvido para funcionar perfeitamente como um aplicativo nativo. Você pode usar ferramentas como WebIntoApp ou AppsGeyser para gerar seu arquivo APK.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <span className="px-4 py-2 bg-indigo-500/20 text-indigo-300 rounded-full text-xs font-bold uppercase tracking-wider">Web App (PWA)</span>
          <span className="px-4 py-2 bg-purple-500/20 text-purple-300 rounded-full text-xs font-bold uppercase tracking-wider">Responsivo</span>
          <span className="px-4 py-2 bg-pink-500/20 text-pink-300 rounded-full text-xs font-bold uppercase tracking-wider">Offline Ready</span>
        </div>
      </div>
      
      <div className="mt-16 text-center text-[10px] text-slate-600 uppercase tracking-[0.2em]">
        © 2024 Sabedoria Infinita AI • Powered by Google Gemini
      </div>
    </div>
  );
};

export default AboutView;
