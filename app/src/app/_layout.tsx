import { Antonio_700Bold } from '@expo-google-fonts/antonio';
import { HankenGrotesk_400Regular, HankenGrotesk_500Medium, HankenGrotesk_600SemiBold, HankenGrotesk_700Bold } from '@expo-google-fonts/hanken-grotesk';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { DataProvider } from '../lib/data';
import { FavProvider } from '../lib/favs';
import { C } from '../lib/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Antonio_700Bold, HankenGrotesk_400Regular, HankenGrotesk_500Medium, HankenGrotesk_600SemiBold, HankenGrotesk_700Bold,
  });
  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync().catch(() => {});
  }, [loaded, error]);
  if (!loaded && !error) return null;

  return (
    <DataProvider>
      <FavProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.paper } }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="termin/[id]" />
          <Stack.Screen name="ort/[id]" />
          <Stack.Screen name="info" options={{ presentation: 'modal' }} />
        </Stack>
      </FavProvider>
    </DataProvider>
  );
}
