
import React from 'react';
import { User, Theme, Language } from '../types';

interface AuthProps {
  onRegister: (user: User) => void;
  theme: Theme;
  lang: Language;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
}

const Auth: React.FC<AuthProps> = ({ onRegister, theme, lang, onToggleLanguage, onToggleTheme }) => {
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const isLight = theme === Theme.LIGHT;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && email) {
      onRegister({ name, email });
    }
  };

  return (
    <div className={`fixed inset-0 z-[100] flex items-center justify-center p-4 backdrop-blur-md
      ${isLight ? 'bg-white/40' : 'bg-black/60'}`}>
      
      <div className={`w-full max-w-md p-10 rounded-[3rem] shadow-[0_35px_60px_-15px_rgba(0,0,0,0.3)] transition-all animate-in zoom-in-95 duration-300 relative
        ${isLight ? 'bg-[#FDFDF7] text-slate-800 border border-black/5' : 'bg-[#001730] text-white border border-white/5'}`}>
        
        {/* Controls in Auth */}
        <div className="absolute top-8 right-8 flex gap-2">
          <button 
            onClick={onToggleTheme}
            className={`w-10 h-10 flex items-center justify-center rounded-2xl transition-all border
              ${isLight ? 'bg-black/5 border-black/5 hover:bg-black/10' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
            title={lang === Language.RU ? 'Сменить тему' : 'Toggle Theme'}
          >
            <i className={`fa-solid ${isLight ? 'fa-sun' : 'fa-moon'} text-xs opacity-60`}></i>
          </button>
          
          <button 
            onClick={onToggleLanguage}
            className={`px-4 py-2 rounded-2xl text-[10px] font-bold uppercase tracking-widest transition-all border
              ${isLight ? 'bg-black/5 border-black/5 hover:bg-black/10' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
          >
            {lang === Language.RU ? 'EN' : 'RU'}
          </button>
        </div>

        <div className="flex flex-col items-center mb-10 text-center">
          <div className="w-24 h-24 bg-indigo-600 rounded-[2.5rem] flex items-center justify-center text-white text-4xl mb-6 shadow-2xl shadow-indigo-600/30">
            <i className="fa-solid fa-wand-magic-sparkles"></i>
          </div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Dostick AI</h1>
          <p className="opacity-40 text-xs font-medium uppercase tracking-widest">{lang === Language.RU ? 'Бесконечный интеллект' : 'Infinite Intelligence'}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest opacity-30 ml-4">{lang === Language.RU ? 'Ваше имя' : 'Identity'}</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={lang === Language.RU ? "Как нам к вам обращаться?" : "What should we call you?"}
              className={`w-full p-5 rounded-[2rem] outline-none transition-all border text-sm
                ${isLight ? 'bg-black/5 border-transparent focus:bg-white focus:border-indigo-500' : 'bg-white/5 border-transparent focus:bg-white/10 focus:border-indigo-500'}`}
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest opacity-30 ml-4">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={lang === Language.RU ? "Ваш электронный адрес" : "Your email address"}
              className={`w-full p-5 rounded-[2rem] outline-none transition-all border text-sm
                ${isLight ? 'bg-black/5 border-transparent focus:bg-white focus:border-indigo-500' : 'bg-white/5 border-transparent focus:bg-white/10 focus:border-indigo-500'}`}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-5 rounded-[2rem] shadow-xl shadow-indigo-600/30 transition-all active:scale-[0.98] mt-4"
          >
            {lang === Language.RU ? 'Получить доступ' : 'Access Core'}
          </button>
        </form>

        <p className="text-center text-[10px] opacity-20 mt-10 font-medium">
          Dostick AI v3.5 &copy; 2025
        </p>
      </div>
    </div>
  );
};

export default Auth;
