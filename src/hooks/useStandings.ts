import { useState, useEffect } from 'react';
import { Standing, DivisionId } from '../types/database';
import { getStandings } from '../services/standingService';

export const useStandings = (division: DivisionId, season: string = '2024-2025') => {
  const [standings, setStandings] = useState<Standing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStandings();
  }, [division, season]);

  const fetchStandings = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getStandings(division, season);
      setStandings(data);
    } catch (err: any) {
      setError(err.message);
      console.error('Erreur chargement classement:', err);
    } finally {
      setLoading(false);
    }
  };

  const refresh = () => {
    fetchStandings();
  };

  return { standings, loading, error, refresh };
};