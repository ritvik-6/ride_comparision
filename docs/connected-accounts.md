# Connected Accounts foundation

## Current behavior

`GET /api/v1/accounts/providers` returns `NOT_CONFIGURED` for Uber, Ola and
Rapido. The response contains status and user-facing explanation only. The
public response model rejects extra fields; it has no token fields.

`DELETE /api/v1/accounts/providers/{provider}` currently returns HTTP 409. No
provider account can be connected in this build, so a successful disconnect
would be misleading.

The app has no RideCompare authentication or user identity store yet. Provider
connections must be scoped to an authenticated RideCompare user before any
authorization can be stored. The fare API's existing provider client ID and
secret settings are not account-linking OAuth configuration and do not enable
this screen.

## Requirements before enabling linking

- Provider-approved OAuth or another documented authorization flow, with
  provider-issued client configuration and approved scopes.
- RideCompare user authentication and a stable user ID to associate a linked
  provider account with its owner.
- Backend-only token exchange and encrypted token storage, with refresh,
  expiration, revocation, and deletion handling.
- OAuth state and redirect validation, plus redacted logs and responses.

Do not add password or OTP fields. Do not set `CONNECTED` unless the provider
authorization callback has been validated and the backend has securely stored
the resulting authorization for the current RideCompare user.
