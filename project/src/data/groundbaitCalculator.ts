import { localizeWithUk } from '@/data/localize';
import type { Localized } from '@/data/localize';

export type GroundbaitFishId = 'bream' | 'crucian' | 'carp' | 'roach' | 'tench';
export type GroundbaitIntensity = 'light' | 'medium' | 'heavy';

export type GroundbaitIngredient = {
  id: string;
  name: Localized;
  percent: number;
};

export type GroundbaitRecipe = {
  fishId: GroundbaitFishId;
  ratePerHour: number;
  startPortion: number;
  hydration: number;
  ingredients: GroundbaitIngredient[];
};

export type GroundbaitResult = {
  recipe: GroundbaitRecipe;
  total: number;
  ingredients: Array<GroundbaitIngredient & { grams: number }>;
  waterMl: number;
  balls: number;
  feeders: number;
  perSpot: number;
};

export const groundbaitFishIds: GroundbaitFishId[] = ['bream', 'crucian', 'carp', 'roach', 'tench'];
export const groundbaitIntensityIds: GroundbaitIntensity[] = ['light', 'medium', 'heavy'];

export const groundbaitIntensityLabels: Record<GroundbaitIntensity, Localized> = {
  light: localizeWithUk('Light', 'Легкий'),
  medium: localizeWithUk('Standard', 'Стандартний'),
  heavy: localizeWithUk('Generous', 'Щедрий'),
};

const intensityFactor: Record<GroundbaitIntensity, number> = {
  light: 0.75,
  medium: 1,
  heavy: 1.3,
};

const ingredientNames = {
  baseBream: localizeWithUk('Bream groundbait base', 'Базова прикормка для ляща'),
  baseCrucian: localizeWithUk('Crucian groundbait base', 'Базова прикормка для карася'),
  baseCarp: localizeWithUk('Carp groundbait base', 'Базова прикормка для коропа'),
  baseRoach: localizeWithUk('Roach groundbait base', 'Базова прикормка для плотви'),
  baseTench: localizeWithUk('Tench groundbait base', 'Базова прикормка для лина'),
  breadcrumbs: localizeWithUk('Ground breadcrumbs', 'Мелені сухарі'),
  pellets: localizeWithUk('Ground pellets', 'Мелений пелетс'),
  sunflower: localizeWithUk('Ground sunflower seed', 'Мелене насіння соняшника'),
  cornmeal: localizeWithUk('Corn grits', 'Кукурудзяна крупа'),
  cocoa: localizeWithUk('Cocoa powder', 'Какао'),
};

export const groundbaitRecipes: Record<GroundbaitFishId, GroundbaitRecipe> = {
  bream: {
    fishId: 'bream',
    ratePerHour: 180,
    startPortion: 280,
    hydration: 0.75,
    ingredients: [
      { id: 'base', name: ingredientNames.baseBream, percent: 45 },
      { id: 'breadcrumbs', name: ingredientNames.breadcrumbs, percent: 20 },
      { id: 'pellets', name: ingredientNames.pellets, percent: 20 },
      { id: 'sunflower', name: ingredientNames.sunflower, percent: 10 },
      { id: 'cornmeal', name: ingredientNames.cornmeal, percent: 5 },
    ],
  },
  crucian: {
    fishId: 'crucian',
    ratePerHour: 100,
    startPortion: 150,
    hydration: 0.65,
    ingredients: [
      { id: 'base', name: ingredientNames.baseCrucian, percent: 50 },
      { id: 'cornmeal', name: ingredientNames.cornmeal, percent: 25 },
      { id: 'breadcrumbs', name: ingredientNames.breadcrumbs, percent: 20 },
      { id: 'sunflower', name: ingredientNames.sunflower, percent: 5 },
    ],
  },
  carp: {
    fishId: 'carp',
    ratePerHour: 260,
    startPortion: 450,
    hydration: 0.7,
    ingredients: [
      { id: 'pellets', name: ingredientNames.pellets, percent: 35 },
      { id: 'base', name: ingredientNames.baseCarp, percent: 25 },
      { id: 'cornmeal', name: ingredientNames.cornmeal, percent: 20 },
      { id: 'sunflower', name: ingredientNames.sunflower, percent: 10 },
      { id: 'breadcrumbs', name: ingredientNames.breadcrumbs, percent: 10 },
    ],
  },
  roach: {
    fishId: 'roach',
    ratePerHour: 80,
    startPortion: 100,
    hydration: 0.6,
    ingredients: [
      { id: 'base', name: ingredientNames.baseRoach, percent: 55 },
      { id: 'breadcrumbs', name: ingredientNames.breadcrumbs, percent: 25 },
      { id: 'cornmeal', name: ingredientNames.cornmeal, percent: 15 },
      { id: 'cocoa', name: ingredientNames.cocoa, percent: 5 },
    ],
  },
  tench: {
    fishId: 'tench',
    ratePerHour: 130,
    startPortion: 200,
    hydration: 0.7,
    ingredients: [
      { id: 'base', name: ingredientNames.baseTench, percent: 45 },
      { id: 'cornmeal', name: ingredientNames.cornmeal, percent: 20 },
      { id: 'pellets', name: ingredientNames.pellets, percent: 15 },
      { id: 'breadcrumbs', name: ingredientNames.breadcrumbs, percent: 15 },
      { id: 'sunflower', name: ingredientNames.sunflower, percent: 5 },
    ],
  },
};

export function calculateGroundbait(
  fishId: GroundbaitFishId,
  hoursInput: number,
  spotsInput: number,
  intensity: GroundbaitIntensity,
): GroundbaitResult {
  const recipe = groundbaitRecipes[fishId] ?? groundbaitRecipes.bream;
  const hours = Number.isFinite(hoursInput) ? Math.min(12, Math.max(1, hoursInput)) : 4;
  const spots = Number.isFinite(spotsInput) ? Math.round(Math.min(4, Math.max(1, spotsInput))) : 1;
  const factor = intensityFactor[intensity] ?? 1;

  const total = Math.max(
    50,
    Math.round((recipe.ratePerHour * hours + recipe.startPortion) * spots * factor),
  );

  const rounded = recipe.ingredients.map((ingredient) => ({
    ...ingredient,
    grams: Math.round((total * ingredient.percent) / 100),
  }));
  const roundedSum = rounded.reduce((sum, ingredient) => sum + ingredient.grams, 0);
  if (rounded.length > 0 && roundedSum !== total) {
    const largestIndex = rounded.reduce(
      (best, ingredient, index) => (ingredient.grams > rounded[best].grams ? index : best),
      0,
    );
    rounded[largestIndex] = { ...rounded[largestIndex], grams: rounded[largestIndex].grams + (total - roundedSum) };
  }

  return {
    recipe,
    total,
    ingredients: rounded,
    waterMl: Math.round(total * recipe.hydration),
    balls: Math.max(1, Math.round(total / 50)),
    feeders: Math.max(1, Math.round(total / 60)),
    perSpot: Math.round(total / spots),
  };
}
