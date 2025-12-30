
import React, { useState } from 'react';
import { Theme, Language } from '../types';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: Theme;
  lang: Language;
}

const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, theme, lang }) => {
  const [copied, setCopied] = useState(false);
  if (!isOpen) return null;

  const isLight = theme === Theme.LIGHT;
  const shareUrl = window.location.href;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`fixed inset-0 z-[120] flex items-center justify-center p-4 backdrop-blur-md animate-in fade-in duration-300
      ${isLight ? 'bg-black/10' : 'bg-black/40'}`}>
      <div 
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-md p-10 rounded-[3rem] shadow-2xl border transition-all animate-in zoom-in-95 duration-200
        ${isLight ? 'bg-[#FDFDF7] text-slate-800 border-black/5' : 'bg-[#001f3f] text-white border-white/5'}`}
      >
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold tracking-tight">
            {lang === Language.RU ? 'Поделиться Dostick' : 'Share Dostick'}
          </h2>
          <button 
            onClick={onClose}
            className={`w-10 h-10 flex items-center justify-center rounded-2xl transition-all
              ${isLight ? 'hover:bg-black/5' : 'hover:bg-white/5'}`}
          >
            <i className="fa-solid fa-xmark text-lg opacity-40"></i>
          </button>
        </div>

        <div className="space-y-8">
          <p className="text-sm opacity-50 leading-relaxed font-medium">
            {lang === Language.RU 
              ? 'Ваш проект готов к распространению. Скопируйте ссылку ниже, чтобы другие пользователи могли получить доступ к Dostick AI.' 
              : 'Your project is ready to go public. Copy the link below to let others access Dostick AI.'}
          </p>

          <div className={`p-6 rounded-[2rem] border flex items-center gap-4 transition-all
            ${isLight ? 'bg-black/5 border-black/5' : 'bg-white/5 border-white/10'}`}>
            <input 
              readOnly 
              value={shareUrl}
              className="flex-1 bg-transparent border-none outline-none text-[13px] font-mono opacity-60 truncate"
            />
            <button 
              onClick={handleCopy}
              className={`px-6 py-3 rounded-2xl text-[10px] font-bold uppercase tracking-widest transition-all
                ${copied ? 'bg-green-500 text-white' : 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/30 active:scale-95'}`}
            >
              {copied ? (lang === Language.RU ? 'Готово' : 'Copied') : (lang === Language.RU ? 'Копия' : 'Copy')}
            </button>
          </div>

          <div className="flex justify-center gap-6 opacity-30">
             <i className="fa-brands fa-telegram text-2xl hover:opacity-100 transition-opacity cursor-pointer"></i>
             <i className="fa-brands fa-whatsapp text-2xl hover:opacity-100 transition-opacity cursor-pointer"></i>
             <i className="fa-solid fa-envelope text-2xl hover:opacity-100 transition-opacity cursor-pointer"></i>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShareModal;
