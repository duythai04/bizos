import json
import re
import time
import uuid
import http.cookiejar
import urllib.request
import urllib.error
import urllib.parse

from concurrent.futures import ThreadPoolExecutor


BASE_URL = "http://127.0.0.1:8080"
MAILPIT_URL = "http://127.0.0.1:8025"

PASSWORD = "BizOS_TestPassword123!"

passed = 0
failed = 0


def check(name, condition):
    global passed, failed

    if condition:
        passed += 1
        print(f"[PASS] {name}")
    else:
        failed += 1
        print(f"[FAIL] {name}")

    return condition


class ApiClient:

    def __init__(self):
        self.cookies = http.cookiejar.CookieJar()

        self.opener = urllib.request.build_opener(
            urllib.request.HTTPCookieProcessor(
                self.cookies
            )
        )

        self.csrf_token = self.get_csrf_token()

    def get_csrf_token(self):
        with self.opener.open(
            f"{BASE_URL}/api/v1/auth/csrf",
            timeout=15
        ) as response:
            body = json.loads(response.read())

        return body["data"]["token"]

    def post(self, path, payload):
        request = urllib.request.Request(
            f"{BASE_URL}{path}",
            data=json.dumps(payload).encode(),
            headers={
                "Content-Type": "application/json",
                "X-XSRF-TOKEN": self.csrf_token
            },
            method="POST"
        )

        try:
            with self.opener.open(
                request,
                timeout=30
            ) as response:
                return (
                    response.status,
                    json.loads(response.read())
                )

        except urllib.error.HTTPError as error:
            return (
                error.code,
                json.loads(error.read())
            )


def create_email():
    return f"verification-test-{uuid.uuid4().hex}@example.com"


def register(client, email):
    return client.post(
        "/api/v1/auth/register",
        {
            "fullName": "BizOS Verification Test",
            "email": email,
            "password": PASSWORD,
            "confirmPassword": PASSWORD
        }
    )


def verify_email(client, token):
    return client.post(
        "/api/v1/auth/verify-email",
        {"token": token}
    )


def resend_email(client, email):
    return client.post(
        "/api/v1/auth/resend-verification",
        {"email": email}
    )


def mailpit_get(path):
    with urllib.request.urlopen(
        f"{MAILPIT_URL}{path}",
        timeout=10
    ) as response:
        return json.loads(response.read())


def get_messages(email):
    query = urllib.parse.urlencode({
        "query": f"to:{email}",
        "limit": 50
    })

    response = mailpit_get(
        f"/api/v1/search?{query}"
    )

    return response.get("messages", [])


def wait_for_email(email, excluded_ids=None, timeout=20):
    excluded_ids = set(excluded_ids or [])

    deadline = time.monotonic() + timeout

    while time.monotonic() < deadline:
        messages = get_messages(email)

        for message in messages:
            message_id = message["ID"]

            if message_id not in excluded_ids:
                return mailpit_get(
                    f"/api/v1/message/{message_id}"
                )

        time.sleep(0.5)

    raise TimeoutError(
        f"Verification email not received for {email}"
    )


def extract_token(message):
    content = (
        message.get("HTML", "")
        + "\n"
        + message.get("Text", "")
    )

    match = re.search(
        r"#token=([A-Za-z0-9_-]{43})(?![A-Za-z0-9_-])",
        content
    )

    if not match:
        raise ValueError(
            "Verification token not found in email"
        )

    return match.group(1)


def create_pending_account(client):
    email = create_email()

    status, body = register(client, email)

    if status != 201:
        raise RuntimeError(
            f"Registration failed: {status}"
        )

    message = wait_for_email(email)

    token = extract_token(message)

    return email, body, token


def test_health():
    with urllib.request.urlopen(
        f"{BASE_URL}/api/v1/health",
        timeout=10
    ) as response:
        body = json.loads(response.read())

    check(
        "backend health",
        body.get("data", {}).get("status") == "UP"
    )


def test_registration():
    print("\nRegistration & automatic email delivery")

    client = ApiClient()
    email = create_email()

    status, body = register(client, email)

    if not check("registration returns 201", status == 201):
        raise RuntimeError("Cannot continue registration test")

    data = body.get("data", {})

    check(
        "account pending verification",
        data.get("status") == "PENDING_VERIFICATION"
    )

    check(
        "email is not verified",
        data.get("emailVerified") is False
    )

    check(
        "public id returned",
        bool(data.get("publicId"))
    )

    check(
        "no sensitive fields returned",
        not any(
            field in data
            for field in (
                "password",
                "passwordHash",
                "verificationToken",
                "token",
                "refreshToken",
                "accessToken"
            )
        )
    )

    message = wait_for_email(email)

    check(
        "verification email delivered automatically",
        bool(message)
    )

    check(
        "verification email subject",
        message.get("Subject")
        == "BizOS - Xác thực tài khoản"
    )

    token = extract_token(message)

    check(
        "verification token format",
        len(token) == 43
    )

    check(
        "raw token not exposed in registration response",
        token not in json.dumps(body)
    )

    print(f"Test account: {email}")

    return client, email, token


def test_successful_verification(client, token):
    print("\nSuccessful email verification")

    status, body = verify_email(client, token)

    check(
        "verification returns 200",
        status == 200
    )

    check(
        "account activated",
        body.get("data", {}).get("status") == "ACTIVE"
    )

    check(
        "email verified",
        body.get("data", {}).get("emailVerified") is True
    )


def test_replay_attack(client, token):
    print("\nUsed token and replay attack")

    status, body = verify_email(client, token)

    check(
        "used token rejected",
        status == 409
    )

    check(
        "replay request unsuccessful",
        body.get("success") is False
    )


def test_invalid_token():
    print("\nInvalid verification token")

    client = ApiClient()

    status, _ = verify_email(client, "invalid-token")

    check(
        "malformed token rejected",
        status == 400
    )

    status, _ = verify_email(client, "a" * 43)

    check(
        "unknown token rejected",
        status == 400
    )


def test_resend_and_cooldown():
    print("\nResend verification and cooldown")

    client = ApiClient()

    email, _, original_token = create_pending_account(
        client
    )

    original_ids = {
        message["ID"]
        for message in get_messages(email)
    }

    status, first_body = resend_email(client, email)

    check(
        "resend accepted",
        status == 200
    )

    new_message = wait_for_email(
        email,
        excluded_ids=original_ids
    )

    new_token = extract_token(new_message)

    check(
        "new verification token generated",
        original_token != new_token
    )

    message_count = len(get_messages(email))

    status, second_body = resend_email(client, email)

    check(
        "cooldown returns generic response",
        status == 200
        and first_body.get("code") == second_body.get("code")
        and first_body.get("data") == second_body.get("data")
    )

    time.sleep(2)

    check(
        "cooldown prevents duplicate email",
        len(get_messages(email)) == message_count
    )

    status, _ = verify_email(client, original_token)

    check(
        "old token revoked",
        status == 400
    )

    status, body = verify_email(client, new_token)

    check(
        "new token verifies account",
        status == 200
        and body.get("data", {}).get("status") == "ACTIVE"
    )

    print(f"Test account: {email}")


def test_verified_account_resend(email):
    print("\nVerified account resend")

    client = ApiClient()

    before = len(get_messages(email))

    status, _ = resend_email(client, email)

    check(
        "verified account returns generic response",
        status == 200
    )

    time.sleep(2)

    check(
        "verified account receives no new email",
        len(get_messages(email)) == before
    )


def test_unknown_email():
    print("\nUnknown email")

    client = ApiClient()
    email = create_email()

    status, body = resend_email(client, email)

    check(
        "unknown email returns generic response",
        status == 200
        and body.get("data", {}).get("accepted") is True
    )

    time.sleep(2)

    check(
        "unknown email receives no message",
        len(get_messages(email)) == 0
    )


def test_concurrent_verification():
    print("\nConcurrent email verification")

    client = ApiClient()

    email, _, token = create_pending_account(client)

    clients = [
        ApiClient()
        for _ in range(10)
    ]

    def send_request(api_client):
        status, _ = verify_email(
            api_client,
            token
        )

        return status

    with ThreadPoolExecutor(max_workers=10) as executor:
        statuses = list(
            executor.map(send_request, clients)
        )

    check(
        "only one verification succeeds",
        statuses.count(200) == 1
    )

    check(
        "remaining nine requests rejected",
        statuses.count(409) == 9
    )

    print(f"HTTP statuses: {statuses}")
    print(f"Test account: {email}")


def main():
    print("BizOS Email Verification Integration Test")

    test_health()

    client, email, token = test_registration()

    test_successful_verification(client, token)

    test_replay_attack(client, token)

    test_invalid_token()

    test_resend_and_cooldown()

    test_verified_account_resend(email)

    test_unknown_email()

    test_concurrent_verification()

    print("\nTest summary")
    print(f"Total:  {passed + failed}")
    print(f"Passed: {passed}")
    print(f"Failed: {failed}")

    raise SystemExit(1 if failed else 0)


if __name__ == "__main__":
    main()