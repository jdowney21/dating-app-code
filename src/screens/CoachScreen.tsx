import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { askCoach, getCurrentUser, getVibes, CurrentUser } from '../api/api';

export default function CoachScreen() {
  const [userInput, setUserInput] = useState('');
  const [coachResponse, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [vibeHistory, setVibeHistory] = useState<string[]>([]);

  // Fetch user role and, for premium users, their vibe-check history
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const me = await getCurrentUser();
        setUser(me);
        if (me.isPremium) {
          const vibes = await getVibes(me.id);
          setVibeHistory(vibes.map((v) => v.message));
        }
      } catch (error) {
        console.error('Error fetching user or vibe data:', error);
      }
    };

    fetchUserData();
  }, []);

  const handleAskCoach = async () => {
    if (!userInput.trim()) return;

    setLoading(true);
    setResponse('');

    try {
      const premium = user?.isPremium ?? false;
      const { advice } = await askCoach(userInput, premium, premium ? vibeHistory : undefined);
      setResponse(advice || 'No helpful advice was generated.');
    } catch (err) {
      console.error('AI Coach error:', err);
      setResponse('Error contacting AI coach.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>AI Dating Coach</Text>
      <TextInput
        style={styles.input}
        placeholder="Ask for advice or reflect on a chat..."
        value={userInput}
        onChangeText={setUserInput}
        multiline
      />
      <Button title="Ask Coach" onPress={handleAskCoach} />
      {loading && <ActivityIndicator size="large" color="#007bff" style={{ marginTop: 20 }} />}
      {coachResponse ? (
        <View style={styles.responseBox}>
          <Text style={styles.response}>{coachResponse}</Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    flexGrow: 1,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 6,
    marginBottom: 15,
    minHeight: 80,
  },
  responseBox: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#f1f1f1',
    borderRadius: 8,
  },
  response: {
    fontSize: 16,
  },
});
