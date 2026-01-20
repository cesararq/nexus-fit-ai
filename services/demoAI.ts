import { Exercise, UserProfile, WeeklyPlan } from "../types";

/**
 * Gera plano semanal (mock/offline)
 */
export async function generatePlan(
  profile: UserProfile
): Promise<WeeklyPlan> {
  return {
    days: []
  };
}

/**
 * Biblioteca de exercícios
 */
export async function fetchLibraryItems(
  type: string,
  category: string
): Promise<Exercise[]> {
  return [];
}

/**
 * Detalhes do exercício
 */
export async function getExerciseDetails(
  exerciseName: string
): Promise<Partial<Exercise>> {
  return {
    instructions: "Execução demonstrativa do exercício.",
    imagePrompt: `Ilustração anatômica do exercício ${exerciseName}`,
    muscleGroup: "Grupo muscular genérico",
    kcalEstimate: 100
  };
}

/**
 * Exercícios alternativos
 */
export async function getExerciseAlternatives(
  exercise: Exercise,
  profile: UserProfile
): Promise<Exercise[]> {
  return [];
}

/**
 * Prompt de imagem (mock)
 */
export async function generateExerciseImage(
  exerciseName: string
): Promise<string> {
  return `Ilustração profissional de ${exerciseName} em execução`;
}

/**
 * Cálculo nutricional (mock)
 */
export async function calculateNutrition(
  food: string,
  portion: string
): Promise<any> {
  return {
    calories: 250,
    protein: 20,
    carbs: 30,
    fats: 10,
    source: "Demo AI (offline)"
  };
}
