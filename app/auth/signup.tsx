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

export default function SignUpScreen() {
  const { activeTheme } = useTheme();
  const { signUp } = useAuth();
  const isDark = activeTheme === 'dark';

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSignUp = async () => {
    // Validations
    if (!displayName || !email || !password || !confirmPassword) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }
  
    if (displayName.length < 3) {
      Alert.alert('Erreur', 'Le nom doit contenir au moins 3 caractères');
      return;
    }
  
    if (password.length < 6) {
      Alert.alert('Erreur', 'Le mot de passe doit contenir au moins 6 caractères');
      return;
    }
  
    if (password !== confirmPassword) {
      Alert.alert('Erreur', 'Les mots de passe ne correspondent pas');
      return;
    }
  
    setLoading(true);
    
    try {
      await signUp(email, password, displayName);
      
      // ✅ Si on arrive ici, c'est que tout s'est bien passé
      Alert.alert(
        'Bienvenue ! 🎉',
        `Ton compte a été créé avec succès.\nBienvenue sur BangaFoot ${displayName} !`,
        [
          { 
            text: 'Commencer', 
            onPress: () => {
              // Petit délai pour laisser le temps au contexte de se mettre à jour
              setTimeout(() => {
                router.replace('/(tabs)');
              }, 300);
            }
          }
        ]
      );
      
    } catch (error: any) {
      // ❌ Seulement en cas d'erreur réelle
      console.error('Erreur inscription:', error);
      
      let errorMessage = 'Une erreur est survenue lors de l\'inscription';
  
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'Cet email est déjà utilisé. Essaie de te connecter.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'L\'adresse email est invalide';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'Le mot de passe est trop faible';
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = 'Erreur de connexion. Vérifie ta connexion internet.';
      }
  
      Alert.alert('Inscription échouée', errorMessage);
      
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
        <View className="flex-1 justify-center px-6 py-8">
          {/* Header */}
          <TouchableOpacity
            onPress={() => router.back()}
            className="flex-row items-center mb-8"
          >
            <Ionicons
              name="arrow-back"
              size={24}
              color={isDark ? '#FFFFFF' : '#1A1A1A'}
            />
            <Text className={`ml-2 text-base ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
              Retour
            </Text>
          </TouchableOpacity>

          {/* Titre */}
          <View className="mb-8">
            <Text className={`text-3xl font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
              Créer un compte
            </Text>
            <Text className={`text-base mt-2 ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
              Rejoins la communauté BangaFoot 🇾🇹
            </Text>
          </View>

          {/* Formulaire */}
          <View className="mb-6">
            {/* Nom d'affichage */}
            <View className="mb-4">
              <Text className={`text-sm font-medium mb-2 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                Nom d'affichage
              </Text>
              <View className={`flex-row items-center rounded-lg px-4 ${
                isDark ? 'bg-dark-card border border-dark-border' : 'bg-light-card border border-light-border'
              }`}>
                <Ionicons
                  name="person-outline"
                  size={20}
                  color={isDark ? '#95A5A6' : '#6C757D'}
                />
                <TextInput
                  value={displayName}
                  onChangeText={setDisplayName}
                  placeholder="Ton pseudo"
                  placeholderTextColor={isDark ? '#95A5A6' : '#6C757D'}
                  autoCapitalize="words"
                  className={`flex-1 py-4 px-3 ${isDark ? 'text-dark-text' : 'text-light-text'}`}
                />
              </View>
            </View>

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
                  placeholder="ton@email.com"
                  placeholderTextColor={isDark ? '#95A5A6' : '#6C757D'}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  className={`flex-1 py-4 px-3 ${isDark ? 'text-dark-text' : 'text-light-text'}`}
                />
              </View>
            </View>

            {/* Mot de passe */}
            <View className="mb-4">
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
                  placeholder="Minimum 6 caractères"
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

            {/* Confirmer mot de passe */}
            <View className="mb-6">
              <Text className={`text-sm font-medium mb-2 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                Confirmer le mot de passe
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
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Retaper le mot de passe"
                  placeholderTextColor={isDark ? '#95A5A6' : '#6C757D'}
                  secureTextEntry={!showPassword}
                  className={`flex-1 py-4 px-3 ${isDark ? 'text-dark-text' : 'text-light-text'}`}
                />
              </View>
            </View>

            {/* Bouton Inscription */}
            <TouchableOpacity
              onPress={handleSignUp}
              disabled={loading}
              className="bg-primary rounded-lg py-4 items-center"
            >
              {loading ? (
                <ActivityIndicator color="#0A1628" />
              ) : (
                <Text className="text-dark-background font-bold text-base">
                  Créer mon compte
                </Text>
              )}
            </TouchableOpacity>
          </View>

          {/* CGU */}
          <Text className={`text-xs text-center mb-6 ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
            En créant un compte, tu acceptes nos{' '}
            <Text className="text-primary">Conditions d'utilisation</Text> et notre{' '}
            <Text className="text-primary">Politique de confidentialité</Text>
          </Text>

          {/* Déjà un compte */}
          <View className="flex-row justify-center">
            <Text className={isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}>
              Déjà un compte ?{' '}
            </Text>
            <TouchableOpacity onPress={() => router.back()}>
              <Text className="text-primary font-semibold">Se connecter</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}