import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { RecipesProvider } from '@/context/RecipesContext';
import { colors } from '@/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <RecipesProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen
            name="recipe/[id]"
            options={{
              presentation: 'fullScreenModal',
              animation: 'fade',
              contentStyle: { backgroundColor: '#000' },
            }}
          />
          <Stack.Screen name="create" options={{ presentation: 'modal' }} />
          <Stack.Screen name="favourites" />
        </Stack>
      </RecipesProvider>
    </SafeAreaProvider>
  );
}
