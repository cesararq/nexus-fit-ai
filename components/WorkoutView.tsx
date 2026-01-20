
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Play, Timer, Check, Loader2, Dumbbell, X, Trophy, 
  Flame, Droplets, Sparkles, BookOpen, AlertCircle, RefreshCw, 
  ChevronRight, ListChecks, Plus, Trash2, Layers, Save,
  Zap, Info
} from 'lucide-react';
import { WeeklyPlan, Exercise, WorkoutSession, UserProfile } from '../types';
import { generateExerciseImage, getExerciseAlternatives, getExerciseDetails } from '../services/demoAI';

interface Props {
  currentPlan: WeeklyPlan | null;
  onWorkoutComplete: (session: WorkoutSession) => void;
  selectedDayIndex: number;
  selectedDate: string;
  loggedMeals: Record<string, number>;
  selectedExercises: Exercise[];
  onSetSelectedExercises: (exs: Exercise[]) => void;
  profile: UserProfile | null;
  onUpdatePlan: (plan: WeeklyPlan) => void;
}

export const WorkoutView: React.FC<Props> = ({ 
  currentPlan, onWorkoutComplete, selectedDayIndex, selectedDate, loggedMeals, selectedExercises, onSetSelectedExercises, profile, onUpdatePlan 
}) => {
  const [activeWorkoutIndex, setActiveWorkoutIndex] = useState<number | null>(null);
  const [timer, setTimer] = useState(0);
  const [isPaused, setIsPaused] = useState(true);
  const [workoutResult, setWorkoutResult] = useState<WorkoutSession | null>(null);
  const [generatedImages, setGeneratedImages] = useState<Record<string, string>>({});
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [view, setView] = useState<'daily' | 'weekly'>('daily');
  const [swappingExerciseIdx, setSwappingExerciseIdx] = useState<number | null>(null);
  const [alternatives, setAlternatives] = useState<Exercise[]>([]);
  const [isLoadingAlternatives, setIsLoadingAlternatives] = useState(false);
  
  // Estado local para rascunho - mudanças só vão para o global ao clicar em "Salvar"
  const [localPlan, setLocalPlan] = useState<WeeklyPlan | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isSyncingIA, setIsSyncingIA] = useState(false);

  // Inicializa o plano local quando o currentPlan muda
  useEffect(() => {
    if (currentPlan && !hasUnsavedChanges) {
      setLocalPlan(JSON.parse(JSON.stringify(currentPlan)));
    }
  }, [currentPlan, hasUnsavedChanges]);

  // Sincroniza a visualização com o plano mestre (ou local se estiver editando)
  useEffect(() => {
    const planToUse = localPlan || currentPlan;
    if (planToUse?.weeklyPlan[selectedDayIndex]) {
      const weeklyExs = planToUse.weeklyPlan[selectedDayIndex].workout;
      onSetSelectedExercises(weeklyExs.map(ex => ({ ...ex, isSelected: true })));
    }
  }, [selectedDayIndex, currentPlan, localPlan]);

  // Fix: Declare confirmedExercises before its usage in activeExercise useMemo
  const confirmedExercises = useMemo(() => {
    return selectedExercises.filter(ex => ex.isSelected);
  }, [selectedExercises]);

  const handleSaveAll = async () => {
    if (!localPlan) return;
    setIsSyncingIA(true);
    
    const updatedPlan = JSON.parse(JSON.stringify(localPlan));
    
    // Enriquecimento Automático: Para cada exercício que teve o nome alterado ou é novo, busca detalhes
    // Compara com o currentPlan para saber o que mudou
    for (let d = 0; d < updatedPlan.weeklyPlan.length; d++) {
      const day = updatedPlan.weeklyPlan[d];
      for (let w = 0; w < day.workout.length; w++) {
        const ex = day.workout[w];
        const originalEx = currentPlan?.weeklyPlan[d].workout.find(o => o.id === ex.id);
        
        // Se o nome mudou ou é novo, busca detalhes na IA
        if (!originalEx || originalEx.name !== ex.name) {
          try {
            const details = await getExerciseDetails(ex.name);
            ex.instructions = details.instructions || ex.instructions;
            ex.imagePrompt = details.imagePrompt || ex.imagePrompt;
            ex.muscleGroup = details.muscleGroup || ex.muscleGroup;
            ex.kcalEstimate = details.kcalEstimate || ex.kcalEstimate;
          } catch (e) {
            console.error("Erro ao enriquecer exercício:", ex.name);
          }
        }
      }
    }

    onUpdatePlan(updatedPlan);
    setHasUnsavedChanges(false);
    setIsSyncingIA(false);
    
    // Feedback visual opcional ou alerta
    alert("Alterações salvas e sincronizadas com sucesso!");
  };

  const handleUpdateLocalExercise = (dayIdx: number, wIdx: number, field: keyof Exercise, value: any) => {
    if (!localPlan) return;
    const newPlan = JSON.parse(JSON.stringify(localPlan));
    newPlan.weeklyPlan[dayIdx].workout[wIdx][field] = value;
    setLocalPlan(newPlan);
    setHasUnsavedChanges(true);
  };

  const handleAddLocalExercise = (dayIdx: number) => {
    if (!localPlan) return;
    const newEx: Exercise = {
      id: Math.random().toString(36).substr(2, 9),
      name: 'Novo Exercício',
      reps: '12',
      sets: 3,
      rest: '60s',
      description: '',
      instructions: 'A IA gerará as instruções ao salvar...',
      imagePrompt: 'A person training',
      muscleGroup: 'Geral',
      source: 'Nexus Draft',
      kcalEstimate: 40,
      isSelected: true
    };
    const newPlan = JSON.parse(JSON.stringify(localPlan));
    newPlan.weeklyPlan[dayIdx].workout.push(newEx);
    setLocalPlan(newPlan);
    setHasUnsavedChanges(true);
  };

  const handleRemoveLocalExercise = (dayIdx: number, wIdx: number) => {
    if (!localPlan) return;
    const newPlan = JSON.parse(JSON.stringify(localPlan));
    newPlan.weeklyPlan[dayIdx].workout.splice(wIdx, 1);
    setLocalPlan(newPlan);
    setHasUnsavedChanges(true);
  };

  const activeExercise = useMemo(() => {
    if (activeWorkoutIndex === null || !confirmedExercises[activeWorkoutIndex]) return null;
    return confirmedExercises[activeWorkoutIndex];
  }, [confirmedExercises, activeWorkoutIndex]);

  useEffect(() => {
    if (activeExercise && !generatedImages[activeExercise.id]) {
      const loadImg = async () => {
        setIsGeneratingImage(true);
        const url = await generateExerciseImage(activeExercise.imagePrompt);
        if (url) setGeneratedImages(prev => ({ ...prev, [activeExercise.id]: url }));
        setIsGeneratingImage(false);
      };
      loadImg();
    }
  }, [activeExercise, generatedImages]);

  useEffect(() => {
    let interval: any;
    if (!isPaused && activeWorkoutIndex !== null) interval = setInterval(() => setTimer(t => t + 1), 1000);
    return () => clearInterval(interval);
  }, [isPaused, activeWorkoutIndex]);

  if (!currentPlan || !localPlan) return <div className="p-20 text-center"><Loader2 className="animate-spin mx-auto text-emerald-500" /></div>;

  const startTrainingSession = () => {
    if (confirmedExercises.length > 0) {
      setActiveWorkoutIndex(0);
      setTimer(0);
      setIsPaused(false);
    } else {
      alert("Selecione os exercícios na lista antes de iniciar.");
    }
  };

  const handleFinishStep = () => {
    if (activeWorkoutIndex === null) return;
    if (activeWorkoutIndex < confirmedExercises.length - 1) {
      setActiveWorkoutIndex(activeWorkoutIndex + 1);
      setTimer(0);
    } else {
      const totalKcal = confirmedExercises.reduce((acc, e) => acc + e.kcalEstimate, 0);
      setWorkoutResult({
        id: Date.now().toString(),
        date: new Date().toISOString(),
        dayName: localPlan.weeklyPlan[selectedDayIndex].day || "Treino",
        totalKcal,
        totalFatLostGrams: Math.round(totalKcal / 7.7),
        completedExercises: confirmedExercises.length
      });
      setActiveWorkoutIndex(null);
    }
  };

  if (workoutResult) {
    return (
      <div className="fixed inset-0 z-50 bg-black/98 backdrop-blur-3xl flex items-center justify-center p-6 animate-in zoom-in-95 duration-500">
        <div className="bg-neutral-900 w-full max-w-lg rounded-[60px] p-12 text-center border border-emerald-500/30 shadow-[0_0_80px_rgba(16,185,129,0.15)]">
          <div className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-xl shadow-emerald-500/20">
            <Trophy size={48} className="text-black" />
          </div>
          <h2 className="text-4xl font-black italic uppercase tracking-tighter mb-4">Sessão Concluída!</h2>
          <p className="text-gray-400 font-bold text-xs uppercase tracking-widest mb-10">Métricas biológicas sincronizadas com seu histórico.</p>
          <div className="grid grid-cols-2 gap-4 mb-10">
            <div className="bg-black/40 p-6 rounded-[40px] border border-white/5">
              <Flame className="text-orange-500 mx-auto mb-2" />
              <p className="text-3xl font-black">{workoutResult.totalKcal}</p>
              <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Kcal Burn</p>
            </div>
            <div className="bg-black/40 p-6 rounded-[40px] border border-white/5">
              <Droplets className="text-blue-500 mx-auto mb-2" />
              <p className="text-3xl font-black">{workoutResult.totalFatLostGrams}g</p>
              <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Gordura Off</p>
            </div>
          </div>
          <button onClick={() => onWorkoutComplete(workoutResult)} className="w-full bg-emerald-500 text-black py-6 rounded-[32px] font-black uppercase tracking-widest hover:bg-emerald-400 transition-all shadow-xl shadow-emerald-500/20">Registrar no Nexus Histórico</button>
        </div>
      </div>
    );
  }

  if (activeWorkoutIndex !== null && activeExercise) {
    return (
      <div className="fixed inset-0 z-50 bg-black flex flex-col animate-in fade-in duration-300">
        <div className="p-6 flex justify-between items-center bg-neutral-950/80 backdrop-blur-2xl border-b border-white/5">
          <button onClick={() => setActiveWorkoutIndex(null)} className="p-2 bg-white/5 rounded-full hover:text-red-500 transition-colors"><X size={20} /></button>
          <div className="text-center">
            <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest block mb-1">Passo {activeWorkoutIndex + 1} de {confirmedExercises.length}</span>
            <div className="text-2xl font-black flex items-center gap-2"><Timer size={18} className="text-emerald-500" /> {Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, '0')}</div>
          </div>
          <button onClick={() => setIsPaused(!isPaused)} className="p-4 bg-emerald-500 text-black rounded-2xl active:scale-95 transition-all">
            {isPaused ? <Play size={20} fill="currentColor" /> : <div className="w-5 h-5 bg-black" />}
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6 scroll-smooth">
           <div className="max-w-2xl mx-auto space-y-10 pb-40">
             <div className="aspect-square w-full bg-neutral-900 rounded-[60px] overflow-hidden border border-white/5 relative shadow-2xl">
               {isGeneratingImage ? <div className="w-full h-full flex flex-col items-center justify-center gap-4 bg-black/40"><Loader2 className="animate-spin text-emerald-500" size={48} /><p className="text-[10px] font-black uppercase text-gray-500 animate-pulse">Gerando Visualização IA...</p></div> : 
               <img src={generatedImages[activeExercise.id] || "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=800"} alt="" className="w-full h-full object-cover" />}
               <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80" />
               <div className="absolute bottom-10 left-10 right-10">
                 <h2 className="text-4xl font-black italic uppercase leading-tight tracking-tighter mb-2">{activeExercise.name}</h2>
                 <span className="text-emerald-500 font-bold uppercase text-xs tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">Foco: {activeExercise.muscleGroup}</span>
               </div>
             </div>
             <div className="grid grid-cols-2 gap-4">
               <div className="bg-neutral-900/50 p-8 rounded-[40px] border border-white/5">
                 <p className="text-[10px] text-gray-500 uppercase font-black mb-1">Prescrição</p>
                 <p className="text-3xl font-black text-emerald-500">{activeExercise.sets}x {activeExercise.reps}</p>
               </div>
               <div className="bg-neutral-900/50 p-8 rounded-[40px] border border-white/5">
                 <p className="text-[10px] text-gray-500 uppercase font-black mb-1">Pausa</p>
                 <p className="text-3xl font-black">{activeExercise.rest}</p>
               </div>
             </div>
             <div className="space-y-6">
               <h4 className="text-xs font-black text-emerald-500 uppercase tracking-widest flex items-center gap-3"><BookOpen size={18} /> Instruções Técnicas</h4>
               <p className="text-gray-300 text-sm italic leading-relaxed whitespace-pre-line bg-neutral-900/30 p-8 rounded-[48px] border border-white/5">{activeExercise.instructions}</p>
             </div>
           </div>
        </div>
        <div className="p-8 border-t border-white/5 flex gap-4 bg-neutral-950/90 backdrop-blur-xl absolute bottom-0 left-0 right-0">
           <button onClick={handleFinishStep} className="flex-1 bg-white/5 py-6 rounded-[28px] font-black uppercase text-gray-500 hover:text-white transition-all">Pular</button>
           <button onClick={handleFinishStep} className="flex-[2] bg-emerald-500 text-black py-6 rounded-[28px] font-black uppercase text-xl shadow-xl shadow-emerald-500/20 active:scale-95 transition-all">Concluir Série</button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black italic tracking-tighter uppercase">Nexus Workout</h2>
          <p className="text-gray-400">Configure seu ciclo de treinos. As mudanças só serão aplicadas ao clicar em "Salvar".</p>
        </div>
        <div className="flex gap-2">
          <div className="flex bg-neutral-900 p-1 rounded-2xl border border-white/5 shadow-2xl">
            <button onClick={() => setView('daily')} className={`px-6 py-2 rounded-xl text-xs font-black transition-all ${view === 'daily' ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20' : 'text-gray-500 hover:text-white'}`}>DIÁRIO</button>
            <button onClick={() => setView('weekly')} className={`px-6 py-2 rounded-xl text-xs font-black transition-all ${view === 'weekly' ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20' : 'text-gray-500 hover:text-white'}`}>SEMANAL</button>
          </div>
          <button 
            onClick={handleSaveAll}
            disabled={!hasUnsavedChanges || isSyncingIA}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
              hasUnsavedChanges 
              ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/20 active:scale-95' 
              : 'bg-white/5 text-gray-700 cursor-not-allowed'
            }`}
          >
            {isSyncingIA ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            SALVAR PLANO
          </button>
        </div>
      </div>

      {view === 'daily' ? (
        <>
          <div className="bg-emerald-500/5 border border-emerald-500/20 p-6 rounded-[32px] flex items-start gap-4">
            <ListChecks className="text-emerald-500 flex-shrink-0" size={24} />
            <div className="space-y-1">
              <p className="text-xs font-black text-emerald-400 uppercase tracking-widest">Sincronização Diária</p>
              <p className="text-[11px] font-bold text-gray-500 italic">"Adicione ou remova exercícios. Ao salvar, a IA do Nexus enriquecerá automaticamente as instruções técnicas."</p>
            </div>
          </div>

          <div className="grid gap-4">
            {localPlan.weeklyPlan[selectedDayIndex].workout.map((w, i) => (
              <div key={w.id} className="bg-neutral-900/50 p-6 rounded-[32px] border border-white/5 transition-all group hover:border-emerald-500/20">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-5 flex-1">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-white/5 text-emerald-500 shadow-xl">
                      <Dumbbell size={28} />
                    </div>
                    <div className="flex-1">
                      <input 
                        className="bg-transparent font-bold text-xl leading-none mb-1 outline-none focus:text-emerald-500 transition-colors w-full"
                        value={w.name}
                        onChange={(e) => handleUpdateLocalExercise(selectedDayIndex, i, 'name', e.target.value)}
                      />
                      <div className="flex items-center gap-2 text-[10px] font-black text-gray-500 uppercase tracking-widest">
                         <span className="bg-black/40 px-2 py-1 rounded-md">{w.sets}x {w.reps}</span>
                         <span className="text-emerald-500/50">•</span>
                         <span>{w.muscleGroup}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleRemoveLocalExercise(selectedDayIndex, i)}
                      className="p-4 bg-white/5 rounded-2xl text-red-500 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            <button 
              onClick={() => handleAddLocalExercise(selectedDayIndex)}
              className="w-full border-2 border-dashed border-white/5 p-6 rounded-[32px] text-gray-500 font-black uppercase flex items-center justify-center gap-2 hover:bg-white/5 hover:text-white transition-all text-xs"
            >
              <Plus size={16} /> Adicionar Exercício ao Dia {localPlan.weeklyPlan[selectedDayIndex].day}
            </button>
          </div>
          <button onClick={startTrainingSession} className="w-full bg-emerald-500 text-black py-7 rounded-[32px] font-black uppercase text-xl shadow-2xl shadow-emerald-500/20 hover:bg-emerald-400 active:scale-95 transition-all flex items-center justify-center gap-4 mt-4">
            INICIAR TREINO AGORA <Play size={24} fill="currentColor" />
          </button>
        </>
      ) : (
        <div className="space-y-6">
          <div className="bg-blue-500/5 border border-blue-500/20 p-6 rounded-[32px] flex items-start gap-4 mb-4">
            <Layers className="text-blue-500 flex-shrink-0 mt-1" size={24} />
            <div className="space-y-1">
              <p className="text-xs font-black text-blue-400 uppercase tracking-widest">Gestão de Ciclo Semanal</p>
              <p className="text-[11px] text-gray-400 font-bold italic">
                Edite seu plano mestre. Ao salvar, as instruções e imagens de novos exercícios serão geradas automaticamente.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {localPlan.weeklyPlan.map((day, dIdx) => (
              <div key={dIdx} className={`bg-neutral-900/50 p-6 rounded-[40px] border transition-all ${dIdx === selectedDayIndex ? 'border-emerald-500/30 bg-emerald-500/5 ring-1 ring-emerald-500/20 shadow-2xl' : 'border-white/5'}`}>
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-emerald-500 font-black uppercase tracking-widest text-sm italic">{day.day}</h3>
                  <button onClick={() => handleAddLocalExercise(dIdx)} className="p-2 bg-emerald-500/10 text-emerald-500 rounded-xl hover:bg-emerald-500 hover:text-black transition-all shadow-lg"><Plus size={16} /></button>
                </div>
                <div className="space-y-3 flex-1">
                  {day.workout.length > 0 ? day.workout.map((w, wIdx) => (
                    <div key={w.id} className="bg-black/40 p-4 rounded-3xl border border-white/5 space-y-3 group/ex">
                       <div className="flex justify-between items-start">
                         <input 
                           className="bg-transparent font-black text-xs uppercase text-white outline-none focus:text-emerald-400 w-full mr-2 truncate"
                           value={w.name}
                           onChange={(e) => handleUpdateLocalExercise(dIdx, wIdx, 'name', e.target.value)}
                         />
                         <button onClick={() => handleRemoveLocalExercise(dIdx, wIdx)} className="text-gray-800 hover:text-red-500 transition-colors opacity-0 group-hover/ex:opacity-100"><Trash2 size={14} /></button>
                       </div>
                       <div className="flex gap-2">
                          <div className="bg-white/5 px-2 py-1 rounded-xl flex items-center gap-1 border border-white/5">
                             <span className="text-[8px] font-black text-gray-500 uppercase">Sets</span>
                             <input type="number" className="bg-transparent w-6 text-center text-[10px] font-black text-emerald-500 outline-none" value={w.sets} onChange={(e) => handleUpdateLocalExercise(dIdx, wIdx, 'sets', parseInt(e.target.value) || 0)} />
                          </div>
                          <div className="bg-white/5 px-2 py-1 rounded-xl flex items-center gap-1 border border-white/5">
                             <span className="text-[8px] font-black text-gray-500 uppercase">Reps</span>
                             <input className="bg-transparent w-8 text-center text-[10px] font-black text-emerald-500 outline-none" value={w.reps} onChange={(e) => handleUpdateLocalExercise(dIdx, wIdx, 'reps', e.target.value)} />
                          </div>
                       </div>
                    </div>
                  )) : (
                    <div className="text-center py-10 opacity-20 italic text-[10px] font-black uppercase tracking-[0.3em]">Descanso Ativo</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {hasUnsavedChanges && (
        <div className="fixed bottom-24 right-8 z-40 animate-in slide-in-from-right duration-500">
           <div className="bg-blue-600 text-white p-6 rounded-[32px] shadow-2xl shadow-blue-500/30 flex flex-col items-center gap-4">
              <div className="flex items-center gap-3">
                 <Zap size={20} className="text-yellow-400 animate-pulse" />
                 <p className="text-xs font-black uppercase tracking-widest">Alterações Pendentes</p>
              </div>
              <button 
                onClick={handleSaveAll}
                className="w-full bg-white text-blue-600 px-8 py-3 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] hover:bg-blue-50 transition-all"
              >
                Salvar Agora
              </button>
           </div>
        </div>
      )}
    </div>
  );
};
