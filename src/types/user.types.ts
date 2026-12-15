export interface User {
  id: string;
  name: string;
  bio: string;
  avatarUrl?: string;
  isPremium: boolean;
  dateOfBirth?: string | null;
  gender?: string | null;
  genderPreference?: string | null;
  intent?: 'serious' | 'casual' | 'friends' | 'unsure' | string | null;
  city?: string | null;
  isVerified?: boolean;
  civilityScore?: number;
  createdAt?: string;
}
