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

const API_URL = process.env.EXPO_PUBLIC_API_URL;
const OPENAI_API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY;

export default function CoachScreen() {
  const [userInput, setUserInput] = useState('');
  const [coachResponse, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [isPremiumUser, setIsPremiumUser] = useState(false);
  const [vibeData, setVibeData] = useState([]);

  // Fetch user role and vibe data
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const res = await fetch(`${API_URL}/users/me`);
        const data = await res.json();
        setIsPremiumUser(data.isPremium || false);

        if (data.isPremium) {
          const vibeRes = await fetch(`${API_URL}/vibe`);
          const vibeJson = await vibeRes.json();
          setVibeData(vibeJson);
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

    const systemPrompt = isPremiumUser
      ? `You are an AI dating coach. Use this vibe check data: ${JSON.stringify(
          vibeData
        )}. Give constructive feedback and suggest how to improve based on past interactions.`
      : `You are a friendly dating coach. Offer advice based on this one message only. Do not refer to vibe check history.`;

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userInput },
    ];

    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages,
        }),
      });

      const json = await res.json();
      const aiReply = json.choices?.[0]?.message?.content;
      setResponse(aiReply || 'No helpful advice was generated.');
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
