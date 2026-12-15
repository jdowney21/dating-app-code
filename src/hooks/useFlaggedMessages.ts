import { useState, useEffect, useCallback } from 'react';
import { FlaggedMessage } from '../types/message.types';
import { getFlaggedMessages, flagMessage, unflagMessage } from '../api/messages.api';

export function useFlaggedMessages() {
  const [flagged, setFlagged] = useState<FlaggedMessage[]>([]);

  useEffect(() => {
    getFlaggedMessages().then(setFlagged).catch(() => {});
  }, []);

  const flag = useCallback(async (
    messageId: string,
    messageText: string,
    matchName: string,
    actorId?: string,
    category?: string,
    matchId?: string,
  ) => {
    const created = await flagMessage({ messageId, messageText, matchName, actorId, category, matchId });
    setFlagged((prev) => [...prev, created]);
    return created;
  }, []);

  const unflag = useCallback(async (id: string) => {
    await unflagMessage(id);
    setFlagged((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const isFlagged = useCallback(
    (messageId: string) => flagged.some((f) => f.messageId === messageId),
    [flagged],
  );

  const getFlagForMessage = useCallback(
    (messageId: string) => flagged.find((f) => f.messageId === messageId),
    [flagged],
  );

  return { flagged, flag, unflag, isFlagged, getFlagForMessage };
}
