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
import { useStandings } from '../../src/hooks/useStandings';
import { DivisionId } from '../../src/types/database';

const DIVISIONS: Array<{ id: DivisionId; label: string }> = [
  { id: 'R1', label: 'Régional 1' },
  { id: 'R2', label: 'Régional 2' },
  { id: 'R3_NORD', label: 'R3 Nord' },
  { id: 'R3_SUD', label: 'R3 Sud' },
  { id: 'R4_A', label: 'R4 Poule A' },
  { id: 'R4_B', label: 'R4 Poule B' },
  { id: 'R4_C', label: 'R4 Poule C' },
  { id: 'R4_D', label: 'R4 Poule D' },
];

// Couleurs pour les qualifications
const QUALIFICATION_COLORS = {
  champions: '#1a75ff', // Bleu pour Ligue des Champions
  championsQualif: '#4d94ff', // Bleu clair pour qualifications
  europa: '#800080', // Violet pour Ligue Europa
  conference: '#cc00cc', // Violet clair pour Conférence
  relegation: '#ff6666', // Rouge pour relégation
  barrage: '#ff9999', // Rouge clair pour barrage
};

export default function StandingsScreen() {
  const { activeTheme } = useTheme();
  const isDark = activeTheme === 'dark';

  // ⬅️ RÉCUPÉRER LE PARAMÈTRE DE NAVIGATION
  const params = useLocalSearchParams<{ division?: string }>();
  
  // ⬅️ INITIALISER AVEC LE PARAMÈTRE OU R1 PAR DÉFAUT
  const [selectedDivision, setSelectedDivision] = useState<DivisionId>(
    (params.division as DivisionId) || 'R1'
  );

  // ⬅️ METTRE À JOUR SI LE PARAMÈTRE CHANGE
  useEffect(() => {
    if (params.division) {
      setSelectedDivision(params.division as DivisionId);
    }
  }, [params.division]);

  const { standings, loading, refresh } = useStandings(selectedDivision);

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  // Fonction pour déterminer la couleur de l'encoche selon la position
  const getPositionColor = (position: number) => {
    switch (position) {
      case 1:
        return QUALIFICATION_COLORS.champions;
      case 2:
      case 3:
        return QUALIFICATION_COLORS.championsQualif;
      case 4:
        return QUALIFICATION_COLORS.europa;
      case 5:
        return QUALIFICATION_COLORS.conference;
      case 16:
        return QUALIFICATION_COLORS.barrage;
      case 17:
      case 18:
        return QUALIFICATION_COLORS.relegation;
      default:
        return 'transparent';
    }
  };

  return (
    <View className={`flex-1 ${isDark ? 'bg-dark-background' : 'bg-light-background'}`}>
      {/* Header */}
      <View className={`px-4 pt-12 pb-4 ${isDark ? 'bg-dark-card' : 'bg-light-card'}`}>
        <Text className={`text-2xl font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
          🏆 Classements
        </Text>
      </View>

      {/* Filtres Divisions */}
      <View className="py-3">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16 }}
          style={{ maxHeight: 40 }}
        >
          {DIVISIONS.map((division) => (
            <TouchableOpacity
              key={division.id}
              onPress={() => setSelectedDivision(division.id)}
              style={
                selectedDivision === division.id
                  ? { borderColor: "#18ed05" } // green-700
                  : {}
              }
              className={`px-4 h-9 rounded-full mr-2 items-center justify-center border ${
                selectedDivision === division.id
                  ? 'bg-primary'
                  : isDark
                  ? 'bg-dark-card border-dark-border'
                  : 'bg-light-card border-light-border'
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

      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {loading ? (
          <View className="items-center py-8">
            <ActivityIndicator size="large" color="#2ECC71" />
          </View>
        ) : standings.length > 0 ? (
          <View className="px-1.5">
            {/* En-tête du tableau */}
            <View
              className={`flex-row items-center py-2 px-3 rounded-t-xl ${
                isDark ? 'bg-dark-header' : 'bg-light-header color-white'
              }`}
            >
              <Text className={`w-7 text-sm font-normal ${isDark ? 'text-dark-textSecondary' : 'text-white'}`}>
                Pos
              </Text>
              <Text className={`flex-1 text-sm pl-3.5 font-normal ${isDark ? 'text-dark-textSecondary' : 'text-white'}`}>
                Équipe
              </Text>
              <Text className={`w-7 text-center text-sm font-normal ${isDark ? 'text-dark-textSecondary' : 'text-white'}`}>
                J
              </Text>
              <Text className={`w-7 text-center text-sm font-normal ${isDark ? 'text-dark-textSecondary' : 'text-white'}`}>
                G
              </Text>
              <Text className={`w-7 text-center text-sm font-normal ${isDark ? 'text-dark-textSecondary' : 'text-white'}`}>
                N
              </Text>
              <Text className={`w-7 text-center text-sm font-normal ${isDark ? 'text-dark-textSecondary' : 'text-white'}`}>
                P
              </Text>
              <Text className={`w-10 text-center text-sm font-normal ${isDark ? 'text-dark-textSecondary' : 'text-white'}`}>
                +/-
              </Text>
              <Text className={`w-7 text-center text-sm font-normal ${isDark ? 'text-dark-textSecondary' : 'text-white'}`}>
                Pts
              </Text>
            </View>

            {/* Lignes du classement */}
            {standings.map((standing, index) => {
              const positionColor = getPositionColor(standing.position);
              const hasEncoche = positionColor !== 'transparent';
              
              return (
                <View
                  key={standing.id}
                  className={`flex-row items-center py-2 px-3  ${
                    isDark ? 'bg-dark-card border-dark-border' : 'bg-light-card border-light-border'
                  } ${index === standings.length - 1 ? 'rounded-b-xl border-b-0' : 'border-b-[0.7px]'}`}
                >
                  {/* Encoche colorée à gauche */}
                  {hasEncoche && (
                    <View 
                      className="absolute left-0 top-2 bottom-1/2 w-1.5 h-6 rounded-br-md rounded-tr-md "
                      style={{ backgroundColor: positionColor }}
                    />
                  )}

                  {/* Position */}
                  <View className="w-8 mx-2">
                    <Text
                      className={`text-sm font-medium ${
                        isDark ? 'text-dark-text' : 'text-light-text'
                      }`}
                    >
                      {standing.position}
                    </Text>
                  </View>

                  {/* Équipe */}
                  <View className="flex-1">
                    <Text
                      className={`text-sm  ${isDark ? 'text-dark-text' : 'text-light-text'}`}
                      numberOfLines={1}
                    >
                      {standing.teamName}
                    </Text>
                  </View>

                  {/* Stats compactes */}
                  <Text className={`w-7 text-center text-sm font-light ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                    {standing.played}
                  </Text>
                  <Text className={`w-7 text-center text-sm font-light ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                    {standing.won}
                  </Text>
                  <Text className={`w-7 text-center text-sm font-light ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                    {standing.drawn}
                  </Text>
                  <Text className={`w-7 text-center text-sm font-light ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                    {standing.lost}
                  </Text>
                  <Text
                    className={`w-10 text-center text-sm font-light ${
                      standing.goalDifference > 0
                        ? 'text-success'
                        : standing.goalDifference < 0
                        ? 'text-danger'
                        : isDark
                        ? 'text-dark-text'
                        : 'text-light-text'
                    }`}
                  >
                    {standing.goalDifference > 0 ? '+' : ''}
                    {standing.goalDifference}
                  </Text>
                  <Text className={`w-7 text-center text-base font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                    {standing.points}
                  </Text>
                </View>
              );
            })}

            {/* Légende des qualifications */}
            <View className={`mt-4 p-4 rounded-xl ${isDark ? 'bg-dark-card' : 'bg-light-card'}`}>
              <Text className={`text-sm font-bold mb-3 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                Qualifications et relégations
              </Text>
              
              <View className="flex-row items-center mb-2">
                <View className="w-4 h-4 rounded-sm mr-2" style={{ backgroundColor: QUALIFICATION_COLORS.champions }} />
                <Text className={`text-xs ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
                  Ligue des Champions
                </Text>
              </View>
              
              <View className="flex-row items-center mb-2">
                <View className="w-4 h-4 rounded-sm mr-2" style={{ backgroundColor: QUALIFICATION_COLORS.championsQualif }} />
                <Text className={`text-xs ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
                  Qualifications Ligue des Champions
                </Text>
              </View>
              
              <View className="flex-row items-center mb-2">
                <View className="w-4 h-4 rounded-sm mr-2" style={{ backgroundColor: QUALIFICATION_COLORS.europa }} />
                <Text className={`text-xs ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
                  Ligue Europa
                </Text>
              </View>
              
              <View className="flex-row items-center mb-2">
                <View className="w-4 h-4 rounded-sm mr-2" style={{ backgroundColor: QUALIFICATION_COLORS.conference }} />
                <Text className={`text-xs ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
                  Qualification Ligue Europa Conférence
                </Text>
              </View>
              
              <View className="flex-row items-center mb-2">
                <View className="w-4 h-4 rounded-sm mr-2" style={{ backgroundColor: QUALIFICATION_COLORS.barrage }} />
                <Text className={`text-xs ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
                  Barrage Relégation
                </Text>
              </View>
              
              <View className="flex-row items-center">
                <View className="w-4 h-4 rounded-sm mr-2" style={{ backgroundColor: QUALIFICATION_COLORS.relegation }} />
                <Text className={`text-xs ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
                  Relégation
                </Text>
              </View>
            </View>
          </View>
        ) : (
          <View
            className={`rounded-xl p-8 items-center mx-4 ${
              isDark ? 'bg-dark-card' : 'bg-light-card'
            }`}
          >
            <Ionicons
              name="trophy-outline"
              size={48}
              color={isDark ? '#95A5A6' : '#6C757D'}
            />
            <Text
              className={`text-base mt-3 text-center ${
                isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'
              }`}
            >
              Aucune donnée de classement
            </Text>
            <Text
              className={`text-sm mt-1 text-center ${
                isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'
              }`}
            >
              Les classements seront calculés après les matchs
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}