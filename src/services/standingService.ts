import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Standing, DivisionId, Match } from '../types/database';
import { getTeam } from './teamService';
import { getMatches } from './matchService';

const STANDINGS_COLLECTION = 'standings';

// ============= CALCULER LE CLASSEMENT D'UNE DIVISION =============
export const calculateStandings = async (
  division: DivisionId,
  season: string = '2024-2025'
): Promise<Standing[]> => {
  try {
    console.log(`📊 Calcul du classement ${division} - ${season}...`);

    // Récupérer tous les matchs terminés de la division
    const matches = await getMatches({ division, status: 'finished' });

    if (matches.length === 0) {
      console.log('⚠️ Aucun match terminé pour cette division');
      return [];
    }

    // Récupérer toutes les équipes de cette division
    const teamsRef = collection(db, 'teams');
    const teamsQuery = query(teamsRef, where('division', '==', division));
    const teamsSnapshot = await getDocs(teamsQuery);

    // Initialiser les stats pour chaque équipe
    const standings: Record<string, Standing> = {};

    teamsSnapshot.docs.forEach((doc) => {
      const teamData = doc.data();
      standings[doc.id] = {
        id: doc.id,
        division,
        season,
        teamId: doc.id,
        teamName: teamData.name,
        ...(teamData.logo && { teamLogo: teamData.logo }),
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        goalDifference: 0,
        points: 0,
        position: 0,
        previousPosition: 0,
        form: [],
        updatedAt: Timestamp.now(),
      };
    });

    // Calculer les stats basées sur les matchs
    matches.forEach((match) => {
      const homeTeam = standings[match.homeTeamId];
      const awayTeam = standings[match.awayTeamId];

      if (!homeTeam || !awayTeam) return;

      // Incrémenter matchs joués
      homeTeam.played++;
      awayTeam.played++;

      // Buts
      homeTeam.goalsFor += match.homeScore;
      homeTeam.goalsAgainst += match.awayScore;
      awayTeam.goalsFor += match.awayScore;
      awayTeam.goalsAgainst += match.homeScore;

      // Résultats
      if (match.homeScore > match.awayScore) {
        // Victoire domicile
        homeTeam.won++;
        homeTeam.points += 3;
        awayTeam.lost++;
        
        // Forme (5 derniers matchs)
        homeTeam.form.unshift('W');
        awayTeam.form.unshift('L');
      } else if (match.homeScore < match.awayScore) {
        // Victoire extérieur
        awayTeam.won++;
        awayTeam.points += 3;
        homeTeam.lost++;
        
        homeTeam.form.unshift('L');
        awayTeam.form.unshift('W');
      } else {
        // Match nul
        homeTeam.drawn++;
        homeTeam.points += 1;
        awayTeam.drawn++;
        awayTeam.points += 1;
        
        homeTeam.form.unshift('D');
        awayTeam.form.unshift('D');
      }

      // Limiter la forme aux 5 derniers matchs
      if (homeTeam.form.length > 5) homeTeam.form = homeTeam.form.slice(0, 5);
      if (awayTeam.form.length > 5) awayTeam.form = awayTeam.form.slice(0, 5);
    });

    // Calculer différence de buts
    Object.values(standings).forEach((standing) => {
      standing.goalDifference = standing.goalsFor - standing.goalsAgainst;
    });

    // Trier le classement
    const sortedStandings = Object.values(standings).sort((a, b) => {
      // 1. Points
      if (b.points !== a.points) return b.points - a.points;
      
      // 2. Différence de buts
      if (b.goalDifference !== a.goalDifference)
        return b.goalDifference - a.goalDifference;
      
      // 3. Buts marqués
      if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
      
      // 4. Nom (alphabétique)
      return a.teamName.localeCompare(b.teamName);
    });

    // Attribuer les positions
    sortedStandings.forEach((standing, index) => {
      standing.position = index + 1;
      standing.previousPosition = standing.position; // On mettra à jour plus tard
    });

    console.log(`✅ Classement calculé: ${sortedStandings.length} équipes`);
    return sortedStandings;
  } catch (error) {
    console.error('❌ Erreur calcul classement:', error);
    throw error;
  }
};

// ============= SAUVEGARDER LE CLASSEMENT =============
export const saveStandings = async (standings: Standing[]): Promise<void> => {
  try {
    console.log('💾 Sauvegarde du classement...');

    const promises = standings.map((standing) =>
      setDoc(doc(db, STANDINGS_COLLECTION, standing.id), standing)
    );

    await Promise.all(promises);
    console.log(`✅ ${standings.length} classements sauvegardés`);
  } catch (error) {
    console.error('❌ Erreur sauvegarde classement:', error);
    throw error;
  }
};

// ============= RÉCUPÉRER LE CLASSEMENT =============
export const getStandings = async (
  division: DivisionId,
  season: string = '2024-2025'
): Promise<Standing[]> => {
  try {
    const q = query(
      collection(db, STANDINGS_COLLECTION),
      where('division', '==', division),
      where('season', '==', season),
      orderBy('position', 'asc')
    );

    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((doc) => doc.data() as Standing);
  } catch (error) {
    console.error('❌ Erreur récupération classement:', error);
    throw error;
  }
};

// ============= METTRE À JOUR LE CLASSEMENT APRÈS UN MATCH =============
export const updateStandingsAfterMatch = async (
  match: Match
): Promise<void> => {
  try {
    // Recalculer le classement de la division
    const standings = await calculateStandings(match.division, match.season);
    
    // Sauvegarder
    await saveStandings(standings);
    
    console.log(`✅ Classement ${match.division} mis à jour`);
  } catch (error) {
    console.error('❌ Erreur mise à jour classement:', error);
    throw error;
  }
};

// ============= RECALCULER TOUS LES CLASSEMENTS =============
export const recalculateAllStandings = async (
  season: string = '2024-2025'
): Promise<void> => {
  try {
    console.log('🔄 Recalcul de tous les classements...');

    const divisions: DivisionId[] = [
      'R1',
      'R2',
      'R3_NORD',
      'R3_SUD',
      'R4_A',
      'R4_B',
      'R4_C',
      'R4_D',
    ];

    for (const division of divisions) {
      const standings = await calculateStandings(division, season);
      if (standings.length > 0) {
        await saveStandings(standings);
        console.log(`✅ ${division} mis à jour`);
      }
    }

    console.log('🎉 Tous les classements recalculés !');
  } catch (error) {
    console.error('❌ Erreur recalcul classements:', error);
    throw error;
  }
};

// ============= CLASSEMENT D'UNE ÉQUIPE =============
export const getTeamStanding = async (
  teamId: string,
  season: string = '2024-2025'
): Promise<Standing | null> => {
  try {
    const docRef = doc(db, STANDINGS_COLLECTION, teamId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return docSnap.data() as Standing;
    }
    return null;
  } catch (error) {
    console.error('❌ Erreur récupération standing équipe:', error);
    throw error;
  }
};