import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  TouchableOpacity,
  Image,
  ScrollView,
  StyleSheet,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';

const interestsList = ['Hiking', 'Cooking', 'Gaming', 'Traveling', 'Reading', 'Music'];

export default function ProfileScreen() {
  const [bio, setBio] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [interests, setInterests] = useState<string[]>([]);

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      alert('Permission to access camera roll is required!');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 4],
      quality: 1,
    });

    if (!result.canceled && result.assets.length > 0) {
      setImage(result.assets[0].uri);
    }
  };

  const toggleInterest = (interest: string) => {
    setInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  };

  const saveProfile = () => {
    const profile = { bio, image, interests };
    console.log('Saved profile:', profile);
    alert('Profile saved!');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.label}>Profile Picture</Text>
      <TouchableOpacity onPress={pickImage} style={styles.imageBox}>
        {image ? (
          <Image source={{ uri: image }} style={styles.image} />
        ) : (
          <Text style={styles.imagePlaceholder}>Tap to select image</Text>
        )}
      </TouchableOpacity>

      <Text style={styles.label}>Bio</Text>
      <TextInput
        style={styles.input}
        placeholder="Write a short bio..."
        value={bio}
        onChangeText={setBio}
        multiline
      />

      <Text style={styles.label}>Interests</Text>
      <View style={styles.interestsWrap}>
        {interestsList.map((interest) => (
          <TouchableOpacity
            key={interest}
            onPress={() => toggleInterest(interest)}
            style={[styles.interestButton, interests.includes(interest) && styles.interestSelected]}
          >
            <Text style={{ color: interests.includes(interest) ? '#fff' : '#000' }}>{interest}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Button title="Save Profile" onPress={saveProfile} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  label: { fontWeight: 'bold', fontSize: 16, marginTop: 20 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    marginTop: 10,
    marginBottom: 10,
  },
  imageBox: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#eee',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginVertical: 10,
  },
  image: { width: 150, height: 150, borderRadius: 75 },
  imagePlaceholder: { color: '#888' },
  interestsWrap: { flexDirection: 'row', flexWrap: 'wrap', marginVertical: 10 },
  interestButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#eee',
    margin: 4,
  },
  interestSelected: { backgroundColor: '#007bff' },
});
