import { Timestamp } from 'firebase/firestore';

// ============= DIVISIONS =============
export type DivisionId = 
  | 'R1' 
  | 'R2' 
  | 'R3_NORD' 
  | 'R3_SUD' 
  | 'R4_A' 
  | 'R4_B' 
  | 'R4_C' 
  | 'R4_D';

export interface Division {
  id: DivisionId;
  name: string;
  shortName: string;
  season: string; // "2024-2025"
  order: number; // Pour le tri
}

// ============= ÉQUIPES =============
export interface Team {
  id: string;
  name: string;
  shortName: string; // Ex: "JSK" pour "Jeunesse Sportive de Kawéni"
  logo?: string; // URL Firebase Storage
  division: DivisionId;
  stadium?: string;
  city?: string;
  founded?: number;
  colors?: {
    primary: string;
    secondary: string;
  };
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// ============= MATCHS =============
export type MatchStatus = 'scheduled' | 'live' | 'finished' | 'postponed' | 'cancelled';

export interface Match {
  id: string;
  division: DivisionId;
  season: string; // "2024-2025"
  journee: number; // Numéro de la journée
  
  // Équipes
  homeTeamId: string;
  awayTeamId: string;
  
  // Date & Lieu
  date: Timestamp;
  time: string; // "15:00"
  stadium?: string;
  
  // Score
  status: MatchStatus;
  homeScore: number;
  awayScore: number;
  
  // Statistiques (optionnel)
  stats?: {
    possession?: { home: number; away: number };
    shots?: { home: number; away: number };
    shotsOnTarget?: { home: number; away: number };
    corners?: { home: number; away: number };
    fouls?: { home: number; away: number };
    yellowCards?: { home: number; away: number };
    redCards?: { home: number; away: number };
  };
  
  // Métadonnées
  createdBy: string; // User ID
  validatedBy?: string; // Admin qui a validé
  validated: boolean;
  
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// ============= BUTS =============
export type GoalType = 'goal' | 'penalty' | 'own_goal' | 'free_kick';

export interface Goal {
  id: string;
  matchId: string;
  teamId: string;
  
  // Buteur
  playerName: string;
  assistBy?: string;
  
  // Détails
  minute: number;
  type: GoalType;
  
  // Vidéo
  videoUrl?: string;
  thumbnailUrl?: string;
  videoDuration?: number;
  
  // Engagement
  likes: number;
  views: number;
  
  // Modération
  contributorId: string;
  validated: boolean;
  validatedBy?: string;
  
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// ============= CLASSEMENTS =============
export interface Standing {
  id: string; // teamId
  division: DivisionId;
  season: string;
  
  teamId: string;
  teamName: string;
  teamLogo?: string;
  
  // Statistiques
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  
  // Position
  position: number;
  previousPosition: number;
  
  // Forme (5 derniers matchs)
  form: Array<'W' | 'D' | 'L'>; // Win, Draw, Loss
  
  updatedAt: Timestamp;
}

// ============= UTILISATEURS =============
export type UserRole = 'admin' | 'contributor' | 'user';

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  avatar?: string;
  
  // Rôle & Permissions
  role: UserRole;
  verified: boolean; // Contributeur vérifié
  
  // Préférences
  favoriteTeam?: string; // Team ID
  favoriteDivision?: DivisionId;
  
  // Statistiques
  reputation: number;
  totalContributions: number;
  goalsUploaded: number;
  scoresSubmitted: number;
  correctScores: number;
  
  // Badges
  badges: string[]; // ["early_adopter", "top_contributor", etc.]
  
  // Dates
  createdAt: Timestamp;
  lastLoginAt: Timestamp;
}

// ============= COMMENTAIRES =============
export interface Comment {
  id: string;
  
  // Cible du commentaire
  targetType: 'match' | 'goal' | 'video';
  targetId: string;
  
  // Contenu
  userId: string;
  userName: string;
  userAvatar?: string;
  text: string;
  
  // Réponses
  parentId?: string; // Pour les réponses
  repliesCount: number;
  
  // Engagement
  likes: number;
  likedBy: string[]; // User IDs
  
  // Modération
  reported: boolean;
  reportCount: number;
  hidden: boolean;
  
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// ============= VIDÉOS (HIGHLIGHTS) =============
export interface Video {
  id: string;
  
  // Type
  type: 'goal' | 'highlight' | 'full_match';
  
  // Référence
  matchId: string;
  goalId?: string; // Si c'est une vidéo de but
  
  // Contenu
  title: string;
  description?: string;
  videoUrl: string;
  thumbnailUrl: string;
  duration: number; // En secondes
  
  // Qualité
  qualities: Array<{
    label: string; // "1080p", "720p", "480p"
    url: string;
    size: number; // En bytes
  }>;
  
  // Engagement
  views: number;
  likes: number;
  shares: number;
  
  // Contributeur
  uploadedBy: string;
  validated: boolean;
  validatedBy?: string;
  
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// ============= NOTIFICATIONS =============
export type NotificationType = 
  | 'goal' 
  | 'match_start' 
  | 'match_end' 
  | 'result' 
  | 'comment_reply' 
  | 'like'
  | 'badge_earned';

export interface Notification {
  id: string;
  userId: string;
  
  type: NotificationType;
  title: string;
  message: string;
  
  // Données
  data?: {
    matchId?: string;
    teamId?: string;
    goalId?: string;
    commentId?: string;
  };
  
  // État
  read: boolean;
  
  createdAt: Timestamp;
}

// ============= SOUMISSIONS DE SCORES =============
export interface ScoreSubmission {
  id: string;
  matchId: string;
  
  // Score soumis
  homeScore: number;
  awayScore: number;
  
  // Soumis par
  submittedBy: string;
  submitterName: string;
  
  // Validation
  status: 'pending' | 'validated' | 'rejected';
  validatedBy?: string;
  
  // Votes communautaires
  upvotes: number;
  downvotes: number;
  voters: string[]; // User IDs
  
  createdAt: Timestamp;
  validatedAt?: Timestamp;
}
// ============= CONTENU MÉDIA =============
export type ContentType = 'video' | 'image' | 'article';

export interface MediaContent {
  id: string;
  type: ContentType;
  title: string;
  description?: string;
  
  // Médias
  mediaUrl: string; // URL Firebase Storage (vidéo ou image)
  thumbnailUrl: string;
  duration?: number; // Pour vidéos (en secondes)
  
  // Référence
  matchId?: string;
  teamId?: string;
  goalId?: string;
  
  // Engagement
  views: number;
  likes: number;
  likedBy: string[]; // User IDs
  shares: number;
  
  // Contributeur
  uploadedBy: string;
  uploaderName: string;
  uploaderAvatar?: string;
  
  // Modération
  validated: boolean;
  validatedBy?: string;
  reported: boolean;
  reportCount: number;
  
  // Métadonnées
  tags: string[]; // ["but", "R1", "JSK", etc.]
  division?: DivisionId;
  
  createdAt: Timestamp;
  updatedAt: Timestamp;
}