import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';

export default function ThemeSwitcher() {
  const { theme, activeTheme, setTheme } = useTheme();

  const options: Array<{ value: 'light' | 'dark' ; icon: string; label: string }> = [
    { value: 'light', icon: 'sunny', label: 'Light' },
    { value: 'dark', icon: 'moon', label: 'Dark' },
    
  ];

  return (
    <View className={`flex-row ${activeTheme === 'dark' ? 'bg-dark-card' : 'bg-light-card'} rounded-lg p-1`}>
      {options.map((option) => (
        <TouchableOpacity
          key={option.value}
          onPress={() => setTheme(option.value)}
          className={`flex-row items-center px-3 py-2 rounded-md ${
            theme === option.value
              ? activeTheme === 'dark'
                ? 'bg-primary'
                : 'bg-primary'
              : ''
          }`}
        >
          <Ionicons
            name={option.icon as any}
            size={18}
            color={
              theme === option.value
                ? '#0A1628'
                : activeTheme === 'dark'
                ? '#95A5A6'
                : '#6C757D'
            }
          />
          <Text
            className={`ml-2 text-sm font-medium ${
              theme === option.value
                ? 'text-dark-background'
                : activeTheme === 'dark'
                ? 'text-dark-textSecondary'
                : 'text-light-textSecondary'
            }`}
          >
            {option.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}