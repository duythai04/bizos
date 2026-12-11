import json
import uuid
import urllib.request
import urllib.error
import http.cookiejar

from concurrent.futures import ThreadPoolExecutor

BASE_URL = "http://127.0.0.1:8080"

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


def create_client():
    cookies = http.cookiejar.CookieJar()

    opener = urllib.request.build_opener(
        urllib.request.HTTPCookieProcessor(cookies)
    )

    with opener.open(
        f"{BASE_URL}/api/v1/auth/csrf",
        timeout=15
    ) as response:
        body = json.loads(response.read())

    return opener, body["data"]["token"]


def post(client, path, payload):
    opener, csrf_token = client

    request = urllib.request.Request(
        f"{BASE_URL}{path}",
        data=json.dumps(payload).encode(),
        headers={
            "Content-Type": "application/json",
            "X-XSRF-TOKEN": csrf_token
        },
        method="POST"
    )

    try:
        with opener.open(request, timeout=30) as response:
            return (
                response.status,
                response.headers,
                json.loads(response.read())
            )

    except urllib.error.HTTPError as error:
        raw = error.read()

        try:
            body = json.loads(raw)
        except ValueError:
            body = {}

        return error.code, error.headers, body


def test_registration():
    client = create_client()
    statuses = []
    last_headers = {}
    last_body = {}

    for _ in range(6):
        email = f"rate-limit-{uuid.uuid4().hex}@example.com"

        status, last_headers, last_body = post(
            client,
            "/api/v1/auth/register",
            {
                "fullName": "Rate Limit Test",
                "email": email,
                "password": "TestPassword123!",
                "confirmPassword": "TestPassword123!"
            }
        )

        statuses.append(status)

    check(
        "first five registration requests allowed",
        statuses[:5] == [201] * 5
    )

    check(
        "sixth registration request rejected",
        statuses[5] == 429
    )

    check(
        "registration retry-after header",
        last_headers.get("Retry-After") is not None
    )

    check(
        "registration error code",
        last_body.get("code") == "TOO_MANY_ATTEMPTS"
    )


def test_resend():
    client = create_client()

    email = f"resend-limit-{uuid.uuid4().hex}@example.com"

    first = post(
        client,
        "/api/v1/auth/resend-verification",
        {"email": email}
    )

    second = post(
        client,
        "/api/v1/auth/resend-verification",
        {"email": email}
    )

    check(
        "first resend accepted",
        first[0] == 200
    )

    check(
        "cooldown response remains generic",
        second[0] == 200
        and first[2].get("code") == second[2].get("code")
        and first[2].get("data") == second[2].get("data")
    )

    statuses = []

    for _ in range(19):
        status, _, _ = post(
            client,
            "/api/v1/auth/resend-verification",
            {"email": email}
        )

        statuses.append(status)

    check(
        "resend ip limit enforced",
        statuses[:18] == [200] * 18
        and statuses[18] == 429
    )


def test_concurrent_verification():
    clients = [create_client() for _ in range(20)]

    def send_request(client):
        return post(
            client,
            "/api/v1/auth/verify-email",
            {"token": "a" * 43}
        )[0]

    with ThreadPoolExecutor(max_workers=20) as executor:
        statuses = list(
            executor.map(send_request, clients)
        )

    allowed = statuses.count(400)
    rejected = statuses.count(429)

    check(
        "ten verification requests reach business service",
        allowed == 10
    )

    check(
        "ten concurrent verification requests rate limited",
        rejected == 10
    )

    print(f"Verification statuses: {statuses}")


def main():
    test_registration()
    test_resend()
    test_concurrent_verification()

    print()
    print(f"Total:  {passed + failed}")
    print(f"Passed: {passed}")
    print(f"Failed: {failed}")

    raise SystemExit(1 if failed else 0)


if __name__ == "__main__":
    main()