import { useState, useEffect } from 'react';
import { Match, DivisionId, MatchStatus } from '../types/database';
import {
  getMatches,
  getTodayMatches,
  getUpcomingMatches,
  getRecentResults,
  getLiveMatches,
} from '../services/matchService';

export const useMatches = (filters?: {
  division?: DivisionId;
  status?: MatchStatus;
  limit?: number;
}) => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMatches();
  }, [filters?.division, filters?.status]);

  const fetchMatches = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getMatches(filters);
      setMatches(data);
    } catch (err: any) {
      setError(err.message);
      console.error('Erreur chargement matchs:', err);
    } finally {
      setLoading(false);
    }
  };

  const refresh = () => {
    fetchMatches();
  };

  return { matches, loading, error, refresh };
};

export const useTodayMatches = () => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTodayMatches();
  }, []);

  const fetchTodayMatches = async () => {
    try {
      setLoading(true);
      const data = await getTodayMatches();
      setMatches(data);
    } catch (err) {
      console.error('Erreur matchs du jour:', err);
    } finally {
      setLoading(false);
    }
  };

  return { matches, loading, refresh: fetchTodayMatches };
};

export const useUpcomingMatches = (limit: number = 10) => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUpcomingMatches();
  }, [limit]);

  const fetchUpcomingMatches = async () => {
    try {
      setLoading(true);
      const data = await getUpcomingMatches(limit);
      setMatches(data);
    } catch (err) {
      console.error('Erreur prochains matchs:', err);
    } finally {
      setLoading(false);
    }
  };

  return { matches, loading, refresh: fetchUpcomingMatches };
};

export const useRecentResults = (limit: number = 10) => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecentResults();
  }, [limit]);

  const fetchRecentResults = async () => {
    try {
      setLoading(true);
      const data = await getRecentResults(limit);
      setMatches(data);
    } catch (err) {
      console.error('Erreur derniers résultats:', err);
    } finally {
      setLoading(false);
    }
  };

  return { matches, loading, refresh: fetchRecentResults };
};

export const useLiveMatches = () => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLiveMatches();
    
    // Refresh toutes les 30 secondes pour les matchs live
    const interval = setInterval(fetchLiveMatches, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const fetchLiveMatches = async () => {
    try {
      setLoading(true);
      const data = await getLiveMatches();
      setMatches(data);
    } catch (err) {
      console.error('Erreur matchs live:', err);
    } finally {
      setLoading(false);
    }
  };

  return { matches, loading, refresh: fetchLiveMatches };
};