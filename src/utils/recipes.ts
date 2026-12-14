import type { Author, CategorySlug, FeedTab, Recipe } from '@/types/recipe';

export const authorLabel = (author: Author) =>
  author.isOfficial ? 'Oficial' : `@${author.username}`;

export const ingredientSummary = (recipe: Recipe, max = 5) => {
  const names = recipe.ingredients.slice(0, max).map((i) => i.name);
  return names.length ? `${names.join(', ')}.` : '';
};

/** 45 → "45 mins", 260 → "4h 20m". */
export const formatDuration = (minutes: number) => {
  if (minutes < 60) return `${minutes} mins`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
};

export const formatCount = (n: number) =>
  n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : String(n);

interface FeedFilter {
  tab: FeedTab;
  query: string;
  category: CategorySlug | null;
}

/**
 * Home feed filtering. When the user searches or picks a "Popular" category
 * the meal-type tab is ignored so results span all recipes.
 */
export function filterFeed(recipes: Recipe[], { tab, query, category }: FeedFilter) {
  const q = query.trim().toLowerCase();

  if (q || category) {
    return recipes.filter((r) => {
      if (category && r.category !== category) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.tags.some((t) => t.toLowerCase().includes(q)) ||
        r.ingredients.some((i) => i.name.toLowerCase().includes(q)) ||
        r.author.username.toLowerCase().includes(q)
      );
    });
  }

  if (tab === 'news') {
    return recipes
      .filter((r) => !r.author.isOfficial)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  return recipes.filter((r) => r.mealType === tab);
}
