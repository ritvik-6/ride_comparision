export const PROVIDER_ACCOUNT_IDS = ['uber', 'ola', 'rapido'] as const;
export type ProviderAccountId = (typeof PROVIDER_ACCOUNT_IDS)[number];

export const PROVIDER_ACCOUNT_STATUSES = [
  'NOT_CONFIGURED',
  'AVAILABLE_TO_CONNECT',
  'CONNECTED',
  'EXPIRED',
  'UNAVAILABLE',
] as const;
export type ProviderAccountStatus = (typeof PROVIDER_ACCOUNT_STATUSES)[number];

export interface ProviderAccountState {
  provider: ProviderAccountId;
  status: ProviderAccountStatus;
  message: string;
  connectedAt?: string | null;
  expiresAt?: string | null;
}

export interface ProviderAccountsResponse {
  providers: ProviderAccountState[];
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export function parseProviderAccountState(value: unknown): ProviderAccountState {
  const allowedKeys = new Set([
    'provider',
    'status',
    'message',
    'connectedAt',
    'expiresAt',
  ]);
  if (
    !isRecord(value) ||
    Object.keys(value).some((key) => !allowedKeys.has(key)) ||
    !PROVIDER_ACCOUNT_IDS.includes(value.provider as ProviderAccountId) ||
    !PROVIDER_ACCOUNT_STATUSES.includes(value.status as ProviderAccountStatus) ||
    typeof value.message !== 'string' ||
    (value.connectedAt !== undefined &&
      value.connectedAt !== null &&
      typeof value.connectedAt !== 'string') ||
    (value.expiresAt !== undefined &&
      value.expiresAt !== null &&
      typeof value.expiresAt !== 'string')
  ) {
    throw new Error('The provider account response is malformed.');
  }

  return {
    provider: value.provider as ProviderAccountId,
    status: value.status as ProviderAccountStatus,
    message: value.message,
    ...(value.connectedAt !== undefined
      ? { connectedAt: value.connectedAt as string | null }
      : {}),
    ...(value.expiresAt !== undefined
      ? { expiresAt: value.expiresAt as string | null }
      : {}),
  };
}

export function parseProviderAccountsResponse(
  value: unknown,
): ProviderAccountsResponse {
  if (!isRecord(value) || !Array.isArray(value.providers)) {
    throw new Error('The provider account response is malformed.');
  }

  const providers = value.providers.map(parseProviderAccountState);

  if (new Set(providers.map(({ provider }) => provider)).size !== 3) {
    throw new Error('The provider account response is incomplete.');
  }

  return { providers };
}

