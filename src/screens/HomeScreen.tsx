import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Button } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { getMatches, Match } from '../api/api';

export default function HomeScreen() {
  const [matches, setMatches] = useState<Match[]>([]);
  const navigation = useNavigation<{ navigate: (screen: 'Coach') => void }>();

  useEffect(() => {
    getMatches()
      .then(setMatches)
      .catch((err) => console.error('Error loading matches:', err));
  }, []);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Your Matches</Text>
      {matches.map((match) => (
        <View key={match.id} style={styles.card}>
          <Text style={styles.name}>{match.name}</Text>
          <Text style={styles.bio}>{match.bio}</Text>
        </View>
      ))}

      <View style={styles.buttonContainer}>
        <Button title="Ask AI Coach" onPress={() => navigation.navigate('Coach')} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 10 },
  card: {
    backgroundColor: '#eee',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  name: { fontSize: 18, fontWeight: '600' },
  bio: { fontSize: 14, color: '#555' },
  buttonContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
});
