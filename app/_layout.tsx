// app/_layout.tsx
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { Component } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import ThemeTransitionWrapper from '../src/components/ThemeTransitionWrapper';
import { AuthProvider, useAuth } from '../src/contexts/AuthContext';
import { ThemeProvider, useTheme } from '../src/contexts/ThemeContext';
import './global.css';

// Simple ErrorBoundary pour afficher les erreurs runtime dans l'UI
class ErrorBoundary extends Component<any, { hasError: boolean; error: any; info: any }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null, info: null };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  componentDidCatch(error: any, info: any) {
    // Log pour la console Metro
    console.error('ErrorBoundary catch:', error, info);
    this.setState({ info });
  }

  render() {
    if (this.state.hasError) {
      return (
        <View className="flex-1 justify-center items-center p-4">
          <Text className="text-lg font-bold mb-2">Une erreur est survenue</Text>
          <Text className="text-sm mb-4">{String(this.state.error)}</Text>
          <Text className="text-xs text-muted">Voir la console Metro pour la stack complète.</Text>
        </View>
      );
    }
    return this.props.children as any;
  }
}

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
      <ErrorBoundary>
        <View 
          className={`flex-1 ${
            activeTheme === 'dark' ? 'bg-neutral-950' : 'bg-gradient-to-b from-yellow-50 via-white to-red-50'
          }`}
        >
          <StatusBar style={activeTheme === 'dark' ? 'light' : 'dark'} />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="auth" />
            <Stack.Screen name="match/[id]" />
            <Stack.Screen
              name="upload"
              options={{
                presentation: 'modal',
                animation: 'slide_from_bottom',
              }}
            />
          </Stack>
        </View>
      </ErrorBoundary>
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