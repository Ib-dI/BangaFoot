import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from 'firebase/app';
import { initializeAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// getReactNativePersistence exists at runtime but is not in TypeScript definitions
const { getReactNativePersistence } = require('firebase/auth');

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDcDevDJPbrfkGJCaewgi7eGtov3EbfmyM",
  authDomain: "bangafoot-976.firebaseapp.com",
  projectId: "bangafoot-976",
  storageBucket: "bangafoot-976.firebasestorage.app",
  messagingSenderId: "975900476937",
  appId: "1:975900476937:web:a2933939f6ba54b6be5ad8"
};

// Initialiser Firebase
const app = initializeApp(firebaseConfig);

// Initialiser Firebase Auth avec AsyncStorage pour la persistance
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});

// Exporter les services
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;