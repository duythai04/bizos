# Session Management Frontend Architecture

## Status

Implemented

## Scope

BizOS Core Authentication

## Objectives

- View authenticated user sessions.
- Identify the current session.
- Revoke other sessions.
- Logout all devices.
- Handle revoked and expired sessions.
- Synchronize authentication state across browser tabs.

## Route

/account/sessions

The route must be protected by ProtectedRoute.

## API endpoints

| Method | Endpoint                         |
| ------ | -------------------------------- |
| GET    | /api/v1/auth/sessions            |
| DELETE | /api/v1/auth/sessions/{publicId} |
| POST   | /api/v1/auth/logout              |
| POST   | /api/v1/auth/logout-all          |

## Module structure

src/features/core/auth/sessions/

- components/
- hooks/
- services/
- types/
- utils/
- pages/
- index.ts

## Architecture

Page -> Hooks -> Session Management Service
-> Authentication API -> HTTP Client -> Backend

The page and components must not directly manage
access tokens or refresh tokens.

## State management

Authentication Store is the source of truth for
the current authenticated identity and session.

Session list state is owned by Session Management Hooks.

List state:

- idle
- loading
- success
- error

Mutation state:

- idle
- revoking
- logging-out-all

## Session ownership

All session ownership and authorization checks
must be enforced by the backend.

The frontend only displays sessions returned
for the authenticated account.

## Current session

The current session is identified using the backend
current flag and the session public ID in Auth Store.

A response with inconsistent current session information
must not enable destructive actions until revalidated.

The current session uses the existing logout flow.

## Session revocation

Revoking another session must preserve the current session.

The user must confirm the operation.

After successful revocation, reload the session list.

Do not automatically replay failed mutation requests.

## Logout all

Logout all must reuse the authentication logout lifecycle.

- Begin logout.
- Execute logout-all once.
- Complete logout after confirmed success.
- Clear authenticated state.
- Notify other browser tabs.
- Redirect through ProtectedRoute.

If the outcome is uncertain, revalidate the session
before treating the operation as successful.

## Concurrency

Reuse the existing authentication mutation lock
through the Authentication API.

Do not acquire the same lock again in the Session Service.

Prevent duplicate mutation submissions.

Ignore stale responses after logout or session changes.

Read requests may use existing unauthorized recovery
when supported by the HTTP Client.

## Security

- Do not persist authentication tokens.
- Do not expose refresh tokens.
- Do not log authentication credentials.
- Do not store session data in localStorage.
- Use existing CSRF protection.
- Validate API responses.
- Enforce ownership checks on the backend.

## Cross-tab synchronization

Reuse Authentication Sync Service.

Do not broadcast tokens or session credentials.

Remote devices detect revoked sessions through
backend authentication checks.

## Error handling

Handle:

- Network errors.
- Unauthorized requests.
- Forbidden requests.
- Missing sessions.
- Invalid responses.
- Session expiration.
- Rate limiting.
- Authentication service unavailable.

Do not treat every API error as session revocation.

## Testing strategy

Unit tests:

- Session response mapping.
- Current session identification.
- Session list state.
- Session service.
- Session revocation.
- Logout all.
- Duplicate submission prevention.
- Stale response protection.

Integration tests:

- Load session list.
- Revoke another device.
- Preserve current session.
- Logout all devices.
- Cross-tab logout.
- Protected route access.

## Dependencies

Reuse existing:

- Authentication API
- Authentication Store
- Authentication Hooks
- HTTP Client
- CSRF Manager
- Refresh Service
- Recovery Service
- Authentication Mutation Lock
- Authentication Sync Service
- Protected Route
