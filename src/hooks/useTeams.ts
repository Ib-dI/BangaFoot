import { useState, useEffect } from 'react';
import { Team, DivisionId } from '../types/database';
import { getTeams } from '../services/teamService';

export const useTeams = (divisionId?: DivisionId) => {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTeams();
  }, [divisionId]);

  const fetchTeams = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getTeams(divisionId);
      setTeams(data);
    } catch (err: any) {
      setError(err.message);
      console.error('Erreur chargement équipes:', err);
    } finally {
      setLoading(false);
    }
  };

  const refresh = () => {
    fetchTeams();
  };

  return { teams, loading, error, refresh };
};