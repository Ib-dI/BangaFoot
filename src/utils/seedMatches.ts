import { Timestamp } from 'firebase/firestore';
import { createMatch } from '../services/matchService';
import { getTeams } from '../services/teamService';
import { DivisionId } from '../types/database';

export const seedMatches = async () => {
  try {
    console.log('🌱 Début du seeding des matchs...');

    // Vérifier l'authentification
    const { auth } = await import('../config/firebase');
    if (!auth.currentUser) {
      const errorMsg = '❌ Vous devez être connecté pour créer des matchs';
      console.error(errorMsg);
      throw new Error(errorMsg);
    }
    console.log('✅ Utilisateur authentifié:', auth.currentUser.email);

    // Récupérer toutes les équipes
    const allTeams = await getTeams();
    console.log(`📊 ${allTeams.length} équipe(s) trouvée(s)`);

    if (allTeams.length < 2) {
      const errorMsg = '⚠️ Pas assez d\'équipes. Lance d\'abord le seed des équipes !';
      console.log(errorMsg);
      throw new Error(errorMsg);
    }

    // Grouper par division
    const teamsByDivision = allTeams.reduce((acc, team) => {
      if (!acc[team.division]) {
        acc[team.division] = [];
      }
      acc[team.division].push(team);
      return acc;
    }, {} as Record<DivisionId, typeof allTeams>);

    const now = new Date();
    let matchCount = 0;
    let errorCount = 0;

    // Créer des matchs pour chaque division
    for (const [division, teams] of Object.entries(teamsByDivision)) {
      if (teams.length < 2) {
        console.log(`⚠️ Division ${division}: pas assez d'équipes (${teams.length})`);
        continue;
      }

      console.log(`📅 Création de matchs pour la division ${division} (${teams.length} équipes)...`);

      // Match 1 : Hier (terminé)
      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);
      yesterday.setHours(15, 0, 0, 0);

      try {
        await createMatch({
          division: division as DivisionId,
          season: '2024-2025',
          journee: 1,
          homeTeamId: teams[0].id,
          awayTeamId: teams[1].id,
          date: Timestamp.fromDate(yesterday),
          time: '15:00',
          stadium: teams[0].stadium || 'Stade Municipal',
          status: 'finished',
          homeScore: Math.floor(Math.random() * 4),
          awayScore: Math.floor(Math.random() * 4),
          createdBy: 'seed',
          validated: true,
        });
        matchCount++;
        console.log(`✅ Match créé: ${teams[0].shortName} vs ${teams[1].shortName} (Hier)`);
      } catch (error: any) {
        errorCount++;
        console.error(`❌ Erreur création match ${teams[0].shortName} vs ${teams[1].shortName}:`, error);
        console.error('   Code:', error.code);
        console.error('   Message:', error.message);
        
        // Si c'est une erreur de permission, arrêter tout
        if (error.code === 'permission-denied') {
          throw new Error(`Permission refusée: Vous devez être admin ou contributeur pour créer des matchs. Votre rôle actuel ne permet pas cette action.`);
        }
      }

      // Match 2 : Aujourd'hui (live)
      if (teams.length >= 4) {
        const today = new Date(now);
        today.setHours(16, 0, 0, 0);

        try {
          await createMatch({
            division: division as DivisionId,
            season: '2024-2025',
            journee: 2,
            homeTeamId: teams[2]?.id || teams[0].id,
            awayTeamId: teams[3]?.id || teams[1].id,
            date: Timestamp.fromDate(today),
            time: '16:00',
            stadium: teams[2]?.stadium || 'Stade de Petite-Terre',
            status: 'live',
            homeScore: Math.floor(Math.random() * 3),
            awayScore: Math.floor(Math.random() * 3),
            createdBy: 'seed',
            validated: true,
          });
          matchCount++;
          console.log(`✅ Match créé: ${teams[2]?.shortName} vs ${teams[3]?.shortName} (Live)`);
        } catch (error: any) {
          errorCount++;
          console.error(`❌ Erreur création match live:`, error);
          if (error.code === 'permission-denied') {
            throw new Error(`Permission refusée: Vous devez être admin ou contributeur pour créer des matchs.`);
          }
        }
      }

      // Match 3 : Demain (programmé)
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(17, 0, 0, 0);

      try {
        await createMatch({
          division: division as DivisionId,
          season: '2024-2025',
          journee: 3,
          homeTeamId: teams[1].id,
          awayTeamId: teams[0].id,
          date: Timestamp.fromDate(tomorrow),
          time: '17:00',
          stadium: teams[1].stadium || 'Stade de Kawéni',
          status: 'scheduled',
          homeScore: 0,
          awayScore: 0,
          createdBy: 'seed',
          validated: true,
        });
        matchCount++;
        console.log(`✅ Match créé: ${teams[1].shortName} vs ${teams[0].shortName} (Demain)`);
      } catch (error: any) {
        errorCount++;
        console.error(`❌ Erreur création match demain:`, error);
        if (error.code === 'permission-denied') {
          throw new Error(`Permission refusée: Vous devez être admin ou contributeur pour créer des matchs.`);
        }
      }

      // Match 4 : Dans 3 jours (programmé)
      if (teams.length >= 4) {
        const in3Days = new Date(now);
        in3Days.setDate(in3Days.getDate() + 3);
        in3Days.setHours(15, 30, 0, 0);

        try {
          await createMatch({
            division: division as DivisionId,
            season: '2024-2025',
            journee: 4,
            homeTeamId: teams[3]?.id || teams[1].id,
            awayTeamId: teams[2]?.id || teams[0].id,
            date: Timestamp.fromDate(in3Days),
            time: '15:30',
            stadium: teams[3]?.stadium || 'Stade Municipal',
            status: 'scheduled',
            homeScore: 0,
            awayScore: 0,
            createdBy: 'seed',
            validated: true,
          });
          matchCount++;
          console.log(`✅ Match créé: ${teams[3]?.shortName} vs ${teams[2]?.shortName} (Dans 3 jours)`);
        } catch (error: any) {
          errorCount++;
          console.error(`❌ Erreur création match dans 3 jours:`, error);
          if (error.code === 'permission-denied') {
            throw new Error(`Permission refusée: Vous devez être admin ou contributeur pour créer des matchs.`);
          }
        }
      }

      // Match 5 : Dans 7 jours (programmé)
      const in7Days = new Date(now);
      in7Days.setDate(in7Days.getDate() + 7);
      in7Days.setHours(18, 0, 0, 0);

      try {
        await createMatch({
          division: division as DivisionId,
          season: '2024-2025',
          journee: 5,
          homeTeamId: teams[0].id,
          awayTeamId: teams[teams.length - 1].id,
          date: Timestamp.fromDate(in7Days),
          time: '18:00',
          stadium: teams[0].stadium || 'Stade de Mamoudzou',
          status: 'scheduled',
          homeScore: 0,
          awayScore: 0,
          createdBy: 'seed',
          validated: true,
        });
        matchCount++;
        console.log(`✅ Match créé: ${teams[0].shortName} vs ${teams[teams.length - 1].shortName} (Dans 7 jours)`);
      } catch (error: any) {
        errorCount++;
        console.error(`❌ Erreur création match dans 7 jours:`, error);
        if (error.code === 'permission-denied') {
          throw new Error(`Permission refusée: Vous devez être admin ou contributeur pour créer des matchs.`);
        }
      }
    }

    if (errorCount > 0 && matchCount === 0) {
      throw new Error(`Aucun match créé. ${errorCount} erreur(s) rencontrée(s). Vérifiez vos permissions.`);
    }

    console.log(`🎉 ${matchCount} match(s) créé(s) avec succès, ${errorCount} erreur(s)`);
    return matchCount > 0;
  } catch (error: any) {
    console.error('❌ Erreur durant le seeding des matchs:', error);
    console.error('   Code:', error.code);
    console.error('   Message:', error.message);
    throw error; // Propager l'erreur pour qu'elle soit affichée dans l'UI
  }
};
