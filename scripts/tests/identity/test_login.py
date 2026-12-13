import getpass
import json
import urllib.request
import urllib.error
import http.cookiejar

BASE_URL = "http://localhost:8080/api/v1"

cookie_jar = http.cookiejar.CookieJar()

opener = urllib.request.build_opener(
    urllib.request.HTTPCookieProcessor(cookie_jar)
)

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


def request(method, path, body=None, headers=None):
    request_headers = {
        "Accept": "application/json",
        **(headers or {})
    }

    data = None

    if body is not None:
        data = json.dumps(body).encode("utf-8")
        request_headers["Content-Type"] = "application/json"

    req = urllib.request.Request(
        BASE_URL + path,
        data=data,
        headers=request_headers,
        method=method
    )

    try:
        with opener.open(req, timeout=30) as response:
            raw = response.read()

            return (
                response.status,
                json.loads(raw) if raw else {},
                response.headers
            )

    except urllib.error.HTTPError as error:
        raw = error.read()

        try:
            body = json.loads(raw)
        except (ValueError, UnicodeDecodeError):
            body = {}

        return error.code, body, error.headers


def main():
    email = input("Test account email: ").strip()
    password = getpass.getpass("Password: ")

    status, body, _ = request(
        "GET",
        "/health"
    )

    check("Health API", status == 200)

    status, body, _ = request(
        "GET",
        "/auth/csrf"
    )

    check("CSRF endpoint", status == 200)

    if status != 200:
        return

    csrf_data = body["data"]

    csrf_headers = {
        csrf_data["headerName"]: csrf_data["token"]
    }

    status, body, _ = request(
        "POST",
        "/auth/login",
        {
            "email": email,
            "password": password
        }
    )

    check("Missing CSRF rejected", status == 403)

    status, body, headers = request(
        "POST",
        "/auth/login",
        {
            "email": email,
            "password": password
        },
        csrf_headers
    )

    check("Valid login HTTP 200", status == 200)

    if status != 200:
        print("Login status:", status)
        print("Error code:", body.get("code"))
        return

    check(
        "Login success flag",
        body.get("success") is True
    )

    check(
        "Login success code",
        body.get("code") == "LOGIN_SUCCESS"
    )

    data = body.get("data", {})

    access_token = data.get("accessToken", "")

    check(
        "Access token returned",
        isinstance(access_token, str)
        and len(access_token.split(".")) == 3
    )

    check(
        "Bearer token type",
        data.get("tokenType") == "Bearer"
    )

    expires_in = data.get("expiresIn", 0)

    check(
        "Access token expiration",
        isinstance(expires_in, int)
        and 0 < expires_in <= 900
    )

    user = data.get("user", {})

    check(
        "User information returned",
        bool(user.get("publicId"))
    )

    check(
        "Correct account email",
        user.get("email") == email.lower()
    )

    check(
        "Account is active",
        user.get("status") == "ACTIVE"
    )

    check(
        "Email is verified",
        user.get("emailVerified") is True
    )

    session = data.get("session", {})

    check(
        "Session information returned",
        bool(session.get("publicId"))
    )

    check(
        "Session expiration returned",
        bool(session.get("expiresAt"))
    )

    cookies = headers.get_all("Set-Cookie") or []

    refresh_cookie = next(
        (
            cookie for cookie in cookies
            if cookie.startswith("BIZOS_REFRESH_TOKEN=")
        ),
        ""
    )

    check(
        "Refresh token cookie returned",
        bool(refresh_cookie)
    )

    check(
        "Refresh cookie HttpOnly",
        "httponly" in refresh_cookie.lower()
    )

    check(
        "Refresh cookie SameSite Lax",
        "samesite=lax" in refresh_cookie.lower()
    )

    check(
        "Refresh cookie path",
        "path=/api/v1/auth" in refresh_cookie.lower()
    )

    check(
        "Cache-Control no-store",
        "no-store" in headers.get(
            "Cache-Control", ""
        ).lower()
    )

    refresh_value = next(
        (
            cookie.value for cookie in cookie_jar
            if cookie.name == "BIZOS_REFRESH_TOKEN"
        ),
        ""
    )

    check(
        "Refresh token absent from JSON",
        bool(refresh_value)
        and refresh_value not in json.dumps(body)
    )

    print("\nSession public ID:", session.get("publicId"))


if __name__ == "__main__":
    try:
        main()
    finally:
        print("\nLogin test summary")
        print(f"Passed: {passed}")
        print(f"Failed: {failed}")

    raise SystemExit(
        0 if failed == 0 else 1
    )