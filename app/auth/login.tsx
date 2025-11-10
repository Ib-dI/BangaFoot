import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useAuth } from '../../src/contexts/AuthContext';

export default function LoginScreen() {
  const { activeTheme } = useTheme();
  const { signIn } = useAuth();
  const isDark = activeTheme === 'dark';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    setLoading(true);
    try {
      await signIn(email, password);
      router.replace('/(tabs)');
    } catch (error: any) {
      let errorMessage = 'Une erreur est survenue';
      
      if (error.code === 'auth/invalid-credential') {
        errorMessage = 'Email ou mot de passe incorrect';
      } else if (error.code === 'auth/user-not-found') {
        errorMessage = 'Aucun compte trouvé avec cet email';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'Mot de passe incorrect';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Trop de tentatives. Réessayez plus tard';
      }

      Alert.alert('Connexion échouée', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1"
    >
      <ScrollView
        className={`flex-1 ${isDark ? 'bg-dark-background' : 'bg-light-background'}`}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View className="flex-1 justify-center px-6">
          {/* Logo & Titre */}
          <View className="items-center mb-8">
            <View className="w-20 h-20 bg-primary rounded-full items-center justify-center mb-4">
              <Text className="text-4xl">⚽️</Text>
            </View>
            <Text className={`text-3xl font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
              BangaFoot
            </Text>
            <Text className={`text-base mt-2 ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
              Le foot mahorais en direct
            </Text>
          </View>

          {/* Formulaire */}
          <View className="mb-6">
            {/* Email */}
            <View className="mb-4">
              <Text className={`text-sm font-medium mb-2 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                Email
              </Text>
              <View className={`flex-row items-center rounded-lg px-4 ${
                isDark ? 'bg-dark-card border border-dark-border' : 'bg-light-card border border-light-border'
              }`}>
                <Ionicons
                  name="mail-outline"
                  size={20}
                  color={isDark ? '#95A5A6' : '#6C757D'}
                />
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="votre@email.com"
                  placeholderTextColor={isDark ? '#95A5A6' : '#6C757D'}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  className={`flex-1 py-4 px-3 ${isDark ? 'text-dark-text' : 'text-light-text'}`}
                />
              </View>
            </View>

            {/* Mot de passe */}
            <View className="mb-6">
              <Text className={`text-sm font-medium mb-2 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                Mot de passe
              </Text>
              <View className={`flex-row items-center rounded-lg px-4 ${
                isDark ? 'bg-dark-card border border-dark-border' : 'bg-light-card border border-light-border'
              }`}>
                <Ionicons
                  name="lock-closed-outline"
                  size={20}
                  color={isDark ? '#95A5A6' : '#6C757D'}
                />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="••••••••"
                  placeholderTextColor={isDark ? '#95A5A6' : '#6C757D'}
                  secureTextEntry={!showPassword}
                  className={`flex-1 py-4 px-3 ${isDark ? 'text-dark-text' : 'text-light-text'}`}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Ionicons
                    name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                    size={20}
                    color={isDark ? '#95A5A6' : '#6C757D'}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Bouton Connexion */}
            <TouchableOpacity
              onPress={handleLogin}
              disabled={loading}
              className="bg-primary rounded-lg py-4 items-center mb-4"
            >
              {loading ? (
                <ActivityIndicator color="#0A1628" />
              ) : (
                <Text className="text-dark-background font-bold text-base">
                  Se connecter
                </Text>
              )}
            </TouchableOpacity>

            {/* Mot de passe oublié */}
            <TouchableOpacity className="items-center">
              <Text className="text-primary text-sm">
                Mot de passe oublié ?
              </Text>
            </TouchableOpacity>
          </View>

          {/* Séparateur */}
          <View className="flex-row items-center mb-6">
            <View className={`flex-1 h-px ${isDark ? 'bg-dark-border' : 'bg-light-border'}`} />
            <Text className={`mx-4 ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
              ou
            </Text>
            <View className={`flex-1 h-px ${isDark ? 'bg-dark-border' : 'bg-light-border'}`} />
          </View>

          {/* Créer un compte */}
          <TouchableOpacity
            onPress={() => router.push('/auth/signup')}
            className={`rounded-lg py-4 items-center border-2 ${
              isDark ? 'border-dark-border' : 'border-light-border'
            }`}
          >
            <Text className={`font-semibold text-base ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
              Créer un compte
            </Text>
          </TouchableOpacity>

          {/* Mode visiteur */}
          <TouchableOpacity
            onPress={() => router.replace('/(tabs)')}
            className="items-center mt-6"
          >
            <Text className={`text-sm ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
              Continuer en tant que visiteur →
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}