import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '../config/firebase';
import * as FileSystem from 'expo-file-system';

export interface UploadProgress {
  bytesTransferred: number;
  totalBytes: number;
  progress: number;
}

// ============= UPLOAD IMAGE =============
export const uploadImage = async (
  uri: string,
  folder: string = 'images',
  onProgress?: (progress: UploadProgress) => void
): Promise<string> => {
  try {
    // Lire le fichier
    const response = await fetch(uri);
    const blob = await response.blob();

    // Créer un nom unique
    const filename = `${folder}/${Date.now()}_${Math.random().toString(36).substring(7)}.jpg`;
    const storageRef = ref(storage, filename);

    // Upload avec suivi de progression
    const uploadTask = uploadBytesResumable(storageRef, blob);

    return new Promise((resolve, reject) => {
      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const progress = {
            bytesTransferred: snapshot.bytesTransferred,
            totalBytes: snapshot.totalBytes,
            progress: (snapshot.bytesTransferred / snapshot.totalBytes) * 100,
          };
          onProgress?.(progress);
        },
        (error) => {
          console.error('❌ Erreur upload image:', error);
          reject(error);
        },
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          console.log('✅ Image uploadée:', downloadURL);
          resolve(downloadURL);
        }
      );
    });
  } catch (error) {
    console.error('❌ Erreur upload image:', error);
    throw error;
  }
};

// ============= UPLOAD VIDEO =============
export const uploadVideo = async (
  uri: string,
  onProgress?: (progress: UploadProgress) => void
): Promise<string> => {
  try {
    // Lire le fichier vidéo
    const response = await fetch(uri);
    const blob = await response.blob();

    // Créer un nom unique
    const filename = `videos/${Date.now()}_${Math.random().toString(36).substring(7)}.mp4`;
    const storageRef = ref(storage, filename);

    // Upload avec suivi de progression
    const uploadTask = uploadBytesResumable(storageRef, blob);

    return new Promise((resolve, reject) => {
      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const progress = {
            bytesTransferred: snapshot.bytesTransferred,
            totalBytes: snapshot.totalBytes,
            progress: (snapshot.bytesTransferred / snapshot.totalBytes) * 100,
          };
          onProgress?.(progress);
          console.log(`📤 Upload: ${progress.progress.toFixed(0)}%`);
        },
        (error) => {
          console.error('❌ Erreur upload vidéo:', error);
          reject(error);
        },
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          console.log('✅ Vidéo uploadée:', downloadURL);
          resolve(downloadURL);
        }
      );
    });
  } catch (error) {
    console.error('❌ Erreur upload vidéo:', error);
    throw error;
  }
};

// ============= SUPPRIMER UN FICHIER =============
export const deleteFile = async (fileUrl: string): Promise<void> => {
  try {
    const fileRef = ref(storage, fileUrl);
    await deleteObject(fileRef);
    console.log('✅ Fichier supprimé');
  } catch (error) {
    console.error('❌ Erreur suppression fichier:', error);
    throw error;
  }
};

// ============= GÉNÉRER THUMBNAIL DEPUIS VIDÉO =============
export const generateThumbnail = async (videoUri: string): Promise<string> => {
  // Pour l'instant, on utilise une image par défaut
  // TODO: Implémenter l'extraction de frame avec expo-video-thumbnails
  return 'https://picsum.photos/seed/video/400/300';
};

// ============= COMPRESSER IMAGE =============
export const compressImage = async (uri: string, quality: number = 0.7): Promise<string> => {
  try {
    // Utiliser expo-image-manipulator pour compression
    // Pour simplifier, on retourne l'URI original
    // TODO: Implémenter la compression avec expo-image-manipulator
    return uri;
  } catch (error) {
    console.error('❌ Erreur compression:', error);
    return uri;
  }
};

// ============= VALIDER TAILLE FICHIER =============
export const validateFileSize = async (
  uri: string,
  maxSizeMB: number
): Promise<boolean> => {
  try {
    const fileInfo = await FileSystem.getInfoAsync(uri);
    if (fileInfo.exists && fileInfo.size) {
      const sizeMB = fileInfo.size / (1024 * 1024);
      return sizeMB <= maxSizeMB;
    }
    return false;
  } catch (error) {
    console.error('❌ Erreur validation taille:', error);
    return false;
  }
};