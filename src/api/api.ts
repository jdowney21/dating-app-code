const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

export async function getMatches() {
  const response = await fetch(`${API_BASE_URL}/matches`);
  if (!response.ok) throw new Error('Failed to fetch matches');
  return response.json();
}
