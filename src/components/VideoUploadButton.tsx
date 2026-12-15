import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, TextInput,
  Modal, ActivityIndicator, StyleSheet, Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { uploadVideo } from '../api/upload.api';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { typography } from '../theme/typography';

interface VideoUploadButtonProps {
  label?: string;
  onUploaded?: () => void;
  style?: object;
}

export function VideoUploadButton({ label = '+ Add Video', onUploaded, style }: VideoUploadButtonProps) {
  const [caption, setCaption] = useState('');
  const [pickedUri, setPickedUri] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const pickVideo = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Please allow access to your media library.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['videos'],
      videoMaxDuration: 60,
      allowsEditing: false,
    });
    if (!result.canceled && result.assets[0]) {
      setPickedUri(result.assets[0].uri);
    }
  };

  const handleUpload = async () => {
    if (!pickedUri) return;
    setUploading(true);
    try {
      await uploadVideo(pickedUri, caption.trim());
      setPickedUri(null);
      setCaption('');
      onUploaded?.();
    } catch (e) {
      Alert.alert('Upload failed', 'Could not upload video. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <TouchableOpacity style={[styles.btn, style]} onPress={pickVideo} activeOpacity={0.85}>
        <Text style={styles.btnText}>{label}</Text>
      </TouchableOpacity>

      {/* Caption modal shown after picking */}
      <Modal visible={!!pickedUri} transparent animationType="fade">
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <Text style={styles.title}>Add a caption</Text>
            <Text style={styles.sub}>This will show on your video in the feed.</Text>
            <TextInput
              style={styles.input}
              value={caption}
              onChangeText={setCaption}
              placeholder="What's this video about? 🎬"
              placeholderTextColor={colors.textSecondary}
              multiline
              maxLength={120}
              autoFocus
            />
            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => { setPickedUri(null); setCaption(''); }}
                disabled={uploading}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.uploadBtn, uploading && styles.uploading]}
                onPress={handleUpload}
                disabled={uploading}
                activeOpacity={0.85}
              >
                {uploading
                  ? <ActivityIndicator color={colors.white} size="small" />
                  : <Text style={styles.uploadText}>Upload ↑</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  btn: {
    backgroundColor: colors.primary, borderRadius: radius.pill,
    paddingHorizontal: spacing.lg, paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  btnText: { ...typography.label, color: colors.white, fontWeight: '700' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: spacing.xl },
  sheet: { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.xl, width: '100%' },
  title: { ...typography.h3, color: colors.textPrimary, marginBottom: spacing.xs },
  sub: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.lg },
  input: {
    borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.md,
    padding: spacing.md, ...typography.body, color: colors.textPrimary,
    minHeight: 80, textAlignVertical: 'top', marginBottom: spacing.lg,
  },
  actions: { flexDirection: 'row', gap: spacing.sm },
  cancelBtn: {
    flex: 1, paddingVertical: spacing.md, borderRadius: radius.pill,
    borderWidth: 1.5, borderColor: colors.border, alignItems: 'center',
  },
  cancelText: { ...typography.label, color: colors.textSecondary },
  uploadBtn: {
    flex: 2, paddingVertical: spacing.md, borderRadius: radius.pill,
    backgroundColor: colors.primary, alignItems: 'center',
  },
  uploading: { opacity: 0.7 },
  uploadText: { ...typography.label, color: colors.white, fontWeight: '700' },
});
