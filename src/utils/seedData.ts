import { createTeam } from '../services/teamService';
import { DivisionId } from '../types/database';

// Quelques vraies équipes de Mayotte (exemples)
const MAYOTTE_TEAMS = [
  // R1
  { 
    name: "Jeunesse Sportive de Kawéni", 
    shortName: "JSK", 
    division: "R1" as DivisionId,
    city: "Mamoudzou",
    stadium: "Stade de Kawéni",
    colors: { primary: "#FF0000", secondary: "#FFFFFF" }
  },
  { 
    name: "AS Jeunes de Dzaoudzi", 
    shortName: "ASJD", 
    division: "R1" as DivisionId,
    city: "Dzaoudzi",
    stadium: "Stade de Petite-Terre",
    colors: { primary: "#0000FF", secondary: "#FFFF00" }
  },
  { 
    name: "US Sada", 
    shortName: "USS", 
    division: "R1" as DivisionId,
    city: "Sada",
    stadium: "Stade Municipal de Sada",
    colors: { primary: "#00FF00", secondary: "#000000" }
  },
  { 
    name: "FC M'Tsapéré", 
    shortName: "FCM", 
    division: "R1" as DivisionId,
    city: "M'Tsapéré",
    colors: { primary: "#FFA500", secondary: "#FFFFFF" }
  },
  
  // R2
  { 
    name: "AS Chirongui", 
    shortName: "ASC", 
    division: "R2" as DivisionId,
    city: "Chirongui",
    colors: { primary: "#800080", secondary: "#FFFF00" }
  },
  { 
    name: "Espoir de Dembéni", 
    shortName: "ED", 
    division: "R2" as DivisionId,
    city: "Dembéni",
    colors: { primary: "#FF1493", secondary: "#FFFFFF" }
  },
  
  // R3 Nord
  { 
    name: "FC Koungou", 
    shortName: "FCK", 
    division: "R3_NORD" as DivisionId,
    city: "Koungou",
    colors: { primary: "#4169E1", secondary: "#FFFFFF" }
  },
  { 
    name: "AS Passamaïnty", 
    shortName: "ASP", 
    division: "R3_NORD" as DivisionId,
    city: "Mamoudzou",
    colors: { primary: "#32CD32", secondary: "#000000" }
  },
];

export const seedTeams = async () => {
  try {
    console.log('🌱 Début du seeding des équipes...');
    
    // Vérifier l'authentification
    const { auth } = await import('../config/firebase');
    if (!auth.currentUser) {
      const errorMsg = '❌ Vous devez être connecté pour créer des équipes';
      console.error(errorMsg);
      throw new Error(errorMsg);
    }
    console.log('✅ Utilisateur authentifié:', auth.currentUser.email);
    
    let createdCount = 0;
    let errorCount = 0;
    
    for (const teamData of MAYOTTE_TEAMS) {
      try {
        const teamId = await createTeam(teamData);
        console.log(`✅ Équipe créée: ${teamData.name} (${teamId})`);
        createdCount++;
      } catch (error: any) {
        errorCount++;
        console.error(`❌ Erreur création équipe ${teamData.name}:`, error);
        console.error('   Code:', error.code);
        console.error('   Message:', error.message);
        
        // Si c'est une erreur de permission, arrêter tout
        if (error.code === 'permission-denied') {
          throw new Error(`Permission refusée: Vous devez être admin ou contributeur pour créer des équipes. Votre rôle actuel ne permet pas cette action.`);
        }
      }
    }
    
    if (errorCount > 0 && createdCount === 0) {
      throw new Error(`Aucune équipe créée. ${errorCount} erreur(s) rencontrée(s).`);
    }
    
    console.log(`🎉 Seeding terminé ! ${createdCount} équipe(s) créée(s), ${errorCount} erreur(s)`);
    return createdCount > 0;
  } catch (error: any) {
    console.error('❌ Erreur durant le seeding:', error);
    console.error('   Code:', error.code);
    console.error('   Message:', error.message);
    throw error; // Propager l'erreur pour qu'elle soit affichée dans l'UI
  }
};