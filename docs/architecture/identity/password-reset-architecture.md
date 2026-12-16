# Password Reset Architecture

## Module

Core Identity and Authentication

## Endpoints

- POST /api/v1/auth/forgot-password
- POST /api/v1/auth/reset-password

## Token policy

- SecureRandom 32-byte token
- Base64 URL-safe encoding
- SHA-256 token hash storage
- 15-minute expiration
- Single-use token
- Previous reset tokens revoked on new issuance

## Password policy

- Reuse existing PasswordPolicy
- BCrypt password hashing
- Maximum 72 UTF-8 bytes

## Security controls

- Generic forgot password response
- IP and email rate limiting
- CSRF protection
- No raw token persistence
- No sensitive information in logs
- Cache-Control no-store

## Transaction lock order

User -> UserCredential -> UserActionToken
-> UserSession -> RefreshToken

## Password reset transaction

- Validate account eligibility
- Validate password reset token
- Update user credential
- Mark reset token as used
- Revoke remaining password reset tokens
- Revoke all existing sessions
- Revoke associated refresh tokens

All database changes must commit atomically.

## Email delivery

Send reset email after token issuance commits.

## Frontend route

/auth/reset-password#token=<token>

## Database

Reuse existing user_action_tokens table.

No additional migration required.
