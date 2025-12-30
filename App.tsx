
import React, { useState, useEffect } from 'react';
import { Theme, Language, ChatSession, Project, Message, UserLearningProfile, User } from './types';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';
import Auth from './components/Auth';
import SettingsModal from './components/SettingsModal';
import { gemini } from './geminiService';

const APP_VERSION = "3.6.1-vision";

const App: React.FC = () => {
  const [theme, setTheme] = useState<Theme>(Theme.LIGHT);
  const [lang, setLang] = useState<Language>(Language.RU);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [user, setUser] = useState<User | null>(null);
  
  const [learningProfile, setLearningProfile] = useState<UserLearningProfile>(() => {
    const saved = localStorage.getItem('dostick_learning');
    return saved ? JSON.parse(saved) : {
      preferences: "Minimalist intelligence enthusiast.",
      vocabulary: [],
      interactionCount: 0,
      learnedKnowledge: "Initial core dataset loaded.",
      evolutionLevel: 1
    };
  });

  useEffect(() => {
    localStorage.setItem('dostick_learning', JSON.stringify(learningProfile));
  }, [learningProfile]);

  useEffect(() => {
    const savedUser = localStorage.getItem('dostick_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    const savedLang = localStorage.getItem('dostick_lang') as Language;
    if (savedLang) setLang(savedLang);
    const savedTheme = localStorage.getItem('dostick_theme') as Theme;
    if (savedTheme) setTheme(savedTheme);
  }, []);

  const handleRegister = (newUser: User) => {
    setUser(newUser);
    localStorage.setItem('dostick_user', JSON.stringify(newUser));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('dostick_user');
    setSettingsOpen(false);
  };

  const toggleLanguage = () => {
    const newLang = lang === Language.EN ? Language.RU : Language.EN;
    setLang(newLang);
    localStorage.setItem('dostick_lang', newLang);
  };

  const toggleTheme = () => {
    const newTheme = theme === Theme.LIGHT ? Theme.DARK : Theme.LIGHT;
    setTheme(newTheme);
    localStorage.setItem('dostick_theme', newTheme);
  };

  useEffect(() => {
    if (chats.length === 0) {
      const defaultChatId = Date.now().toString();
      const defaultChat: ChatSession = {
        id: defaultChatId,
        title: lang === Language.RU ? "Сессия Эволюции" : "Evolution Session",
        messages: [],
        createdAt: Date.now()
      };
      setChats([defaultChat]);
      setActiveChatId(defaultChatId);
    }
  }, [chats, lang]);

  useEffect(() => {
    if (theme === Theme.DARK) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const handleCreateChat = () => {
    const newChat: ChatSession = {
      id: Date.now().toString(),
      title: lang === Language.RU ? "Новая беседа" : "New Conversation",
      messages: [],
      createdAt: Date.now()
    };
    setChats(prev => [newChat, ...prev]);
    setActiveChatId(newChat.id);
  };

  const handleCreateProject = () => {
    const newProject: Project = {
      id: Date.now().toString(),
      name: lang === Language.RU ? `Проект ${projects.length + 1}` : `Project ${projects.length + 1}`,
      description: "",
      chatIds: [],
      createdAt: Date.now()
    };
    setProjects(prev => [newProject, ...prev]);
  };

  const handleSendMessage = async (text: string, image?: string, isCreationMode: boolean = false) => {
    if (!activeChatId) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: isCreationMode ? (lang === Language.RU ? `🎨 Создай: ${text}` : `🎨 Create: ${text}`) : text,
      timestamp: Date.now(),
      image
    };

    setChats(prev => prev.map(c => 
      c.id === activeChatId 
        ? { ...c, messages: [...c.messages, newMessage] } 
        : c
    ));

    const currentChat = chats.find(c => c.id === activeChatId);
    if (!currentChat) return;

    try {
      let botMessage: Message;

      if (isCreationMode) {
        const result = await gemini.generateImage(text, lang);
        botMessage = {
          id: (Date.now() + 1).toString(),
          role: 'model',
          text: result.description || (lang === Language.RU ? "Ваш шедевр готов." : "Your masterpiece is ready."),
          image: result.imageUrl,
          timestamp: Date.now()
        };
      } else {
        const { text: responseText } = await gemini.generateResponse(
          text, 
          currentChat.messages, 
          lang,
          image,
          learningProfile
        );
        botMessage = {
          id: (Date.now() + 1).toString(),
          role: 'model',
          text: responseText,
          timestamp: Date.now()
        };
      }

      setChats(prev => prev.map(c => 
        c.id === activeChatId 
          ? { ...c, messages: [...c.messages, botMessage] } 
          : c
      ));

      // Learning distillation
      const newSessionHistory = [...currentChat.messages, newMessage, botMessage];
      const learningUpdate = await gemini.distillLearning(newSessionHistory, learningProfile);
      
      setLearningProfile(prev => ({
        ...prev,
        ...learningUpdate,
        interactionCount: prev.interactionCount + 1
      }));

    } catch (err) {
      const errorMsg: Message = {
        id: Date.now().toString(),
        role: 'model',
        text: lang === Language.RU ? "Извините, произошла ошибка при создании." : "Sorry, an error occurred during creation.",
        timestamp: Date.now()
      };
      setChats(prev => prev.map(c => 
        c.id === activeChatId 
          ? { ...c, messages: [...c.messages, errorMsg] } 
          : c
      ));
    }
  };

  const activeChat = chats.find(c => c.id === activeChatId) || null;

  return (
    <div className={`flex h-screen w-full transition-colors duration-500 overflow-hidden
      ${theme === Theme.LIGHT ? 'bg-[#F5F5DC] text-slate-800' : 'bg-[#001f3f] text-slate-100'}`}>
      
      {!user && (
        <Auth 
          onRegister={handleRegister} 
          theme={theme} 
          lang={lang} 
          onToggleLanguage={toggleLanguage} 
          onToggleTheme={toggleTheme}
        />
      )}

      <SettingsModal 
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        theme={theme}
        lang={lang}
        toggleLanguage={toggleLanguage}
        user={user}
        onLogout={handleLogout}
        version={APP_VERSION}
        learningProfile={learningProfile}
      />

      <Sidebar 
        isOpen={sidebarOpen} 
        setIsOpen={setSidebarOpen} 
        chats={chats}
        activeChatId={activeChatId}
        setActiveChatId={setActiveChatId}
        projects={projects}
        onCreateChat={handleCreateChat}
        onCreateProject={handleCreateProject}
        theme={theme}
        toggleTheme={toggleTheme}
        lang={lang}
        onOpenSettings={() => setSettingsOpen(true)}
        evolutionLevel={learningProfile.evolutionLevel}
      />

      <main className="flex-1 flex flex-col relative overflow-hidden">
        {!sidebarOpen && (
          <button 
            onClick={() => setSidebarOpen(true)}
            className="absolute left-4 top-4 z-50 p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-all"
          >
            <i className="fa-solid fa-chevron-right text-lg"></i>
          </button>
        )}

        <ChatArea 
          chat={activeChat} 
          onSendMessage={handleSendMessage}
          theme={theme}
          lang={lang}
          user={user}
        />
      </main>
    </div>
  );
};

export default App;
