export interface Vibe {
  id: string;
  matchId: string;
  flaggedMessage: string;
  category: string; // e.g., "too intense", "inappropriate", "off-topic"
  createdAt: Date;
}
