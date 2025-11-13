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
  Timestamp,
  QueryConstraint
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Team, DivisionId } from '../types/database';

const TEAMS_COLLECTION = 'teams';

// ============= CRÉER UNE ÉQUIPE =============
export const createTeam = async (teamData: Omit<Team, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
  try {
    const now = Timestamp.now();
    const docRef = await addDoc(collection(db, TEAMS_COLLECTION), {
      ...teamData,
      createdAt: now,
      updatedAt: now,
    });
    
    console.log('✅ Équipe créée:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('❌ Erreur création équipe:', error);
    throw error;
  }
};

// ============= RÉCUPÉRER UNE ÉQUIPE =============
export const getTeam = async (teamId: string): Promise<Team | null> => {
  try {
    const docRef = doc(db, TEAMS_COLLECTION, teamId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Team;
    }
    return null;
  } catch (error) {
    console.error('❌ Erreur récupération équipe:', error);
    throw error;
  }
};

// ============= LISTER LES ÉQUIPES =============
export const getTeams = async (divisionId?: DivisionId): Promise<Team[]> => {
  try {
    const constraints: QueryConstraint[] = [orderBy('name', 'asc')];
    
    if (divisionId) {
      constraints.unshift(where('division', '==', divisionId));
    }
    
    const q = query(collection(db, TEAMS_COLLECTION), ...constraints);
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Team));
  } catch (error) {
    console.error('❌ Erreur liste équipes:', error);
    throw error;
  }
};

// ============= METTRE À JOUR UNE ÉQUIPE =============
export const updateTeam = async (teamId: string, updates: Partial<Team>): Promise<void> => {
  try {
    const docRef = doc(db, TEAMS_COLLECTION, teamId);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: Timestamp.now(),
    });
    
    console.log('✅ Équipe mise à jour:', teamId);
  } catch (error) {
    console.error('❌ Erreur mise à jour équipe:', error);
    throw error;
  }
};

// ============= SUPPRIMER UNE ÉQUIPE =============
export const deleteTeam = async (teamId: string): Promise<void> => {
  try {
    const docRef = doc(db, TEAMS_COLLECTION, teamId);
    await deleteDoc(docRef);
    
    console.log('✅ Équipe supprimée:', teamId);
  } catch (error) {
    console.error('❌ Erreur suppression équipe:', error);
    throw error;
  }
};

// ============= RECHERCHER DES ÉQUIPES =============
export const searchTeams = async (searchTerm: string): Promise<Team[]> => {
  try {
    // Note: Firestore ne supporte pas la recherche full-text native
    // On fait une recherche côté client après avoir récupéré toutes les équipes
    const allTeams = await getTeams();
    
    const lowerSearch = searchTerm.toLowerCase();
    return allTeams.filter(team => 
      team.name.toLowerCase().includes(lowerSearch) ||
      team.shortName?.toLowerCase().includes(lowerSearch) ||
      team.city?.toLowerCase().includes(lowerSearch)
    );
  } catch (error) {
    console.error('❌ Erreur recherche équipes:', error);
    throw error;
  }
};