import React from 'react';
import { View, Text, Switch, StyleSheet, Alert, Platform } from 'react-native';
import { ConsentItem } from '../types/readiness.types';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { typography } from '../theme/typography';

interface ConsentToggleProps {
  item: ConsentItem;
  onChange: (purpose: string, granted: boolean) => void;
}

const WITHDRAW_MESSAGE =
  'Turning this off deletes the information stored for this purpose. This cannot be undone.';

/** Turning consent off asks for confirmation, because it deletes the related data. */
export function confirmWithdraw(onConfirm: () => void) {
  if (Platform.OS === 'web') {
    // Alert buttons are not supported on react-native-web.
    if (typeof window === 'undefined' || window.confirm(WITHDRAW_MESSAGE)) onConfirm();
    return;
  }
  Alert.alert('Turn this off?', WITHDRAW_MESSAGE, [
    { text: 'Keep it on', style: 'cancel' },
    { text: 'Turn off and delete', style: 'destructive', onPress: onConfirm },
  ]);
}

export function ConsentToggle({ item, onChange }: ConsentToggleProps) {
  const handle = (value: boolean) => {
    if (value) onChange(item.purpose, true);
    else confirmWithdraw(() => onChange(item.purpose, false));
  };
  return (
    <View style={[styles.row, !item.available && styles.disabled]}>
      <View style={styles.text}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.description}>{item.description}</Text>
        {!item.available ? <Text style={styles.unavailable}>Not available yet</Text> : null}
      </View>
      <Switch
        testID={`consent-${item.purpose}`}
        accessibilityLabel={item.title}
        value={item.granted}
        disabled={!item.available}
        onValueChange={handle}
        trackColor={{ true: colors.primary, false: colors.border }}
        thumbColor={colors.white}
        {...({ activeThumbColor: colors.white } as object)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
  },
  disabled: { opacity: 0.6 },
  text: { flex: 1 },
  title: { ...typography.label, fontSize: 15, fontWeight: '600', color: colors.textPrimary },
  description: { ...typography.label, color: colors.textSecondary, marginTop: spacing.xs },
  unavailable: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.xs, fontStyle: 'italic' },
});
