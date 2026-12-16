import getpass
import hmac
import urllib.request

from test_password_reset_sessions import ApiClient

TEST_EMAIL = "login.test@bizos.local"


def inspect_cookies(client):
    print("\nCookie information")

    for cookie in client.cookies:
        print(
            f"Name: {cookie.name}"
            f" | Domain: {cookie.domain}"
            f" | Path: {cookie.path}"
            f" | Secure: {cookie.secure}"
            f" | Expired: {cookie.is_expired()}"
            f" | Length: {len(cookie.value or '')}"
        )


def inspect_csrf(client):
    csrf = client.csrf

    token = csrf.get("token", "")

    cookie = next(
        (
            item for item in client.cookies
            if item.name == "XSRF-TOKEN"
        ),
        None
    )

    print("\nCSRF information")
    print("Header name:", csrf.get("headerName"))
    print("Header token length:", len(token))

    if cookie is None:
        print("CSRF cookie: MISSING")
        return

    print("Cookie token length:", len(cookie.value))

    print(
        "Header equals cookie:",
        hmac.compare_digest(token, cookie.value)
    )


def inspect_request_cookies(client):
    request = urllib.request.Request(
        "http://localhost:8080/api/v1/auth/refresh",
        method="POST"
    )

    client.cookies.add_cookie_header(request)

    header = request.get_header("Cookie", "")

    names = [
        item.split("=", 1)[0].strip()
        for item in header.split(";")
        if "=" in item
    ]

    print("\nRefresh request cookie names:", names)


def main():
    print("BizOS CSRF Refresh Debug")

    password = getpass.getpass("Current password: ")

    client = ApiClient("BizOS-CSRF-Debug")

    print("\n[STEP 01] initial csrf")

    inspect_cookies(client)
    inspect_csrf(client)

    print("\n[STEP 02] login")

    status, body = client.login(
        TEST_EMAIL,
        password
    )

    print("HTTP Status:", status)
    print("Code:", body.get("code"))

    if status != 200:
        raise SystemExit("Login failed")

    inspect_cookies(client)
    inspect_csrf(client)

    print("\n[STEP 03] current user")

    status, body = client.current_user()

    print("HTTP Status:", status)
    print("Code:", body.get("code"))

    inspect_cookies(client)
    inspect_csrf(client)

    print("\n[STEP 04] reload csrf")

    client.csrf = client.get_csrf()

    inspect_cookies(client)
    inspect_csrf(client)
    inspect_request_cookies(client)

    print("\n[STEP 05] refresh")

    status, body = client.refresh()

    print("HTTP Status:", status)
    print("Code:", body.get("code"))
    print("Message:", body.get("message"))

    inspect_cookies(client)
    inspect_csrf(client)

    print("\nDebug completed")


if __name__ == "__main__":
    main()