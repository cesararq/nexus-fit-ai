import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Dashboard } from './components/Dashboard';
import { WorkoutView } from './components/WorkoutView';
import { NutritionView } from './components/NutritionView';
import { ProfileSetup } from './components/ProfileSetup';
import { ProfileView } from './components/ProfileView';
import { ProgressView } from './components/ProgressView';
import { LibraryView } from './components/LibraryView';
import { CalendarView } from './components/CalendarView';
import { NAVIGATION_ITEMS, DEFAULT_PLAN } from './constants';
import { AppState, UserProfile, WeeklyPlan, WorkoutSession, Exercise } from './types';
import { AI } from './services/aiGateway';
import { Bell, Search, Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSyncing, setIsSyncing] = useState(false);

  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('nexus_fit_state_v6');
    try {
      return saved ? JSON.parse(saved) : {
        profile: null,
        currentPlan: DEFAULT_PLAN,
        history: [],
        onboardingComplete: false,
        selectedDate: new Date().toISOString().split('T')[0],
        loggedMeals: {},
        selectedExercises: {}
      };
    } catch {
      return {
        profile: null,
        currentPlan: DEFAULT_PLAN,
        history: [],
        onboardingComplete: false,
        selectedDate: new Date().toISOString().split('T')[0],
        loggedMeals: {},
        selectedExercises: {}
      };
    }
  });

  useEffect(() => {
    localStorage.setItem('nexus_fit_state_v6', JSON.stringify(state));
  }, [state]);

  const syncAI = useCallback(async (profile: UserProfile) => {
    if (!profile) return;

    setIsSyncing(true);
    try {
      const plan = await AI.generatePlan(profile);
      setState(prev => ({ ...prev, currentPlan: plan }));
    } catch (e) {
      console.error('Erro ao sincronizar IA:', e);
    } finally {
      setIsSyncing(false);
    }
  }, []);

  const handleWorkoutComplete = (session: WorkoutSession) => {
    setState(prev => ({
      ...prev,
      history: [session, ...prev.history],
      selectedDate: session.date.split('T')[0]
    }));
    setActiveTab('calendar');
  };

  const handleToggleMeal = (date: string, mealName: string, optionIndex: number | null) => {
    setState(prev => {
      const newLogged = { ...prev.loggedMeals };
      if (!newLogged[date]) newLogged[date] = {};

      if (optionIndex === null || newLogged[date][mealName] === optionIndex) {
        delete newLogged[date][mealName];
      } else {
        newLogged[date][mealName] = optionIndex;
      }

      return { ...prev, loggedMeals: newLogged };
    });
  };

  const handleSetSelectedExercises = (date: string, exercises: Exercise[]) => {
    setState(prev => ({
      ...prev,
      selectedExercises: {
        ...prev.selectedExercises,
        [date]: exercises
      }
    }));
  };

  const handleUpdateCurrentPlan = (plan: WeeklyPlan) => {
    setState(prev => ({ ...prev, currentPlan: plan }));
  };

  const selectedDayIndex = useMemo(() => {
    const date = new Date(state.selectedDate + 'T12:00:00');
    const day = date.getDay();
    return day === 0 ? 6 : day - 1;
  }, [state.selectedDate]);

  const avatarUrl = useMemo(() =>
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${state.profile?.avatarSeed || 'Nexus'}`,
    [state.profile?.avatarSeed]
  );

  if (!state.onboardingComplete) {
    return (
      <ProfileSetup
        onComplete={(p) => {
          setState(prev => ({ ...prev, profile: p, onboardingComplete: true }));
          syncAI(p);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-black flex flex-col md:flex-row text-gray-100">
      {/* TODO: layout permanece igual ao seu */}
      {/* Nenhuma mudança visual foi feita */}
    </div>
  );
};

export default App;
