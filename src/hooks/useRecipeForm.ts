import { useCallback, useState } from 'react';

import { PLACEHOLDER_IMAGE } from '@/data/mockRecipes';
import type {
  CategorySlug,
  Difficulty,
  Ingredient,
  MealType,
  Recipe,
  RecipeDraft,
} from '@/types/recipe';

/** Form state keeps numbers as strings so the inputs stay controlled. */
export interface RecipeFormValues {
  title: string;
  description: string;
  imageUrl: string;
  mealType: MealType;
  category: CategorySlug | null;
  tags: string; // comma-separated
  difficulty: Difficulty;
  timeMinutes: string;
  temperatureC: string;
  method: string;
  ingredients: Ingredient[];
  steps: StepValue[];
}

/** Steps carry a local id so list rows keep stable keys while editing. */
export interface StepValue {
  id: string;
  text: string;
}

export type RecipeFormErrors = Partial<Record<'title' | 'timeMinutes' | 'ingredients' | 'steps', string>>;

const uid = (prefix: string) => `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

const newIngredient = (): Ingredient => ({ id: uid('i'), name: '', quantity: '' });
const newStep = (text = ''): StepValue => ({ id: uid('s'), text });

export const EMPTY_FORM: RecipeFormValues = {
  title: '',
  description: '',
  imageUrl: '',
  mealType: 'lunch',
  category: null,
  tags: '',
  difficulty: 2,
  timeMinutes: '',
  temperatureC: '',
  method: '',
  ingredients: [newIngredient(), newIngredient()],
  steps: [newStep()],
};

/**
 * Build initial values from an existing recipe.
 * mode "recook" keeps everything but marks the title as an adaptation and
 * gives the ingredients fresh ids so the copy is independent.
 */
export function valuesFromRecipe(recipe: Recipe, mode: 'edit' | 'recook'): RecipeFormValues {
  return {
    title: mode === 'recook' ? `${recipe.title} (ReCook)` : recipe.title,
    description: recipe.description,
    imageUrl: recipe.imageUrl,
    mealType: recipe.mealType,
    category: recipe.category ?? null,
    tags: recipe.tags.join(', '),
    difficulty: recipe.difficulty,
    timeMinutes: String(recipe.timeMinutes),
    temperatureC: recipe.temperatureC ? String(recipe.temperatureC) : '',
    method: recipe.method,
    ingredients: recipe.ingredients.map((i) =>
      mode === 'recook' ? { ...newIngredient(), name: i.name, quantity: i.quantity } : i,
    ),
    steps: recipe.steps.length ? recipe.steps.map((t) => newStep(t)) : [newStep()],
  };
}

export function useRecipeForm(initial: RecipeFormValues) {
  const [values, setValues] = useState<RecipeFormValues>(initial);
  const [errors, setErrors] = useState<RecipeFormErrors>({});

  const set = useCallback(<K extends keyof RecipeFormValues>(key: K, value: RecipeFormValues[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => (key in e ? { ...e, [key]: undefined } : e));
  }, []);

  const updateIngredient = useCallback((id: string, patch: Partial<Ingredient>) => {
    setValues((v) => ({
      ...v,
      ingredients: v.ingredients.map((i) => (i.id === id ? { ...i, ...patch } : i)),
    }));
    setErrors((e) => ({ ...e, ingredients: undefined }));
  }, []);

  const addIngredient = useCallback(() => {
    setValues((v) => ({ ...v, ingredients: [...v.ingredients, newIngredient()] }));
  }, []);

  const removeIngredient = useCallback((id: string) => {
    setValues((v) => ({ ...v, ingredients: v.ingredients.filter((i) => i.id !== id) }));
  }, []);

  const updateStep = useCallback((id: string, text: string) => {
    setValues((v) => ({ ...v, steps: v.steps.map((s) => (s.id === id ? { ...s, text } : s)) }));
    setErrors((e) => ({ ...e, steps: undefined }));
  }, []);

  const addStep = useCallback(() => {
    setValues((v) => ({ ...v, steps: [...v.steps, newStep()] }));
  }, []);

  const removeStep = useCallback((id: string) => {
    setValues((v) => ({ ...v, steps: v.steps.filter((s) => s.id !== id) }));
  }, []);

  /** Swap a step with its neighbour (-1 = up, 1 = down). */
  const moveStep = useCallback((id: string, dir: -1 | 1) => {
    setValues((v) => {
      const i = v.steps.findIndex((s) => s.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= v.steps.length) return v;
      const steps = [...v.steps];
      [steps[i], steps[j]] = [steps[j], steps[i]];
      return { ...v, steps };
    });
  }, []);

  /** Returns a clean draft, or null (and sets errors) if invalid. */
  const validate = useCallback(
    (parentId?: string): RecipeDraft | null => {
      const next: RecipeFormErrors = {};
      const time = parseInt(values.timeMinutes, 10);
      const temp = parseInt(values.temperatureC, 10);
      const ingredients = values.ingredients
        .map((i) => ({ ...i, name: i.name.trim(), quantity: i.quantity.trim() }))
        .filter((i) => i.name);
      const steps = values.steps.map((s) => s.text.trim()).filter(Boolean);

      if (!values.title.trim()) next.title = 'Give your recipe a name.';
      if (!Number.isFinite(time) || time <= 0) next.timeMinutes = 'Enter the time in minutes.';
      if (ingredients.length === 0) next.ingredients = 'Add at least one ingredient.';
      if (steps.length === 0) next.steps = 'Add at least one preparation step.';

      setErrors(next);
      if (Object.keys(next).length) return null;

      return {
        title: values.title.trim(),
        description: values.description.trim(),
        imageUrl: values.imageUrl.trim() || PLACEHOLDER_IMAGE,
        mealType: values.mealType,
        category: values.category ?? undefined,
        tags: values.tags
          .split(',')
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean),
        difficulty: values.difficulty,
        timeMinutes: time,
        temperatureC: Number.isFinite(temp) && temp > 0 ? temp : undefined,
        method: values.method.trim(),
        ingredients,
        steps,
        parentId,
      };
    },
    [values],
  );

  return {
    values,
    errors,
    set,
    updateIngredient,
    addIngredient,
    removeIngredient,
    updateStep,
    addStep,
    removeStep,
    moveStep,
    validate,
  };
}
