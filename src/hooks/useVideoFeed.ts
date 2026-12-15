import { useState, useEffect, useCallback } from 'react';
import { Video } from '../types/video.types';
import { getFeed } from '../api/videos.api';

export function useVideoFeed() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    getFeed()
      .then(setVideos)
      .catch(() => setError('Failed to load feed'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  return { videos, loading, error, refresh: load };
}
