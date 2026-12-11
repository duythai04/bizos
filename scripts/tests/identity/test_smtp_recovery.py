import time
import socket
import urllib.request
import urllib.error

from test_email_verification import (
    ApiClient,
    create_email,
    register,
    resend_email,
    verify_email,
    get_messages,
    wait_for_email,
    extract_token
)


MAILPIT_API = "http://127.0.0.1:8025/api/v1/messages"
SMTP_HOST = "127.0.0.1"
SMTP_PORT = 1025


def is_smtp_available():
    try:
        with socket.create_connection(
            (SMTP_HOST, SMTP_PORT),
            timeout=2
        ):
            return True

    except OSError:
        return False


def is_mailpit_api_available():
    try:
        with urllib.request.urlopen(
            MAILPIT_API,
            timeout=2
        ) as response:
            return response.status == 200

    except (urllib.error.URLError, OSError):
        return False


def wait_for_mailpit_shutdown(timeout=30):
    deadline = time.monotonic() + timeout

    while time.monotonic() < deadline:
        if (
            not is_smtp_available()
            and not is_mailpit_api_available()
        ):
            print("[OK] Mailpit is stopped")
            return

        time.sleep(1)

    raise TimeoutError(
        "Mailpit is still running. Stop it before continuing."
    )


def wait_for_mailpit_recovery(timeout=60):
    deadline = time.monotonic() + timeout

    print("Waiting for Mailpit recovery...")

    while time.monotonic() < deadline:
        if (
            is_smtp_available()
            and is_mailpit_api_available()
        ):
            print("[OK] SMTP port is available")
            print("[OK] Mailpit API is available")
            return

        time.sleep(2)

    raise TimeoutError(
        "Mailpit did not recover within 60 seconds"
    )


def main():
    client = ApiClient()
    email = create_email()

    print("BizOS SMTP Failure & Recovery Test")
    print(f"Test account: {email}")

    wait_for_mailpit_recovery()

    print("\nStop Mailpit in another terminal:")
    print("docker compose stop mailpit")

    input("\nPress Enter after stopping Mailpit...")

    wait_for_mailpit_shutdown()

    status, body = register(client, email)

    assert status == 201, (
        f"Expected HTTP 201, received {status}"
    )

    print("[PASS] registration succeeds during SMTP outage")

    data = body.get("data", {})

    assert data.get("status") == "PENDING_VERIFICATION"

    print("[PASS] account remains pending verification")

    assert data.get("emailVerified") is False

    print("[PASS] account is not incorrectly verified")

    assert bool(data.get("publicId"))

    print("[PASS] user public id returned")

    print("\nCheck the account and token in MySQL:")
    print(f"Email: {email}")

    input("\nPress Enter after database verification...")

    print("\nRestart Mailpit in another terminal:")
    print("docker compose start mailpit")

    input("\nPress Enter after starting Mailpit...")

    wait_for_mailpit_recovery()

    messages = get_messages(email)

    assert len(messages) == 0, (
        f"Expected no emails, received {len(messages)}"
    )

    print("[PASS] failed delivery produced no email")

    status, body = resend_email(client, email)

    assert status == 200, (
        f"Expected HTTP 200, received {status}"
    )

    assert body.get("data", {}).get("accepted") is True

    print("[PASS] resend accepted after SMTP recovery")

    message = wait_for_email(email)

    assert bool(message)

    print("[PASS] verification email delivered after recovery")

    token = extract_token(message)

    assert len(token) == 43

    print("[PASS] valid verification token received")

    status, body = verify_email(client, token)

    assert status == 200, (
        f"Expected HTTP 200, received {status}"
    )

    print("[PASS] verification succeeds after SMTP recovery")

    assert body.get("data", {}).get("status") == "ACTIVE"

    assert body.get("data", {}).get("emailVerified") is True

    print("[PASS] account activated successfully")

    print("\nTest summary")
    print("Total:  10")
    print("Passed: 10")
    print("Failed: 0")

    print(f"\nTest account: {email}")


if __name__ == "__main__":
    main()