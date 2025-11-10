// (tabs)/_layout.tsx

import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/contexts/ThemeContext';
import ThemeSwitcher from '../../src/components/ThemeSwitcher';

export default function HomeScreen() {
  const { activeTheme } = useTheme();
  const isDark = activeTheme === 'dark';
  
  const divisions = ['R1', 'R2', 'R3 Nord', 'R3 Sud'];
  const r4Poules = ['Poule A', 'Poule B', 'Poule C', 'Poule D'];

  return (
    <View className={`flex-1 ${isDark ? 'bg-dark-background' : 'bg-light-background'}`}>
      {/* Header */}
      <View className={`flex-row justify-between items-center px-4 pt-12 pb-4 ${isDark ? 'bg-dark-card' : 'bg-light-card'}`}>
        <Text className={`text-2xl font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
          ⚽️ BangaFoot
        </Text>
        <View className="flex-row items-center gap-3">
          <ThemeSwitcher />
          <TouchableOpacity>
            <Ionicons 
              name="notifications-outline" 
              size={24} 
              color={isDark ? '#FFFFFF' : '#1A1A1A'} 
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView className="flex-1 p-4">
        {/* Section Matchs du jour */}
        <View className="mb-6">
          <Text className={`text-xl font-bold mb-2 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
            Matchs du Jour
          </Text>
          <View className={`rounded-xl p-4 items-center ${isDark ? 'bg-dark-card' : 'bg-light-card'}`}>
            <Text className={`text-base mb-1 ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
              Aucun match aujourd'hui
            </Text>
            <Text className={`text-sm text-center ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
              Les matchs apparaîtront ici 🏆
            </Text>
          </View>
        </View>

        {/* Section Derniers Résultats */}
        <View className="mb-6">
          <View className="flex-row justify-between items-center mb-2">
            <Text className={`text-xl font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
              Derniers Résultats
            </Text>
            <TouchableOpacity>
              <Text className="text-sm text-primary">Voir tout →</Text>
            </TouchableOpacity>
          </View>
          <View className={`rounded-xl p-4 items-center ${isDark ? 'bg-dark-card' : 'bg-light-card'}`}>
            <Text className={`text-base ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
              Aucun résultat récent
            </Text>
          </View>
        </View>

        {/* Section Divisions */}
        <View className="mb-6">
          <Text className={`text-xl font-bold mb-2 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
            📊 Divisions
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {divisions.map((division) => (
              <TouchableOpacity
                key={division}
                className={`px-4 py-3 rounded-lg flex-1 min-w-[45%] items-center border ${
                  isDark ? 'bg-dark-card border-dark-border' : 'bg-light-card border-light-border'
                }`}
              >
                <Text className={`text-base font-semibold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                  {division}
                </Text>
                <Text className={`text-xs mt-1 ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
                  Voir classement
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          
          {/* R4 Poules */}
          <View className="mt-3">
            <Text className={`text-sm font-semibold mb-2 ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
              Régional 4
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {r4Poules.map((poule) => (
                <TouchableOpacity
                  key={poule}
                  className={`px-3 py-2 rounded-lg border ${
                    isDark ? 'bg-dark-card border-dark-border' : 'bg-light-card border-light-border'
                  }`}
                >
                  <Text className={`text-sm ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                    {poule}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Call to Action */}
        <View className={`rounded-xl p-6 items-center mb-8 border-2 border-dashed border-primary ${
          isDark ? 'bg-dark-card' : 'bg-light-card'
        }`}>
          <Ionicons name="add-circle" size={48} color="#2ECC71" />
          <Text className={`text-2xl font-bold mt-2 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
            Contribuer
          </Text>
          <Text className={`text-base text-center mt-1 mb-4 ${
            isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'
          }`}>
            Partage les scores et vidéos des matchs !
          </Text>
          <TouchableOpacity className="bg-primary px-6 py-3 rounded-lg">
            <Text className="text-base font-bold text-dark-background">
              Commencer
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}