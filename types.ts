
export enum Theme {
  LIGHT = 'light',
  DARK = 'dark'
}

export enum Language {
  EN = 'en',
  RU = 'ru'
}

export interface User {
  name: string;
  email: string;
  avatar?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  thought?: string; 
  timestamp: number;
  image?: string; 
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  chatIds: string[];
  createdAt: number;
}

export interface UserLearningProfile {
  preferences: string;
  vocabulary: string[];
  interactionCount: number;
  learnedKnowledge: string; // New field for distilled insights
  evolutionLevel: number;    // Tracks the "growth" of the AI
}
