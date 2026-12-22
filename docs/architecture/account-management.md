# BizOS Account Management

## Overview

BizOS provides centralized identity and account management
for its business management products.

## Status

- Development status: Completed
- Regression testing: Passed
- Frontend tests: 1503 passed
- Production readiness: Pending deployment verification

## Technology

### Backend

- Java 21
- Spring Boot
- Spring Security
- MySQL
- Redis
- Flyway
- JWT RS256

### Frontend

- React
- TypeScript
- Vite
- React Router
- Axios
- Zod
- React Hook Form
- Tailwind CSS
- Vitest

## Authentication

- User registration
- Email verification
- Resend verification
- Login
- Logout
- Forgot password
- Reset password
- Change password

## Authentication lifecycle

- Centralized authentication store
- Application bootstrap
- Access token refresh
- Automatic refresh scheduling
- Unauthorized request recovery
- Concurrent request recovery
- Cross-tab synchronization
- Authentication mutation locking
- Protected routes
- Guest routes
- Safe authentication redirects

## Session management

- List authentication sessions
- Identify current session
- Display device information
- Display session activity
- Revoke individual sessions
- Logout all devices
- Revoke sessions after password changes

## Account management

- Account layout
- Responsive account navigation
- User account menu
- Account avatar
- Profile information
- Profile updates
- Account security
- Authentication feedback
- Authentication recovery

## Frontend routes

| Route                     | Description                 |
| ------------------------- | --------------------------- |
| /auth/login               | Login                       |
| /auth/register            | Registration                |
| /auth/verify-email        | Email verification          |
| /auth/resend-verification | Resend verification         |
| /auth/forgot-password     | Forgot password             |
| /auth/reset-password      | Reset password              |
| /account                  | Redirect to account profile |
| /account/profile          | Personal profile            |
| /account/security         | Account security            |
| /account/sessions         | Session management          |
| /coffee/dashboard         | BizCoffee dashboard         |

## Security controls

- Access tokens stored in memory
- HttpOnly refresh token cookies
- Refresh token rotation
- Password hashing
- Authentication rate limiting
- CSRF protection
- CORS configuration
- Server-side session validation
- Session revocation
- Request and response validation

## Regression testing

Frontend:

- TypeScript type checking
- Test type checking
- 1503 passing tests
- Production build

Backend:

- Unit tests
- Application tests
- Profile integration checks
- Change password integration checks

## Production verification

Production infrastructure and deployment security
require separate verification before public release.

## Next phase

Multi-Tenant Architecture:

- Tenant management
- Tenant membership
- Tenant context
- Tenant roles and permissions
- Tenant data isolation
- Branch management
- Product activation
