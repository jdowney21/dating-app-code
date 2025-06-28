
import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { getMatches } from '../api/api';

export default function HomeScreen() {
  const [matches, setMatches] = useState<any[]>([]);

  useEffect(() => {
    getMatches()
      .then(setMatches)
      .catch((err) => console.error('Failed to fetch matches', err));
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Your Matches</Text>

      {matches.map((match, index) => (
        <View key={index} style={styles.matchCard}>
          <Text style={styles.matchName}>{match.name || 'Unknown'}</Text>
          <Text style={styles.matchBio}>{match.bio || 'No bio'}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  matchCard: {
    backgroundColor: '#f2f2f2',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
  },
  matchName: { fontSize: 18, fontWeight: '600' },
  matchBio: { fontSize: 14, color: '#666', marginTop: 4 },
});
