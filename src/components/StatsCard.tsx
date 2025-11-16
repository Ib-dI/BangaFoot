import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';

interface StatsCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  value: string | number;
  label: string;
  color: string;
}

export default function StatsCard({ icon, value, label, color }: StatsCardProps) {
  const { activeTheme } = useTheme();
  const isDark = activeTheme === 'dark';

  return (
    <View className={`flex-1 min-w-[45%] rounded-xl shadow-xs p-4 ${
      isDark ? 'bg-dark-card' : 'bg-light-card'
    }`}>
      <Ionicons name={icon} size={24} color={color} />
      <Text className={`text-2xl font-bold mt-2 ${
        isDark ? 'text-dark-text' : 'text-light-text'
      }`}>
        {value}
      </Text>
      <Text className={`text-xs ${
        isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'
      }`}>
        {label}
      </Text>
    </View>
  );
}