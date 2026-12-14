import { router, useLocalSearchParams } from 'expo-router';
import { Check, X } from 'lucide-react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DifficultyMeter } from '@/components/detail/DifficultyMeter';
import { Field, FormSection, Input } from '@/components/form/FormField';
import { ImageField } from '@/components/form/ImageField';
import { IngredientsEditor } from '@/components/form/IngredientsEditor';
import { OptionPills } from '@/components/form/OptionPills';
import { StepsEditor } from '@/components/form/StepsEditor';
import { Button } from '@/components/ui/Button';
import { PressableScale } from '@/components/ui/PressableScale';
import { useRecipes } from '@/context/RecipesContext';
import { EMPTY_FORM, useRecipeForm, valuesFromRecipe } from '@/hooks/useRecipeForm';
import { colors, fonts } from '@/theme';
import type { CategorySlug, MealType } from '@/types/recipe';

const MEAL_OPTIONS: { value: MealType; label: string }[] = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
];

/**
 * One screen, three modes:
 *   /create                → new recipe
 *   /create?recook=<id>    → pre-filled copy to adapt (published as yours, linked to the original)
 *   /create?edit=<id>      → edit one of your recipes
 */
export default function CreateRecipeScreen() {
  const { loading } = useRecipes();
  const { recook, edit } = useLocalSearchParams<{ recook?: string; edit?: string }>();
  // The form reads its initial values once, so wait for the recipes to load
  // (matters when /create?recook=… is opened directly, e.g. a deep link).
  if (loading) {
    return (
      <View style={[styles.safe, { alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator color={colors.text} />
      </View>
    );
  }
  return <RecipeForm key={edit ?? recook ?? 'new'} recook={recook} edit={edit} />;
}

function RecipeForm({ recook, edit }: { recook?: string; edit?: string }) {
  const { getRecipe, categories, createRecipe, updateRecipe } = useRecipes();

  const source = getRecipe(edit ?? recook ?? '');
  const mode: 'create' | 'recook' | 'edit' = edit && source ? 'edit' : recook && source ? 'recook' : 'create';

  const form = useRecipeForm(
    source && mode !== 'create' ? valuesFromRecipe(source, mode) : EMPTY_FORM,
  );
  const { values, errors, set } = form;
  const [saving, setSaving] = useState(false);

  const heading = { create: 'New Recipe', recook: 'ReCook', edit: 'Edit Recipe' }[mode];
  const submitLabel = mode === 'edit' ? 'Save changes' : 'Publish';

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const submit = async () => {
    const draft = form.validate(mode === 'recook' ? source?.id : source?.parentId);
    if (!draft) return;
    setSaving(true);
    try {
      const saved = mode === 'edit' && source ? await updateRecipe(source.id, draft) : await createRecipe(draft);
      if (mode === 'edit') close();
      else router.replace({ pathname: '/recipe/[id]', params: { id: saved.id } });
    } catch (e) {
      Alert.alert('Could not save', e instanceof Error ? e.message : 'Please try again.');
      setSaving(false);
    }
  };

  const categoryOptions: { value: CategorySlug | null; label: string }[] = [
    { value: null, label: 'None' },
    ...categories.map((c) => ({ value: c.slug, label: c.title })),
  ];

  return (
    <SafeAreaView style={styles.safe} edges={Platform.OS === 'ios' ? ['bottom'] : ['top', 'bottom']}>
      <View style={styles.header}>
        <PressableScale onPress={close} activeScale={0.8} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close">
          <X size={26} color={colors.text} strokeWidth={1.8} />
        </PressableScale>
        <Text style={styles.headerTitle}>{heading}</Text>
        <PressableScale
          onPress={submit}
          activeScale={0.8}
          hitSlop={12}
          disabled={saving}
          accessibilityRole="button"
          accessibilityLabel={submitLabel}
        >
          <Check size={26} color={saving ? colors.textMuted : colors.text} strokeWidth={2} />
        </PressableScale>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {mode === 'recook' && source && (
            <Animated.View style={styles.banner} entering={FadeInDown.duration(400)}>
              <Text style={styles.bannerText}>
                Adapting <Text style={{ fontWeight: '700' }}>{source.title}</Text>. Change what you like — it will be
                published as your version and appear in “news”.
              </Text>
            </Animated.View>
          )}

          <Animated.View entering={FadeIn.duration(450)}>
            <ImageField value={values.imageUrl} onChange={(v) => set('imageUrl', v)} />
          </Animated.View>

          <FormSection title="Basics" index={0}>
            <Field label="Title" error={errors.title}>
              <Input
                value={values.title}
                onChangeText={(v) => set('title', v)}
                placeholder="Tomato Pie"
                invalid={!!errors.title}
              />
            </Field>
            <Field label="Short description">
              <Input
                value={values.description}
                onChangeText={(v) => set('description', v)}
                placeholder="What makes it special?"
                multiline
              />
            </Field>
            <Field label="Meal">
              <OptionPills options={MEAL_OPTIONS} value={values.mealType} onChange={(v) => set('mealType', v)} />
            </Field>
            <Field label="Category">
              <OptionPills options={categoryOptions} value={values.category} onChange={(v) => set('category', v)} />
            </Field>
            <Field label="Tags" hint="Separate with commas — e.g. pies, tomatoes, light food">
              <Input
                value={values.tags}
                onChangeText={(v) => set('tags', v)}
                placeholder="pies, tomatoes, light food"
                autoCapitalize="none"
              />
            </Field>
            <Field label="Difficulty">
              <DifficultyMeter
                value={values.difficulty}
                onChange={(v) => set('difficulty', v)}
                variant="dark"
                showLabel={false}
                size={26}
              />
            </Field>
          </FormSection>

          <FormSection title="Ingredients" index={1}>
            <IngredientsEditor
              ingredients={values.ingredients}
              error={errors.ingredients}
              onChange={form.updateIngredient}
              onAdd={form.addIngredient}
              onRemove={form.removeIngredient}
            />
          </FormSection>

          <FormSection title="Preparation" index={2}>
            <StepsEditor
              steps={values.steps}
              error={errors.steps}
              onChange={form.updateStep}
              onAdd={form.addStep}
              onRemove={form.removeStep}
              onMove={form.moveStep}
            />
          </FormSection>

          <FormSection title="Cooking" index={3}>
            <View style={styles.row3}>
              <View style={{ flex: 1 }}>
                <Field label="Time (min)" error={errors.timeMinutes}>
                  <Input
                    value={values.timeMinutes}
                    onChangeText={(v) => set('timeMinutes', v.replace(/[^0-9]/g, ''))}
                    placeholder="30"
                    keyboardType="number-pad"
                    invalid={!!errors.timeMinutes}
                  />
                </Field>
              </View>
              <View style={{ flex: 1 }}>
                <Field label="Temp (°C)">
                  <Input
                    value={values.temperatureC}
                    onChangeText={(v) => set('temperatureC', v.replace(/[^0-9]/g, ''))}
                    placeholder="180"
                    keyboardType="number-pad"
                  />
                </Field>
              </View>
              <View style={{ flex: 1.2 }}>
                <Field label="Method">
                  <Input value={values.method} onChangeText={(v) => set('method', v)} placeholder="Oven" />
                </Field>
              </View>
            </View>
          </FormSection>

          <Animated.View entering={FadeInDown.delay(480).springify().damping(18)}>
            <Button label={submitLabel} onPress={submit} loading={saving} style={{ marginTop: 8 }} />
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    paddingVertical: 16,
  },
  headerTitle: { fontSize: 19, color: colors.text, fontFamily: fonts.semibold, fontWeight: '600' },
  content: { paddingHorizontal: 22, paddingBottom: 40, gap: 28 },
  banner: {
    backgroundColor: '#ECEAE0',
    borderRadius: 14,
    padding: 14,
  },
  bannerText: { fontSize: 14, lineHeight: 20, color: colors.text, fontFamily: fonts.regular },
  row3: { flexDirection: 'row', gap: 10 },
});
