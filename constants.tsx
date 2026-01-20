
import React from 'react';
import { 
  Dumbbell, 
  Apple, 
  Calendar as CalendarIcon, 
  TrendingUp, 
  User,
  Layout,
  Library as LibraryIcon
} from 'lucide-react';
import { TrainingHistory, ActivityLevel, FitnessLevel, WeeklyPlan } from './types';

export const NAVIGATION_ITEMS = [
  { id: 'dashboard', label: 'Painel', icon: <Layout size={20} /> },
  { id: 'calendar', label: 'Agenda', icon: <CalendarIcon size={20} /> },
  { id: 'workout', label: 'Treino', icon: <Dumbbell size={20} /> },
  { id: 'nutrition', label: 'Nutrição', icon: <Apple size={20} /> },
  { id: 'progress', label: 'Evolução', icon: <TrendingUp size={20} /> },
  { id: 'library', label: 'Biblioteca', icon: <LibraryIcon size={20} /> },
  { id: 'profile', label: 'Perfil', icon: <User size={20} /> },
];

export const INITIAL_PROFILE = {
  name: '',
  avatarSeed: 'Warrior',
  age: 25,
  sex: 'Masculino',
  weight: 70,
  height: 175,
  targetWeight: 65,
  idealWeight: 68,
  bodyFatPercentage: 15,
  leanMass: 60,
  activityLevel: ActivityLevel.SEDENTARY,
  fitnessLevel: FitnessLevel.BEGINNER,
  measurements: { waist: 0, hips: 0, chest: 0, arms: 0, thighs: 0, calves: 0 },
  ergonomics: { current: '', desired: '' },
  trainingStatus: {
    history: TrainingHistory.NEVER,
    familiarity: ['Calistenia']
  },
  goals: {
    shortTerm: { type: ['Emagrecimento'], meta: '', days: 30, numericGoal: '2kg', deadline: '', priority: 'high' },
    mediumTerm: { type: ['Condicionamento'], meta: '', days: 90, numericGoal: '5km', deadline: '', priority: 'medium' },
    longTerm: { type: ['Saúde'], meta: '', days: 365, numericGoal: 'Manutenção', deadline: '', priority: 'low' },
  },
  restrictions: {
    physical: [],
    articular: [],
    postural: [],
    clinical: [],
    alimentary: []
  },
  availability: { daysPerWeek: 3, frequencyPerDay: 1, maxSessionTime: 45, locations: ['Academia'] },
  nutrition: { 
    objective: 'Emagrecimento', 
    preferences: ['Carnes'], 
    allergies: [], 
    mealsPerDay: 4, 
    budget: 'medium',
    foodAccess: 'Fácil',
    dietaryRoutine: 'Regular'
  }
};

export const DEFAULT_PLAN: WeeklyPlan = {
  weeklyPlan: Array(7).fill(null).map((_, i) => ({
    day: ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"][i],
    workout: [],
    nutrition: []
  })),
  summary: "Aguardando sincronização com a IA.",
  motivation: "Sincronize para começar.",
  references: []
};
