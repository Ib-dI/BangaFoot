import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { getTeam } from '../services/teamService';
import { Match, Team } from '../types/database';

interface MatchCardProps {
  match: Match;
}

export default function MatchCard({ match }: MatchCardProps) {
  const { activeTheme } = useTheme();
  const isDark = activeTheme === 'dark';

  const [homeTeam, setHomeTeam] = useState<Team | null>(null);
  const [awayTeam, setAwayTeam] = useState<Team | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeams();
  }, [match.homeTeamId, match.awayTeamId]);

  const fetchTeams = async () => {
    try {
      const [home, away] = await Promise.all([
        getTeam(match.homeTeamId),
        getTeam(match.awayTeamId),
      ]);
      setHomeTeam(home);
      setAwayTeam(away);
    } catch (error) {
      console.error('Erreur chargement équipes:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp: any) => {
    // Accepte plusieurs formats : Firestore Timestamp, Date, ISO string, number
    const toDateObj = (value: any) => {
      if (!value) return new Date();
      if (typeof value === 'object' && typeof value.toDate === 'function') return value.toDate();
      if (value instanceof Date) return value;
      if (typeof value === 'string' || typeof value === 'number') return new Date(value);
      return new Date();
    };

    const date = toDateObj(timestamp);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return "Aujourd'hui";
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Demain';
    } else {
      return date.toLocaleDateString('fr-FR', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      });
    }
  };

  const getStatusBadge = () => {
    switch (match.status) {
      case 'live':
        return (
          <View className="bg-danger px-2 py-1 rounded-full flex-row items-center">
            <View className="w-2 h-2 bg-white rounded-full mr-1 animate-pulse" />
            <Text className="text-white text-xs font-bold">LIVE</Text>
          </View>
        );
      case 'finished':
        return (
          <View className="bg-success px-2 py-1 rounded-full">
            <Text className="text-white text-xs font-bold">Terminé</Text>
          </View>
        );
      case 'postponed':
        return (
          <View className="bg-warning px-2 py-1 rounded-full">
            <Text className="text-dark-background text-xs font-bold">Reporté</Text>
          </View>
        );
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <View
        className={`rounded-xl p-4 mb-3 ${
          isDark ? 'bg-dark-card' : 'bg-light-card'
        }`}
      >
        <Text className={isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}>
          Chargement...
        </Text>
      </View>
    );
  }

  return (
    <TouchableOpacity
      onPress={() => router.push(`/match/${match.id}`)}
      className={`rounded-xl p-4 mb-3 shadow-sm ${
        isDark ? 'bg-dark-card' : 'bg-light-card'
      }`}
    >
      {/* Header : Date & Status */}
      <View className="flex-row justify-between items-center mb-3">
        <View className="flex-row items-center">
          <Ionicons
            name="calendar-outline"
            size={14}
            color={isDark ? '#95A5A6' : '#6C757D'}
          />
          <Text
            className={`ml-1 text-xs ${
              isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'
            }`}
          >
            {formatDate(match.date)} • {match.time}
          </Text>
        </View>
        {getStatusBadge()}
      </View>

      {/* Match */}
      <View className="flex-row items-center justify-between">
        {/* Équipe Domicile */}
        <View className="flex-1 items-center">
          <View className="w-12 h-12 bg-primary/20 rounded-full items-center justify-center mb-2">
            <Text className="text-xl">{homeTeam?.shortName?.charAt(0) || '?'}</Text>
          </View>
          <Text
            className={`text-sm font-semibold text-center ${
              isDark ? 'text-dark-text' : 'text-light-text'
            }`}
            numberOfLines={2}
          >
            {homeTeam?.shortName || homeTeam?.name || 'Équipe'}
          </Text>
        </View>

        {/* Score / VS */}
        <View className="px-6 items-center">
          {match.status === 'finished' || match.status === 'live' ? (
            <View className="flex-row items-center">
              <Text className="text-3xl font-bold text-primary">
                {match.homeScore}
              </Text>
              <Text
                className={`text-xl mx-2 ${
                  isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'
                }`}
              >
                -
              </Text>
              <Text className="text-3xl font-bold text-primary">
                {match.awayScore}
              </Text>
            </View>
          ) : (
            <Text
              className={`text-lg font-bold ${
                isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'
              }`}
            >
              VS
            </Text>
          )}
        </View>

        {/* Équipe Extérieur */}
        <View className="flex-1 items-center">
          <View className="w-12 h-12 bg-secondary/20 rounded-full items-center justify-center mb-2">
            <Text className="text-xl">{awayTeam?.shortName?.charAt(0) || '?'}</Text>
          </View>
          <Text
            className={`text-sm font-semibold text-center ${
              isDark ? 'text-dark-text' : 'text-light-text'
            }`}
            numberOfLines={2}
          >
            {awayTeam?.shortName || awayTeam?.name || 'Équipe'}
          </Text>
        </View>
      </View>

      {/* Footer : Stade & Division */}
      {match.stadium && (
        <View className={`flex-row items-center justify-center mt-3 pt-3 border-t ${isDark ? 'border-dark-border' : 'border-light-border'}`}>
          <Ionicons
            name="location-outline"
            size={12}
            color={isDark ? '#95A5A6' : '#6C757D'}
          />
          <Text
            className={`ml-1 text-xs ${
              isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'
            }`}
          >
            {match.stadium}
          </Text>
          <Text
            className={`ml-2 text-xs font-semibold ${
              isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'
            }`}
          >
            • {match.division}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}