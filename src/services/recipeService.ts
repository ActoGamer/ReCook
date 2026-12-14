/**
 * Data-access layer. Every screen goes through these async functions, so
 * swapping the mock for a real API (fetch / Supabase / Firebase…) only means
 * rewriting this file — the UI and the context stay untouched.
 */
import {
  CURRENT_USER,
  MOCK_CATEGORIES,
  MOCK_RECIPES,
} from '@/data/mockRecipes';
import type { Category, Recipe, RecipeDraft } from '@/types/recipe';

const delay = (ms = 150) => new Promise((r) => setTimeout(r, ms));

// In-memory "database".
let db: Recipe[] = [...MOCK_RECIPES];

export const recipeService = {
  async list(): Promise<Recipe[]> {
    await delay();
    return [...db];
  },

  async listCategories(): Promise<Category[]> {
    await delay();
    return [...MOCK_CATEGORIES];
  },

  async getById(id: string): Promise<Recipe | undefined> {
    await delay(50);
    return db.find((r) => r.id === id);
  },

  async create(draft: RecipeDraft): Promise<Recipe> {
    await delay();
    const recipe: Recipe = {
      ...draft,
      id: `r_${Date.now().toString(36)}`,
      author: CURRENT_USER,
      rating: 0,
      ratingCount: 0,
      createdAt: new Date().toISOString(),
    };
    db = [recipe, ...db];
    return recipe;
  },

  async update(id: string, draft: RecipeDraft): Promise<Recipe> {
    await delay();
    const existing = db.find((r) => r.id === id);
    if (!existing) throw new Error(`Recipe ${id} not found`);
    const updated: Recipe = { ...existing, ...draft };
    db = db.map((r) => (r.id === id ? updated : r));
    return updated;
  },
};
