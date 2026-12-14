# ReCook

A recipe-sharing mobile app where you can browse recipes, save favourites and **ReCook** any recipe:
start from an existing one, adapt it, and publish your own version.

Built with **React Native + Expo (SDK 58)**, **Expo Router** and **TypeScript**.

## Features

- **Home feed**: search, meal tabs (`breakfast · lunch · dinner · news`) with a sliding underline,
  and a snap carousel where the centred card is full size and its neighbours shrink and dim.
  The **news** tab shows recipes published by the community.
- **Popular categories**: photo banners (Soups, Desserts, Salads) that filter the feed.
- **Recipe detail**: full-screen photo with parallax and pull-to-zoom, under a dark **frosted-glass card**
  (`expo-blur`). The card has the rating, tags, a leaf difficulty meter, ingredients in two columns,
  time / temperature / method and numbered preparation steps.
- **ReCook**: opens the editor already filled in with the original recipe. Your version is
  published under your name and keeps a link to the original.
- **Create & edit**: a form with live image preview, dynamic ingredients, reorderable steps
  and validation.
- **Favourites**: saved on the device with AsyncStorage, with a dedicated screen.
- **Motion**: Reanimated animations run on the UI thread. They include staggered entrances,
  spring press feedback, a "heart pop", list layout transitions and the system *Reduce Motion*
  setting is respected.

## Tech stack

| Area | Library |
| --- | --- |
| Framework | Expo SDK 58, React Native 0.88, React 19 |
| Navigation | Expo Router (file-based, typed routes) |
| Animation | react-native-reanimated 4 |
| UI | expo-blur, expo-image, expo-linear-gradient, lucide-react-native |
| Storage | @react-native-async-storage/async-storage |

## Getting started

```bash
npm install
npx expo start
```

Then press `i` (iOS simulator), `a` (Android emulator) or `w` (web), or scan the QR code with Expo Go.

```bash
npm run typecheck   # TypeScript
npx expo-doctor     # dependency / config checks
```

## Project structure

```
src/
├── app/                  # Routes (Expo Router)
│   ├── _layout.tsx       # Stack + providers
│   ├── index.tsx         # Home
│   ├── recipe/[id].tsx   # Recipe detail (frosted glass)
│   ├── create.tsx        # Create / ReCook / Edit
│   └── favourites.tsx
├── components/
│   ├── home/             # SearchBar, FeedTabs, RecipeCarousel, PopularSection…
│   ├── detail/           # GlassCard, RatingStars, DifficultyMeter, StepList…
│   ├── form/             # Field, IngredientsEditor, StepsEditor, ImageField…
│   ├── favourites/
│   └── ui/               # Button, PressableScale, HeartButton
├── context/              # RecipesContext (state + favourites)
├── services/             # recipeService (data access), favouritesStorage
├── hooks/                # useRecipeForm (form state + validation)
├── data/                 # Mock recipes & categories
├── theme/                # Colours, radii, fonts, shadows
├── types/                # Domain types
└── utils/
```

### Architecture notes

- **The data layer can be swapped.** Screens never touch the mock data directly. Every read and
  write goes through `services/recipeService.ts`, whose async functions have the same shape as
  REST calls. To connect a real backend (REST, Supabase, Firebase…), you only rewrite that file.
- **Types match the API shape.** `types/recipe.ts` describes the payloads. The form keeps its own
  state and turns it into a `RecipeDraft` when you submit.
- **One screen for create, ReCook and edit.** `create.tsx` reads the `?recook=` or `?edit=`
  query parameter.

## Notes

- The recipes are **sample data** for demonstration. They were written to be plausible but have not
  been tested in a kitchen.
- Recipes you create are stored in memory and reset when the app restarts. Favourites are saved
  on the device.
- Food photography from [Unsplash](https://unsplash.com), used under the
  [Unsplash License](https://unsplash.com/license).

## License

[MIT](LICENSE) © 2026 ActoGamer
