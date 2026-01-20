import { UserProfile, WeeklyPlan, Exercise } from "../types";
import { generateJSON } from "./aiService";

/**
 * Plano semanal completo
 */
export const generatePlan = async (
  profile: UserProfile
): Promise<WeeklyPlan> => {
  const prompt = `
Atue como um Especialista em Fisiologia do Exercício e Nutrição.

Gere um plano semanal completo para o perfil:
${JSON.stringify(profile, null, 2)}

REGRAS:
- Exercícios devem conter:
  instructions, imagePrompt, muscleGroup, kcalEstimate, source
- Nutrição:
  - Exatamente ${profile.nutrition.mealsPerDay} refeições por dia
  - 2 opções por refeição
- Retorne APENAS JSON válido.
- Não inclua explicações.
- Não inclua texto fora do JSON.
`;

  return generateJSON<WeeklyPlan>(prompt);
};

/**
 * Detalhes do exercício
 */
export const getExerciseDetails = async (
  exerciseName: string
): Promise<Partial<Exercise>> => {
  const prompt = `
Forneça detalhes técnicos para o exercício "${exerciseName}".

Campos obrigatórios:
instructions, imagePrompt, muscleGroup, kcalEstimate

Retorne APENAS JSON válido.
Não inclua explicações.
Não inclua texto fora do JSON.
`;
  return generateJSON(prompt);
};

/**
 * Exercícios alternativos
 */
export const getExerciseAlternatives = async (
  exercise: Exercise,
  profile: UserProfile
): Promise<Exercise[]> => {
  const prompt = `
Sugira 4 exercícios alternativos para "${exercise.name}"
que trabalhem o grupo muscular ${exercise.muscleGroup},
adequados para o perfil:
${JSON.stringify(profile)}

Retorne APENAS um array JSON válido de exercícios completos.
Não inclua explicações.
Não inclua texto fora do JSON.
`;
  return generateJSON(prompt);
};

/**
 * Nutrição
 */
export const calculateNutrition = async (
  food: string,
  portion: string
): Promise<any> => {
  const prompt = `
Calcule calorias e macronutrientes para ${portion} de ${food}.

Retorne APENAS JSON com:
calories, protein, carbs, fats, source
`;
  return generateJSON(prompt);
};

/**
 * Biblioteca de exercícios
 */
export const fetchLibraryItems = async (
  type: string,
  category: string
): Promise<Exercise[]> => {
  const prompt = `
Liste 15 exercícios da categoria "${category}".

Campos obrigatórios:
name, description, instructions, imagePrompt,
muscleGroup, kcalEstimate, source

Retorne APENAS JSON válido.
Não inclua explicações.
Não inclua texto fora do JSON.
`;
  return generateJSON(prompt);
};

/**
 * Geração de imagem (PROMPT)
 */
export const generateExerciseImage = async (
  exerciseName: string
): Promise<string> => {
  const prompt = `
Crie um prompt curto e detalhado para gerar uma imagem profissional
de uma pessoa executando corretamente o exercício "${exerciseName}",
em fundo neutro, estilo ilustração fitness.

Retorne APENAS uma string.
`;
  return generateJSON<string>(prompt);
};
