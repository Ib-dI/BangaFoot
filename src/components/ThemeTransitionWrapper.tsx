// src/components/ThemeTransitionWrapper.tsx
import React, { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

interface ThemeTransitionWrapperProps {
  children: React.ReactNode;
}

export default function ThemeTransitionWrapper({ children }: ThemeTransitionWrapperProps) {
  const { activeTheme } = useTheme();
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Démarrer l'animation de fondu à chaque changement de thème
    fadeAnim.setValue(0.7);
    
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [activeTheme]);

  return (
    <Animated.View
      style={{
        flex: 1,
        opacity: fadeAnim,
      }}
    >
      {children}
    </Animated.View>
  );
}