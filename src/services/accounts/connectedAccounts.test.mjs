import assert from 'node:assert/strict';
import test from 'node:test';

import { parseProviderAccountsResponse } from './connectedAccounts.ts';

const providers = ['uber', 'ola', 'rapido'].map((provider) => ({
  provider,
  status: 'NOT_CONFIGURED',
  message: 'Official account linking is not configured.',
}));

test('accepts the initial disconnected state for every provider', () => {
  const result = parseProviderAccountsResponse({ providers });
  assert.deepEqual(result.providers.map(({ status }) => status), [
    'NOT_CONFIGURED',
    'NOT_CONFIGURED',
    'NOT_CONFIGURED',
  ]);
});

test('accepts and preserves an expired account state', () => {
  const expired = providers.map((item, index) =>
    index === 0
      ? {
          ...item,
          status: 'EXPIRED',
          connectedAt: '2026-12-01T00:00:00Z',
          expiresAt: '2026-12-14T00:00:00Z',
        }
      : item,
  );
  const result = parseProviderAccountsResponse({ providers: expired });
  assert.equal(result.providers[0].status, 'EXPIRED');
  assert.equal(result.providers[0].expiresAt, '2026-12-14T00:00:00Z');
});

test('rejects unknown states, incomplete provider sets, and token fields', () => {
  assert.throws(() =>
    parseProviderAccountsResponse({
      providers: providers.map((item, index) =>
        index === 0 ? { ...item, status: 'CONNECTED', accessToken: 'secret' } : item,
      ),
    }),
  );
  assert.throws(() =>
    parseProviderAccountsResponse({ providers: providers.slice(0, 2) }),
  );
  assert.throws(() =>
    parseProviderAccountsResponse({
      providers: providers.map((item, index) =>
        index === 0 ? { ...item, status: 'MAYBE' } : item,
      ),
    }),
  );
});
