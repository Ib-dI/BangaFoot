import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MatchCard from '../../src/components/MatchCard';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useLiveMatches, useMatches } from '../../src/hooks/useMatches';
import { DivisionId } from '../../src/types/database';

const DIVISIONS: Array<{ id: DivisionId | 'all'; label: string }> = [
  { id: 'all', label: 'Toutes' },
  { id: 'R1', label: 'R1' },
  { id: 'R2', label: 'R2' },
  { id: 'R3_NORD', label: 'R3 Nord' },
  { id: 'R3_SUD', label: 'R3 Sud' },
  { id: 'R4_A', label: 'R4 A' },
  { id: 'R4_B', label: 'R4 B' },
  { id: 'R4_C', label: 'R4 C' },
  { id: 'R4_D', label: 'R4 D' },
];

export default function CalendarScreen() {
  const { activeTheme } = useTheme();
  const isDark = activeTheme === 'dark';

  const [selectedDivision, setSelectedDivision] = useState<DivisionId | 'all'>('all');

  const { matches: liveMatches, loading: loadingLive } = useLiveMatches();
  const {
    matches,
    loading: loadingMatches,
    error: matchesError,
    refresh,
  } = useMatches({
    division: selectedDivision === 'all' ? undefined : selectedDivision,
    limit: 50,
  });

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  return (
    <View className={`flex-1 ${isDark ? 'bg-dark-background' : 'bg-light-background'}`}>
      {/* Header */}
      <View className={`px-4 pt-12 pb-4 ${isDark ? 'bg-dark-card' : 'bg-light-card'}`}>
        <Text className={`text-2xl font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
          📅 Calendrier
        </Text>
      </View>

      {/* Filtres Divisions - CORRIGÉ */}
      <View className="py-3">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16 }}
          style={{ maxHeight: 40 }} // Hauteur fixe pour limiter l'espace
        >
          {DIVISIONS.map((division) => (
            <TouchableOpacity
              key={division.id}
              onPress={() => setSelectedDivision(division.id)}
              className={`px-4 h-9 rounded-full mr-2 items-center justify-center ${
                selectedDivision === division.id
                  ? 'bg-primary'
                  : isDark
                  ? 'bg-dark-card'
                  : 'bg-light-card'
              }`}
            >
              <Text
                className={`text-sm font-semibold ${
                  selectedDivision === division.id
                    ? 'text-dark-background'
                    : isDark
                    ? 'text-dark-text'
                    : 'text-light-text'
                }`}
              >
                {division.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView
        className="flex-1 px-4"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Matchs Live */}
        {liveMatches.length > 0 && (
          <View className="mb-6">
            <View className="flex-row items-center mb-3">
              <View className="w-2 h-2 bg-danger rounded-full mr-2 animate-pulse" />
              <Text className={`text-lg font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                En Direct
              </Text>
            </View>
            {liveMatches.map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
          </View>
        )}

        {/* Tous les matchs */}
        <View className="mb-6">
          <Text className={`text-lg font-bold mb-3 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
            Tous les matchs
          </Text>

          {loadingMatches ? (
            <View className="items-center py-8">
              <ActivityIndicator size="large" color="#2ECC71" />
            </View>
          ) : matchesError ? (
            <View
              className={`rounded-xl p-8 items-center ${
                isDark ? 'bg-dark-card' : 'bg-light-card'
              }`}
            >
              <Ionicons
                name="alert-circle-outline"
                size={48}
                color="#E74C3C"
              />
              <Text
                className={`text-base mt-3 text-center ${
                  isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'
                }`}
              >
                Erreur de chargement: {matchesError}
              </Text>
              <Text
                className={`text-sm mt-2 text-center ${
                  isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'
                }`}
              >
                Vérifiez la console pour plus de détails
              </Text>
            </View>
          ) : matches.length > 0 ? (
            matches.map((match) => <MatchCard key={match.id} match={match} />)
          ) : (
            <View
              className={`rounded-xl p-8 items-center ${
                isDark ? 'bg-dark-card' : 'bg-light-card'
              }`}
            >
              <Ionicons
                name="calendar-outline"
                size={48}
                color={isDark ? '#95A5A6' : '#6C757D'}
              />
              <Text
                className={`text-base mt-3 ${
                  isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'
                }`}
              >
                Aucun match programmé
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}