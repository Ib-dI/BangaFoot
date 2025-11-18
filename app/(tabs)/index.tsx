import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  FlatList,
  Image,
  ListRenderItem,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MatchCard from '../../src/components/MatchCard';
import StatsCard from '../../src/components/StatsCard';
import ThemeSwitcher from '../../src/components/ThemeSwitcher';
import { useAuth } from '../../src/contexts/AuthContext';
import { useTheme } from '../../src/contexts/ThemeContext';
import {
  useLiveMatches,
  useRecentResults,
  useTodayMatches
} from '../../src/hooks/useMatches';
import { Match } from '../../src/types/database';

// Composant d'animation pour le badge "Live"
const LiveIndicator = () => {
  const pulseAnim = new Animated.Value(1);

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  return (
    <Animated.View
      style={{
        transform: [{ scale: pulseAnim }],
      }}
    >
      <View className="w-2 h-2 bg-danger rounded-full" />
    </Animated.View>
  );
};

// Type pour les vidéos
type VideoItem = {
  id: string;
  type: string;
  title: string;
  thumbnail: string;
  views: number;
  likes: number;
  duration: string;
  date: string;
  match?: string;
};

// Données temporaires pour les vidéos
const MOCK_VIDEOS: VideoItem[] = [
  {
    id: '1',
    type: 'video',
    title: 'But incroyable de la JSK !',
    thumbnail: 'https://picsum.photos/seed/goal1/400/300',
    views: 1234,
    likes: 89,
    duration: '0:45',
    date: '2024-11-14',
    match: 'JSK vs USS',
  },
  {
    id: '2',
    type: 'video',
    title: 'Résumé R1 - Journée 5',
    thumbnail: 'https://picsum.photos/seed/highlight1/400/300',
    views: 2345,
    likes: 234,
    duration: '3:20',
    date: '2024-11-12',
  },
  {
    id: '3',
    type: 'video',
    title: 'Top 5 des buts de la semaine',
    thumbnail: 'https://picsum.photos/seed/top5/400/300',
    views: 3456,
    likes: 456,
    duration: '2:15',
    date: '2024-11-10',
  },
];

// Composant réutilisable pour les sections de matchs
interface MatchSectionProps {
  title: string;
  icon?: string;
  matches: Match[];
  loading: boolean;
  emptyMessage?: string;
  emptyDescription?: string;
  showLiveIndicator?: boolean;
  onSeeAll: () => void;
  isDark: boolean;
  maxItems?: number;
}

const MatchSection: React.FC<MatchSectionProps> = ({
  title,
  icon,
  matches,
  loading,
  emptyMessage = 'Aucun match',
  emptyDescription,
  showLiveIndicator = false,
  onSeeAll,
  isDark,
  maxItems,
}) => {
  const displayMatches = maxItems ? matches.slice(0, maxItems) : matches;

  const renderMatch: ListRenderItem<Match> = ({ item }) => (
    <MatchCard match={item} />
  );

  return (
    <View className="mb-6">
      {/* Header */}
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center">
          {showLiveIndicator && <LiveIndicator />}
          <Text className={`text-xl font-bold ${showLiveIndicator ? 'ml-2' : ''} ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
            {icon} {title}
          </Text>
        </View>
        {matches.length > 0 && (
          <TouchableOpacity onPress={onSeeAll}>
            <Text className="text-sm text-primary">Voir tout →</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Contenu */}
      {loading ? (
        <View className="items-center py-4">
          <ActivityIndicator size="small" color="#2ECC71" />
        </View>
      ) : displayMatches.length > 0 ? (
        <FlatList
          data={displayMatches}
          renderItem={renderMatch}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          removeClippedSubviews={true}
          initialNumToRender={maxItems || 10}
        />
      ) : (
        <View className={`rounded-xl p-6 items-center ${isDark ? 'bg-dark-card' : 'bg-light-card'}`}>
          <Ionicons 
            name="calendar-outline" 
            size={40} 
            color={isDark ? '#95A5A6' : '#6C757D'} 
          />
          <Text className={`text-base mt-2 ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
            {emptyMessage}
          </Text>
          {emptyDescription && (
            <Text className={`text-sm text-center mt-1 ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
              {emptyDescription}
            </Text>
          )}
        </View>
      )}
    </View>
  );
};

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { activeTheme } = useTheme();
  const { user } = useAuth();
  const isDark = activeTheme === 'dark';
  
  const { matches: todayMatches, loading: loadingToday, refresh: refreshToday } = useTodayMatches();
  const { matches: recentResults, loading: loadingRecent, refresh: refreshRecent } = useRecentResults(5);
  const { matches: liveMatches, loading: loadingLive, refresh: refreshLive } = useLiveMatches();

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      refreshToday(),
      refreshRecent(),
      refreshLive(),
    ]);
    setRefreshing(false);
  };

  const divisions = [
    { id: 'R1', label: 'R1' },
    { id: 'R2', label: 'R2' },
    { id: 'R3_NORD', label: 'R3 Nord' },
    { id: 'R3_SUD', label: 'R3 Sud' },
  ];

  const r4Poules = [
    { id: 'R4_A', label: 'Poule A' },
    { id: 'R4_B', label: 'Poule B' },
    { id: 'R4_C', label: 'Poule C' },
    { id: 'R4_D', label: 'Poule D' },
  ];

  // Render pour les vidéos
  const renderVideoItem: ListRenderItem<VideoItem> = ({ item: video }) => (
    <TouchableOpacity
      onPress={() => router.push('/(tabs)/media')}
      className={`w-48 mr-3 rounded-xl overflow-hidden ${
        isDark ? 'bg-dark-card' : 'bg-light-card'
      }`}
    >
      <View className="relative">
        <Image
          source={{ uri: video.thumbnail }}
          style={{ width: '100%', height: 120 }}
          resizeMode="cover"
        />
        <View className="absolute inset-0 items-center justify-center bg-black/30">
          <Ionicons name="play-circle" size={48} color="#FFFFFF" />
        </View>
        <View className="absolute bottom-2 right-2 bg-black/70 px-2 py-1 rounded-full">
          <Text className="text-white text-xs">{video.duration}</Text>
        </View>
      </View>
      <View className="p-3">
        <Text
          className={`text-sm font-semibold ${
            isDark ? 'text-dark-text' : 'text-light-text'
          }`}
          numberOfLines={2}
        >
          {video.title}
        </Text>
        <View className="flex-row items-center justify-between mt-2">
          <View className="flex-row items-center">
            <Ionicons name="eye" size={12} color={isDark ? '#95A5A6' : '#6C757D'} />
            <Text className={`text-xs ml-1 ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
              {video.views}
            </Text>
          </View>
          <View className="flex-row items-center">
            <Ionicons name="heart" size={12} color="#E74C3C" />
            <Text className={`text-xs ml-1 ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
              {video.likes}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View className={`flex-1 ${isDark ? 'bg-neutral-950' : 'bg-gradient-to-b from-yellow-50 via-white to-red-50'}`}>
      {/* Header avec Safe Area */}
      <View 
        className={`flex-row justify-between items-center px-4 pb-4 ${isDark ? 'bg-gradient-to-br from-red-600 via-red-700 to-red-900' : 'bg-gradient-to-br from-red-500 via-red-600 to-red-700'}`}
        style={{ paddingTop: insets.top + 16 }}
      >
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

      <ScrollView 
        className="flex-1" 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View className="p-4">
          {/* Message de bienvenue */}
          {user && (
            <View className={`rounded-xl p-4 mb-4 ${isDark ? 'bg-dark-card' : 'bg-light-card'}`}>
              <Text className={`text-lg font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                Bienvenue {user.displayName || 'sur BangaFoot'} ! 👋
              </Text>
              <Text className={`text-sm mt-1 ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
                Reste connecté au foot mahorais 🇾🇹
              </Text>
            </View>
          )}

          {/* Matchs Live */}
          {liveMatches.length > 0 && (
            <MatchSection
              title="En Direct"
              icon="🔴"
              matches={liveMatches}
              loading={loadingLive}
              showLiveIndicator={true}
              onSeeAll={() => router.push('/(tabs)/calendar')}
              isDark={isDark}
              maxItems={2}
            />
          )}

          {/* Matchs du jour */}
          <MatchSection
            title="Matchs du Jour"
            icon="📅"
            matches={todayMatches}
            loading={loadingToday}
            emptyMessage="Aucun match aujourd'hui"
            emptyDescription="Reviens demain pour les prochains matchs 🏆"
            onSeeAll={() => router.push('/(tabs)/calendar')}
            isDark={isDark}
          />

          {/* Derniers Résultats */}
          {/* <MatchSection
            title="Derniers Résultats"
            icon="🏁"
            matches={recentResults}
            loading={loadingRecent}
            emptyMessage="Aucun résultat récent"
            onSeeAll={() => router.push('/(tabs)/calendar')}
            isDark={isDark}
            maxItems={3}
          /> */}

          {/* Section Top Vidéos */}
          <View className="mb-6">
            <View className="flex-row justify-between items-center mb-3">
              <Text className={`text-xl font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                🎥 Top Vidéos
              </Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/media')}>
                <Text className="text-sm text-primary">Voir tout →</Text>
              </TouchableOpacity>
            </View>

            <FlatList
              horizontal
              data={MOCK_VIDEOS}
              renderItem={renderVideoItem}
              keyExtractor={(item) => item.id}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingRight: 16 }}
              removeClippedSubviews={true}
            />
          </View>

          {/* Accès rapide Divisions */}
          <View className="mb-6">
            <Text className={`text-xl font-bold mb-3 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
              📊 Divisions
            </Text>
            <View className="flex-row flex-wrap" style={{ gap: 8 }}>
              {divisions.map((division) => (
                <TouchableOpacity
                  key={division.id}
                  onPress={() => router.push({
                    pathname: '/(tabs)/standings',
                    params: { division: division.id }
                  })}
                  style={{ width: '48%' }}
                  className={`px-4 py-3 rounded-lg items-center border ${
                    isDark ? 'bg-dark-card border-dark-border' : 'bg-light-card border-light-border'
                  }`}
                >
                  <Text className={`text-base font-semibold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                    {division.label}
                  </Text>
                  <Text className={`text-xs mt-1 ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
                    Voir classement
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            
            <View className="mt-3">
              <Text className={`text-sm font-semibold mb-2 ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
                Régional 4
              </Text>
              <View className="flex-row flex-wrap" style={{ gap: 8 }}>
                {r4Poules.map((poule) => (
                  <TouchableOpacity
                    key={poule.id}
                    onPress={() => router.push({
                      pathname: '/(tabs)/standings',
                      params: { division: poule.id }
                    })}
                    className={`px-3 py-2 rounded-lg border ${
                      isDark ? 'bg-dark-card border-dark-border' : 'bg-light-card border-light-border'
                    }`}
                  >
                    <Text className={`text-sm ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                      {poule.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          {/* Statistiques Globales */}
          <View className="flex-row flex-wrap mb-6" style={{ gap: 12 }}>
            <StatsCard 
              icon="football-outline" 
              value={todayMatches.length + recentResults.length} 
              label="Matchs récents" 
              color="#2ECC71" 
            />
            <StatsCard 
              icon="people" 
              value={8} 
              label="Divisions actives" 
              color="#3498DB" 
            />
            <StatsCard 
              icon="trophy" 
              value={liveMatches.length} 
              label="Matchs en direct" 
              color="#F39C12" 
            />
            <StatsCard 
              icon="flash" 
              value="24h" 
              label="Mises à jour" 
              color="#E74C3C" 
            />
          </View>

          {/* Call to Action - Contribuer */}
          {user && (
            <View className={`rounded-xl p-6 items-center mb-4 border-2 border-dashed border-primary ${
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
              <TouchableOpacity 
                onPress={() => router.push('/upload')}
                className="bg-primary px-6 py-3 rounded-lg"
              >
                <Text className="text-base font-bold text-dark-background">
                  Commencer
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Call to Action - Se connecter */}
          {!user && (
            <View className={`rounded-xl p-6 items-center mb-8 ${
              isDark ? 'bg-dark-card' : 'bg-light-card'
            }`}>
              <Ionicons name="person-add" size={48} color="#2ECC71" />
              <Text className={`text-xl font-bold mt-2 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                Rejoins la communauté !
              </Text>
              <Text className={`text-sm text-center mt-1 mb-4 ${
                isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'
              }`}>
                Connecte-toi pour contribuer et suivre tes équipes favorites
              </Text>
              <TouchableOpacity 
                onPress={() => router.push('/auth/login')}
                className="bg-primary px-6 py-3 rounded-lg"
              >
                <Text className="text-base font-bold text-dark-background">
                  Se connecter
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}