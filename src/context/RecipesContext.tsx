import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { CURRENT_USER } from '@/data/mockRecipes';
import { loadFavourites, saveFavourites } from '@/services/favouritesStorage';
import { recipeService } from '@/services/recipeService';
import type { Category, Recipe, RecipeDraft } from '@/types/recipe';

interface RecipesContextValue {
  recipes: Recipe[];
  categories: Category[];
  loading: boolean;
  favourites: Set<string>;
  currentUserId: string;
  getRecipe: (id: string) => Recipe | undefined;
  isFavourite: (id: string) => boolean;
  toggleFavourite: (id: string) => void;
  createRecipe: (draft: RecipeDraft) => Promise<Recipe>;
  updateRecipe: (id: string, draft: RecipeDraft) => Promise<Recipe>;
}

const RecipesContext = createContext<RecipesContextValue | null>(null);

export function RecipesProvider({ children }: { children: ReactNode }) {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [favourites, setFavourites] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  // Saving is enabled only after the stored favourites were read, so the
  // initial empty Set never overwrites what is on disk.
  const hydrated = useRef(false);

  useEffect(() => {
    let alive = true;
    Promise.all([
      recipeService.list(),
      recipeService.listCategories(),
      loadFavourites(),
    ]).then(([r, c, favIds]) => {
      if (!alive) return;
      setRecipes(r);
      setCategories(c);
      // Merge in case the user tapped a heart before loading finished.
      setFavourites((prev) => new Set([...favIds, ...prev]));
      hydrated.current = true;
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (hydrated.current) saveFavourites([...favourites]);
  }, [favourites]);

  const getRecipe = useCallback(
    (id: string) => recipes.find((r) => r.id === id),
    [recipes],
  );

  const isFavourite = useCallback((id: string) => favourites.has(id), [favourites]);

  const toggleFavourite = useCallback((id: string) => {
    setFavourites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const createRecipe = useCallback(async (draft: RecipeDraft) => {
    const created = await recipeService.create(draft);
    setRecipes((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateRecipe = useCallback(async (id: string, draft: RecipeDraft) => {
    const updated = await recipeService.update(id, draft);
    setRecipes((prev) => prev.map((r) => (r.id === id ? updated : r)));
    return updated;
  }, []);

  const value = useMemo<RecipesContextValue>(
    () => ({
      recipes,
      categories,
      loading,
      favourites,
      currentUserId: CURRENT_USER.id,
      getRecipe,
      isFavourite,
      toggleFavourite,
      createRecipe,
      updateRecipe,
    }),
    [recipes, categories, loading, favourites, getRecipe, isFavourite, toggleFavourite, createRecipe, updateRecipe],
  );

  return <RecipesContext.Provider value={value}>{children}</RecipesContext.Provider>;
}

export function useRecipes() {
  const ctx = useContext(RecipesContext);
  if (!ctx) throw new Error('useRecipes must be used inside <RecipesProvider>');
  return ctx;
}
