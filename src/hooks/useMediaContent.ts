import { useState, useEffect } from 'react';
import { MediaContent, ContentType } from '../types/database';
import { getMediaContents, getTopContent } from '../services/mediaService';

export const useMediaContent = (filters?: {
  type?: ContentType;
  matchId?: string;
  limit?: number;
}) => {
  const [content, setContent] = useState<MediaContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchContent();
  }, [filters?.type, filters?.matchId]);

  const fetchContent = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getMediaContents(filters);
      setContent(data);
    } catch (err: any) {
      setError(err.message);
      console.error('Erreur chargement contenu:', err);
    } finally {
      setLoading(false);
    }
  };

  const refresh = () => {
    fetchContent();
  };

  return { content, loading, error, refresh };
};

export const useTopContent = (type?: ContentType, limit: number = 10) => {
  const [content, setContent] = useState<MediaContent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTopContent();
  }, [type, limit]);

  const fetchTopContent = async () => {
    try {
      setLoading(true);
      const data = await getTopContent(type, limit);
      setContent(data);
    } catch (err) {
      console.error('Erreur top contenu:', err);
    } finally {
      setLoading(false);
    }
  };

  return { content, loading, refresh: fetchTopContent };
};