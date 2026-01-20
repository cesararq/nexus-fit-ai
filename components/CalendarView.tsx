
import React, { useMemo } from 'react';
import { CheckCircle2, Dumbbell, Apple, Info } from 'lucide-react';
import { WeeklyPlan, WorkoutSession, UserProfile } from '../types';

interface CalendarViewProps {
  currentPlan: WeeklyPlan | null;
  history: WorkoutSession[];
  profile: UserProfile | null;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  loggedMeals: Record<string, Record<string, number>>;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ 
  currentPlan, history, profile, selectedDate, onSelectDate, loggedMeals 
}) => {
  const daysInMonth = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const lastDay = new Date(year, month + 1, 0).getDate();
    
    return Array.from({ length: lastDay }, (_, i) => {
      const date = new Date(year, month, i + 1);
      const dateStr = date.toISOString().split('T')[0];
      const dayOfWeek = (date.getDay() === 0 ? 6 : date.getDay() - 1);
      
      const session = history.find(h => h.date.startsWith(dateStr));
      const hasMealsLogged = loggedMeals[dateStr] && Object.keys(loggedMeals[dateStr]).length > 0;
      
      return {
        date: dateStr,
        dayNum: i + 1,
        dayName: date.toLocaleDateString('pt-BR', { weekday: 'short' }),
        hasWorkout: currentPlan?.weeklyPlan[dayOfWeek]?.workout.length ? true : false,
        isCompleted: !!session,
        isToday: dateStr === new Date().toISOString().split('T')[0],
        hasMealsLogged
      };
    });
  }, [history, currentPlan, loggedMeals]);

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      <div>
        <h2 className="text-3xl font-black italic tracking-tighter uppercase">Nexus Agenda</h2>
        <p className="text-gray-400">Visão temporal do seu ecossistema fitness.</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-4 custom-scrollbar">
        {daysInMonth.map((day) => (
          <button
            key={day.date}
            onClick={() => onSelectDate(day.date)}
            className={`flex-shrink-0 w-16 h-24 rounded-2xl border transition-all flex flex-col items-center justify-center gap-2 ${
              selectedDate === day.date 
                ? 'bg-emerald-500 border-emerald-500 text-black shadow-lg shadow-emerald-500/20' 
                : day.isToday 
                  ? 'bg-neutral-800 border-emerald-500/50 text-white' 
                  : 'bg-neutral-900/50 border-white/5 text-gray-500 hover:border-white/20'
            }`}
          >
            <span className="text-[10px] font-black uppercase">{day.dayName}</span>
            <span className="text-xl font-black">{day.dayNum}</span>
            <div className="flex gap-1">
              {day.hasWorkout && <div className={`w-1 h-1 rounded-full ${selectedDate === day.date ? 'bg-black' : 'bg-orange-500'}`} />}
              {day.hasMealsLogged && <div className={`w-1 h-1 rounded-full ${selectedDate === day.date ? 'bg-black' : 'bg-blue-500'}`} />}
              {day.isCompleted && <CheckCircle2 size={10} className={selectedDate === day.date ? 'text-black' : 'text-emerald-500'} />}
            </div>
          </button>
        ))}
      </div>

      <div className="bg-gradient-to-br from-neutral-900 to-black p-8 rounded-[40px] border border-white/5">
        <div className="flex gap-4 items-start">
          <Info className="text-emerald-500 mt-1 flex-shrink-0" />
          <p className="text-sm text-gray-400 leading-relaxed italic">
            "Sua agenda sincroniza treinos e nutrição. Selecionar um dia acima atualiza automaticamente as visualizações de Treino e Dieta para o contexto específico dessa data."
          </p>
        </div>
      </div>
    </div>
  );
};
