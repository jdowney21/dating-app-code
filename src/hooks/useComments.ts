import { useState, useEffect, useCallback } from 'react';
import { Comment } from '../types/comment.types';
import { getComments, createComment } from '../api/comments.api';

export function useComments(videoId: string) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getComments(videoId)
      .then(setComments)
      .finally(() => setLoading(false));
  }, [videoId]);

  const addComment = useCallback(
    async (text: string) => {
      const comment = await createComment({
        videoId,
        userId: '00000000-0000-0000-0000-000000000001',
        text,
      });
      setComments((prev) => [...prev, comment]);
    },
    [videoId],
  );

  return { comments, loading, addComment };
}
