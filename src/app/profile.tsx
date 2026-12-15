import { Ionicons } from '@react-native-vector-icons/ionicons';
import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import {
  AppButton,
  AppText,
  BottomNav,
  Card,
  Screen,
  SectionHeader,
} from '@/components';
import { colors, spacing } from '@/theme';

export default function ProfileScreen() {
  return (
    <View style={styles.root}>
      <Screen contentStyle={styles.content}>
        <SectionHeader title="Profile" caption="Your RideCompare settings" />
        <Card style={styles.card}>
          <View style={styles.intro}>
            <Ionicons name="person-circle-outline" size={28} color={colors.accent} />
            <View style={styles.copy}>
              <AppText variant="subtitle">RideCompare account</AppText>
              <AppText variant="caption">
                Provider accounts are managed separately from RideCompare.
              </AppText>
            </View>
          </View>
          <AppButton
            label="Connected accounts"
            variant="secondary"
            onPress={() => router.push('/connected-accounts' as Href)}
            accessibilityHint="View Uber, Ola and Rapido account connection availability"
          />
        </Card>
      </Screen>
      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { paddingTop: spacing.lg, gap: spacing.xl },
  card: { gap: spacing.lg },
  intro: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  copy: { flex: 1, gap: spacing.xs },
});
