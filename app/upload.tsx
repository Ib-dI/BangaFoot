import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../src/contexts/ThemeContext';
import { useAuth } from '../src/contexts/AuthContext';
import { uploadImage, uploadVideo, UploadProgress } from '../src/services/uploadService';
import { createMediaContent } from '../src/services/mediaService';
import { ContentType } from '../src/types/database';

export default function UploadScreen() {
  const insets = useSafeAreaInsets();
  const { activeTheme } = useTheme();
  const { user, userData } = useAuth();
  const isDark = activeTheme === 'dark';

  const [contentType, setContentType] = useState<ContentType>('video');
  const [selectedMedia, setSelectedMedia] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Demander les permissions
  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission refusée',
        'Nous avons besoin d\'accéder à vos photos et vidéos'
      );
      return false;
    }
    return true;
  };

  // Sélectionner une vidéo
  const pickVideo = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['videos'], // ✅ Nouvelle API
        allowsEditing: true,
        quality: 1,
        videoMaxDuration: 180, // 3 minutes max
      });

      if (!result.canceled && result.assets[0]) {
        setSelectedMedia(result.assets[0].uri);
        setContentType('video');
      }
    } catch (error) {
      console.error('Erreur sélection vidéo:', error);
      Alert.alert('Erreur', 'Impossible de sélectionner la vidéo');
    }
  };

  // Sélectionner une image
  const pickImage = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'], // ✅ Nouvelle API
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setSelectedMedia(result.assets[0].uri);
        setContentType('image');
      }
    } catch (error) {
      console.error('Erreur sélection image:', error);
      Alert.alert('Erreur', 'Impossible de sélectionner l\'image');
    }
  };

  // Prendre une photo
  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission refusée', 'Nous avons besoin d\'accéder à votre caméra');
      return;
    }

    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setSelectedMedia(result.assets[0].uri);
        setContentType('image');
      }
    } catch (error) {
      console.error('Erreur prise photo:', error);
      Alert.alert('Erreur', 'Impossible de prendre la photo');
    }
  };

  // Uploader le contenu
  const handleUpload = async () => {
    if (!user || !userData) {
      Alert.alert('Erreur', 'Vous devez être connecté');
      return;
    }

    if (!selectedMedia) {
      Alert.alert('Erreur', 'Veuillez sélectionner une vidéo ou une image');
      return;
    }

    if (!title.trim()) {
      Alert.alert('Erreur', 'Veuillez ajouter un titre');
      return;
    }

    try {
      setUploading(true);
      setUploadProgress(0);

      // Upload du média
      let mediaUrl: string;
      if (contentType === 'video') {
        mediaUrl = await uploadVideo(selectedMedia, (progress: UploadProgress) => {
          setUploadProgress(progress.progress);
        });
      } else {
        mediaUrl = await uploadImage(selectedMedia, 'images', (progress: UploadProgress) => {
          setUploadProgress(progress.progress);
        });
      }

      // Upload du thumbnail (pour vidéo, on utilise la même image temporairement)
      const thumbnailUrl = contentType === 'video' 
        ? 'https://picsum.photos/seed/video/400/300'
        : mediaUrl;

      // Créer le contenu dans Firestore
      await createMediaContent({
        type: contentType,
        title: title.trim(),
        description: description.trim() || undefined,
        mediaUrl,
        thumbnailUrl,
        uploadedBy: user.uid,
        uploaderName: userData.displayName || user.displayName || 'Anonyme',
        uploaderAvatar: (userData as any).avatar || user.photoURL || '',
        validated: userData.role === 'admin', // Auto-valider si admin
        tags: [],
      });

      Alert.alert(
        'Succès ! 🎉',
        userData.role === 'admin' 
          ? 'Votre contenu a été publié !'
          : 'Votre contenu est en attente de validation',
        [
          {
            text: 'OK',
            onPress: () => {
              router.back();
            },
          },
        ]
      );

      // Reset
      setSelectedMedia(null);
      setTitle('');
      setDescription('');
    } catch (error: any) {
      console.error('Erreur upload:', error);
      Alert.alert('Erreur', error.message || 'Échec de l\'upload');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  if (!user) {
    return (
      <View 
        className={`flex-1 justify-center items-center px-6 ${isDark ? 'bg-dark-background' : 'bg-light-background'}`}
        style={{ paddingTop: insets.top }}
      >
        <Ionicons name="lock-closed" size={64} color={isDark ? '#95A5A6' : '#6C757D'} />
        <Text className={`text-xl font-bold mt-4 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
          Connexion requise
        </Text>
        <Text className={`text-center mt-2 mb-6 ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
          Connecte-toi pour partager du contenu
        </Text>
        <TouchableOpacity
          onPress={() => router.push('/auth/login')}
          className="bg-primary px-8 py-4 rounded-lg"
        >
          <Text className="text-dark-background font-bold">Se connecter</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      className={`flex-1 ${isDark ? 'bg-dark-background' : 'bg-light-background'}`}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
      {/* Header */}
      <View 
        className={`px-4 pb-4 ${isDark ? 'bg-dark-card' : 'bg-light-card'}`}
        style={{ paddingTop: insets.top + 16 }}
      >
        <View className="flex-row items-center justify-between">
          <TouchableOpacity onPress={() => router.back()} className="flex-row items-center">
            <Ionicons name="arrow-back" size={24} color={isDark ? '#FFFFFF' : '#1A1A1A'} />
            <Text className={`ml-2 text-base ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
              Annuler
            </Text>
          </TouchableOpacity>
          <Text className={`text-xl font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
            Partager
          </Text>
          <View style={{ width: 80 }} />
        </View>
      </View>

      <KeyboardAwareScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 16 }}
        showsVerticalScrollIndicator={false}
        enableOnAndroid={true}
        enableAutomaticScroll={true}
        extraScrollHeight={20}
        keyboardShouldPersistTaps="handled"
      >
        {/* Sélection du type */}
        <View className="mb-6">
          <Text className={`text-sm font-semibold mb-3 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
            Type de contenu
          </Text>
          <View className="flex-row" style={{ gap: 12 }}>
            <TouchableOpacity
              onPress={pickVideo}
              className={`flex-1 p-4 rounded-xl items-center border-2 ${
                contentType === 'video' && selectedMedia
                  ? 'border-primary bg-primary/10'
                  : isDark
                  ? 'border-dark-border bg-dark-card'
                  : 'border-light-border bg-light-card'
              }`}
            >
              <Ionicons name="videocam" size={32} color="#2ECC71" />
              <Text className={`text-sm font-semibold mt-2 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                Vidéo
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={pickImage}
              className={`flex-1 p-4 rounded-xl items-center border-2 ${
                contentType === 'image' && selectedMedia
                  ? 'border-primary bg-primary/10'
                  : isDark
                  ? 'border-dark-border bg-dark-card'
                  : 'border-light-border bg-light-card'
              }`}
            >
              <Ionicons name="image" size={32} color="#3498DB" />
              <Text className={`text-sm font-semibold mt-2 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                Photo
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={takePhoto}
              className={`flex-1 p-4 rounded-xl items-center border-2 ${
                isDark ? 'border-dark-border bg-dark-card' : 'border-light-border bg-light-card'
              }`}
            >
              <Ionicons name="camera" size={32} color="#E67E22" />
              <Text className={`text-sm font-semibold mt-2 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                Caméra
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Aperçu du média */}
        {selectedMedia && (
          <View className="mb-6">
            <Text className={`text-sm font-semibold mb-3 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
              Aperçu
            </Text>
            <View className="relative">
              <Image
                source={{ uri: selectedMedia }}
                style={{ width: '100%', height: 200, borderRadius: 12 }}
                resizeMode="cover"
              />
              {contentType === 'video' && (
                <View className="absolute inset-0 items-center justify-center bg-black/30 rounded-xl">
                  <Ionicons name="play-circle" size={64} color="#FFFFFF" />
                </View>
              )}
              <TouchableOpacity
                onPress={() => setSelectedMedia(null)}
                className="absolute top-2 right-2 bg-danger rounded-full p-2"
              >
                <Ionicons name="close" size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Titre */}
        <View className="mb-4">
          <Text className={`text-sm font-semibold mb-2 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
            Titre *
          </Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Ex: But incroyable de la JSK !"
            placeholderTextColor={isDark ? '#95A5A6' : '#6C757D'}
            className={`rounded-lg px-4 py-3 ${
              isDark ? 'bg-dark-card text-dark-text border border-dark-border' : 'bg-light-card text-light-text border border-light-border'
            }`}
            maxLength={100}
            returnKeyType="next"
          />
          <Text className={`text-xs mt-1 text-right ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
            {title.length}/100
          </Text>
        </View>

        {/* Description */}
        <View className="mb-6">
          <Text className={`text-sm font-semibold mb-2 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
            Description (optionnel)
          </Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Ajoute une description..."
            placeholderTextColor={isDark ? '#95A5A6' : '#6C757D'}
            multiline
            numberOfLines={4}
            className={`rounded-lg px-4 py-3 ${
              isDark ? 'bg-dark-card text-dark-text border border-dark-border' : 'bg-light-card text-light-text border border-light-border'
            }`}
            maxLength={500}
            textAlignVertical="top"
            style={{ minHeight: 100 }}
          />
          <Text className={`text-xs mt-1 text-right ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
            {description.length}/500
          </Text>
        </View>

        {/* Info validation */}
        {userData?.role !== 'admin' && (
          <View className={`rounded-xl p-4 mb-6 ${isDark ? 'bg-dark-card' : 'bg-light-card'}`}>
            <View className="flex-row items-start">
              <Ionicons name="information-circle" size={20} color="#F39C12" />
              <Text className={`flex-1 ml-3 text-xs ${isDark ? 'text-dark-textSecondary' : 'text-light-textSecondary'}`}>
                Ton contenu sera vérifié par un administrateur avant d'être publié
              </Text>
            </View>
          </View>
        )}

        {/* Progression upload */}
        {uploading && (
          <View className={`rounded-xl p-4 mb-6 ${isDark ? 'bg-dark-card' : 'bg-light-card'}`}>
            <Text className={`text-sm font-semibold mb-2 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
              Upload en cours... {uploadProgress.toFixed(0)}%
            </Text>
            <View className="w-full h-2 bg-dark-border rounded-full overflow-hidden">
              <View
                style={{ width: `${uploadProgress}%` }}
                className="h-full bg-primary"
              />
            </View>
          </View>
        )}

        {/* Bouton Publier */}
        <TouchableOpacity
          onPress={handleUpload}
          disabled={uploading || !selectedMedia || !title.trim()}
          className={`rounded-xl py-4 items-center ${
            uploading || !selectedMedia || !title.trim()
              ? 'bg-gray-400'
              : 'bg-primary'
          }`}
        >
          {uploading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text className="text-white font-bold text-base">
              Publier
            </Text>
          )}
        </TouchableOpacity>
      </KeyboardAwareScrollView>
    </KeyboardAvoidingView>
  );
}