// app/_layout.tsx
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { AuthProvider, useAuth } from '../src/contexts/AuthContext';
import { ThemeProvider, useTheme } from '../src/contexts/ThemeContext';
import ThemeTransitionWrapper from '../src/components/ThemeTransitionWrapper';
import './global.css';

function RootLayoutContent() {
  const { activeTheme } = useTheme();
  const { loading } = useAuth();

  if (loading) {
    return (
      <View 
        className={`flex-1 justify-center items-center ${
          activeTheme === 'dark' ? 'bg-dark-background' : 'bg-light-background'
        }`}
      >
        <ActivityIndicator size="large" color="#2ECC71" />
      </View>
    );
  }

  return (
    <ThemeTransitionWrapper>
      <View 
        className={`flex-1 ${
          activeTheme === 'dark' ? 'bg-dark-background' : 'bg-light-background'
        }`}
      >
        <StatusBar style={activeTheme === 'dark' ? 'light' : 'dark'} />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
        </Stack>
      </View>
    </ThemeTransitionWrapper>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <RootLayoutContent />
      </AuthProvider>
    </ThemeProvider>
  );
}