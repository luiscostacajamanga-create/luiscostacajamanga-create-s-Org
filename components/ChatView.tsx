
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

    // Create a placeholder for the AI message that will be updated during streaming
    const aiMessagePlaceholder: Message = { role: 'model', content: '' };
    setMessages(prev => [...prev, aiMessagePlaceholder]);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.content }]
      }));
      history.push({ role: 'user', parts: [{ text: input }] });

      let fullResponse = '';
      let currentSources: { title: string; uri: string }[] | undefined = undefined;
      const stream = GeminiService.chatStream(history);
      
      for await (const chunk of stream) {
        if (chunk) {
          fullResponse += chunk.text || '';
          if (chunk.sources) {
            currentSources = chunk.sources;
          }
          setMessages(prev => {
            const newMessages = [...prev];
            newMessages[newMessages.length - 1] = { 
              role: 'model', 
              content: fullResponse,
              sources: currentSources
            };
            return newMessages;
          });
        }
      }
    } catch (error) {
      console.error(error);
      setMessages(prev => {
        const newMessages = [...prev];
        newMessages[newMessages.length - 1] = { 
          role: 'model', 
          content: 'Ocorreu um erro ao conectar com a sabedoria infinita. Tente novamente mais tarde.' 
        };
        return newMessages;
      });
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
              
              {msg.sources && msg.sources.length > 0 && (
                <div className="mt-4 pt-3 border-t border-white/10">
                  <p className="text-[10px] uppercase font-bold tracking-wider opacity-40 mb-2">Fontes de Pesquisa:</p>
                  <div className="flex flex-wrap gap-2">
                    {Array.from(new Set(msg.sources.map(s => s.uri))).map(uri => {
                      const source = msg.sources?.find(s => s.uri === uri);
                      return (
                        <a 
                          key={uri}
                          href={uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[10px] bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-2 py-1 transition-colors flex items-center gap-1 max-w-[200px] truncate"
                        >
                          <span className="truncate">{source?.title}</span>
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-4 justify-start">
            <div className="bg-slate-800/50 border border-white/5 text-slate-200 rounded-2xl rounded-tl-none px-5 py-3 shadow-lg">
               <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                    <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                    <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></div>
                  </div>
                  <span className="text-[10px] uppercase font-bold tracking-wider opacity-60">Sintonizando Sabedoria Infinita...</span>
                </div>
                <div className="h-1 w-32 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500/50 w-full animate-[shimmer_2s_infinite]"></div>
                </div>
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
