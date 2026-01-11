
import React, { useState, useEffect } from 'react';
import { View } from './types';
import ChatView from './components/ChatView';
import ImageView from './components/ImageView';
import VideoView from './components/VideoView';
import GalleryView from './components/GalleryView';
import AboutView from './components/AboutView';
import { 
  MessageSquare, 
  Image as ImageIcon, 
  Film, 
  Library, 
  Info, 
  Menu, 
  X,
  Sparkles
} from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.CHAT);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navigation = [
    { id: View.CHAT, label: 'Sabedoria (Chat)', icon: MessageSquare },
    { id: View.IMAGE, label: 'Gerar Imagem', icon: ImageIcon },
    { id: View.VIDEO, label: 'Gerar Vídeo', icon: Film },
    { id: View.GALLERY, label: 'Minhas Criações', icon: Library },
    { id: View.ABOUT, label: 'Sobre o App', icon: Info },
  ];

  const renderView = () => {
    switch (currentView) {
      case View.CHAT: return <ChatView />;
      case View.IMAGE: return <ImageView />;
      case View.VIDEO: return <VideoView />;
      case View.GALLERY: return <GalleryView />;
      case View.ABOUT: return <AboutView />;
      default: return <ChatView />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950 text-slate-100">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 transform border-r border-white/10 bg-slate-900/50 backdrop-blur-md transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex h-full flex-col p-6">
          <div className="flex items-center gap-3 mb-10 px-2">
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2 rounded-xl shadow-lg shadow-indigo-500/20">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold font-outfit tracking-tight">
              Sabedoria <span className="text-indigo-400">Infinita</span>
            </h1>
          </div>

          <nav className="flex-1 space-y-2">
            {navigation.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentView(item.id);
                  setIsSidebarOpen(false);
                }}
                className={`
                  flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200
                  ${currentView === item.id 
                    ? 'bg-indigo-600/20 text-indigo-400 shadow-inner' 
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'}
                `}
              >
                <item.icon className={`w-5 h-5 ${currentView === item.id ? 'text-indigo-400' : ''}`} />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="mt-auto pt-6 border-t border-white/5">
            <div className="bg-indigo-500/10 rounded-2xl p-4">
              <p className="text-xs text-indigo-300 font-medium mb-1">Versão 1.0.0</p>
              <p className="text-[10px] text-slate-500">Desenvolvido com Google AI Studio</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-slate-950">
        <header className="flex h-16 items-center justify-between border-b border-white/10 px-6 lg:hidden">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-500" />
            <span className="font-bold font-outfit">Sabedoria AI</span>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 text-slate-400 hover:text-white"
          >
            <Menu className="w-6 h-6" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto relative">
          {renderView()}
        </div>
      </main>
    </div>
  );
};

export default App;
