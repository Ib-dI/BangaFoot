import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  QueryConstraint,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { DivisionId, Match, MatchStatus } from '../types/database';

const MATCHES_COLLECTION = 'matches';

// ============= CRÉER UN MATCH =============
export const createMatch = async (
  matchData: Omit<Match, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> => {
  try {
    const now = Timestamp.now();
    const docRef = await addDoc(collection(db, MATCHES_COLLECTION), {
      ...matchData,
      createdAt: now,
      updatedAt: now,
    });

    console.log('✅ Match créé:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('❌ Erreur création match:', error);
    throw error;
  }
};

// ============= RÉCUPÉRER UN MATCH =============
export const getMatch = async (matchId: string): Promise<Match | null> => {
  try {
    const docRef = doc(db, MATCHES_COLLECTION, matchId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Match;
    }
    return null;
  } catch (error) {
    console.error('❌ Erreur récupération match:', error);
    throw error;
  }
};

// ============= LISTER LES MATCHS =============
export const getMatches = async (filters?: {
  division?: DivisionId;
  status?: MatchStatus;
  date?: Date;
  teamId?: string;
  limit?: number;
}): Promise<Match[]> => {
  try {
    const constraints: QueryConstraint[] = [];

    if (filters?.division) {
      constraints.push(where('division', '==', filters.division));

    }

    if (filters?.status) {
      constraints.push(where('status', '==', filters.status));
    }

    

    // Filtrer les matchs passés de plus de 7 jours (garder les récents)
    // Par défaut, on récupère tous les matchs (passés récents et futurs)
    // Note: L'ordre des contraintes doit correspondre aux index Firestore
    // - Avec division: division (==) puis date (>=) puis orderBy(date) -> index: division + date
    // - Sans division: date (>=) puis orderBy(date) -> index simple sur date
    
    // TEMPORAIRE: Pour diagnostiquer, on peut désactiver le filtre de date
    // Mettre à false pour voir tous les matchs (utile pour vérifier si les données existent)
    const ENABLE_DATE_FILTER = true
    
    if (!filters?.date && ENABLE_DATE_FILTER) {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      sevenDaysAgo.setHours(0, 0, 0, 0);
      const sevenDaysAgoTimestamp = Timestamp.fromDate(sevenDaysAgo);
    
      constraints.push(where('date', '>=', sevenDaysAgoTimestamp));
    } else if (!filters?.date && !ENABLE_DATE_FILTER) {

    }

    // Trier par date (les plus proches en premier)
    constraints.push(orderBy('date', 'asc'));

    if (filters?.limit) {
      constraints.push(limit(filters.limit));
    }

    const q = query(collection(db, MATCHES_COLLECTION), ...constraints);
    const querySnapshot = await getDocs(q);

    const matches = querySnapshot.docs.map((doc) => {
      const data = doc.data();
    
      return {
        id: doc.id,
        ...data,
      };
    }) as Match[];

    
    // Si aucun match trouvé, faire une requête de diagnostic sans filtre de date
    if (matches.length === 0 && !filters?.date) {
    
      try {
        const allMatchesQuery = query(
          collection(db, MATCHES_COLLECTION),
          limit(5)
        );
        const allMatchesSnapshot = await getDocs(allMatchesQuery);
        
        if (allMatchesSnapshot.size > 0) {
          allMatchesSnapshot.docs.forEach((doc) => {
            const data = doc.data();
            const matchDate = data.date?.toDate?.() || data.date;
          
          });
        } else {
          console.warn('⚠️ Aucun match trouvé dans la base de données.');
        }
      } catch (diagnosticError) {
        console.error('❌ Erreur lors du diagnostic:', diagnosticError);
      }
    }
    
    return matches;
  } catch (error: any) {
    
    
    // Si c'est une erreur d'index manquant, donner un message plus clair
    if (error.code === 'failed-precondition') {
      const errorMessage = 'Index Firestore manquant. Veuillez déployer les index avec: firebase deploy --only firestore:indexes';
      console.error('❌', errorMessage);
      throw new Error(errorMessage);
    }
    
    throw error;
  }
};

// ============= MATCHS PAR ÉQUIPE =============
export const getMatchesByTeam = async (teamId: string): Promise<Match[]> => {
  try {
    // Requête 1: Matchs à domicile
    const homeQuery = query(
      collection(db, MATCHES_COLLECTION),
      where('homeTeamId', '==', teamId),
      orderBy('date', 'desc')
    );

    // Requête 2: Matchs à l'extérieur
    const awayQuery = query(
      collection(db, MATCHES_COLLECTION),
      where('awayTeamId', '==', teamId),
      orderBy('date', 'desc')
    );

    const [homeSnapshot, awaySnapshot] = await Promise.all([
      getDocs(homeQuery),
      getDocs(awayQuery),
    ]);

    const homeMatches = homeSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Match[];

    const awayMatches = awaySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Match[];

    // Fusionner et trier par date
    return [...homeMatches, ...awayMatches].sort(
      (a, b) => b.date.seconds - a.date.seconds
    );
  } catch (error) {
    console.error('❌ Erreur matchs par équipe:', error);
    throw error;
  }
};

// ============= MATCHS DU JOUR =============
export const getTodayMatches = async (): Promise<Match[]> => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const q = query(
      collection(db, MATCHES_COLLECTION),
      where('date', '>=', Timestamp.fromDate(today)),
      where('date', '<', Timestamp.fromDate(tomorrow)),
      orderBy('date', 'asc')
    );

    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Match[];
  } catch (error) {
    console.error('❌ Erreur matchs du jour:', error);
    throw error;
  }
};

// ============= PROCHAINS MATCHS =============
export const getUpcomingMatches = async (limitCount: number = 10): Promise<Match[]> => {
  try {
    const now = Timestamp.now();

    const q = query(
      collection(db, MATCHES_COLLECTION),
      where('status', '==', 'scheduled'),
      where('date', '>=', now),
      orderBy('date', 'asc'),
      limit(limitCount)
    );

    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Match[];
  } catch (error) {
    console.error('❌ Erreur prochains matchs:', error);
    throw error;
  }
};

// ============= DERNIERS RÉSULTATS =============
export const getRecentResults = async (limitCount: number = 10): Promise<Match[]> => {
  try {
    const q = query(
      collection(db, MATCHES_COLLECTION),
      where('status', '==', 'finished'),
      orderBy('date', 'desc'),
      limit(limitCount)
    );

    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Match[];
  } catch (error) {
    console.error('❌ Erreur derniers résultats:', error);
    throw error;
  }
};

// ============= METTRE À JOUR UN MATCH =============
export const updateMatch = async (
  matchId: string,
  updates: Partial<Match>
): Promise<void> => {
  try {
    const docRef = doc(db, MATCHES_COLLECTION, matchId);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: Timestamp.now(),
    });

  } catch (error) {
    console.error('❌ Erreur mise à jour match:', error);
    throw error;
  }
};

// ============= METTRE À JOUR LE SCORE =============
export const updateMatchScore = async (
  matchId: string,
  homeScore: number,
  awayScore: number,
  status: MatchStatus = 'finished'
): Promise<void> => {
  try {
    await updateMatch(matchId, {
      homeScore,
      awayScore,
      status,
    });

  } catch (error) {
    console.error('❌ Erreur mise à jour score:', error);
    throw error;
  }
};

// ============= SUPPRIMER UN MATCH =============
export const deleteMatch = async (matchId: string): Promise<void> => {
  try {
    const docRef = doc(db, MATCHES_COLLECTION, matchId);
    await deleteDoc(docRef);

  } catch (error) {
    console.error('❌ Erreur suppression match:', error);
    throw error;
  }
};

// ============= MATCHS LIVE =============
export const getLiveMatches = async (): Promise<Match[]> => {
  try {
    const q = query(
      collection(db, MATCHES_COLLECTION),
      where('status', '==', 'live'),
      orderBy('date', 'desc')
    );

    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Match[];
  } catch (error) {
    console.error('❌ Erreur matchs live:', error);
    throw error;
  }
};