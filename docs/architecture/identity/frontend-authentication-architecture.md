# BizOS Frontend Authentication Architecture

## Status

Phase 3.13 - Authentication Frontend

## Objectives

- integrate real identity backend APIs
- provide reusable authentication components
- maintain secure token storage
- support multiple BizOS business products
- provide Vietnamese user interfaces
- support responsive authentication pages

## Technology stack

- React
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- React Router
- Axios
- React Hook Form
- Zod
- Zustand
- Sonner
- Vitest
- React Testing Library
- Playwright

## Architecture

The frontend uses feature-based architecture.

Authentication functionality belongs to features/auth.

Shared HTTP infrastructure belongs to lib/http.

Authentication pages must not directly manage HTTP
transport configuration or refresh token cookies.

## Authentication responsibilities

- registration
- email verification
- verification email resend
- login
- forgot password
- password reset
- logout
- logout all sessions
- session management
- current user retrieval

## Token storage

Access tokens are stored in application memory.

Refresh tokens are managed by the backend using
HttpOnly cookies.

Authentication state must not be persisted to
localStorage, sessionStorage or IndexedDB.

Passwords and action tokens must not be logged.

## CSRF protection

State-changing authentication requests must include
the CSRF header expected by the backend.

The HTTP client must support credentials.

CSRF tokens must be refreshed when required by
the backend authentication lifecycle.

## Action token handling

Email verification and password reset tokens
are delivered through URL fragments.

Action tokens must be extracted into temporary memory.

The token fragment must be removed from browser history.

Action tokens must not be persisted or sent to analytics.

## Authentication lifecycle

- initialize authentication
- restore session using refresh cookie
- authenticate user
- retrieve current user
- refresh access token
- revoke session
- clear authentication state

Refresh token coordination is implemented in Phase 3.15.

## Authorization

Identity authentication does not grant tenant access.

Tenant membership, business permissions and role-based
authorization are implemented in later phases.

Frontend route guards are not a replacement for
backend authorization.

## Error handling

Backend error codes are mapped to Vietnamese messages.

Unexpected errors must use safe generic messages.

Passwords, tokens and raw sensitive responses must not
be included in user-facing error messages.

## Design system

- primary color: #047857
- font: Be Vietnam Pro
- component library: shadcn/ui
- icon library: Lucide React

## Testing strategy

- validation schema unit tests
- HTTP client unit tests
- authentication component tests
- authentication store tests
- backend integration tests
- end-to-end authentication tests

## Security requirements

- no persistent JWT storage
- HttpOnly refresh cookies
- CSRF protection
- HTTPS in production
- secure cookies in production
- single-flight refresh requests
- safe action token handling
- no sensitive logging
- backend-enforced authorization

## Implementation phases

- 3.13 Authentication Frontend
- 3.14 Authentication Store
- 3.15 Axios Interceptors
- 3.16 Protected Routes
- 3.17 Security Testing
- 3.18 Integration Testing
- 3.19 End-to-End Testing
- 3.20 Final Review
