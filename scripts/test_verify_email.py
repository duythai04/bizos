import json
import secrets
import sys
import urllib.error
import urllib.request
import http.cookiejar

BASE_URL = "http://localhost:8080/api/v1"

cookie_jar = http.cookiejar.CookieJar()

client = urllib.request.build_opener(
    urllib.request.HTTPCookieProcessor(cookie_jar)
)

passed = 0
failed = 0


def request(method, path, payload=None, csrf_token=None):
    headers = {
        "Accept": "application/json"
    }

    data = None

    if payload is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(payload).encode("utf-8")

    if csrf_token:
        headers["X-XSRF-TOKEN"] = csrf_token

    req = urllib.request.Request(
        BASE_URL + path,
        data=data,
        headers=headers,
        method=method
    )

    try:
        with client.open(req, timeout=10) as response:
            return response.status, json.loads(response.read())

    except urllib.error.HTTPError as error:
        body = error.read().decode("utf-8")

        try:
            body = json.loads(body)
        except json.JSONDecodeError:
            body = {"message": body}

        return error.code, body


def check(name, actual_status, expected_status,
          body=None, expected_code=None):

    global passed, failed

    status_valid = actual_status == expected_status

    code_valid = (
        expected_code is None
        or (
            isinstance(body, dict)
            and body.get("code") == expected_code
        )
    )

    if status_valid and code_valid:
        passed += 1
        print(f"[PASS] {name}")
    else:
        failed += 1
        print(f"[FAIL] {name}")
        print(f"  expected status: {expected_status}")
        print(f"  actual status:   {actual_status}")

        if expected_code:
            print(f"  expected code:   {expected_code}")
            print(f"  actual code:     {body.get('code')}")


def main():
    status, body = request("GET", "/health")

    check("backend health", status, 200)

    if status != 200:
        return 1

    status, body = request("GET", "/auth/csrf")

    check("csrf initialization", status, 200)

    if status != 200:
        return 1

    csrf_token = body["data"]["token"]

    status, body = request(
        "POST",
        "/auth/verify-email",
        {"token": "invalid-token"}
    )

    check(
        "request without csrf",
        status,
        403,
        body,
        "INVALID_CSRF_TOKEN"
    )

    status, body = request(
        "POST",
        "/auth/verify-email",
        {"token": "invalid-token"},
        csrf_token
    )

    check("malformed token", status, 400)

    status, body = request(
        "POST",
        "/auth/verify-email",
        {"token": ""},
        csrf_token
    )

    check("empty token", status, 400)

    status, body = request(
        "POST",
        "/auth/verify-email",
        {},
        csrf_token
    )

    check("missing token", status, 400)

    status, body = request(
        "POST",
        "/auth/verify-email",
        {"token": None},
        csrf_token
    )

    check("null token", status, 400)

    status, body = request(
        "POST",
        "/auth/verify-email",
        {"token": secrets.token_urlsafe(32)},
        csrf_token
    )

    check(
        "unknown token",
        status,
        400,
        body,
        "INVALID_TOKEN"
    )

    print()
    print(f"Total:  {passed + failed}")
    print(f"Passed: {passed}")
    print(f"Failed: {failed}")

    return 0 if failed == 0 else 1


if __name__ == "__main__":
    try:
        sys.exit(main())
    except urllib.error.URLError as error:
        print(f"Connection failed: {error.reason}")
        sys.exit(1)