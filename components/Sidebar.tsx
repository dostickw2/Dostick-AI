
import React from 'react';
import { Theme, Language, ChatSession, Project } from '../types';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  chats: ChatSession[];
  activeChatId: string | null;
  setActiveChatId: (id: string) => void;
  projects: Project[];
  onCreateChat: () => void;
  onCreateProject: () => void;
  theme: Theme;
  toggleTheme: () => void;
  lang: Language;
  onOpenSettings: () => void;
  onOpenShare: () => void;
  evolutionLevel: number;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  isOpen, 
  setIsOpen, 
  chats, 
  activeChatId, 
  setActiveChatId, 
  projects, 
  onCreateChat, 
  onCreateProject,
  theme,
  toggleTheme,
  lang,
  onOpenSettings,
  onOpenShare,
  evolutionLevel
}) => {
  const isLight = theme === Theme.LIGHT;

  return (
    <div className={`h-full transition-all duration-500 flex flex-col z-50
      ${isOpen ? 'w-64' : 'w-14'} 
      ${isLight ? 'bg-[#FDFDF7]' : 'bg-[#001730]'}`}>
      
      <div className="p-4 flex items-center justify-between">
        {isOpen ? (
          <div className="flex flex-col">
            <h1 className="font-semibold text-lg tracking-tight flex items-center gap-2 whitespace-nowrap opacity-80">
              <div className="w-8 h-8 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                <i className="fa-solid fa-wand-magic-sparkles text-[10px]"></i>
              </div>
              Dostick
            </h1>
            <span className="text-[8px] font-bold uppercase tracking-widest text-indigo-500 ml-10 opacity-60">
              LVL {evolutionLevel} EVOLUTION
            </span>
          </div>
        ) : (
          <div className="w-8 h-8 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-500 mx-auto">
            <i className="fa-solid fa-wand-magic-sparkles text-[10px]"></i>
          </div>
        )}
        
        {isOpen && (
          <button onClick={() => setIsOpen(false)} className="opacity-20 hover:opacity-100 transition-opacity p-2 rounded-xl">
            <i className="fa-solid fa-chevron-left text-[10px]"></i>
          </button>
        )}
      </div>

      <div className={`px-3 flex flex-col gap-2 mt-6 ${!isOpen && 'items-center'}`}>
        <button 
          onClick={onCreateChat}
          className={`flex items-center gap-3 p-3 rounded-2xl transition-all 
            ${isLight ? 'hover:bg-black/5' : 'hover:bg-white/5'}
            ${!isOpen ? 'w-10 h-10 justify-center' : 'w-full'}`}
          title={lang === Language.RU ? 'Новый чат' : 'New Chat'}
        >
          <i className="fa-solid fa-plus text-[10px] opacity-40"></i>
          {isOpen && <span className="text-[13px] font-medium opacity-60">{lang === Language.RU ? 'Новый чат' : 'New Chat'}</span>}
        </button>
        
        <button 
          onClick={onCreateProject}
          className={`flex items-center gap-3 p-3 rounded-2xl transition-all
            ${isLight ? 'hover:bg-black/5' : 'hover:bg-white/5'}
            ${!isOpen ? 'w-10 h-10 justify-center' : 'w-full'}`}
          title={lang === Language.RU ? 'Новый проект' : 'New Project'}
        >
          <i className="fa-solid fa-folder text-[10px] opacity-40"></i>
          {isOpen && <span className="text-[13px] font-medium opacity-60">{lang === Language.RU ? 'Новый проект' : 'New Project'}</span>}
        </button>

        <button 
          onClick={onOpenShare}
          className={`flex items-center gap-3 p-3 rounded-2xl transition-all
            ${isLight ? 'bg-indigo-500/5 text-indigo-600' : 'bg-indigo-500/10 text-indigo-300'}
            ${!isOpen ? 'w-10 h-10 justify-center' : 'w-full'}`}
          title={lang === Language.RU ? 'Поделиться' : 'Share Project'}
        >
          <i className="fa-solid fa-share-nodes text-[10px]"></i>
          {isOpen && <span className="text-[13px] font-bold uppercase tracking-widest">{lang === Language.RU ? 'Поделиться' : 'Share'}</span>}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar mt-8 space-y-6">
        {isOpen && (
          <div className="px-4">
            <p className="text-[10px] font-bold opacity-20 uppercase tracking-[0.2em] mb-4">{lang === Language.RU ? 'Недавние' : 'Recents'}</p>
            <div className="space-y-1">
              {chats.map(chat => (
                <button
                  key={chat.id}
                  onClick={() => setActiveChatId(chat.id)}
                  className={`w-full text-left px-4 py-2.5 rounded-xl text-[13px] truncate transition-all
                    ${activeChatId === chat.id 
                      ? (isLight ? 'bg-indigo-50/50 text-indigo-600 font-medium' : 'bg-white/10 text-white font-medium') 
                      : (isLight ? 'text-black/40 hover:text-black/80 hover:bg-black/5' : 'text-white/40 hover:text-white/80 hover:bg-white/5')}`}
                >
                  {chat.title}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className={`p-4 space-y-2`}>
        <button 
          onClick={toggleTheme}
          className={`w-full flex items-center gap-3 p-2 transition-all rounded-2xl hover:bg-black/5 dark:hover:bg-white/5
            ${!isOpen && 'justify-center'}`}
        >
          <div className={`w-6 h-6 rounded-xl border border-black/10 flex items-center justify-center transition-all
            ${isLight ? 'bg-indigo-500 border-indigo-500' : 'bg-transparent border-white/20'}`}>
            <i className={`fa-solid ${isLight ? 'fa-sun' : 'fa-moon'} text-[10px] ${isLight ? 'text-white' : 'text-white/40'}`}></i>
          </div>
          {isOpen && <span className="text-[12px] opacity-40 font-medium">{isLight ? (lang === Language.RU ? 'Светлая' : 'Light') : (lang === Language.RU ? 'Темная' : 'Dark')}</span>}
        </button>

        <button 
          onClick={onOpenSettings}
          className={`w-full flex items-center gap-3 p-2 transition-all rounded-2xl hover:bg-black/5 dark:hover:bg-white/5
            ${!isOpen && 'justify-center'}`}
        >
          <div className={`w-6 h-6 rounded-xl border border-black/10 flex items-center justify-center transition-all
            ${isLight ? 'bg-white' : 'bg-white/10'}`}>
            <i className="fa-solid fa-gear text-[10px] opacity-40"></i>
          </div>
          {isOpen && <span className="text-[12px] opacity-40 font-medium">{lang === Language.RU ? 'Настройки' : 'Settings'}</span>}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
