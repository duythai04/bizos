# Account Management Architecture

## Status

Phase 3.18.1 - Architecture and API Review.

## Objective

Provide centralized account management for all BizOS products.

Account management is independent of product-specific modules
and reuses the existing authentication infrastructure.

## Module boundaries

Authentication owns:

- authentication lifecycle
- access token management
- refresh token recovery
- authentication store
- session synchronization
- session management

Account management owns:

- user profile
- profile updates
- avatar management
- password changes
- account security settings
- account navigation

## Frontend structure

client/src/features/core/account/
api/
components/
constants/
hooks/
layouts/
pages/
schemas/
services/
types/
utils/
index.ts

## Routes

- /account
- /account/profile
- /account/security
- /account/sessions

All account routes require authentication.

The existing session management implementation remains
inside the authentication module.

The account root will redirect to the profile page
after the profile route is implemented.

## Existing API contracts

| Method | Endpoint                         |
| ------ | -------------------------------- |
| GET    | /api/v1/users/me                 |
| GET    | /api/v1/auth/sessions            |
| DELETE | /api/v1/auth/sessions/{publicId} |
| POST   | /api/v1/auth/logout-all          |

The current-user endpoint returns CurrentUserResponse.

The frontend reuses authApi.getCurrentUser and its
existing response schema.

## Proposed API contracts

The following endpoints require backend implementation.

| Method | Endpoint                         |
| ------ | -------------------------------- |
| PUT    | /api/v1/users/me/profile         |
| POST   | /api/v1/users/me/avatar          |
| DELETE | /api/v1/users/me/avatar          |
| POST   | /api/v1/users/me/change-password |

## Profile management

Editable fields:

- fullName
- phoneNumber

Read-only fields:

- publicId
- email
- emailVerified
- status
- createdAt
- lastLoginAt

Avatar changes use a separate operation.

Profile updates must not overwrite the existing avatar.

The backend determines the current account from the
authenticated identity.

## Profile validation

- Full name: 2 to 150 characters after normalization.
- Phone number: optional, maximum 20 characters.
- An empty phone number is normalized to null.
- Email changes are outside the current scope.

Backend validation remains authoritative.

## Avatar management

Avatar storage requires a separate design decision.

The backend controls file validation, storage,
ownership and generated avatar URLs.

External avatar URLs supplied by clients are not accepted
as a replacement for managed uploads.

## Password management

Password changes require:

- current password
- new password
- password confirmation

Reuse the existing PasswordPolicy and PasswordEncoder.

Password values must not appear in logs or responses.

The proposed password-change policy revokes all sessions
and unused password reset tokens after a successful change
within the database transaction.

The refresh cookie is cleared after successful completion.

The user must authenticate again.

Password-change attempts require an appropriate rate limit.

## Authentication integration

Account management reuses:

- authStore
- useAuthState
- useAuthUser
- ProtectedRoute
- authApi
- httpClient

Do not create a second authentication store.

Profile synchronization must preserve:

- access token
- token expiration
- authenticated user identity
- current session identity

Profile responses must be discarded when the original
authentication session is no longer valid.

Profile synchronization must not invalidate an active
refresh or logout operation.

## Request handling

Protected requests use the existing bearer authorization.

State-changing requests use the existing CSRF mechanism.

Read-only recovery follows the existing recovery policy.

Failed mutations must not be automatically replayed.

Prevent duplicate mutation submissions.

Clear account-specific state when account identity changes.

## Testing strategy

Backend:

- request validation
- authentication requirements
- CSRF protection
- current account ownership
- profile persistence
- concurrent account updates
- avatar validation
- current password verification
- password-change rate limiting
- session revocation

Frontend:

- account route protection
- navigation
- response validation
- profile loading
- profile update
- authentication state synchronization
- mutation cancellation and error handling
- session management regression

End-to-end:

- view profile
- update profile
- reload profile
- upload and remove avatar
- change password
- authenticate with the new password
- manage existing sessions

## Implementation order

1. Account architecture and API review.
2. Account layout and navigation.
3. Read-only user profile.
4. Profile update backend and frontend.
5. Avatar storage, backend and frontend.
6. Password change backend and frontend.
7. Account security settings.
8. Session management layout integration.
9. Unit and integration testing.
10. Regression testing and documentation.
