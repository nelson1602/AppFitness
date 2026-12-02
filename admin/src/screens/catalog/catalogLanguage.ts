import type { CatalogExercise, CatalogFoodView } from '../../api/types';
import names from './catalogNames.es.json';

export type CatalogLanguage = 'es' | 'en';

const foodNames: Readonly<Record<string, string>> = names.foods;
const exerciseNames: Readonly<Record<string, string>> = names.exercises;
const muscleGroups: Readonly<Record<string, string>> = {
  back: 'Espalda',
  chest: 'Pecho',
  core: 'Zona media',
  full_body: 'Cuerpo completo',
  glutes: 'Glúteos',
  hamstrings: 'Isquiotibiales',
  quadriceps: 'Cuádriceps',
  shoulders: 'Hombros',
  triceps: 'Tríceps',
};
const categories: Readonly<Record<string, string>> = {
  BODYWEIGHT: 'Peso corporal',
  CARDIO: 'Cardio',
  FLEXIBILITY: 'Flexibilidad',
  STRENGTH: 'Fuerza',
};

export function catalogFoodName(
  food: CatalogFoodView,
  language: CatalogLanguage,
) {
  return language === 'es' && food.kind === 'bundled'
    ? (foodNames[food.catalogKey] ?? food.name)
    : food.name;
}

export function catalogExerciseLabels(
  exercise: CatalogExercise,
  language: CatalogLanguage,
) {
  if (language === 'en') return exercise;
  return {
    name: exerciseNames[exercise.id] ?? exercise.name,
    muscleGroup: muscleGroups[exercise.muscleGroup] ?? exercise.muscleGroup,
    category: categories[exercise.category] ?? exercise.category,
  };
}
