import getpass
import json
import re
import threading
import urllib.request
import urllib.error

from concurrent.futures import ThreadPoolExecutor
from test_password_reset_sessions import ApiClient

BASE_URL = "http://localhost:8080/api/v1"
TEST_EMAIL = "login.test@bizos.local"
EXPECTED_TESTS = 14

results = []


def check(name, condition):
    passed = bool(condition)
    results.append(passed)

    print(f"[{'PASS' if passed else 'FAIL'}] {name}")

    if not passed:
        raise RuntimeError(f"Test failed: {name}")


def print_response(name, status, body):
    print(f"\n{name}")
    print("HTTP Status:", status)
    print("Code:", body.get("code"))
    print("Message:", body.get("message"))


def validate_password(password):
    if len(password) < 12:
        raise ValueError("Minimum password length is 12")

    if len(password.encode("utf-8")) > 72:
        raise ValueError("Maximum password size is 72 bytes")

    if not password.strip():
        raise ValueError("Password must not be blank")


def read_password(label):
    password = getpass.getpass(f"{label}: ")
    confirm = getpass.getpass(f"Confirm {label}: ")

    if password != confirm:
        raise ValueError("Passwords do not match")

    validate_password(password)

    return password


def read_reset_token():
    while True:
        token = getpass.getpass(
            "Reset token or reset link: "
        ).strip()

        if "#token=" in token:
            token = token.split("#token=", 1)[1].strip()

        if re.fullmatch(r"[A-Za-z0-9_-]{43}", token):
            return token

        print("Invalid reset token format")
        print("Token length:", len(token))
        print("Expected length: 43")


def prepare_reset_request(client, token, password):
    client.refresh_csrf()

    payload = {
        "token": token,
        "password": password,
        "confirmPassword": password
    }

    return urllib.request.Request(
        f"{BASE_URL}/auth/reset-password",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Accept": "application/json",
            "Content-Type": "application/json",
            "User-Agent": client.device_name,
            client.csrf["headerName"]: client.csrf["token"]
        },
        method="POST"
    )


def concurrent_reset(name, client, request, barrier):
    barrier.wait(timeout=15)

    try:
        with client.opener.open(
            request,
            timeout=30
        ) as response:
            return name, response.status, json.load(response)

    except urllib.error.HTTPError as error:
        try:
            body = json.load(error)

        except (ValueError, UnicodeError):
            body = {
                "success": False,
                "code": "NON_JSON_RESPONSE",
                "message": "Server returned a non-JSON error"
            }

        return name, error.code, body


def main():
    print("BizOS Concurrent Password Reset Testing")
    print("Account:", TEST_EMAIL)

    old_password = getpass.getpass(
        "Current account password: "
    )

    password_a = read_password("Password A")
    password_b = read_password("Password B")

    if len({
        old_password,
        password_a,
        password_b
    }) != 3:
        raise ValueError(
            "All three passwords must be different"
        )

    print("\n[GROUP 01] initial session")

    old_client = ApiClient("BizOS-Concurrent-Old-Session")

    status, body = old_client.login(
        TEST_EMAIL,
        old_password
    )

    print_response("Initial login", status, body)

    check(
        "initial login successful",
        status == 200
        and body.get("code") == "LOGIN_SUCCESS"
        and bool(old_client.access_token)
        and bool(old_client.session_id)
        and old_client.has_refresh_cookie()
    )

    print("Old session:", old_client.session_id)

    status, body = old_client.current_user()

    check(
        "initial access token is valid",
        status == 200
        and body.get("success") is True
    )

    print("\n[GROUP 02] password reset token")

    forgot_client = ApiClient(
        "BizOS-Concurrent-Forgot-Password"
    )

    status, body = forgot_client.forgot_password(
        TEST_EMAIL
    )

    print_response("Forgot password", status, body)

    check(
        "forgot password request accepted",
        status == 200
        and body.get("code") == "FORGOT_PASSWORD_ACCEPTED"
    )

    print("\nOpen Mailpit: http://localhost:8025")
    print("Find the latest password reset email.")
    print("Only use a newly issued token.")

    token = read_reset_token()

    print("\n[GROUP 03] concurrent password reset")

    client_a = ApiClient("BizOS-Concurrent-Request-A")
    client_b = ApiClient("BizOS-Concurrent-Request-B")

    request_a = prepare_reset_request(
        client_a,
        token,
        password_a
    )

    request_b = prepare_reset_request(
        client_b,
        token,
        password_b
    )

    barrier = threading.Barrier(2)

    with ThreadPoolExecutor(max_workers=2) as executor:
        future_a = executor.submit(
            concurrent_reset,
            "A",
            client_a,
            request_a,
            barrier
        )

        future_b = executor.submit(
            concurrent_reset,
            "B",
            client_b,
            request_b,
            barrier
        )

        responses = [
            future_a.result(),
            future_b.result()
        ]

    for name, status, body in responses:
        print_response(
            f"Request {name}",
            status,
            body
        )

    successful = [
        name
        for name, status, body in responses
        if status == 200
        and body.get("code") == "PASSWORD_RESET_SUCCESS"
    ]

    rejected = [
        name
        for name, status, body in responses
        if status == 400
        and body.get("code") == "INVALID_TOKEN"
    ]

    if len(successful) == 1:
        print("\nWinning request:", successful[0])
        print(
            f"Password {successful[0]} "
            "is the new current password."
        )

    check(
        "exactly one reset request succeeded",
        len(successful) == 1
    )

    check(
        "exactly one reset request rejected",
        len(rejected) == 1
    )

    check(
        "no server errors",
        all(status < 500 for _, status, _ in responses)
    )

    winner = successful[0]
    loser = rejected[0]

    passwords = {
        "A": password_a,
        "B": password_b
    }

    winning_password = passwords[winner]
    losing_password = passwords[loser]

    print("\n[GROUP 04] token reuse protection")

    reuse_client = ApiClient(
        "BizOS-Concurrent-Token-Reuse"
    )

    status, body = reuse_client.reset_password(
        token,
        losing_password
    )

    print_response("Token reuse", status, body)

    check(
        "used reset token cannot be reused",
        status == 400
        and body.get("code") == "INVALID_TOKEN"
    )

    print("\n[GROUP 05] old session revocation")

    status, body = old_client.current_user()

    print_response("Old access token", status, body)

    check(
        "old access token rejected",
        status == 401
        and body.get("code") == "UNAUTHORIZED"
    )

    if not old_client.has_refresh_cookie():
        raise RuntimeError(
            "Old refresh cookie is missing"
        )

    status, body = old_client.refresh()

    print_response("Old refresh token", status, body)

    check(
        "old refresh token rejected",
        status == 401
        and body.get("code") == "INVALID_REFRESH_TOKEN"
    )

    print("\n[GROUP 06] credential verification")

    original_client = ApiClient(
        "BizOS-Concurrent-Original-Password"
    )

    status, body = original_client.login(
        TEST_EMAIL,
        old_password
    )

    print_response("Original password", status, body)

    check(
        "original password rejected",
        status == 401
        and body.get("code") == "INVALID_CREDENTIALS"
    )

    losing_client = ApiClient(
        "BizOS-Concurrent-Losing-Password"
    )

    status, body = losing_client.login(
        TEST_EMAIL,
        losing_password
    )

    print_response("Losing password", status, body)

    check(
        "losing password rejected",
        status == 401
        and body.get("code") == "INVALID_CREDENTIALS"
    )

    winning_client = ApiClient(
        "BizOS-Concurrent-Winning-Password"
    )

    status, body = winning_client.login(
        TEST_EMAIL,
        winning_password
    )

    print_response("Winning password", status, body)

    check(
        "winning password accepted",
        status == 200
        and body.get("code") == "LOGIN_SUCCESS"
        and bool(winning_client.access_token)
        and bool(winning_client.session_id)
        and winning_client.has_refresh_cookie()
    )

    status, body = winning_client.current_user()

    check(
        "new access token is valid",
        status == 200
        and body.get("success") is True
    )

    print("\n[GROUP 07] session verification")

    status, body = winning_client.sessions()

    print_response("Active sessions", status, body)

    sessions = body.get("data", [])

    if isinstance(sessions, dict):
        sessions = sessions.get("sessions", [])

    if not isinstance(sessions, list):
        raise RuntimeError(
            "Unexpected session response format"
        )

    active_sessions = [
        session
        for session in sessions
        if session.get("status") == "ACTIVE"
    ]

    print("Active session count:", len(active_sessions))

    check(
        "only new session remains active",
        status == 200
        and body.get("success") is True
        and len(active_sessions) == 1
        and active_sessions[0].get("publicId")
        == winning_client.session_id
        and winning_client.session_id
        != old_client.session_id
    )

    print("\nWinning request:", winner)
    print("Losing request:", loser)
    print("New session:", winning_client.session_id)
    print(f"Use Password {winner} for subsequent tests.")


if __name__ == "__main__":
    exit_code = 0

    try:
        main()

    except KeyboardInterrupt:
        print("\nTest cancelled by user")
        exit_code = 1

    except Exception as error:
        print(f"\nTest stopped: {error}")
        exit_code = 1

    finally:
        total = len(results)
        passed = sum(results)
        failed = total - passed

        completed = (
            exit_code == 0
            and total == EXPECTED_TESTS
            and failed == 0
        )

        print("\nTest summary")
        print("Expected:", EXPECTED_TESTS)
        print("Total:", total)
        print("Passed:", passed)
        print("Failed:", failed)
        print(
            "Not executed:",
            max(0, EXPECTED_TESTS - total)
        )

        print(
            "Final result:",
            "PASS" if completed else "FAIL"
        )

        exit_code = 0 if completed else 1

    raise SystemExit(exit_code)
