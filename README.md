<div align="center">

<img src="docs/logo.svg" width="96" alt="ReCook logo" />

# ReCook

**Cook it. Love it. Make it yours.**

A recipe-sharing mobile app where every recipe can be *ReCooked*: you start from an existing
recipe, adapt it, and publish your own version, with a link back to the original.

[![Expo SDK 58](https://img.shields.io/badge/Expo-SDK%2058-000020?style=for-the-badge&logo=expo&logoColor=white)](https://docs.expo.dev/)
[![React Native 0.88](https://img.shields.io/badge/React%20Native-0.88-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Reanimated 4](https://img.shields.io/badge/Reanimated-4-6E56CF?style=for-the-badge)](https://docs.swmansion.com/react-native-reanimated/)
<br/>
[![Platforms](https://img.shields.io/badge/platforms-iOS%20%7C%20Android%20%7C%20Web-F7E885?style=flat-square)](#-getting-started)
[![Expo Router](https://img.shields.io/badge/navigation-Expo%20Router-1E1E1E?style=flat-square)](https://docs.expo.dev/router/introduction/)
[![License: MIT](https://img.shields.io/badge/license-MIT-F7F6F0?style=flat-square)](LICENSE)

[Features](#-features) ·
[Demo](#-see-it-move) ·
[Screens](#-screens) ·
[Getting started](#-getting-started) ·
[Architecture](#-architecture) ·
[Roadmap](#-roadmap)

<br/>

<img src="docs/showcase.png" alt="ReCook: home feed, frosted-glass recipe detail and favourites" width="100%" />

</div>

---

## 🍅 Why ReCook?

Recipe apps treat recipes as finished, read-only documents. Real cooking doesn't work that way.
You swap an ingredient, halve the chilli or bake the dish for longer. **ReCook makes adapting a
recipe a first-class feature:**

1. Open any recipe and tap **ReCook**.
2. The editor opens already filled in with the title, ingredients, steps, times and photo.
3. Change what you like and publish. Your version goes under your name in the **news** feed,
   with a link back to the original.

## ✨ Features

<table>
<tr>
<td width="50%" valign="top">

### 🏠 Discover
- Search by title, tag, ingredient or author
- Meal tabs (`breakfast · lunch · dinner · news`) with a **sliding, stretching underline**
- **Snap carousel**: the centred card is full size; neighbours shrink, dim and show a chevron
- **Popular** category banners (Soups, Desserts, Salads) that filter the feed

</td>
<td width="50%" valign="top">

### 🥧 Recipe detail
- Full-screen photo with **parallax** and **pull-to-zoom**
- Dark **frosted-glass card** (`expo-blur`, `tint="dark"`, intensity 50)
- Rating, tags, a leaf **difficulty meter** and ingredients in two columns
- Time · temperature · method, then numbered **preparation steps**

</td>
</tr>
<tr>
<td valign="top">

### 🔁 Create · ReCook · Edit
- One screen with three modes: `/create`, `?recook=<id>` and `?edit=<id>`
- Live photo preview, meal and category pickers, tags
- Dynamic ingredients and **reorderable steps** with animated row moves
- Validation with inline errors

</td>
<td valign="top">

### ❤️ Favourites
- Saved on the device with **AsyncStorage**
- Dedicated screen, newest first
- Heart **pop** animation; rows slide out and the rest move up to fill the gap
- Live counter badge on the home header

</td>
</tr>
</table>

## 🎬 See it move

<table>
<tr>
<td width="320" valign="top">
<img src="docs/demo.gif" width="300" alt="Demo: carousel, tab switch, opening a recipe, liking it, scrolling and opening favourites" />
</td>
<td valign="top">

Every animation runs on the **UI thread** with Reanimated 4, so motion stays smooth even when
JavaScript is busy.

| Interaction | What happens |
| --- | --- |
| Switch tab | Underline springs to the new tab; carousel slides in from that side |
| Swipe carousel | Neighbouring cards scale and dim in real time |
| Open a recipe | Photo zooms out slowly; glass card springs up; sections fade in one by one |
| Scroll detail | Photo moves slower than the content; pulling down zooms it in |
| Tap ♥ | Squash, overshoot, settle, plus an expanding ring |
| Difficulty | Leaves grow in one by one; in the editor they ripple when you change the level |
| Remove favourite | Heart empties, row slides out, list closes the gap |
| Reorder steps | Rows swap places with a spring layout transition |
| Any button | Springs down when pressed |

All layout animations respect the system **Reduce Motion** setting.

</td>
</tr>
</table>

## 📱 Screens

| Home | Community (`news`) | Recipe detail |
| :---: | :---: | :---: |
| <img src="docs/screens/home.jpg" width="250" alt="Home" /> | <img src="docs/screens/home-news.jpg" width="250" alt="News tab" /> | <img src="docs/screens/detail.jpg" width="250" alt="Recipe detail" /> |
| **Preparation** | **ReCook editor** | **Favourites** |
| <img src="docs/screens/detail-steps.jpg" width="250" alt="Preparation steps" /> | <img src="docs/screens/create.jpg" width="250" alt="ReCook editor" /> | <img src="docs/screens/favourites.jpg" width="250" alt="Favourites" /> |

<sub>These screenshots come from the web build. On iOS the app uses Avenir Next and native blur.</sub>

## 🚀 Getting started

**Prerequisites:** Node.js 20+ and either a simulator or emulator, or the [Expo Go](https://expo.dev/go) app on your phone.

```bash
git clone https://github.com/ActoGamer/ReCook.git
cd ReCook
npm install
npx expo start
```

Then press <kbd>i</kbd> for the iOS simulator, <kbd>a</kbd> for the Android emulator or <kbd>w</kbd> for the web,
or scan the QR code with Expo Go.

| Script | What it does |
| --- | --- |
| `npm start` | Start the Metro dev server |
| `npm run ios` / `android` / `web` | Start and open on a platform |
| `npm run typecheck` | Strict TypeScript check |
| `npx expo-doctor` | Check dependencies and config for SDK 58 |

> [!TIP]
> After changing dependencies, restart with `npx expo start --clear` so Babel picks up the Reanimated / Worklets plugin.

## 🏗 Architecture

```mermaid
flowchart LR
    subgraph UI["UI · src/app + src/components"]
        H[Home] --- D[Recipe detail]
        D --- C[Create / ReCook / Edit]
        H --- F[Favourites]
    end

    UI -->|useRecipes| CTX[RecipesContext<br/>state · favourites]
    C -->|useRecipeForm| FORM[Form state<br/>+ validation]
    FORM -->|RecipeDraft| CTX

    CTX --> RS[recipeService<br/>async, API-shaped]
    CTX --> FS[favouritesStorage]

    RS --> MOCK[(Mock data<br/>21 recipes)]
    RS -. swap for .-> API[(REST · Supabase · Firebase)]
    FS --> AS[(AsyncStorage)]
```

**Key ideas**

- **Screens never touch data directly.** Every read and write goes through
  [`recipeService`](src/services/recipeService.ts), whose async functions have the same shape as
  REST calls. To ship a backend, you rewrite one file.
- **Types match the API payloads.** [`types/recipe.ts`](src/types/recipe.ts) is the contract.
  The form keeps its own UI state and turns it into a clean `RecipeDraft` when you submit.
- **One editor, three modes.** `create.tsx` reads the `?recook=` or `?edit=` parameter and
  pre-fills the form.

<details>
<summary><b>Data model</b></summary>

```mermaid
classDiagram
    class Recipe {
      id: string
      title: string
      description: string
      imageUrl: string
      mealType: MealType
      category?: CategorySlug
      tags: string[]
      difficulty: Difficulty
      rating: number
      ratingCount: number
      timeMinutes: number
      temperatureC?: number
      method: string
      steps: string[]
      parentId?: string
      createdAt: string
    }
    class Author {
      id: string
      username: string
      isOfficial: boolean
    }
    class Ingredient {
      id: string
      name: string
      quantity: string
    }
    Recipe "1" --> "1" Author : author
    Recipe "1" --> "*" Ingredient : ingredients
    Recipe "0..1" --> "1" Recipe : parentId (ReCook of)
```

</details>

<details>
<summary><b>Connecting a real backend</b></summary>

Replace the in-memory implementation in `src/services/recipeService.ts`; nothing else changes:

```ts
const API = process.env.EXPO_PUBLIC_API_URL;

export const recipeService = {
  async list() {
    const res = await fetch(`${API}/recipes`);
    if (!res.ok) throw new Error('Failed to load recipes');
    return (await res.json()) as Recipe[];
  },
  async create(draft: RecipeDraft) {
    const res = await fetch(`${API}/recipes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(draft),
    });
    return (await res.json()) as Recipe;
  },
  // getById, update, listCategories…
};
```

Favourites work the same way: swap `src/services/favouritesStorage.ts` for API calls, or keep
it as an offline cache.

</details>

<details>
<summary><b>Routes</b></summary>

| Route | Screen | Presentation |
| --- | --- | --- |
| `/` | Home feed | Stack root |
| `/recipe/[id]` | Recipe detail | Full-screen modal, fade |
| `/create` | New recipe | Modal |
| `/create?recook=<id>` | ReCook (pre-filled adaptation) | Modal |
| `/create?edit=<id>` | Edit your own recipe | Modal |
| `/favourites` | Saved recipes | Push |

</details>

<details>
<summary><b>Project structure</b></summary>

```
src/
├── app/                    # Routes (Expo Router, typed)
│   ├── _layout.tsx         # Stack + providers
│   ├── index.tsx           # Home
│   ├── recipe/[id].tsx     # Detail: parallax + frosted glass
│   ├── create.tsx          # Create / ReCook / Edit
│   └── favourites.tsx
├── components/
│   ├── home/               # SearchBar, FeedTabs, RecipeCarousel, RecipeCard, PopularSection
│   ├── detail/             # GlassCard, RatingStars, TagList, DifficultyMeter, IngredientGrid, InfoChips, StepList
│   ├── form/               # Field, Input, OptionPills, ImageField, IngredientsEditor, StepsEditor
│   ├── favourites/         # FavouriteRow
│   └── ui/                 # Button, PressableScale, HeartButton
├── context/                # RecipesContext
├── services/               # recipeService, favouritesStorage
├── hooks/                  # useRecipeForm
├── data/                   # Mock recipes & categories
├── theme/                  # Colours, radii, spacing, fonts, shadows
├── types/                  # Domain types
└── utils/                  # Filtering & formatting helpers
```

</details>

## 🔍 Engineering notes

Small details that make the difference between a demo and an app:

- **Blur on Android.** Android blurs through a `BlurTargetView`. Fading the parent of a
  `BlurView` breaks the blur, so the glass card enters with a **movement-only** animation
  (`SlideInDown`). Only the content inside the card fades in.
- **Favourites load before they save.** Saving is switched on only after the stored favourites
  have been read, so the initial empty state never overwrites what's on disk. A heart tapped while
  the app is still loading is merged in, not lost.
- **Deep links pre-fill correctly.** Opening `/create?recook=…` from a link waits for the
  recipe data before mounting the form, so the form is never mounted with empty values.
- **Valid HTML on web.** On web, a `Pressable` with a button role becomes a `<button>`. Rows
  with a secondary action, such as the favourites heart, use sibling pressables instead of nested
  ones.
- **No gaps during parallax.** The detail photo is taller than the screen, so moving it up never
  shows the background.

## 🎨 Design

| Token | Value | |
| --- | --- | --- |
| Background | `#F7F6F0` | ![](https://img.shields.io/badge/-%20%20%20%20%20-F7F6F0?style=flat-square) |
| Ink | `#1E1E1E` | ![](https://img.shields.io/badge/-%20%20%20%20%20-1E1E1E?style=flat-square) |
| Muted | `#8C8A80` | ![](https://img.shields.io/badge/-%20%20%20%20%20-8C8A80?style=flat-square) |
| Accent | `#F7E885` | ![](https://img.shields.io/badge/-%20%20%20%20%20-F7E885?style=flat-square) |
| Glass | `BlurView` dark · 50 + warm tint | |

Typography uses **Avenir Next** on iOS, the closest system match to the concept, and the system
font elsewhere. Icons come from [Lucide](https://lucide.dev).

## 🧰 Tech stack

| Area | Choice |
| --- | --- |
| Framework | Expo SDK 58 · React Native 0.88 · React 19 |
| Language | TypeScript (strict) |
| Navigation | Expo Router: file-based, typed routes |
| Animation | react-native-reanimated 4 + worklets |
| Visuals | expo-blur · expo-image · expo-linear-gradient · lucide-react-native |
| Persistence | @react-native-async-storage/async-storage |

## 🗺 Roadmap

- [x] Home feed, carousel, categories and search
- [x] Frosted-glass recipe detail with preparation steps
- [x] Create / ReCook / Edit
- [x] Persistent favourites
- [x] Motion design pass
- [ ] Backend and accounts (Supabase)
- [ ] Photo upload with `expo-image-picker`
- [ ] "ReCooks of this recipe" thread on the detail screen
- [ ] Ratings and reviews
- [ ] Shopping list from ingredients
- [ ] Dark mode for the cream screens

## 🙏 Credits

- Food photography from [Unsplash](https://unsplash.com), used under the [Unsplash License](https://unsplash.com/license).
- Icons by [Lucide](https://lucide.dev) (ISC).
- The visual direction is based on a food-app concept design (cream feed and dark frosted-glass detail).

> [!NOTE]
> The recipes are **sample data** for demonstration. They were written to be plausible but have not
> been tested in a kitchen. Recipes you create are kept in memory and reset when the app restarts;
> favourites are saved on the device.

## 📄 License

[MIT](LICENSE) © 2026 ActoGamer

<div align="center">
<br/>
<sub>Built with 🍅 and a lot of springs.</sub>
</div>
