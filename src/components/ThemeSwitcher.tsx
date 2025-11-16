import React, { useRef } from 'react';
import { TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';

export default function ThemeSwitcher() {
  const { theme, activeTheme, setTheme } = useTheme();
  
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  const toggleTheme = () => {
    // Réinitialiser l'animation de rotation
    rotateAnim.setValue(0);

    // Animation combinée
    Animated.parallel([
      // Scale effect
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 0.7,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]),
      // Rotation complète
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();

    // Toggle le thème
    setTheme(activeTheme === 'light' ? 'dark' : 'light');
  };

  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  // Utiliser activeTheme au lieu de theme pour l'affichage
  const getIconName = () => {
    return activeTheme === 'light' ? 'sunny' : 'moon';
  };

  const getIconColor = () => {
    return activeTheme === 'light' ? '#F1C40F' : '#BDC3C7';
  };

  return (
    <TouchableOpacity
      onPress={toggleTheme}
      className={`w-12 h-12 rounded-full items-center justify-center ${
        activeTheme === 'dark' ? 'bg-dark-card' : 'bg-light-card'
      } border ${
        activeTheme === 'dark' ? 'border-gray-700' : 'border-gray-200'
      }`}
      style={{
        shadowColor: activeTheme === 'dark' ? '#000' : '#666',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 1,
        elevation: 2,
      }}
    >
      <Animated.View
        style={{
          transform: [
            { rotate: rotateInterpolate },
            { scale: scaleAnim }
          ],
        }}
      >
        <Ionicons
          name={getIconName() as any}
          size={22}
          color={getIconColor()}
        />
      </Animated.View>
    </TouchableOpacity>
  );
}