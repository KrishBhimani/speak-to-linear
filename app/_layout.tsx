import { useEffect } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  useFonts,
  Geist_400Regular,
  Geist_500Medium,
  Geist_600SemiBold,
  Geist_700Bold,
} from '@expo-google-fonts/geist';
import { GeistMono_400Regular, GeistMono_500Medium } from '@expo-google-fonts/geist-mono';
import { useAppStore } from '../store/useAppStore';
import { fetchProjects, fetchTodoStateId } from '../services/linear';
import { CONFIG } from '../constants/config';
import { COLOR } from '../constants/theme';

export default function RootLayout() {
  const setProjects = useAppStore((s) => s.setProjects);
  const setTodoStateId = useAppStore((s) => s.setTodoStateId);

  const [fontsLoaded] = useFonts({
    GeistRegular: Geist_400Regular,
    GeistMedium: Geist_500Medium,
    GeistSemiBold: Geist_600SemiBold,
    GeistBold: Geist_700Bold,
    GeistMonoRegular: GeistMono_400Regular,
    GeistMonoMedium: GeistMono_500Medium,
  });

  useEffect(() => {
    fetchProjects(CONFIG.LINEAR_TEAM_ID)
      .then(setProjects)
      .catch((err) => console.error('Failed to load projects:', err));
    fetchTodoStateId(CONFIG.LINEAR_TEAM_ID)
      .then(setTodoStateId)
      .catch((err) => console.error('Failed to load todo state:', err));
  }, []);

  if (!fontsLoaded) {
    return <View style={{ flex: 1, backgroundColor: COLOR.bg }} />;
  }

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: COLOR.bg },
          animation: 'fade',
        }}
      />
    </>
  );
}
