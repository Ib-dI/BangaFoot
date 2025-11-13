import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { 
  ActivityIndicator, 
  Alert, 
  ScrollView, 
  Text, 
  TouchableOpacity, 
  View 
} from 'react-native';
import { useAuth } from '../../src/contexts/AuthContext';
import { useTheme } from '../../src/contexts/ThemeContext';
import { seedTeams } from '../../src/utils/seedData';
import { seedMatches } from '../../src/utils/seedMatches';
import { recalculateAllStandings } from '../../src/services/standingService';

export default function ProfileScreen() {
  const { activeTheme } = useTheme();
  const { user, userData, logout } = useAuth();
  const isDark = activeTheme === 'dark';

  const [seedingTeams, setSeedingTeams] = useState(false);
  const [seedingMatches, setSeedingMatches] = useState(false);
  const [calculatingStandings, setCalculatingStandings] = useState(false);

  const handleSeedTeams = async () => {
    Alert.alert(
      'Seed Équipes',
      'Créer les équipes de test ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Créer',
          onPress: async () => {
            try {
              setSeedingTeams(true);
              const success = await seedTeams();
              
              if (success) {
                Alert.alert('Succès', 'Les équipes ont été créées !');
              } else {
                Alert.alert('Erreur', 'Échec de la création des équipes');
              }
            } catch (error: any) {
              console.error('Erreur seed teams:', error);
              Alert.alert(
                'Erreur',
                error.message || 'Une erreur est survenue'
              );
            } finally {
              setSeedingTeams(false);
            }
          },
        },
      ]
    );
  };

  const handleSeedMatches = async () => {
    Alert.alert(
      'Seed Matchs',
      'Créer des matchs de test ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Créer',
          onPress: async () => {
            try {
              setSeedingMatches(true);
              const success = await seedMatches();
              
              if (success) {
                Alert.alert('Succès', 'Les matchs ont été créés !');
              } else {
                Alert.alert('Erreur', 'Échec de la création des matchs');
              }
            } catch (error: any) {
              console.error('Erreur seed matches:', error);
              Alert.alert(
                'Erreur',
                error.message || 'Une erreur est survenue'
              );
            } finally {
              setSeedingMatches(false);
            }
          },
        },
      ]
    );
  };

  const handleRecalculateStandings = async () => {
    Alert.alert(
      'Recalculer Classements',
      'Recalculer tous les classements basés sur les matchs ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Recalculer',
          onPress: async () => {
            try {
              setCalculatingStandings(true);
              await recalculateAllStandings();
              Alert.alert('Succès', 'Tous les classements ont été recalculés !');
            } catch (error: any) {
              console.error('Erreur recalcul:', error);
              Alert.alert('Erreur', error.message || 'Échec du recalcul');
            } finally {
              setCalculatingStandings(false);
            }
          },
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      'Déconnexion',
      'Es-tu sûr de vouloir te déconnecter ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Déconnexion',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/auth/login');
          },
        },
      ]
    );
  };

  // Mode non connecté
  if (!user) {
    return (
      <View className={`flex-1 justify-center items-center px-6 ${isDark ? 'bg-dark-background' : 'bg-light-background'}`}>
        <Ionicons name="person-circle-outline" size={80} color={isDark ? '#95A5A6' : '#6C757D'} />
        <Text className={`text-2xl font-bold mt-4 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
          Bienvenue !
        </Text>
        <Text className={`text-center mt-2 mb-6 ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
          Connecte-toi pour contribuer et suivre tes équipes favorites
        </Text>
        <TouchableOpacity
          onPress={() => router.push('/auth/login')}
          className="bg-primary px-8 py-4 rounded-lg"
        >
          <Text className="text-dark-background font-bold text-base">
            Se connecter
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Mode connecté
  return (
    <View className={`flex-1 ${isDark ? 'bg-dark-background' : 'bg-light-background'}`}>
      {/* Header Fixe */}
      <View className={`px-4 pt-12 pb-6 ${isDark ? 'bg-dark-card' : 'bg-light-card'}`}>
        <Text className={`text-2xl font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
          Profil
        </Text>
      </View>

      {/* Contenu Scrollable */}
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="p-4">
          {/* Infos utilisateur */}
          <View className={`rounded-xl p-6 mb-4 ${isDark ? 'bg-dark-card' : 'bg-light-card'}`}>
            <View className="items-center mb-4">
              <View className="w-20 h-20 bg-primary rounded-full items-center justify-center mb-3">
                <Text className="text-3xl">
                  {userData?.displayName?.charAt(0).toUpperCase() || '👤'}
                </Text>
              </View>
              <Text className={`text-xl font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                {userData?.displayName || user.displayName}
              </Text>
              <Text className={`text-sm mt-1 ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
                {user.email}
              </Text>
              <View className="bg-primary px-3 py-1 rounded-full mt-3">
                <Text className="text-dark-background font-semibold text-xs">
                  {userData?.role === 'admin' 
                    ? '👑 Admin' 
                    : userData?.role === 'contributor' 
                    ? '⭐ Contributeur' 
                    : '🙋 Membre'}
                </Text>
              </View>
            </View>

            {/* Stats */}
            <View className="flex-row justify-around mt-4 pt-4 border-t border-dark-border">
              <View className="items-center">
                <Text className={`text-2xl font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                  {userData?.reputation || 0}
                </Text>
                <Text className={`text-xs mt-1 ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
                  Réputation
                </Text>
              </View>
              <View className="items-center">
                <Text className={`text-2xl font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                  0
                </Text>
                <Text className={`text-xs mt-1 ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
                  Contributions
                </Text>
              </View>
            </View>
          </View>

          {/* Options */}
          <View className={`rounded-xl overflow-hidden mb-4 ${isDark ? 'bg-dark-card' : 'bg-light-card'}`}>
            <TouchableOpacity className="flex-row items-center justify-between p-4 border-b border-dark-border">
              <View className="flex-row items-center">
                <Ionicons name="heart" size={20} color="#2ECC71" />
                <Text className={`ml-3 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                  Équipe favorite
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={isDark ? '#95A5A6' : '#6C757D'} />
            </TouchableOpacity>

            <TouchableOpacity className="flex-row items-center justify-between p-4 border-b border-dark-border">
              <View className="flex-row items-center">
                <Ionicons name="settings" size={20} color={isDark ? '#95A5A6' : '#6C757D'} />
                <Text className={`ml-3 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                  Paramètres
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={isDark ? '#95A5A6' : '#6C757D'} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleLogout}
              className="flex-row items-center p-4"
            >
              <Ionicons name="log-out" size={20} color="#E74C3C" />
              <Text className="ml-3 text-danger">
                Déconnexion
              </Text>
            </TouchableOpacity>
          </View>

          {/* Admin Tools */}
          {userData?.role === 'admin' && (
            <View className={`rounded-xl p-4 mb-4 ${isDark ? 'bg-dark-card' : 'bg-light-card'}`}>
              <Text className={`text-lg font-bold mb-3 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                🔧 Admin Tools
              </Text>
              
              {/* Bouton Seed Équipes */}
              <TouchableOpacity
                onPress={handleSeedTeams}
                disabled={seedingTeams}
                className="bg-warning rounded-lg p-3 items-center mb-2"
              >
                {seedingTeams ? (
                  <ActivityIndicator color="#0A1628" />
                ) : (
                  <Text className="text-dark-background font-semibold">
                    🌱 Créer équipes de test
                  </Text>
                )}
              </TouchableOpacity>

              {/* Bouton Seed Matchs */}
              <TouchableOpacity
                onPress={handleSeedMatches}
                disabled={seedingMatches}
                className="bg-primary rounded-lg p-3 items-center mb-2"
              >
                {seedingMatches ? (
                  <ActivityIndicator color="#0A1628" />
                ) : (
                  <Text className="text-dark-background font-semibold">
                    ⚽️ Créer matchs de test
                  </Text>
                )}
              </TouchableOpacity>

              {/* Bouton Recalculer Classements */}
              <TouchableOpacity
                onPress={handleRecalculateStandings}
                disabled={calculatingStandings}
                className="bg-success rounded-lg p-3 items-center"
              >
                {calculatingStandings ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text className="text-white font-semibold">
                    🏆 Recalculer classements
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* Espace en bas pour le scroll */}
          <View className="h-8" />
        </View>
      </ScrollView>
    </View>
  );
}