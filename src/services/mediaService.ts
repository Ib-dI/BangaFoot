import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  increment,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { MediaContent, ContentType } from '../types/database';

const MEDIA_COLLECTION = 'media_content';

// ============= CRÉER UN CONTENU =============
export const createMediaContent = async (
  contentData: Omit<MediaContent, 'id' | 'views' | 'likes' | 'shares' | 'likedBy' | 'reported' | 'reportCount' | 'createdAt' | 'updatedAt'>
): Promise<string> => {
  try {
    const now = Timestamp.now();
    const docRef = await addDoc(collection(db, MEDIA_COLLECTION), {
      ...contentData,
      views: 0,
      likes: 0,
      shares: 0,
      likedBy: [],
      reported: false,
      reportCount: 0,
      createdAt: now,
      updatedAt: now,
    });

    console.log('✅ Contenu créé:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('❌ Erreur création contenu:', error);
    throw error;
  }
};

// ============= RÉCUPÉRER UN CONTENU =============
export const getMediaContent = async (contentId: string): Promise<MediaContent | null> => {
  try {
    const docRef = doc(db, MEDIA_COLLECTION, contentId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as MediaContent;
    }
    return null;
  } catch (error) {
    console.error('❌ Erreur récupération contenu:', error);
    throw error;
  }
};

// ============= LISTER LES CONTENUS =============
export const getMediaContents = async (filters?: {
  type?: ContentType;
  matchId?: string;
  teamId?: string;
  uploadedBy?: string;
  validated?: boolean;
  limit?: number;
}): Promise<MediaContent[]> => {
  try {
    let q = query(collection(db, MEDIA_COLLECTION));

    if (filters?.type) {
      q = query(q, where('type', '==', filters.type));
    }

    if (filters?.matchId) {
      q = query(q, where('matchId', '==', filters.matchId));
    }

    if (filters?.teamId) {
      q = query(q, where('teamId', '==', filters.teamId));
    }

    if (filters?.uploadedBy) {
      q = query(q, where('uploadedBy', '==', filters.uploadedBy));
    }

    if (filters?.validated !== undefined) {
      q = query(q, where('validated', '==', filters.validated));
    }

    q = query(q, orderBy('createdAt', 'desc'));

    if (filters?.limit) {
      q = query(q, limit(filters.limit));
    }

    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as MediaContent[];
  } catch (error) {
    console.error('❌ Erreur liste contenus:', error);
    throw error;
  }
};

// ============= INCRÉMENTER LES VUES =============
export const incrementViews = async (contentId: string): Promise<void> => {
  try {
    const docRef = doc(db, MEDIA_COLLECTION, contentId);
    await updateDoc(docRef, {
      views: increment(1),
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('❌ Erreur incrémentation vues:', error);
    throw error;
  }
};

// ============= LIKER UN CONTENU =============
export const likeContent = async (contentId: string, userId: string): Promise<void> => {
  try {
    const contentDoc = await getMediaContent(contentId);
    
    if (!contentDoc) throw new Error('Contenu introuvable');

    const isLiked = contentDoc.likedBy.includes(userId);
    const docRef = doc(db, MEDIA_COLLECTION, contentId);

    if (isLiked) {
      // Unliker
      await updateDoc(docRef, {
        likes: increment(-1),
        likedBy: contentDoc.likedBy.filter((id) => id !== userId),
        updatedAt: Timestamp.now(),
      });
    } else {
      // Liker
      await updateDoc(docRef, {
        likes: increment(1),
        likedBy: [...contentDoc.likedBy, userId],
        updatedAt: Timestamp.now(),
      });
    }
  } catch (error) {
    console.error('❌ Erreur like contenu:', error);
    throw error;
  }
};

// ============= PARTAGER UN CONTENU =============
export const incrementShares = async (contentId: string): Promise<void> => {
  try {
    const docRef = doc(db, MEDIA_COLLECTION, contentId);
    await updateDoc(docRef, {
      shares: increment(1),
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('❌ Erreur incrémentation partages:', error);
    throw error;
  }
};

// ============= SUPPRIMER UN CONTENU =============
export const deleteMediaContent = async (contentId: string): Promise<void> => {
  try {
    const docRef = doc(db, MEDIA_COLLECTION, contentId);
    await deleteDoc(docRef);

    console.log('✅ Contenu supprimé:', contentId);
  } catch (error) {
    console.error('❌ Erreur suppression contenu:', error);
    throw error;
  }
};

// ============= TOP CONTENUS =============
export const getTopContent = async (
  type?: ContentType,
  limitCount: number = 10
): Promise<MediaContent[]> => {
  try {
    let q = query(collection(db, MEDIA_COLLECTION));

    if (type) {
      q = query(q, where('type', '==', type));
    }

    q = query(
      q,
      where('validated', '==', true),
      orderBy('likes', 'desc'),
      limit(limitCount)
    );

    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as MediaContent[];
  } catch (error) {
    console.error('❌ Erreur top contenus:', error);
    throw error;
  }
};