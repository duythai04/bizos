# Login Architecture

## Overview

BizOS provides centralized identity authentication
for all business management products.

Authentication is independent of tenant membership
and business authorization.

## Endpoint

POST /api/v1/auth/login

## Authentication Flow

1. Validate CSRF token.
2. Apply Redis rate limiting.
3. Validate request.
4. Normalize email.
5. Locate user and credential.
6. Verify password using BCrypt.
7. Validate account status.
8. Revalidate credential and account state under lock.
9. Create user session.
10. Issue JWT access token.
11. Generate opaque refresh token.
12. Persist refresh token hash.
13. Update last login timestamp.
14. Commit transaction.
15. Return access token and refresh token cookie.

## Account Eligibility

Only ACTIVE users with verified email addresses
are eligible to authenticate.

PENDING_VERIFICATION, SUSPENDED and DISABLED
accounts must not receive authentication tokens.

Account status errors are returned only after
successful password verification.

## Access Token

- algorithm: RS256
- rsa key size: 3072 bits
- issuer: bizos
- audience: bizos-api
- maximum lifetime: 15 minutes
- subject: user public id
- session claim: session public id

## Refresh Token

- random source: SecureRandom
- entropy: 256 bits
- encoding: Base64 URL without padding
- persistence: SHA-256 hash
- maximum lifetime: 30 days
- transport: HttpOnly cookie
- rotation: enabled
- reuse detection: enabled

## Session Management

Each successful login creates an independent session.

Session expiration limits the lifetime of all tokens
issued for that session.

Session creation, refresh token persistence and
last login updates must be atomic.

## Rate Limiting

Proposed initial limits:

- IP: 30 requests per 5 minutes
- email: 10 requests per 15 minutes
- IP and email: 5 requests per 5 minutes

All limits are configurable.

Redis failures must fail closed.

Rate limiting must not permanently lock accounts.

## Security

- BCrypt password verification
- dummy hash verification for unknown users
- generic invalid credentials response
- CSRF protection
- account status validation
- session validation
- refresh token hashing
- refresh token rotation
- transaction atomicity
- no sensitive logging
- no browser localStorage tokens
- secure cookies in production
- cache-control no-store

## Database

Existing tables:

- users
- user_credentials
- user_sessions
- refresh_tokens

No additional database migration is currently required.

## Scope

This phase implements identity authentication only.

Tenant selection, membership authorization,
business roles and product permissions will be
implemented in subsequent modules.

Frontend integration is deferred.

## Testing

- unit testing
- integration testing
- database transaction testing
- concurrency testing
- Redis rate limit testing
- JWT validation testing
- refresh token integration testing
- security regression testing
