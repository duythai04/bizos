import json
import uuid
import http.cookiejar
import urllib.request
import urllib.error

BASE_URL = "http://127.0.0.1:8080/api/v1"

passed = 0
failed = 0

cookie_jar = http.cookiejar.CookieJar()

opener = urllib.request.build_opener(
    urllib.request.HTTPCookieProcessor(cookie_jar)
)


def check(name, condition):
    global passed, failed

    if condition:
        passed += 1
        print(f"[PASS] {name}")
    else:
        failed += 1
        print(f"[FAIL] {name}")


def request(method, path, data=None, csrf_token=None):
    headers = {
        "Accept": "application/json"
    }

    payload = None

    if data is not None:
        headers["Content-Type"] = "application/json"
        payload = json.dumps(data).encode("utf-8")

    if csrf_token:
        headers["X-XSRF-TOKEN"] = csrf_token

    req = urllib.request.Request(
        BASE_URL + path,
        data=payload,
        headers=headers,
        method=method
    )

    try:
        with opener.open(req, timeout=15) as response:
            return (
                response.status,
                json.loads(response.read().decode()),
                response.headers
            )

    except urllib.error.HTTPError as error:
        raw_body = error.read().decode()

        try:
            body = json.loads(raw_body)
        except json.JSONDecodeError:
            body = {"raw": raw_body}

        return error.code, body, error.headers


def login(email, csrf_token):
    return request(
        "POST",
        "/auth/login",
        {
            "email": email,
            "password": "InvalidPassword123!"
        },
        csrf_token
    )


def has_refresh_cookie(headers):
    cookies = headers.get_all("Set-Cookie") or []

    return any(
        "BIZOS_REFRESH_TOKEN=" in cookie
        for cookie in cookies
    )


def main():
    print("\nBizOS Login Rate Limit HTTP Test\n")

    status, body, headers = request(
        "GET",
        "/health"
    )

    check("Backend health", status == 200)

    status, body, headers = request(
        "GET",
        "/auth/csrf"
    )

    check("CSRF endpoint", status == 200)

    if status != 200:
        raise RuntimeError("Cannot obtain CSRF token")

    csrf_token = body["data"]["token"]

    email = (
        f"rate-limit-{uuid.uuid4().hex}"
        "@example.com"
    )

    print("\nTesting IP + Email limit\n")

    for attempt in range(1, 6):
        status, body, headers = login(
            email,
            csrf_token
        )

        print(f"Attempt {attempt}: HTTP {status}")

        check(
            f"Attempt {attempt} reaches credential handling",
            status in (401, 500)
        )

    status, body, headers = login(
        email,
        csrf_token
    )

    print(f"Attempt 6: HTTP {status}")

    check(
        "Sixth attempt rejected",
        status == 429
    )

    check(
        "Correct rate limit error code",
        body.get("code") == "TOO_MANY_ATTEMPTS"
    )

    check(
        "Response success is false",
        body.get("success") is False
    )

    retry_after = headers.get("Retry-After")

    check(
        "Retry-After header exists",
        retry_after is not None
    )

    check(
        "Retry-After is valid",
        retry_after is not None
        and retry_after.isdigit()
        and 0 < int(retry_after) <= 300
    )

    check(
        "No refresh token cookie",
        not has_refresh_cookie(headers)
    )

    check(
        "Response is not cached",
        "no-store" in headers.get("Cache-Control", "")
    )

    status, body, headers = login(
        email,
        csrf_token
    )

    check(
        "Repeated attempt remains blocked",
        status == 429
    )

    another_email = (
        f"independent-{uuid.uuid4().hex}"
        "@example.com"
    )

    status, body, headers = login(
        another_email,
        csrf_token
    )

    check(
        "Different email has independent identity counter",
        status in (401, 500)
    )

    print("\nTest Summary")
    print(f"Passed: {passed}")
    print(f"Failed: {failed}")
    print(f"Total: {passed + failed}")

    if failed:
        raise SystemExit(1)

    print("\nALL RATE LIMIT CHECKS PASSED")


if __name__ == "__main__":
    main()