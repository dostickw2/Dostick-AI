
import React from 'react';
import { Theme, Language, User, UserLearningProfile } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: Theme;
  lang: Language;
  toggleLanguage: () => void;
  user: User | null;
  onLogout: () => void;
  version: string;
  learningProfile: UserLearningProfile;
}

const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  theme,
  lang,
  toggleLanguage,
  user,
  onLogout,
  version,
  learningProfile
}) => {
  if (!isOpen) return null;

  const isLight = theme === Theme.LIGHT;

  return (
    <div className={`fixed inset-0 z-[110] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200
      ${isLight ? 'bg-black/10' : 'bg-black/40'}`}>
      <div 
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-sm p-8 rounded-[2.5rem] shadow-2xl border transition-all animate-in zoom-in-95 duration-200
        ${isLight ? 'bg-[#FDFDF7] text-slate-800 border-black/5' : 'bg-[#001f3f] text-white border-white/5'}`}
      >
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xl font-semibold tracking-tight">
            {lang === Language.RU ? 'Настройки' : 'Settings'}
          </h2>
          <button 
            onClick={onClose}
            className={`w-8 h-8 flex items-center justify-center rounded-xl transition-all
              ${isLight ? 'hover:bg-black/5' : 'hover:bg-white/5'}`}
          >
            <i className="fa-solid fa-xmark text-sm opacity-40"></i>
          </button>
        </div>

        <div className="space-y-6">
          {/* Account Section */}
          <div className="space-y-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-30 ml-2">
              {lang === Language.RU ? 'Интеллект' : 'Intelligence'}
            </p>
            <div className={`p-4 rounded-3xl ${isLight ? 'bg-black/5' : 'bg-white/5'} space-y-2`}>
              <div className="flex justify-between items-center">
                <span className="text-[12px] font-medium opacity-60">{lang === Language.RU ? 'Уровень эволюции' : 'Evolution Level'}</span>
                <span className="text-[12px] font-bold text-indigo-500">{learningProfile.evolutionLevel}</span>
              </div>
              <div className="w-full bg-black/5 dark:bg-white/10 h-1.5 rounded-full overflow-hidden">
                <div 
                  className="bg-indigo-500 h-full transition-all duration-1000" 
                  style={{ width: `${Math.min((learningProfile.interactionCount % 10) * 10, 100)}%` }}
                ></div>
              </div>
              <p className="text-[9px] opacity-40 leading-tight italic">
                {lang === Language.RU ? 'Адаптивный слой обновляется после каждой беседы.' : 'Adaptive layer updates after every exchange.'}
              </p>
            </div>
          </div>

          {/* Preferences Section */}
          <div className="space-y-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-30 ml-2">
              {lang === Language.RU ? 'Предпочтения' : 'Preferences'}
            </p>
            <button 
              onClick={toggleLanguage}
              className={`w-full flex items-center justify-between p-4 rounded-3xl transition-all
                ${isLight ? 'bg-black/5 hover:bg-black/10' : 'bg-white/5 hover:bg-white/10'}`}
            >
              <div className="flex items-center gap-3">
                <i className="fa-solid fa-globe text-xs opacity-40"></i>
                <span className="text-sm font-medium">{lang === Language.RU ? 'Язык' : 'Language'}</span>
              </div>
              <span className="text-[11px] font-bold opacity-40 bg-black/5 dark:bg-white/5 px-2 py-1 rounded-lg uppercase">
                {lang === Language.RU ? 'Русский' : 'English'}
              </span>
            </button>
            
            <button 
              onClick={onLogout}
              className={`w-full flex items-center gap-3 p-4 rounded-3xl transition-all text-sm font-medium text-red-500
                ${isLight ? 'hover:bg-red-50' : 'hover:bg-red-500/10'}`}
            >
              <i className="fa-solid fa-arrow-right-from-bracket"></i>
              <span>{lang === Language.RU ? 'Выйти' : 'Log out'}</span>
            </button>
          </div>

          {/* Info Section */}
          <div className="pt-4 border-t border-black/5 dark:border-white/5 flex items-center justify-between px-2">
            <p className="text-[11px] opacity-30 font-medium">
              Dostick AI Evolution
            </p>
            <p className="text-[11px] opacity-30 font-mono">
              v{version}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
