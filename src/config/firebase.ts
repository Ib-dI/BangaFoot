import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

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

// Exporter les services
// Note: Firebase Auth utilise automatiquement AsyncStorage si disponible
// Le warning dans la console peut être ignoré si AsyncStorage est installé
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;