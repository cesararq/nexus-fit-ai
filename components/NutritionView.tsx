
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Coffee, Utensils, Edit3, Loader2, CheckCircle, RefreshCw, Zap, Flame, 
  Droplet, Activity, Plus, Trash2, X, Save, AlertCircle
} from 'lucide-react';
import { WeeklyPlan, UserProfile, MealOption } from '../types';
import { calculateNutrition } from '../services/demoAI';

interface Props {
  profile: UserProfile | null;
  currentPlan: WeeklyPlan | null;
  onUpdatePlan: (plan: WeeklyPlan) => void;
  selectedDayIndex: number;
  selectedDate: string;
  loggedMeals: Record<string, number>;
  onToggleMeal: (date: string, mealName: string, optionIndex: number | null) => void;
}

export const NutritionView: React.FC<Props> = ({ 
  profile, currentPlan, onUpdatePlan, selectedDayIndex, selectedDate, loggedMeals, onToggleMeal 
}) => {
  const [view, setView] = useState<'daily' | 'weekly'>('daily');
  const [editingMeal, setEditingMeal] = useState<{ dayIndex: number, mealIndex: number } | null>(null);
  
  // Estado local para rascunho
  const [localPlan, setLocalPlan] = useState<WeeklyPlan | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isCalculating, setIsCalculating] = useState<Record<string, boolean>>({});

  // Inicializa o plano local
  useEffect(() => {
    if (currentPlan && !hasUnsavedChanges) {
      setLocalPlan(JSON.parse(JSON.stringify(currentPlan)));
    }
  }, [currentPlan, hasUnsavedChanges]);

  const handleSaveAll = async () => {
    if (!localPlan) return;
    onUpdatePlan(localPlan);
    setHasUnsavedChanges(false);
    alert("Plano Nutricional atualizado e salvo!");
  };

  const handleUpdateLocalOption = async (dayIdx: number, mealIdx: number, optIdx: number, field: keyof MealOption, value: any) => {
    if (!localPlan) return;
    const newPlan = JSON.parse(JSON.stringify(localPlan));
    newPlan.weeklyPlan[dayIdx].nutrition[mealIdx].options[optIdx][field] = value;
    
    setLocalPlan(newPlan);
    setHasUnsavedChanges(true);

    // Lógica de cálculo automático se o alimento ou porção mudar
    const opt = newPlan.weeklyPlan[dayIdx].nutrition[mealIdx].options[optIdx];
    if ((field === 'food' || field === 'portion') && opt.food.length > 2 && opt.portion.length >= 1) {
      const calcKey = `${dayIdx}-${mealIdx}-${optIdx}`;
      if (!isCalculating[calcKey]) {
        setIsCalculating(prev => ({ ...prev, [calcKey]: true }));
        try {
          const data = await calculateNutrition(opt.food, opt.portion);
          const updatedPlan = JSON.parse(JSON.stringify(newPlan));
          const targetOpt = updatedPlan.weeklyPlan[dayIdx].nutrition[mealIdx].options[optIdx];
          targetOpt.calories = data.calories || 0;
          targetOpt.protein = data.protein || 0;
          targetOpt.carbs = data.carbs || 0;
          targetOpt.fats = data.fats || 0;
          setLocalPlan(updatedPlan);
        } catch (e) {
          console.error("Erro no cálculo IA");
        } finally {
          setIsCalculating(prev => ({ ...prev, [calcKey]: false }));
        }
      }
    }
  };

  const handleAddLocalOption = (dayIdx: number, mealIdx: number) => {
    if (!localPlan) return;
    const newPlan = JSON.parse(JSON.stringify(localPlan));
    newPlan.weeklyPlan[dayIdx].nutrition[mealIdx].options.push({
      food: '',
      portion: '',
      calories: 0,
      protein: 0,
      carbs: 0,
      fats: 0,
      source: 'Nexus Calc'
    });
    setLocalPlan(newPlan);
    setHasUnsavedChanges(true);
  };

  const handleRemoveLocalOption = (dayIdx: number, mealIdx: number, optIdx: number) => {
    if (!localPlan) return;
    const newPlan = JSON.parse(JSON.stringify(localPlan));
    newPlan.weeklyPlan[dayIdx].nutrition[mealIdx].options.splice(optIdx, 1);
    setLocalPlan(newPlan);
    setHasUnsavedChanges(true);
  };

  const dayPlan = useMemo(() => localPlan?.weeklyPlan[selectedDayIndex], [localPlan, selectedDayIndex]);

  const totals = useMemo(() => {
    let kcal = 0, prot = 0, carb = 0, fat = 0;
    dayPlan?.nutrition.forEach(meal => {
      const selectedIndex = loggedMeals[meal.mealName];
      const opt = typeof selectedIndex === 'number' ? meal.options[selectedIndex] : null;
      if (opt) {
        kcal += opt.calories;
        prot += opt.protein;
        carb += opt.carbs;
        fat += opt.fats;
      }
    });
    return { kcal, prot, carb, fat };
  }, [dayPlan, loggedMeals]);

  if (!currentPlan || !localPlan) return <div className="p-20 text-center"><Loader2 className="animate-spin mx-auto text-emerald-500" /></div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black italic tracking-tighter uppercase">Nexus Nutrição</h2>
          <p className="text-gray-400">Configure seu rascunho alimentar. Salve para aplicar ao plano global.</p>
        </div>
        <div className="flex gap-2">
          <div className="flex bg-neutral-900 p-1 rounded-2xl border border-white/5 shadow-2xl">
            <button onClick={() => setView('daily')} className={`px-6 py-2 rounded-xl text-xs font-black transition-all ${view === 'daily' ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20' : 'text-gray-500 hover:text-white'}`}>DIÁRIO</button>
            <button onClick={() => setView('weekly')} className={`px-6 py-2 rounded-xl text-xs font-black transition-all ${view === 'weekly' ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20' : 'text-gray-500 hover:text-white'}`}>SEMANAL</button>
          </div>
          <button 
            onClick={handleSaveAll}
            disabled={!hasUnsavedChanges}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
              hasUnsavedChanges 
              ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/20 active:scale-95' 
              : 'bg-white/5 text-gray-700 cursor-not-allowed'
            }`}
          >
            <Save size={16} /> SALVAR DIETA
          </button>
        </div>
      </div>

      {view === 'daily' ? (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <MacroCard label="Selecionado hoje" value={`${totals.kcal} kcal`} icon={<Flame size={20} className="text-emerald-500" />} />
            <MacroCard label="Proteínas" value={`${totals.prot}g`} icon={<Activity size={20} className="text-blue-500" />} />
            <MacroCard label="Carboidratos" value={`${totals.carb}g`} icon={<Zap size={20} className="text-orange-500" />} />
            <MacroCard label="Gorduras" value={`${totals.fat}g`} icon={<Droplet size={20} className="text-red-500" />} />
          </div>

          <div className="space-y-4">
            {dayPlan?.nutrition.map((meal, mIdx) => (
              <div key={mIdx} className="bg-neutral-900/50 rounded-[32px] border border-white/5 overflow-hidden group hover:border-emerald-500/20 transition-all">
                <div className="p-6 flex items-center justify-between bg-white/5">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${typeof loggedMeals[meal.mealName] === 'number' ? 'bg-emerald-500 text-black' : 'bg-white/5 text-gray-500'}`}>
                      {meal.mealName.includes('Café') ? <Coffee size={24} /> : <Utensils size={24} />}
                    </div>
                    <div>
                      <h3 className="font-bold text-lg leading-none mb-1">{meal.mealName}</h3>
                      <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{meal.time}</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => setEditingMeal({ dayIndex: selectedDayIndex, mealIndex: mIdx })}
                    className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 rounded-xl text-emerald-500 text-xs font-black uppercase hover:bg-emerald-500 hover:text-black transition-all"
                  >
                    <Edit3 size={14} /> Editar
                  </button>
                </div>
                
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {meal.options.length > 0 ? meal.options.map((opt, oIdx) => {
                    const isSelected = loggedMeals[meal.mealName] === oIdx;
                    return (
                      <button 
                        key={oIdx} 
                        onClick={() => onToggleMeal(selectedDate, meal.mealName, isSelected ? null : oIdx)}
                        className={`text-left p-5 rounded-3xl border transition-all relative ${isSelected ? 'bg-emerald-500/10 border-emerald-500 text-emerald-500 shadow-xl' : 'bg-black/20 border-white/5 text-gray-500 hover:border-white/10'}`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-black text-sm uppercase tracking-tight">{opt.food || 'Alimento a definir'}</h4>
                          {isSelected && <CheckCircle size={18} className="text-emerald-500" />}
                        </div>
                        <p className="text-[10px] mb-3 opacity-60 font-bold">{opt.portion || 'Defina a porção'}</p>
                        <div className="flex gap-4 text-[10px] font-black uppercase">
                          <span className="bg-black/40 px-2 py-1 rounded-md">{opt.calories} kcal</span>
                          <span className="bg-black/40 px-2 py-1 rounded-md">P: {opt.protein}g</span>
                        </div>
                      </button>
                    );
                  }) : (
                    <div className="col-span-full py-10 text-center opacity-30 italic text-xs uppercase font-black tracking-widest">Nenhuma opção configurada.</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {localPlan.weeklyPlan.map((day, dIdx) => (
            <div key={dIdx} className={`bg-neutral-900/50 p-6 rounded-[40px] border transition-all ${dIdx === selectedDayIndex ? 'border-emerald-500/30 ring-1 ring-emerald-500/20 shadow-2xl' : 'border-white/5'}`}>
              <h3 className="text-emerald-500 font-black uppercase tracking-widest text-sm italic mb-4">{day.day}</h3>
              <div className="space-y-4">
                {day.nutrition.map((meal, mIdx) => (
                  <div key={mIdx} className="space-y-2 group/meal">
                    <div className="flex justify-between items-center">
                      <p className="text-[10px] font-black text-gray-500 uppercase">{meal.mealName}</p>
                      <button onClick={() => setEditingMeal({ dayIndex: dIdx, mealIndex: mIdx })} className="text-emerald-500 opacity-0 group-hover/meal:opacity-100 transition-all"><Edit3 size={12} /></button>
                    </div>
                    <div className="space-y-1.5">
                      {meal.options.length > 0 ? meal.options.map((opt, oIdx) => (
                        <div key={oIdx} className="bg-black/40 p-3 rounded-2xl border border-white/5 text-[11px] text-gray-300 flex justify-between items-center">
                          <span className="font-medium truncate mr-2">{opt.food || 'Pendente'}</span>
                          <span className="text-emerald-500 font-black">{opt.calories}</span>
                        </div>
                      )) : (
                        <div className="text-[10px] text-gray-700 italic py-2">Sem refeições</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {editingMeal && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-neutral-900 w-full max-w-2xl rounded-[48px] p-8 max-h-[90vh] overflow-y-auto border border-white/10 shadow-2xl">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h3 className="text-2xl font-black italic uppercase tracking-tighter">Editor Nutricional</h3>
                <p className="text-xs text-gray-500 uppercase font-black">{localPlan.weeklyPlan[editingMeal.dayIndex].day} • {localPlan.weeklyPlan[editingMeal.dayIndex].nutrition[editingMeal.mealIndex].mealName}</p>
              </div>
              <button onClick={() => setEditingMeal(null)} className="p-3 bg-white/5 rounded-full hover:bg-red-500/20 transition-all"><X size={20} /></button>
            </div>
            
            <div className="space-y-6">
              {localPlan.weeklyPlan[editingMeal.dayIndex].nutrition[editingMeal.mealIndex].options.map((opt, oIdx) => (
                <div key={oIdx} className="bg-black/40 p-6 rounded-[32px] border border-white/5 space-y-4 group">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-emerald-500 uppercase bg-emerald-500/10 px-3 py-1 rounded-full">Opção {oIdx + 1}</span>
                    <button onClick={() => handleRemoveLocalOption(editingMeal.dayIndex, editingMeal.mealIndex, oIdx)} className="text-gray-600 hover:text-red-500"><Trash2 size={16} /></button>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Alimento</label>
                      <input 
                        className="w-full bg-neutral-800 border-none rounded-xl p-4 text-sm focus:ring-1 ring-emerald-500 outline-none"
                        value={opt.food}
                        placeholder="Ex: Frango Grelhado"
                        onChange={(e) => handleUpdateLocalOption(editingMeal.dayIndex, editingMeal.mealIndex, oIdx, 'food', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Porção</label>
                      <input 
                        className="w-full bg-neutral-800 border-none rounded-xl p-4 text-sm focus:ring-1 ring-emerald-500 outline-none"
                        value={opt.portion}
                        placeholder="Ex: 150g"
                        onChange={(e) => handleUpdateLocalOption(editingMeal.dayIndex, editingMeal.mealIndex, oIdx, 'portion', e.target.value)}
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-4 gap-2">
                    <MacroInput label="Kcal" value={opt.calories} isCalc={isCalculating[`${editingMeal.dayIndex}-${editingMeal.mealIndex}-${oIdx}`]} onChange={v => handleUpdateLocalOption(editingMeal.dayIndex, editingMeal.mealIndex, oIdx, 'calories', v)} />
                    <MacroInput label="Prot" value={opt.protein} isCalc={isCalculating[`${editingMeal.dayIndex}-${editingMeal.mealIndex}-${oIdx}`]} onChange={v => handleUpdateLocalOption(editingMeal.dayIndex, editingMeal.mealIndex, oIdx, 'protein', v)} />
                    <MacroInput label="Carb" value={opt.carbs} isCalc={isCalculating[`${editingMeal.dayIndex}-${editingMeal.mealIndex}-${oIdx}`]} onChange={v => handleUpdateLocalOption(editingMeal.dayIndex, editingMeal.mealIndex, oIdx, 'carbs', v)} />
                    <MacroInput label="Fat" value={opt.fats} isCalc={isCalculating[`${editingMeal.dayIndex}-${editingMeal.mealIndex}-${oIdx}`]} onChange={v => handleUpdateLocalOption(editingMeal.dayIndex, editingMeal.mealIndex, oIdx, 'fats', v)} />
                  </div>
                </div>
              ))}
              <button 
                onClick={() => handleAddLocalOption(editingMeal.dayIndex, editingMeal.mealIndex)} 
                className="w-full border-2 border-dashed border-white/5 p-6 rounded-[32px] text-gray-500 font-black uppercase flex items-center justify-center gap-2 hover:bg-white/5 hover:text-white transition-all text-xs"
              >
                <Plus size={16} /> Adicionar Nova Opção
              </button>
            </div>
            
            <button 
              onClick={() => setEditingMeal(null)} 
              className="w-full bg-blue-500 text-white py-5 rounded-[24px] font-black uppercase mt-8 hover:bg-blue-400 active:scale-95 transition-all"
            >
              Confirmar Edição do Dia
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const MacroInput = ({ label, value, isCalc, onChange }: any) => (
  <div className="bg-black/20 p-2 rounded-2xl text-center relative overflow-hidden">
    {isCalc && <div className="absolute inset-0 bg-black/40 flex items-center justify-center"><Loader2 className="animate-spin text-emerald-500" size={12} /></div>}
    <p className="text-[8px] font-black text-gray-500 uppercase mb-1">{label}</p>
    <input type="number" className="bg-transparent w-full text-center text-xs font-black text-white outline-none" value={value} onChange={e => onChange(parseInt(e.target.value) || 0)} />
  </div>
);

const MacroCard = ({ label, value, icon }: any) => (
  <div className="bg-neutral-900/50 p-6 rounded-[32px] border border-white/5 transition-all hover:border-emerald-500/30 group">
    <div className="mb-4 transform group-hover:scale-110 transition-transform">{icon}</div>
    <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">{label}</h4>
    <p className="text-xl font-black text-white">{value}</p>
  </div>
);
