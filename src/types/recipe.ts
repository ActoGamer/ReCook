/**
 * Domain types for ReCook.
 * Shaped like a typical REST/DB payload so they can map 1:1 to a future API.
 */

export type MealType = 'breakfast' | 'lunch' | 'dinner';

/** Home tabs: the three meal types plus "news" (community recipes). */
export type FeedTab = MealType | 'news';

export type CategorySlug = 'soups' | 'desserts' | 'salads';

export type Difficulty = 1 | 2 | 3 | 4 | 5;

export interface Author {
  id: string;
  username: string;
  /** Official ReCook recipes show "Oficial" instead of @username. */
  isOfficial: boolean;
}

export interface Ingredient {
  id: string;
  name: string;
  /** Free text so the user can write "1.5 kg", "2 tbsp", "a pinch". */
  quantity: string;
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  author: Author;
  mealType: MealType;
  category?: CategorySlug;
  tags: string[];
  difficulty: Difficulty;
  /** 0–5, may be fractional. */
  rating: number;
  ratingCount: number;
  timeMinutes: number;
  /** Cooking temperature in °C, if applicable. */
  temperatureC?: number;
  /** Oven, Stove, Grill, No-cook… */
  method: string;
  ingredients: Ingredient[];
  /** Ordered preparation steps. */
  steps: string[];
  /** When this recipe is a ReCook (adaptation), the id of the original. */
  parentId?: string;
  createdAt: string; // ISO date
}

/** Payload used by the create / edit form. */
export type RecipeDraft = Omit<
  Recipe,
  'id' | 'author' | 'rating' | 'ratingCount' | 'createdAt'
>;

export interface Category {
  slug: CategorySlug;
  title: string;
  imageUrl: string;
}
