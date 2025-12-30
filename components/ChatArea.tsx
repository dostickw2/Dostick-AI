
import React, { useState, useRef, useEffect } from 'react';
import { ChatSession, Message, Theme, Language, User } from '../types';

interface ChatAreaProps {
  chat: ChatSession | null;
  onSendMessage: (text: string, image?: string, isCreation?: boolean) => void;
  theme: Theme;
  lang: Language;
  user: User | null;
}

const ChatArea: React.FC<ChatAreaProps> = ({ chat, onSendMessage, theme, lang, user }) => {
  const [input, setInput] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isCreationMode, setIsCreationMode] = useState(false);
  const [status, setStatus] = useState<'idle' | 'thinking' | 'writing' | 'creating'>('idle');
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isLight = theme === Theme.LIGHT;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chat?.messages, status]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() && !selectedImage) return;

    if (isCreationMode) {
      setStatus('creating');
    } else {
      setStatus('thinking');
      setTimeout(() => setStatus('writing'), 1000);
    }

    onSendMessage(input, selectedImage || undefined, isCreationMode);
    setInput('');
    setSelectedImage(null);
  };

  useEffect(() => {
    setStatus('idle');
  }, [chat?.messages.length]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  if (!chat) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center opacity-20">
        <div className="w-16 h-16 rounded-3xl bg-indigo-500/10 flex items-center justify-center mb-6">
          <i className="fa-solid fa-wand-magic-sparkles text-2xl text-indigo-500"></i>
        </div>
        <h2 className="text-xl font-medium">{lang === Language.RU ? 'Выберите беседу' : 'Select a conversation'}</h2>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto custom-scrollbar px-6 md:px-12 pt-12 space-y-12 pb-12">
        {chat.messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center space-y-6">
            <div className="text-center space-y-4">
              <h1 className="text-3xl font-light tracking-tight opacity-80">{lang === Language.RU ? 'Привет' : 'Hello'}, {user?.name}</h1>
              <div className={`px-4 py-2 rounded-2xl text-[10px] font-bold uppercase tracking-[0.2em] border
                ${isLight ? 'bg-black/5 border-transparent opacity-30' : 'bg-white/5 border-transparent opacity-30'}`}>
                {lang === Language.RU ? 'Интеллект Dostick активен' : 'Dostick Intelligence Active'}
              </div>
            </div>
          </div>
        ) : (
          chat.messages.map((m) => (
            <div key={m.id} className={`flex flex-col animate-in fade-in duration-700`}>
              <div className={`flex items-center gap-3 mb-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <span className="text-[10px] font-bold uppercase tracking-widest opacity-20">
                  {m.role === 'user' ? user?.name : 'Dostick AI'}
                </span>
              </div>
              
              <div className={`group flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                {m.image && (
                  <div className="relative mb-4 group/img">
                    <img src={m.image} alt="Visual Content" className="max-w-xs md:max-w-md rounded-[2rem] shadow-2xl border border-black/5 p-1 transition-transform group-hover/img:scale-[1.02]" />
                    {m.role === 'model' && (
                       <div className="absolute top-4 right-4 bg-black/40 backdrop-blur-md text-white text-[8px] font-bold px-3 py-1.5 rounded-full uppercase tracking-widest opacity-0 group-hover/img:opacity-100 transition-opacity">
                         {lang === Language.RU ? 'Сгенерировано AI' : 'AI Generated'}
                       </div>
                    )}
                  </div>
                )}
                
                {m.text && (
                  <div className={`max-w-[85%] md:max-w-[70%] text-[15px] leading-relaxed whitespace-pre-wrap p-5 rounded-[2rem]
                    ${m.role === 'user' 
                      ? (isLight ? 'bg-black/5 text-black/80' : 'bg-white/5 text-white/80') 
                      : (isLight ? 'text-indigo-600 font-medium' : 'text-indigo-300 font-medium')}`}>
                    {m.text}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
        
        {status !== 'idle' && (
          <div className="flex flex-col gap-3 animate-pulse">
             <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-widest opacity-20">
                  {status === 'thinking' 
                    ? (lang === Language.RU ? 'Думаю...' : 'Thinking...') 
                    : status === 'creating' 
                    ? (lang === Language.RU ? 'Создаю визуализацию...' : 'Creating visualization...')
                    : (lang === Language.RU ? 'Пишу...' : 'Writing...')}
                </span>
             </div>
             <div className="flex gap-1.5 p-3 rounded-2xl bg-black/5 dark:bg-white/5 w-fit">
                <div className={`w-1.5 h-1.5 rounded-full opacity-40 animate-bounce ${status === 'creating' ? 'bg-indigo-500' : 'bg-current'}`}></div>
                <div className={`w-1.5 h-1.5 rounded-full opacity-40 animate-bounce [animation-delay:0.2s] ${status === 'creating' ? 'bg-indigo-500' : 'bg-current'}`}></div>
                <div className={`w-1.5 h-1.5 rounded-full opacity-40 animate-bounce [animation-delay:0.4s] ${status === 'creating' ? 'bg-indigo-500' : 'bg-current'}`}></div>
             </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-6 md:p-12 pt-0">
        <div className={`max-w-3xl mx-auto transition-all duration-500 rounded-[2.5rem] p-4 border relative
          ${isLight ? 'bg-[#FDFDF7] border-black/5 shadow-xl shadow-black/5' : 'bg-white/5 border-white/10 shadow-2xl shadow-black/50'}
          ${isCreationMode ? 'ring-2 ring-indigo-500/30' : ''}`}>
          
          {selectedImage && (
            <div className={`px-3 py-3 flex items-center gap-3 mb-3 animate-in slide-in-from-bottom-2 rounded-2xl
              ${isLight ? 'bg-black/5' : 'bg-white/5'}`}>
               <div className="relative group">
                 <img src={selectedImage} alt="Preview" className="w-12 h-12 rounded-xl object-cover border border-black/5" />
                 <button onClick={() => setSelectedImage(null)} className="absolute -top-1.5 -right-1.5 bg-red-500 text-white w-5 h-5 rounded-lg flex items-center justify-center text-[8px] transition-all">
                   <i className="fa-solid fa-xmark"></i>
                 </button>
               </div>
               <span className="text-[10px] opacity-30 font-bold uppercase tracking-widest">{lang === Language.RU ? 'Визуальный контекст' : 'Visual Context'}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex items-center gap-4 group">
            <button type="button" onClick={() => fileInputRef.current?.click()} className="opacity-20 hover:opacity-100 transition-all p-2 rounded-2xl hover:bg-black/5 dark:hover:bg-white/5">
              <i className="fa-solid fa-plus text-xs"></i>
            </button>
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
            
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isCreationMode 
                ? (lang === Language.RU ? "Опишите образ для создания..." : "Describe the image to create...") 
                : (lang === Language.RU ? "Спросите Dostick..." : "Message Dostick...")}
              className="flex-1 bg-transparent border-none focus:ring-0 text-[15px] py-2 outline-none opacity-60 focus:opacity-100 transition-opacity"
            />
            
            <div className="flex items-center gap-2">
              <button 
                type="submit" 
                disabled={!input.trim() && !selectedImage}
                className={`px-5 py-2 rounded-2xl text-[10px] font-bold uppercase tracking-[0.2em] transition-all
                  ${(input.trim() || selectedImage) 
                    ? 'bg-indigo-600 text-white opacity-100 shadow-lg shadow-indigo-600/20 active:scale-95' 
                    : 'opacity-0 cursor-default'}`}
              >
                {lang === Language.RU ? 'Отправить' : 'Send'}
              </button>

              <button 
                type="button"
                onClick={() => setIsCreationMode(!isCreationMode)}
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all
                  ${isCreationMode 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' 
                    : 'bg-black/5 dark:bg-white/5 opacity-40 hover:opacity-100'}`}
                title={lang === Language.RU ? 'Режим рисования' : 'Creation Mode'}
              >
                <i className="fa-solid fa-wand-magic-sparkles text-[10px]"></i>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChatArea;
