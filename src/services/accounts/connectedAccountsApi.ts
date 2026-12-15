import { apiRequest } from '@/services/api/client';

import {
  parseProviderAccountState,
  parseProviderAccountsResponse,
  type ProviderAccountId,
  type ProviderAccountState,
  type ProviderAccountsResponse,
} from './connectedAccounts';

export async function fetchProviderAccounts(): Promise<ProviderAccountsResponse> {
  const response = await apiRequest<unknown>('/api/v1/accounts/providers');
  return parseProviderAccountsResponse(response);
}

export async function disconnectProviderAccount(
  provider: ProviderAccountId,
): Promise<ProviderAccountState> {
  const response = await apiRequest<unknown>(
    `/api/v1/accounts/providers/${provider}`,
    { method: 'DELETE' },
  );
  return parseProviderAccountState(response);
}
