import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/contexts/ThemeContext';
import { 
  useMatches, 
  useLiveMatches,
  useTodayMatches,
  useRecentResults 
} from '../../src/hooks/useMatches';
import MatchCard from '../../src/components/MatchCard';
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

type FilterType = 'all' | 'live' | 'today' | 'recent';

export default function CalendarScreen() {
  const { activeTheme } = useTheme();
  const isDark = activeTheme === 'dark';

  // Récupérer les paramètres de navigation
  const params = useLocalSearchParams<{ division?: string; filter?: string }>();

  const [selectedDivision, setSelectedDivision] = useState<DivisionId | 'all'>(
    (params.division as DivisionId) || 'all'
  );
  const [selectedFilter, setSelectedFilter] = useState<FilterType>(
    (params.filter as FilterType) || 'all'
  );

  // Mettre à jour si les paramètres changent
  useEffect(() => {
    if (params.division) {
      setSelectedDivision(params.division as DivisionId | 'all');
    }
    if (params.filter) {
      setSelectedFilter(params.filter as FilterType);
    }
  }, [params.division, params.filter]);

  // Hooks selon le filtre sélectionné
  const { matches: liveMatches, loading: loadingLive, refresh: refreshLive } = useLiveMatches();
  const { matches: todayMatches, loading: loadingToday, refresh: refreshToday } = useTodayMatches();
  const { matches: recentMatches, loading: loadingRecent, refresh: refreshRecent } = useRecentResults(20);
  const { 
    matches: allMatches, 
    loading: loadingAll, 
    refresh: refreshAll 
  } = useMatches({
    division: selectedDivision === 'all' ? undefined : selectedDivision,
    limit: 50,
  });

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    switch (selectedFilter) {
      case 'live':
        await refreshLive();
        break;
      case 'today':
        await refreshToday();
        break;
      case 'recent':
        await refreshRecent();
        break;
      default:
        await refreshAll();
    }
    setRefreshing(false);
  };

  // Déterminer quels matchs afficher
  const getDisplayedMatches = () => {
    switch (selectedFilter) {
      case 'live':
        return liveMatches;
      case 'today':
        return todayMatches;
      case 'recent':
        return recentMatches;
      default:
        return allMatches;
    }
  };

  const displayedMatches = getDisplayedMatches();
  const isLoading = selectedFilter === 'live' ? loadingLive : 
                    selectedFilter === 'today' ? loadingToday :
                    selectedFilter === 'recent' ? loadingRecent : loadingAll;

  const getFilterLabel = () => {
    switch (selectedFilter) {
      case 'live': return '🔴 En Direct';
      case 'today': return '📅 Aujourd\'hui';
      case 'recent': return '🏁 Résultats Récents';
      default: return '🗓️ Tous les Matchs';
    }
  };

  return (
    <View className={`flex-1 ${isDark ? 'bg-dark-background' : 'bg-light-background'}`}>
      {/* Header */}
      <View className={`px-4 pt-12 pb-4 ${isDark ? 'bg-dark-card' : 'bg-light-card'}`}>
        <Text className={`text-2xl font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
          📅 Calendrier
        </Text>
        <Text className={`text-sm mt-1 ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
          {getFilterLabel()}
        </Text>
      </View>

      {/* Filtres Rapides (Live, Aujourd'hui, Résultats, Tous) */}
      <View className="py-3">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="border-b pb-3"
          contentContainerStyle={{ paddingHorizontal: 16 }}
          style={{ borderBottomColor: isDark ? '#34495E' : '#DEE2E6', maxHeight: 50 }}
        >
          {[
            { id: 'all', label: 'Tous', icon: 'grid' },
            { id: 'live', label: 'Live', icon: 'radio' },
            { id: 'today', label: "Aujourd'hui", icon: 'today' },
            { id: 'recent', label: 'Résultats', icon: 'checkmark-done' },
          ].map((filter) => (
            <TouchableOpacity
              key={filter.id}
              onPress={() => setSelectedFilter(filter.id as FilterType)}
              className={`flex-row items-center px-4 py-2 rounded-full mr-2 ${
                selectedFilter === filter.id
                  ? 'bg-primary'
                  : isDark
                  ? 'bg-dark-card'
                  : 'bg-light-card'
              }`}
            >
              <Ionicons
                name={filter.icon as any}
                size={16}
                color={
                  selectedFilter === filter.id
                    ? '#0A1628'
                    : isDark
                    ? '#FFFFFF'
                    : '#1A1A1A'
                }
              />
              <Text
                className={`ml-2 text-sm font-semibold ${
                  selectedFilter === filter.id
                    ? 'text-dark-background'
                    : isDark
                    ? 'text-dark-text'
                    : 'text-light-text'
                }`}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Filtres Divisions */}
      <View className="pb-2">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16 }}
            style={{ maxHeight: 30 }}
        >
          {DIVISIONS.map((division) => (
            <TouchableOpacity
              key={division.id}
              onPress={() => setSelectedDivision(division.id)}
              className={`flex-row items-center px-4 py-2 rounded-full mr-2 ${
                selectedDivision === division.id
                  ? 'bg-secondary'
                  : isDark
                  ? 'bg-dark-card'
                  : 'bg-light-card'
              }`}
            >
              <Text
                className={`text-sm font-semibold ${
                  selectedDivision === division.id
                    ? 'text-white'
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

      {/* Liste des matchs */}
      <ScrollView
        className="flex-1 px-4"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {isLoading ? (
          <View className="items-center py-8">
            <ActivityIndicator size="large" color="#2ECC71" />
          </View>
        ) : displayedMatches.length > 0 ? (
          <View className="pb-4">
            {displayedMatches.map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
          </View>
        ) : (
          <View
            className={`rounded-xl p-8 items-center mt-4 ${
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
              {selectedFilter === 'live' && 'Aucun match en direct'}
              {selectedFilter === 'today' && 'Aucun match aujourd\'hui'}
              {selectedFilter === 'recent' && 'Aucun résultat récent'}
              {selectedFilter === 'all' && 'Aucun match programmé'}
            </Text>
            <Text
              className={`text-sm mt-1 text-center ${
                isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'
              }`}
            >
              Revenez plus tard !
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}