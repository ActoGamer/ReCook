/**
 * Persists favourite recipe ids on the device with AsyncStorage.
 * When you add accounts, replace these two functions with API calls
 * (or keep this as an offline cache) — the context doesn't need to change.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = '@recook/favourites/v1';

export async function loadFavourites(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch (e) {
    console.warn('[favourites] failed to load', e);
    return [];
  }
}

export async function saveFavourites(ids: string[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(ids));
  } catch (e) {
    console.warn('[favourites] failed to save', e);
  }
}
