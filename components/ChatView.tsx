
import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Loader2, Trash2 } from 'lucide-react';
import { GeminiService } from '../services/geminiService';
import { Message } from '../types';

const ChatView: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.content }]
      }));
      history.push({ role: 'user', parts: [{ text: input }] });

      const response = await GeminiService.chat(history);
      const aiMessage: Message = { role: 'model', content: response || 'Desculpe, não consegui processar sua resposta.' };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { 
        role: 'model', 
        content: 'Ocorreu um erro ao conectar com a sabedoria infinita. Tente novamente mais tarde.' 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    if (confirm('Deseja limpar todo o histórico do chat?')) {
      setMessages([]);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold font-outfit gradient-text">Chat Sabedoria Infinita</h2>
          <p className="text-sm text-slate-400">Tire dúvidas, aprenda ou apenas converse.</p>
        </div>
        {messages.length > 0 && (
          <button 
            onClick={clearChat}
            className="p-2 text-slate-500 hover:text-rose-400 transition-colors"
            title="Limpar conversa"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        )}
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 space-y-6 overflow-y-auto mb-6 pr-2 scroll-smooth"
      >
        {messages.length === 0 && !isLoading && (
          <div className="h-full flex flex-col items-center justify-center text-center opacity-40 py-20">
            <Bot className="w-16 h-16 mb-4" />
            <h3 className="text-xl font-medium">Como posso te ajudar hoje?</h3>
            <p className="max-w-xs text-sm mt-2">Pergunte qualquer coisa sobre ciência, história, tecnologia ou peça conselhos.</p>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`
              max-w-[85%] rounded-2xl px-5 py-3 text-sm leading-relaxed shadow-lg
              ${msg.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-tr-none' 
                : 'bg-slate-800/50 border border-white/5 text-slate-200 rounded-tl-none'}
            `}>
              <div className="flex items-center gap-2 mb-1.5">
                {msg.role === 'user' ? <User className="w-3 h-3" /> : <Bot className="w-3 h-3 text-indigo-400" />}
                <span className="text-[10px] uppercase font-bold tracking-wider opacity-60">
                  {msg.role === 'user' ? 'Você' : 'Sabedoria AI'}
                </span>
              </div>
              <p className="whitespace-pre-wrap">{msg.content}</p>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-4 justify-start">
            <div className="bg-slate-800/50 border border-white/5 text-slate-200 rounded-2xl rounded-tl-none px-5 py-3 shadow-lg">
               <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
                <span className="text-[10px] uppercase font-bold tracking-wider opacity-60">Sabedoria AI está pensando...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="relative group">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Escreva sua pergunta aqui..."
          className="w-full bg-slate-900 border border-white/10 rounded-2xl px-6 py-4 pr-14 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all shadow-xl"
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || isLoading}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-indigo-600 rounded-xl text-white hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default ChatView;
