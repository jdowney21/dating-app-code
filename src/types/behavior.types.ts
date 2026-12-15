export interface BehaviorPattern {
  type: string;
  count: number;
  message: string;
}

export interface BehaviorAlert {
  hasAlert: boolean;
  patterns: BehaviorPattern[];
}
