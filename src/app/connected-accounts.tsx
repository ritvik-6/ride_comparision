import { Ionicons } from '@react-native-vector-icons/ionicons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppButton, AppText, Card, Screen, SectionHeader } from '@/components';
import { getProviderMeta } from '@/constants';
import {
  type ProviderAccountState,
} from '@/services/accounts/connectedAccounts';
import {
  disconnectProviderAccount,
  fetchProviderAccounts,
} from '@/services/accounts/connectedAccountsApi';
import { colors, radius, spacing } from '@/theme';

const STATUS_LABELS: Record<ProviderAccountState['status'], string> = {
  NOT_CONFIGURED: 'Not configured',
  AVAILABLE_TO_CONNECT: 'Available to connect',
  CONNECTED: 'Connected',
  EXPIRED: 'Connection expired',
  UNAVAILABLE: 'Unavailable',
};

const ACCOUNT_PROVIDER_ORDER = ['uber', 'ola', 'rapido'] as const;

export default function ConnectedAccountsScreen() {
  const [providers, setProviders] = useState<ProviderAccountState[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadAccounts = () => {
    setLoading(true);
    setError(null);
    void fetchProviderAccounts()
      .then((result) => setProviders(result.providers))
      .catch(() => {
        setError('Connection status could not be loaded. Check your connection and try again.');
      })
      .finally(() => setLoading(false));
  };

  const disconnect = async (provider: ProviderAccountState['provider']) => {
    setActionError(null);
    try {
      const result = await disconnectProviderAccount(provider);
      setProviders((current) =>
        current?.map((item) => (item.provider === provider ? result : item)) ?? null,
      );
    } catch {
      setActionError('This provider connection cannot be changed until official linking is configured.');
    }
  };

  useEffect(() => {
    let active = true;
    void fetchProviderAccounts()
      .then((result) => {
        if (active) setProviders(result.providers);
      })
      .catch(() => {
        if (active) {
          setError('Connection status could not be loaded. Check your connection and try again.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.headerRow}>
        <AppButton
          label="Back"
          variant="secondary"
          onPress={() => router.back()}
          style={styles.backButton}
        />
        <SectionHeader
          title="Connected accounts"
          caption="Linking is separate from your RideCompare account."
        />
      </View>

      <Card accent style={styles.notice}>
        <AppText variant="subtitle">No provider passwords or OTPs</AppText>
        <AppText variant="caption">
          RideCompare will use provider-authorized sign-in only. You will complete booking in the provider app.
        </AppText>
      </Card>

      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.accent} />
          <AppText variant="caption">Checking account availability…</AppText>
        </View>
      ) : null}

      {error ? (
        <Card style={styles.card}>
          <AppText>{error}</AppText>
          <AppButton label="Try again" onPress={loadAccounts} />
        </Card>
      ) : null}

      <View style={styles.cards}>
        {ACCOUNT_PROVIDER_ORDER.map((providerId) => {
          const provider = getProviderMeta(providerId);
          if (!provider) return null;
          const account = providers?.find((item) => item.provider === provider.id);
          const status = account?.status ?? 'UNAVAILABLE';
          const connected = status === 'CONNECTED';

          return (
            <Card key={provider.id} style={styles.card}>
              <View style={styles.providerHeader}>
                <View style={[styles.logo, { backgroundColor: `${provider.brandColor}24` }]}>
                  <AppText variant="subtitle">{provider.name.charAt(0)}</AppText>
                </View>
                <View style={styles.providerCopy}>
                  <AppText variant="subtitle">{provider.name}</AppText>
                  <AppText variant="caption">{STATUS_LABELS[status]}</AppText>
                </View>
                <Ionicons
                  name={connected ? 'checkmark-circle' : 'ellipse-outline'}
                  size={20}
                  color={connected ? colors.success : colors.textSubtle}
                />
              </View>
              <AppText variant="caption">
                {account?.message ?? 'Provider connection status is unavailable.'}
              </AppText>
              {status === 'EXPIRED' ? (
                <AppText variant="caption">Reconnect when official sign-in is available.</AppText>
              ) : null}
              {connected ? (
                <AppButton
                  label="Disconnect"
                  variant="secondary"
                  onPress={() => void disconnect(provider.id)}
                />
              ) : (
                <AppButton
                  label="Connect account"
                  disabled
                  onPress={() => undefined}
                  accessibilityHint="Provider authorization is not configured yet"
                />
              )}
            </Card>
          );
        })}
      </View>

      {actionError ? <AppText variant="caption" style={styles.footer}>{actionError}</AppText> : null}

      <AppText variant="caption" style={styles.footer}>
        Account linking is not configured for Uber, Ola or Rapido yet. No sign-in details are collected or stored by RideCompare.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: spacing.lg, paddingBottom: spacing['4xl'], gap: spacing.xl },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  backButton: { minHeight: 44, paddingHorizontal: spacing.md },
  notice: { gap: spacing.sm },
  cards: { gap: spacing.md },
  card: { gap: spacing.md },
  providerHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  logo: { width: 42, height: 42, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  providerCopy: { flex: 1, gap: spacing.xs },
  loading: { alignItems: 'center', gap: spacing.md, padding: spacing['3xl'] },
  footer: { color: colors.textMuted },
});
