import json
import hashlib

from test_email_verification import (
    ApiClient,
    create_pending_account,
    verify_email,
    resend_email,
    get_messages,
    wait_for_email,
    extract_token
)


def main():
    client = ApiClient()

    email, _, token = create_pending_account(client)

    token_hash = hashlib.sha256(
        token.encode("utf-8")
    ).hexdigest()

    print(f"Test account: {email}")

    print("\nExecute the following SQL in local MySQL:\n")

    print(f"""
UPDATE user_action_tokens t
JOIN users u ON u.id = t.user_id
SET
    t.created_at = UTC_TIMESTAMP(6) - INTERVAL 25 HOUR,
    t.expires_at = UTC_TIMESTAMP(6) - INTERVAL 1 HOUR
WHERE u.email = '{email}'
    AND u.status = 'PENDING_VERIFICATION'
    AND t.token_hash = '{token_hash}'
    AND t.token_type = 'EMAIL_VERIFICATION'
    AND t.used_at IS NULL
    AND t.revoked_at IS NULL;
""")

    input("Press Enter after updating exactly one row...")

    status, body = verify_email(client, token)

    assert status == 400, (
        f"Expected HTTP 400, received {status}"
    )

    assert body.get("success") is False

    assert body.get("code") == "TOKEN_EXPIRED", (
        f"Unexpected error code: {body.get('code')}"
    )

    print("[PASS] expired token rejected")
    print("[PASS] correct error code returned")

    original_ids = {
        message["ID"]
        for message in get_messages(email)
    }

    status, body = resend_email(client, email)

    assert status == 200
    assert body.get("data", {}).get("accepted") is True

    print("[PASS] resend accepted after expiration")

    message = wait_for_email(
        email,
        excluded_ids=original_ids
    )

    new_token = extract_token(message)

    assert new_token != token

    print("[PASS] new verification token generated")

    status, body = verify_email(client, new_token)

    assert status == 200
    assert body.get("data", {}).get("status") == "ACTIVE"
    assert body.get("data", {}).get("emailVerified") is True

    print("[PASS] account activated using new token")

    print("\nTotal: 5")
    print("Passed: 5")
    print("Failed: 0")


if __name__ == "__main__":
    main()