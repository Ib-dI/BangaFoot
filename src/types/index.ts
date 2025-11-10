// Types de base pour notre app
export interface Team {
  id: string;
  name: string;
  logo?: string;
  division: DivisionId;
  stadium?: string;
  city?: string;
  founded?: number;
}

export interface Match {
  id: string;
  homeTeam: Team;
  awayTeam: Team;
  date: Date;
  time: string;
  stadium?: string;
  division: DivisionId;
  status: MatchStatus;
  homeScore?: number;
  awayScore?: number;
  journee: number;
}

export interface Goal {
  id: string;
  matchId: string;
  teamId: string;
  playerName: string;
  minute: number;
  type: GoalType;
  videoUrl?: string;
  contributorId: string;
  validated: boolean;
  createdAt: Date;
}

export interface User {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  favoriteTeam?: string;
  reputation: number;
  createdAt: Date;
}

export interface Division {
  id: DivisionId;
  name: string;
  shortName: string;
}

export type DivisionId = 'R1' | 'R2' | 'R3_NORD' | 'R3_SUD' | 'R4_A' | 'R4_B' | 'R4_C' | 'R4_D';
export type MatchStatus = 'scheduled' | 'live' | 'finished' | 'postponed';
export type GoalType = 'goal' | 'penalty' | 'own_goal';
export type UserRole = 'admin' | 'contributor' | 'user';

// Types pour la navigation
export type RootStackParamList = {
  Home: undefined;
  Calendar: undefined;
  Standings: { divisionId?: DivisionId };
  Profile: undefined;
  MatchDetail: { matchId: string };
};