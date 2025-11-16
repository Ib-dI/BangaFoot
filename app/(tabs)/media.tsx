import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  RefreshControl,
  Dimensions,
  FlatList,
  ListRenderItem,
} from 'react-native';
import { router } from 'expo-router'; // ⬅️ AJOUTÉ
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useAuth } from '../../src/contexts/AuthContext'; // ⬅️ AJOUTÉ

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2; // 2 colonnes avec padding

type ContentItem = {
  id: string;
  type: 'video' | 'image' | 'article';
  title: string;
  thumbnail: string;
  views?: number;
  likes: number;
  duration?: string;
  date: string;
  match?: string;
};

type ContentType = 'all' | 'video' | 'image' | 'article';

// Données temporaires (à remplacer par Firestore plus tard)
const MOCK_CONTENT: ContentItem[] = [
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
    type: 'image',
    title: 'Ambiance de folie au stade',
    thumbnail: 'https://picsum.photos/seed/stadium1/400/300',
    likes: 156,
    date: '2024-11-13',
  },
  {
    id: '3',
    type: 'video',
    title: 'Résumé R1 - Journée 5',
    thumbnail: 'https://picsum.photos/seed/highlight1/400/300',
    views: 2345,
    likes: 234,
    duration: '3:20',
    date: '2024-11-12',
  },
  {
    id: '4',
    type: 'article',
    title: 'Interview : Le coach de l\'ASJD parle',
    thumbnail: 'https://picsum.photos/seed/interview1/400/300',
    likes: 67,
    date: '2024-11-11',
  },
  {
    id: '5',
    type: 'video',
    title: 'Top 5 des buts de la semaine',
    thumbnail: 'https://picsum.photos/seed/top5/400/300',
    views: 3456,
    likes: 456,
    duration: '2:15',
    date: '2024-11-10',
  },
  {
    id: '6',
    type: 'image',
    title: 'Célébration du champion R1',
    thumbnail: 'https://picsum.photos/seed/celebration/400/300',
    likes: 289,
    date: '2024-11-09',
  },
];

export default function MediaScreen() {
  const { activeTheme } = useTheme();
  const { user } = useAuth(); // ⬅️ AJOUTÉ
  const isDark = activeTheme === 'dark';

  const [selectedFilter, setSelectedFilter] = useState<ContentType>('all');
  const [refreshing, setRefreshing] = useState(false);

  const filters = [
    { id: 'all', label: 'Tout', icon: 'grid' },
    { id: 'video', label: 'Vidéos', icon: 'play-circle' },
    { id: 'image', label: 'Photos', icon: 'images' },
    { id: 'article', label: 'Articles', icon: 'newspaper' },
  ];

  const filteredContent =
    selectedFilter === 'all'
      ? MOCK_CONTENT
      : MOCK_CONTENT.filter((item) => item.type === selectedFilter);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const renderMediaItem: ListRenderItem<ContentItem> = ({ item, index }) => {
    // Pour créer une grille à 2 colonnes, on ajoute une marge à droite uniquement pour les items pairs
    const isLeftColumn = index % 2 === 0;
    
    return (
      <TouchableOpacity
        style={{ 
          width: CARD_WIDTH, 
          marginBottom: 16,
          marginRight: isLeftColumn ? 16 : 0,
        }}
        className={`rounded-xl overflow-hidden ${
          isDark ? 'bg-dark-card' : 'bg-light-card'
        }`}
      >
        {/* Thumbnail */}
        <View className="relative">
          <Image
            source={{ uri: item.thumbnail }}
            style={{ width: '100%', height: 140 }}
            resizeMode="cover"
          />
          
          {/* Badge Type */}
          <View className="absolute top-2 left-2 bg-black/70 px-2 py-1 rounded-full flex-row items-center">
            <Ionicons
              name={
                item.type === 'video'
                  ? 'play'
                  : item.type === 'image'
                  ? 'image'
                  : 'document-text'
              }
              size={10}
              color="#FFFFFF"
            />
            {item.type === 'video' && item.duration && (
              <Text className="text-white text-xs ml-1">
                {item.duration}
              </Text>
            )}
          </View>

          {/* Vues (pour vidéos) */}
          {item.type === 'video' && item.views && (
            <View className="absolute bottom-2 right-2 bg-black/70 px-2 py-1 rounded-full flex-row items-center">
              <Ionicons name="eye" size={10} color="#FFFFFF" />
              <Text className="text-white text-xs ml-1">
                {item.views}
              </Text>
            </View>
          )}
        </View>

        {/* Info */}
        <View className="p-3">
          <Text
            className={`text-sm font-semibold ${
              isDark ? 'text-dark-text' : 'text-light-text'
            }`}
            numberOfLines={2}
          >
            {item.title}
          </Text>

          {item.match && (
            <Text
              className={`text-xs mt-1 ${
                isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'
              }`}
            >
              {item.match}
            </Text>
          )}

          <View className="flex-row items-center justify-between mt-2">
            <View className="flex-row items-center">
              <Ionicons name="heart" size={14} color="#E74C3C" />
              <Text
                className={`text-xs ml-1 ${
                  isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'
                }`}
              >
                {item.likes}
              </Text>
            </View>
            <Text
              className={`text-xs ${
                isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'
              }`}
            >
              {new Date(item.date).toLocaleDateString('fr-FR', {
                day: 'numeric',
                month: 'short',
              })}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmpty = () => (
    <View className="items-center justify-center py-12">
      <Ionicons
        name="film-outline"
        size={64}
        color={isDark ? '#95A5A6' : '#6C757D'}
      />
      <Text
        className={`text-lg mt-4 ${
          isDark ? 'text-dark-text' : 'text-light-text'
        }`}
      >
        Aucun contenu
      </Text>
      <Text
        className={`text-sm mt-1 ${
          isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'
        }`}
      >
        Revenez plus tard !
      </Text>
    </View>
  );

  const renderFooter = () => (
    <View className="px-4 pb-8 pt-4">
      {user ? (
        <TouchableOpacity
          onPress={() => router.push('/upload')}
          className="bg-primary rounded-xl p-4 flex-row items-center justify-center"
        >
          <Ionicons name="cloud-upload" size={20} color="#0A1628" />
          <Text className="text-dark-background font-bold ml-2">
            Partager du contenu
          </Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          onPress={() => router.push('/auth/login')}
          className={`rounded-xl p-4 flex-row items-center justify-center border-2 border-primary ${
            isDark ? 'bg-dark-card' : 'bg-light-card'
          }`}
        >
          <Ionicons name="person" size={20} color="#2ECC71" />
          <Text className="text-primary font-bold ml-2">
            Se connecter pour partager
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View className={`flex-1 ${isDark ? 'bg-dark-background' : 'bg-light-background'}`}>
      {/* Header fixe avec recherche */}
      <View className={`px-4 pt-12 pb-4 ${isDark ? 'bg-dark-card' : 'bg-light-card'}`}>
        <View className="flex-row justify-between items-center">
          <Text className={`text-2xl font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
            🎬 Média
          </Text>
          <TouchableOpacity>
            <Ionicons name="search" size={24} color={isDark ? '#FFFFFF' : '#1A1A1A'} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Filtres fixes */}
      <View className="py-3">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16 }}
          style={{ maxHeight: 40 }}
        >
          {filters.map((filter) => (
            <TouchableOpacity
              key={filter.id}
              onPress={() => setSelectedFilter(filter.id as ContentType)}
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

      {/* FlatList avec grille de contenu */}
      <FlatList
        data={filteredContent}
        renderItem={renderMediaItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={{ paddingHorizontal: 16 }}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, paddingTop: 8 }}
        // Optimisations de performance
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        updateCellsBatchingPeriod={50}
        initialNumToRender={6}
        windowSize={5}
      />
    </View>
  );
}