import getpass
import http.cookiejar
import json
import os
import urllib.error
import urllib.request
import uuid

BASE_URL = os.getenv(
    "BIZOS_TEST_BASE_URL",
    "http://localhost:8080/api/v1"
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


def require(condition, message):
    if not condition:
        raise RuntimeError(message)


class Device:

    def __init__(self, name):
        self.name = name
        self.cookies = http.cookiejar.CookieJar()

        self.opener = urllib.request.build_opener(
            urllib.request.HTTPCookieProcessor(self.cookies)
        )

        self.csrf = None
        self.access_token = None
        self.session_id = None
        self.user_id = None

    def request(
        self,
        method,
        path,
        body=None,
        authenticated=False,
        csrf=False,
        cookie_override=None
    ):
        headers = {
            "Accept": "application/json",
            "User-Agent": f"BizOS-Session-Test/{self.name}"
        }

        data = None

        if body is not None:
            headers["Content-Type"] = "application/json"
            data = json.dumps(body).encode("utf-8")

        if authenticated and self.access_token:
            headers["Authorization"] = (
                f"Bearer {self.access_token}"
            )

        if csrf and self.csrf:
            headers["X-XSRF-TOKEN"] = self.csrf

        if cookie_override is not None:
            csrf_cookie = next(
                (
                    cookie.value
                    for cookie in self.cookies
                    if cookie.name == "XSRF-TOKEN"
                ),
                None
            )

            cookie_header = (
                f"BIZOS_REFRESH_TOKEN={cookie_override}"
            )

            if csrf_cookie:
                cookie_header += (
                    f"; XSRF-TOKEN={csrf_cookie}"
                )

            headers["Cookie"] = cookie_header

        request = urllib.request.Request(
            BASE_URL + path,
            data=data,
            headers=headers,
            method=method
        )

        try:
            response = self.opener.open(
                request,
                timeout=30
            )
        except urllib.error.HTTPError as error:
            response = error

        with response:
            status = response.code
            response_headers = response.headers
            raw = response.read().decode("utf-8")

        try:
            payload = json.loads(raw)
        except json.JSONDecodeError:
            payload = {}

        return status, payload, response_headers

    def get_csrf(self):
        status, body, _ = self.request(
            "GET",
            "/auth/csrf"
        )

        require(
            status == 200,
            f"{self.name}: unable to obtain CSRF token"
        )

        self.csrf = body["data"]["token"]

    def login(self, email, password):
        self.get_csrf()

        status, body, headers = self.request(
            "POST",
            "/auth/login",
            body={
                "email": email,
                "password": password
            },
            csrf=True
        )

        check(
            f"{self.name}: login returns 200",
            status == 200
        )

        require(
            status == 200,
            f"{self.name}: login failed, "
            f"status={status}, code={body.get('code')}"
        )

        data = body["data"]

        self.access_token = data["accessToken"]
        self.session_id = data["session"]["publicId"]
        self.user_id = data["user"]["publicId"]

        check(
            f"{self.name}: refresh cookie exists",
            self.refresh_cookie() is not None
        )

    def refresh_cookie(self):
        for cookie in self.cookies:
            if cookie.name == "BIZOS_REFRESH_TOKEN":
                return cookie.value

        return None

    def me(self):
        return self.request(
            "GET",
            "/users/me",
            authenticated=True
        )

    def sessions(self):
        return self.request(
            "GET",
            "/auth/sessions",
            authenticated=True
        )

    def revoke(self, session_id):
        return self.request(
            "DELETE",
            f"/auth/sessions/{session_id}",
            authenticated=True,
            csrf=True
        )

    def logout(self, csrf=True):
        return self.request(
            "POST",
            "/auth/logout",
            authenticated=True,
            csrf=csrf
        )

    def logout_all(self):
        return self.request(
            "POST",
            "/auth/logout-all",
            authenticated=True,
            csrf=True
        )

    def refresh(self, raw_token=None):
        return self.request(
            "POST",
            "/auth/refresh",
            csrf=True,
            cookie_override=raw_token
        )


def cookie_cleared(headers):
    cookies = headers.get_all("Set-Cookie") or []

    return any(
        "BIZOS_REFRESH_TOKEN=" in cookie
        and "max-age=0" in cookie.lower()
        for cookie in cookies
    )


def no_store(headers):
    return "no-store" in headers.get(
        "Cache-Control", ""
    ).lower()


def main():
    email = input("Primary test email: ").strip()
    password = getpass.getpass("Primary password: ")

    other_email = input("Secondary test email: ").strip()
    other_password = getpass.getpass("Secondary password: ")

    require(
        email.lower() != other_email.lower(),
        "Two different accounts are required"
    )

    a = Device("A")
    b = Device("B")
    c = Device("C")
    d = Device("D")
    e = Device("E")
    outsider = Device("Outsider")

    print("\n1. health check")

    status, body, _ = a.request("GET", "/health")

    check("Health API returns 200", status == 200)

    require(status == 200, "Backend is unavailable")

    print("\n2. multiple device login")

    a.login(email, password)
    b.login(email, password)
    c.login(email, password)

    require(
        len({
            a.session_id,
            b.session_id,
            c.session_id
        }) == 3,
        "Session IDs must be unique"
    )

    check("Three unique sessions created", True)

    check(
        "All devices belong to same user",
        a.user_id == b.user_id == c.user_id
    )

    print("\n3. current user")

    status, body, headers = a.me()

    check("Current user returns 200", status == 200)

    check(
        "Current user ID matches",
        body.get("data", {}).get("publicId")
        == a.user_id
    )

    check(
        "Current user email matches",
        body.get("data", {}).get("email")
        == email.lower()
    )

    check(
        "Current user cache-control",
        no_store(headers)
    )

    print("\n4. active sessions")

    status, body, headers = a.sessions()

    check("Session list returns 200", status == 200)

    sessions = body.get("data", [])

    session_ids = {
        session["publicId"]
        for session in sessions
    }

    check(
        "All three sessions are present",
        {
            a.session_id,
            b.session_id,
            c.session_id
        }.issubset(session_ids)
    )

    current = [
        session for session in sessions
        if session.get("current")
    ]

    check(
        "Exactly one current session",
        len(current) == 1
    )

    check(
        "Current session belongs to A",
        len(current) == 1
        and current[0]["publicId"] == a.session_id
    )

    check(
        "Only active sessions returned",
        all(
            session.get("status") == "ACTIVE"
            for session in sessions
        )
    )

    check("Session list cache-control", no_store(headers))

    print("\n5. revoke remote device")

    old_b_refresh = b.refresh_cookie()

    status, body, headers = a.revoke(b.session_id)

    check("Revoke B returns 200", status == 200)

    check(
        "Device B revoked",
        body.get("data", {}).get("revoked") is True
    )

    check(
        "Device B is not current session",
        body.get("data", {}).get("current") is False
    )

    check(
        "Device A cookie is not cleared",
        not cookie_cleared(headers)
    )

    check(
        "Device B access token rejected",
        b.me()[0] == 401
    )

    check(
        "Device B refresh token rejected",
        b.refresh(old_b_refresh)[0] == 401
    )

    check("Device A remains active", a.me()[0] == 200)

    check("Device C remains active", c.me()[0] == 200)

    status, body, _ = a.sessions()

    check(
        "Device B removed from active sessions",
        status == 200
        and all(
            session["publicId"] != b.session_id
            for session in body.get("data", [])
        )
    )

    status, body, _ = a.revoke(b.session_id)

    check(
        "Repeated remote revocation is safe",
        status == 200
        and body.get("data", {}).get("revoked") is True
    )

    print("\n6. ownership and invalid sessions")

    outsider.login(other_email, other_password)

    status, body, _ = a.revoke(
        outsider.session_id
    )

    check(
        "Cross-account revocation rejected",
        status == 404
        and body.get("code") == "SESSION_NOT_FOUND"
    )

    status, body, _ = a.sessions()

    check(
        "Other account session is not exposed",
        status == 200
        and all(
            session["publicId"] != outsider.session_id
            for session in body.get("data", [])
        )
    )

    status, body, _ = a.revoke(str(uuid.uuid4()))

    check(
        "Unknown session returns 404",
        status == 404
        and body.get("code") == "SESSION_NOT_FOUND"
    )

    status, _, _ = a.revoke("invalid-uuid")

    check("Invalid UUID returns 400", status == 400)

    check(
        "Other account remains active",
        outsider.me()[0] == 200
    )

    print("\n7. csrf protection")

    status, body, _ = a.logout(csrf=False)

    check(
        "Logout without CSRF rejected",
        status == 403
        and body.get("code") == "INVALID_CSRF_TOKEN"
    )

    check(
        "Session remains active after rejected logout",
        a.me()[0] == 200
    )

    print("\n8. current session logout")

    old_a_refresh = a.refresh_cookie()

    status, body, headers = a.logout()

    check("Logout returns 200", status == 200)

    check(
        "Logout response is successful",
        body.get("code") == "LOGOUT_SUCCESS"
        and body.get("data", {}).get("loggedOut") is True
    )

    check("Refresh cookie cleared", cookie_cleared(headers))

    check("Logout cache-control", no_store(headers))

    check(
        "Device A access token rejected",
        a.me()[0] == 401
    )

    check(
        "Device A refresh token rejected",
        a.refresh(old_a_refresh)[0] == 401
    )

    check(
        "Device C remains authenticated",
        c.me()[0] == 200
    )

    print("\n9. logout all devices")

    d.login(email, password)

    old_c_refresh = c.refresh_cookie()
    old_d_refresh = d.refresh_cookie()

    status, body, headers = d.logout_all()

    check("Logout all returns 200", status == 200)

    check(
        "At least two sessions revoked",
        body.get("data", {}).get("revokedSessions", 0) >= 2
    )

    check(
        "Logout all clears cookie",
        cookie_cleared(headers)
    )

    check("Device C access rejected", c.me()[0] == 401)

    check("Device D access rejected", d.me()[0] == 401)

    check(
        "Device C refresh rejected",
        c.refresh(old_c_refresh)[0] == 401
    )

    check(
        "Device D refresh rejected",
        d.refresh(old_d_refresh)[0] == 401
    )

    check(
        "Logout all does not affect other users",
        outsider.me()[0] == 200
    )

    print("\n10. refresh token reuse detection")

    e.login(email, password)

    original_refresh = e.refresh_cookie()

    require(
        original_refresh is not None,
        "Missing original refresh token"
    )

    status, body, _ = e.refresh()

    check("Refresh rotation succeeds", status == 200)

    require(
        status == 200,
        "Refresh rotation failed"
    )

    e.access_token = body["data"]["accessToken"]

    rotated_refresh = e.refresh_cookie()

    check(
        "Refresh token has rotated",
        rotated_refresh is not None
        and rotated_refresh != original_refresh
    )

    check(
        "Rotated access token is valid",
        e.me()[0] == 200
    )

    status, _, _ = e.refresh(original_refresh)

    check(
        "Reused refresh token rejected",
        status == 401
    )

    check(
        "Reuse detection revokes access token",
        e.me()[0] == 401
    )

    check(
        "Reuse detection revokes child refresh token",
        e.refresh(rotated_refresh)[0] == 401
    )

    print("\n11. cleanup")

    check(
        "Secondary test session logged out",
        outsider.logout()[0] == 200
    )


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        failed += 1
        print(f"\n[ERROR] {error}")

    print("\nTest summary")
    print(f"Passed: {passed}")
    print(f"Failed: {failed}")
    print(f"Total:  {passed + failed}")

    if failed:
        raise SystemExit(1)

    print("ALL SESSION MANAGEMENT TESTS PASSED")