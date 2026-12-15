import { useState, useEffect, useCallback } from 'react';
import { Message } from '../types/message.types';
import { getMessages, sendMessage, heartMessage } from '../api/messages.api';

const CURRENT_USER_ID = '00000000-0000-0000-0000-000000000001';

export function useMessages(matchId: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMessages(matchId)
      .then(setMessages)
      .finally(() => setLoading(false));
  }, [matchId]);

  const send = useCallback(async (text: string) => {
    const msg = await sendMessage({ matchId, senderId: CURRENT_USER_ID, text });
    setMessages((prev) => [...prev, msg]);
  }, [matchId]);

  const heart = useCallback(async (id: string) => {
    const updated = await heartMessage(id);
    setMessages((prev) => prev.map((m) => (m.id === id ? updated : m)));
  }, []);

  return { messages, loading, send, heart, currentUserId: CURRENT_USER_ID };
}
