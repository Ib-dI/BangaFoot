import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useTheme } from '../../src/contexts/ThemeContext';
import { getMatch } from '../../src/services/matchService';
import { getTeam } from '../../src/services/teamService';
import { Match, Team } from '../../src/types/database';

export default function MatchDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { activeTheme } = useTheme();
  const isDark = activeTheme === 'dark';

  const [match, setMatch] = useState<Match | null>(null);
  const [homeTeam, setHomeTeam] = useState<Team | null>(null);
  const [awayTeam, setAwayTeam] = useState<Team | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchMatchDetails();
    }
  }, [id]);

  const fetchMatchDetails = async () => {
    try {
      setLoading(true);
      const matchData = await getMatch(id as string);
      
      if (matchData) {
        setMatch(matchData);
        
        const [home, away] = await Promise.all([
          getTeam(matchData.homeTeamId),
          getTeam(matchData.awayTeamId),
        ]);
        
        setHomeTeam(home);
        setAwayTeam(away);
      }
    } catch (error) {
      console.error('Erreur chargement match:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp: any) => {
    const toDateObj = (value: any) => {
      if (!value) return new Date();
      if (typeof value === 'object' && typeof value.toDate === 'function') return value.toDate();
      if (value instanceof Date) return value;
      if (typeof value === 'string' || typeof value === 'number') return new Date(value);
      return new Date();
    };

    const date = toDateObj(timestamp);
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getStatusBadge = () => {
    if (!match) return null;
    
    switch (match.status) {
      case 'live':
        return (
          <View className="bg-danger px-4 py-2 rounded-full flex-row items-center">
            <View className="w-3 h-3 bg-white rounded-full mr-2 animate-pulse" />
            <Text className="text-white text-sm font-bold">EN DIRECT</Text>
          </View>
        );
      case 'finished':
        return (
          <View className="bg-success px-4 py-2 rounded-full">
            <Text className="text-white text-sm font-bold">TERMINÉ</Text>
          </View>
        );
      case 'postponed':
        return (
          <View className="bg-warning px-4 py-2 rounded-full">
            <Text className="text-dark-background text-sm font-bold">REPORTÉ</Text>
          </View>
        );
      case 'scheduled':
        return (
          <View className={`px-4 py-2 rounded-full ${isDark ? 'bg-dark-card' : 'bg-light-card'}`}>
            <Text className={`text-sm font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
              À VENIR
            </Text>
          </View>
        );
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <View className={`flex-1 justify-center items-center ${isDark ? 'bg-dark-background' : 'bg-light-background'}`}>
        <ActivityIndicator size="large" color="#2ECC71" />
      </View>
    );
  }

  if (!match || !homeTeam || !awayTeam) {
    return (
      <View className={`flex-1 justify-center items-center ${isDark ? 'bg-dark-background' : 'bg-light-background'}`}>
        <Ionicons name="alert-circle-outline" size={64} color={isDark ? '#95A5A6' : '#6C757D'} />
        <Text className={`text-lg mt-4 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
          Match introuvable
        </Text>
        <TouchableOpacity
          onPress={() => router.back()}
          className="bg-primary px-6 py-3 rounded-lg mt-4"
        >
          <Text className="text-dark-background font-bold">Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className={`flex-1 ${isDark ? 'bg-dark-background' : 'bg-light-background'}`}>
      {/* Header */}
      <View className={`px-4 pt-12 pb-4 ${isDark ? 'bg-dark-card' : 'bg-light-card'}`}>
        <TouchableOpacity onPress={() => router.back()} className="flex-row items-center mb-3">
          <Ionicons name="arrow-back" size={24} color={isDark ? '#FFFFFF' : '#1A1A1A'} />
          <Text className={`ml-2 text-base ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
            Retour
          </Text>
        </TouchableOpacity>
        
        <View className="items-center">
          {getStatusBadge()}
          <Text className={`text-sm mt-2 ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
            {match.division} • Journée {match.journee}
          </Text>
        </View>
      </View>

      <ScrollView className="flex-1">
        {/* Score Principal */}
        <View className={`p-6 ${isDark ? 'bg-dark-card' : 'bg-light-card'} m-4 rounded-xl`}>
          {/* Date */}
          <Text className={`text-center text-sm mb-4 ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
            {formatDate(match.date)} • {match.time}
          </Text>

          {/* Équipes & Score */}
          <View className="flex-row items-center justify-between">
            {/* Équipe Domicile */}
            <View className="flex-1 items-center">
              <View className="w-20 h-20 bg-primary/20 rounded-full items-center justify-center mb-3">
                <Text className="text-3xl">{homeTeam.shortName?.charAt(0)}</Text>
              </View>
              <Text className={`text-lg font-bold text-center ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                {homeTeam.shortName}
              </Text>
              <Text className={`text-xs text-center mt-1 ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
                {homeTeam.name}
              </Text>
            </View>

            {/* Score */}
            <View className="px-8">
              {match.status === 'finished' || match.status === 'live' ? (
                <View className="items-center">
                  <View className="flex-row items-center">
                    <Text className="text-5xl font-bold text-primary">{match.homeScore}</Text>
                    <Text className={`text-3xl mx-4 ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>-</Text>
                    <Text className="text-5xl font-bold text-primary">{match.awayScore}</Text>
                  </View>
                  {match.status === 'live' && (
                    <Text className="text-danger text-xs font-bold mt-2">EN COURS</Text>
                  )}
                </View>
              ) : (
                <Text className={`text-2xl font-bold ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
                  VS
                </Text>
              )}
            </View>

            {/* Équipe Extérieur */}
            <View className="flex-1 items-center">
              <View className="w-20 h-20 bg-secondary/20 rounded-full items-center justify-center mb-3">
                <Text className="text-3xl">{awayTeam.shortName?.charAt(0)}</Text>
              </View>
              <Text className={`text-lg font-bold text-center ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                {awayTeam.shortName}
              </Text>
              <Text className={`text-xs text-center mt-1 ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
                {awayTeam.name}
              </Text>
            </View>
          </View>

          {/* Stade */}
          {match.stadium && (
            <View className="flex-row items-center justify-center mt-4 pt-4 border-t border-blue-100">
              <Ionicons name="location-outline" size={16} color="#2ECC71" />
              <Text className={`ml-2 text-sm ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                {match.stadium}
              </Text>
            </View>
          )}
        </View>

        {/* Statistiques (si disponibles) */}
        {match.stats && (
          <View className={`p-6 ${isDark ? 'bg-dark-card' : 'bg-light-card'} m-4 rounded-xl`}>
            <Text className={`text-lg font-bold mb-4 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
              📊 Statistiques
            </Text>
            
            {/* Possession */}
            {match.stats.possession && (
              <View className="mb-4">
                <View className="flex-row justify-between mb-2">
                  <Text className={isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}>Possession</Text>
                  <Text className={isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}>
                    {match.stats.possession.home}% - {match.stats.possession.away}%
                  </Text>
                </View>
                <View className="h-1 bg-blue-border rounded-full overflow-hidden flex-row">
                  <View
                    style={{ width: `${match.stats.possession.home}%` }}
                    className="bg-primary"
                  />
                  <View
                    style={{ width: `${match.stats.possession.away}%` }}
                    className="bg-secondary"
                  />
                </View>
              </View>
            )}

            {/* Autres stats */}
            {match.stats.shots && (
              <StatRow
                label="Tirs"
                home={match.stats.shots.home}
                away={match.stats.shots.away}
                isDark={isDark}
              />
            )}
            {match.stats.shotsOnTarget && (
              <StatRow
                label="Tirs cadrés"
                home={match.stats.shotsOnTarget.home}
                away={match.stats.shotsOnTarget.away}
                isDark={isDark}
              />
            )}
            {match.stats.corners && (
              <StatRow
                label="Corners"
                home={match.stats.corners.home}
                away={match.stats.corners.away}
                isDark={isDark}
              />
            )}
            {match.stats.fouls && (
              <StatRow
                label="Fautes"
                home={match.stats.fouls.home}
                away={match.stats.fouls.away}
                isDark={isDark}
              />
            )}
          </View>
        )}

        {/* Actions rapides */}
        <View className="p-4">
          <TouchableOpacity
            className={`rounded-xl p-4 flex-row items-center justify-center ${
              isDark ? 'bg-dark-card' : 'bg-light-card'
            }`}
          >
            <Ionicons name="videocam" size={20} color="#2ECC71" />
            <Text className={`ml-2 font-semibold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
              Voir les buts
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            className={`rounded-xl p-4 flex-row items-center justify-center mt-3 ${
              isDark ? 'bg-dark-card' : 'bg-light-card'
            }`}
          >
            <Ionicons name="chatbubbles" size={20} color="#2ECC71" />
            <Text className={`ml-2 font-semibold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
              Commentaires
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

// Composant pour les stats
function StatRow({
  label,
  home,
  away,
  isDark,
}: {
  label: string;
  home: number;
  away: number;
  isDark: boolean;
}) {
  return (
    <View className="flex-row justify-between items-center mb-3">
      <Text className={`font-semibold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
        {home}
      </Text>
      <Text className={`text-sm ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
        {label}
      </Text>
      <Text className={`font-semibold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
        {away}
      </Text>
    </View>
  );
}
