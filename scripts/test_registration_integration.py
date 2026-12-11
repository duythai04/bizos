import http.cookiejar
import json
import secrets
import sys
import urllib.error
import urllib.request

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
        with client.open(req, timeout=30) as response:
            return response.status, json.loads(response.read())

    except urllib.error.HTTPError as error:
        body = error.read().decode("utf-8")

        try:
            body = json.loads(body)
        except json.JSONDecodeError:
            body = {"message": body}

        return error.code, body


def check(name, condition):
    global passed, failed

    if condition:
        passed += 1
        print(f"[PASS] {name}")
    else:
        failed += 1
        print(f"[FAIL] {name}")


def main():
    status, body = request("GET", "/health")

    check("backend health", status == 200)

    if status != 200:
        return 1

    status, body = request("GET", "/auth/csrf")

    check("csrf initialization", status == 200)

    if status != 200:
        return 1

    csrf_token = body["data"]["token"]

    email = (
        f"registration-integration-{secrets.token_hex(6)}"
        "@example.com"
    )

    payload = {
        "fullName": "Registration Integration Test",
        "email": email,
        "password": "BizOS-Test-Password-2026",
        "confirmPassword": "BizOS-Test-Password-2026"
    }

    status, body = request(
        "POST",
        "/auth/register",
        payload
    )

    check(
        "registration without csrf",
        status == 403
        and body.get("code") == "INVALID_CSRF_TOKEN"
    )

    status, body = request(
        "POST",
        "/auth/register",
        payload,
        csrf_token
    )

    check(
        "registration successful",
        status == 201
        and body.get("success") is True
    )

    if status != 201:
        print(f"Registration failed: {body.get('code')}")
        return 1

    data = body.get("data", {})

    check(
        "account pending verification",
        data.get("status") == "PENDING_VERIFICATION"
    )

    check(
        "email not verified",
        data.get("emailVerified") is False
    )

    check(
        "public user id returned",
        bool(data.get("publicId"))
    )

    sensitive_fields = {
        "password",
        "passwordHash",
        "token",
        "verificationToken",
        "verificationUrl",
        "rawToken",
        "accessToken",
        "refreshToken"
    }

    check(
        "response excludes sensitive data",
        not sensitive_fields.intersection(data)
        and not sensitive_fields.intersection(body)
    )

    status, body = request(
        "POST",
        "/auth/register",
        payload,
        csrf_token
    )

    check(
        "duplicate email rejected",
        status == 409
        and body.get("code") == "EMAIL_ALREADY_EXISTS"
    )

    invalid_payload = {
        **payload,
        "email": "invalid-email"
    }

    status, body = request(
        "POST",
        "/auth/register",
        invalid_payload,
        csrf_token
    )

    check("invalid email rejected", status == 400)

    print()
    print(f"Test account: {email}")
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