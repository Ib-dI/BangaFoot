import React from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useAuth } from '../../src/contexts/AuthContext';

export default function ProfileScreen() {
  const { activeTheme } = useTheme();
  const { user, userData, logout } = useAuth();
  const isDark = activeTheme === 'dark';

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

  return (
    <View className={`flex-1 ${isDark ? 'bg-dark-background' : 'bg-light-background'}`}>
      {/* Header */}
      <View className={`px-4 pt-12 pb-6 ${isDark ? 'bg-dark-card' : 'bg-light-card'}`}>
        <Text className={`text-2xl font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
          Profil
        </Text>
      </View>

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
                {userData?.role === 'admin' ? '👑 Admin' : userData?.role === 'contributor' ? '⭐ Contributeur' : '🙋 Membre'}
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
      </View>
    </View>
  );
}