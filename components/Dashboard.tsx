
import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Flame, Target, CheckCircle2, Activity, Droplets, ArrowUpRight, Zap } from 'lucide-react';
import { UserProfile, ActivityLevel, WorkoutSession, WeeklyPlan } from '../types';

interface DashboardProps {
  profile: UserProfile | null;
  history: WorkoutSession[];
  loggedMeals: Record<string, Record<string, number>>;
  currentPlan: WeeklyPlan | null;
  selectedDate: string;
}

export const Dashboard: React.FC<DashboardProps> = ({ profile, history, loggedMeals, currentPlan, selectedDate }) => {
  const metrics = useMemo(() => {
    if (!profile) return { dailyKcal: 2000, tdee: 2000 };
    const s = profile.sex === 'Feminino' ? -161 : 5;
    const bmr = (10 * profile.weight) + (6.25 * profile.height) - (5 * profile.age) + s;
    const activityFactors = {
      [ActivityLevel.SEDENTARY]: 1.2,
      [ActivityLevel.LIGHTLY_ACTIVE]: 1.375,
      [ActivityLevel.MODERATELY_ACTIVE]: 1.55,
      [ActivityLevel.ACTIVE]: 1.725,
    };
    const tdee = bmr * (activityFactors[profile.activityLevel] || 1.2);
    let dailyKcal = tdee;
    if (profile.nutrition?.objective === 'Emagrecimento') dailyKcal -= 500;
    else if (profile.nutrition?.objective === 'Ganho de massa') dailyKcal += 500;
    return { dailyKcal: Math.round(dailyKcal), tdee: Math.round(tdee) };
  }, [profile]);

  const consumedOnDate = useMemo(() => {
    const log = loggedMeals[selectedDate] || {};
    let total = 0;
    if (!currentPlan) return 0;
    
    // Mapeia a data selecionada para o índice do plano semanal
    const date = new Date(selectedDate + 'T12:00:00');
    const dayIndex = date.getDay() === 0 ? 6 : date.getDay() - 1;
    const dayPlan = currentPlan.weeklyPlan[dayIndex];
    
    dayPlan?.nutrition.forEach(meal => {
      const selectedIndex = log[meal.mealName];
      if (typeof selectedIndex === 'number') {
        total += meal.options[selectedIndex]?.calories || 0;
      }
    });
    return total;
  }, [loggedMeals, selectedDate, currentPlan]);

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold italic uppercase tracking-tighter">Painel de Controle Nexus</h1>
          <p className="text-gray-400">Dados baseados no dia {new Date(selectedDate + 'T12:00:00').toLocaleDateString('pt-BR')}.</p>
        </div>
        <div className="flex gap-2">
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 flex items-center gap-3">
             <div className="bg-emerald-500 p-2 rounded-lg"><Zap size={20} className="text-black" /></div>
             <div>
                <p className="text-[10px] text-gray-500 uppercase font-black">Meta Diária</p>
                <p className="font-bold">{metrics.dailyKcal} kcal</p>
             </div>
          </div>
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 flex items-center gap-3">
             <div className="bg-blue-500 p-2 rounded-lg"><Flame size={20} className="text-white" /></div>
             <div>
                <p className="text-[10px] text-gray-500 uppercase font-black">Consumo Dia</p>
                <p className="font-bold">{consumedOnDate} kcal</p>
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<Activity className="text-orange-500" />} label="Balanço Nutricional" value={`${consumedOnDate - metrics.dailyKcal} kcal`} sub="Ref. à meta" />
        <StatCard icon={<Target className="text-emerald-500" />} label="Peso Meta" value={`${profile?.targetWeight}kg`} sub="Alvo biológico" />
        <StatCard icon={<CheckCircle2 className="text-purple-500" />} label="Sessões" value={`${history.length}`} sub="Total concluído" />
        <StatCard icon={<Droplets className="text-blue-500" />} label="Queima Real" value={`${history.reduce((acc, s) => acc + s.totalFatLostGrams, 0).toFixed(1)}g`} sub="Gordura total off" />
      </div>

      <div className="bg-neutral-900/50 p-6 rounded-[32px] border border-white/5">
        <h3 className="text-lg font-bold mb-6 flex justify-between items-center">
          Fluxo de Performance Histórica
          <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-3 py-1 rounded-full uppercase font-black">Sincronizado</span>
        </h3>
        <div className="h-64">
           <ResponsiveContainer width="100%" height="100%">
             <AreaChart data={history.slice(-10).map(s => ({ name: s.dayName.slice(0, 3), kcal: s.totalKcal }))}>
               <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" />
               <XAxis dataKey="name" stroke="#666" fontSize={10} axisLine={false} tickLine={false} />
               <Tooltip contentStyle={{ backgroundColor: '#111', border: 'none', borderRadius: '12px' }} />
               <Area type="monotone" dataKey="kcal" stroke="#10b981" fill="#10b98133" strokeWidth={3} />
             </AreaChart>
           </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, sub }: any) => (
  <div className="bg-neutral-900/50 p-5 rounded-[32px] border border-white/5 transition-all hover:border-emerald-500/20">
    <div className="mb-4">{icon}</div>
    <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">{label}</h4>
    <p className="text-xl font-black">{value}</p>
    <p className="text-[10px] text-gray-600 mt-1">{sub}</p>
  </div>
);
