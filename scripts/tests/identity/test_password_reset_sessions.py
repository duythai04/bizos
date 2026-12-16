import json
import getpass
import re
import urllib.request
import urllib.error
import http.cookiejar

BASE_URL = "http://localhost:8080/api/v1"
TEST_EMAIL = "login.test@bizos.local"

results = []


class ApiClient:

    def __init__(self, device_name):
        self.device_name = device_name
        self.access_token = None
        self.session_id = None

        self.cookies = http.cookiejar.CookieJar()

        self.opener = urllib.request.build_opener(
            urllib.request.HTTPCookieProcessor(
                self.cookies
            )
        )

        self.csrf = self.get_csrf()

    def get_csrf(self):
        request = urllib.request.Request(
            f"{BASE_URL}/auth/csrf",
            headers={
                "Accept": "application/json",
                "User-Agent": self.device_name,
                "Cache-Control": "no-cache"
            },
            method="GET"
        )

        with self.opener.open(
            request,
            timeout=30
        ) as response:
            body = json.load(response)

            csrf = body["data"]

            if not csrf.get("headerName"):
                raise RuntimeError("Missing CSRF header name")

            if not csrf.get("token"):
                raise RuntimeError("Missing CSRF token")

            return csrf

    def refresh_csrf(self):
        self.csrf = self.get_csrf()

    def request(
        self,
        method,
        path,
        payload=None,
        authenticated=False
    ):
        method = method.upper()

        headers = {
            "Accept": "application/json",
            "User-Agent": self.device_name
        }

        data = None

        if method in ("POST", "PUT", "PATCH", "DELETE"):
            self.refresh_csrf()

            headers[self.csrf["headerName"]] = (
                self.csrf["token"]
            )

        if payload is not None:
            headers["Content-Type"] = "application/json"
            data = json.dumps(payload).encode("utf-8")

        if authenticated and self.access_token:
            headers["Authorization"] = (
                f"Bearer {self.access_token}"
            )

        request = urllib.request.Request(
            f"{BASE_URL}{path}",
            data=data,
            headers=headers,
            method=method
        )

        if path == "/auth/refresh":
            self.cookies.add_cookie_header(request)

            cookie_header = request.get_header("Cookie", "")

            sent_cookies = {}

            for item in cookie_header.split(";"):
                name, separator, value = item.strip().partition("=")

                if separator:
                    sent_cookies[name] = value

            csrf_header_name = self.csrf["headerName"]

            csrf_header_value = next(
                (
                    value
                    for name, value in request.header_items()
                    if name.lower() == csrf_header_name.lower()
                ),
                None
            )

            csrf_cookie_value = sent_cookies.get("XSRF-TOKEN")

            print("\nRefresh request diagnostics")
            print("Method:", request.get_method())
            print("URL:", request.full_url)
            print("Body length:", len(data or b""))
            print("Cookie names:", list(sent_cookies))
            print("CSRF header present:", csrf_header_value is not None)
            print("CSRF cookie present:", csrf_cookie_value is not None)
            print(
                "CSRF header matches cookie:",
                csrf_header_value is not None
                and csrf_cookie_value is not None
                and csrf_header_value == csrf_cookie_value
            )
            print(
                "Refresh cookie present:",
                bool(sent_cookies.get("BIZOS_REFRESH_TOKEN"))
            )

        try:
            with self.opener.open(
                request,
                timeout=30
            ) as response:
                return response.status, json.load(response)

        except urllib.error.HTTPError as error:
            try:
                body = json.load(error)

            except (ValueError, UnicodeError):
                body = {
                    "success": False,
                    "code": "NON_JSON_RESPONSE",
                    "message": "Server returned a non-JSON error"
                }

            return error.code, body

    def login(self, email, password):
        status, body = self.request(
            "POST",
            "/auth/login",
            {
                "email": email,
                "password": password
            }
        )

        if status == 200:
            data = body["data"]

            self.access_token = data["accessToken"]
            self.session_id = data["session"]["publicId"]

        return status, body

    def current_user(self):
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

    def refresh(self):
        return self.request(
            "POST",
            "/auth/refresh",
            {}
        )

    def forgot_password(self, email):
        return self.request(
            "POST",
            "/auth/forgot-password",
            {
                "email": email
            }
        )

    def reset_password(self, token, password):
        return self.request(
            "POST",
            "/auth/reset-password",
            {
                "token": token,
                "password": password,
                "confirmPassword": password
            }
        )

    def has_refresh_cookie(self):
        return any(
            cookie.name == "BIZOS_REFRESH_TOKEN"
            and bool(cookie.value)
            and not cookie.is_expired()
            for cookie in self.cookies
        )


def print_response(name, status, body):
    print(f"\n{name}")
    print("HTTP Status:", status)
    print("Code:", body.get("code"))
    print("Message:", body.get("message"))


def check(name, condition):
    passed = bool(condition)

    results.append(passed)

    print(
        f"[{'PASS' if passed else 'FAIL'}] {name}"
    )

    if not passed:
        raise RuntimeError(f"Test failed: {name}")


def main():
    print("BizOS Password Reset Session Testing")

    old_password = getpass.getpass(
        "Current account password: "
    )

    new_password = getpass.getpass(
        "New account password: "
    )

    confirm_password = getpass.getpass(
        "Confirm new password: "
    )

    if new_password != confirm_password:
        raise ValueError("Passwords do not match")

    if old_password == new_password:
        raise ValueError("New password must differ")

    if len(new_password) < 12:
        raise ValueError("Minimum password length is 12")

    if len(new_password.encode("utf-8")) > 72:
        raise ValueError("Maximum password size is 72 bytes")

    if not new_password.strip():
        raise ValueError("Password must not be blank")

    devices = {
        "A": ApiClient("BizOS-Test-Laptop"),
        "B": ApiClient("BizOS-Test-Mobile"),
        "C": ApiClient("BizOS-Test-Tablet")
    }

    reset_client = ApiClient(
        "BizOS-Test-Password-Reset"
    )

    print("\n[GROUP 01] multi-device login")

    for name, client in devices.items():
        status, body = client.login(
            TEST_EMAIL,
            old_password
        )

        if status != 200:
            print_response(
                f"Device {name} login response",
                status,
                body
            )

        check(
            f"device {name} login successful",
            status == 200
            and body.get("code") == "LOGIN_SUCCESS"
            and client.access_token is not None
            and client.session_id is not None
            and client.has_refresh_cookie()
        )

        print(f"Session {name}: {client.session_id}")

    print("\n[GROUP 02] access before password reset")

    for name, client in devices.items():
        status, body = client.current_user()

        if status != 200:
            print_response(
                f"Device {name} current user response",
                status,
                body
            )

        check(
            f"device {name} access token is valid",
            status == 200
            and body.get("success") is True
        )

    old_session_ids = {
        client.session_id
        for client in devices.values()
    }

    check(
        "three independent sessions created",
        len(old_session_ids) == 3
    )

    print("\n[GROUP 03] password reset")

    status, body = reset_client.forgot_password(
        TEST_EMAIL
    )

    print_response(
        "Forgot password response",
        status,
        body
    )

    check(
        "forgot password request accepted",
        status == 200
        and body.get("code")
        == "FORGOT_PASSWORD_ACCEPTED"
    )

    print("\nOpen Mailpit at http://localhost:8025")
    print("Find the latest password reset email.")
    print("Verify that the email was just created.")
    print("Do not use an expired or previously issued token.")
    print("Copy only the token from the reset link.")

    token = getpass.getpass(
        "Password reset token: "
    ).strip()

    if not re.fullmatch(r"[A-Za-z0-9_-]{43}", token):
        raise ValueError("Invalid reset token format")

    status, body = reset_client.reset_password(
        token,
        new_password
    )

    print_response(
        "Password reset response",
        status,
        body
    )

    check(
        "password reset successful",
        status == 200
        and body.get("code")
        == "PASSWORD_RESET_SUCCESS"
    )

    print("\nPassword has been changed successfully.")
    print("Use the new password for subsequent tests.")

    print("\n[GROUP 04] old access token revocation")

    for name, client in devices.items():
        status, body = client.current_user()

        print(
            f"Device {name}: "
            f"HTTP {status}, "
            f"code={body.get('code')}"
        )

        check(
            f"device {name} old access token rejected",
            status == 401
        )

    print("\n[GROUP 05] old refresh token revocation")

    for name, client in devices.items():

        if not client.has_refresh_cookie():
            raise RuntimeError(
                f"Device {name} refresh cookie is missing"
            )

        status, body = client.refresh()

        print(
            f"Device {name}: "
            f"HTTP {status}, "
            f"code={body.get('code')}"
        )

        check(
            f"device {name} old refresh token rejected",
            status == 401
            and body.get("code")
            == "INVALID_REFRESH_TOKEN"
        )

    print("\n[GROUP 06] credential verification")

    old_client = ApiClient(
        "BizOS-Test-Old-Password"
    )

    status, body = old_client.login(
        TEST_EMAIL,
        old_password
    )

    print_response(
        "Old password login response",
        status,
        body
    )

    check(
        "old password rejected",
        status == 401
        and body.get("code")
        == "INVALID_CREDENTIALS"
    )

    new_client = ApiClient(
        "BizOS-Test-New-Password"
    )

    status, body = new_client.login(
        TEST_EMAIL,
        new_password
    )

    print_response(
        "New password login response",
        status,
        body
    )

    check(
        "new password accepted",
        status == 200
        and body.get("code") == "LOGIN_SUCCESS"
        and new_client.access_token is not None
        and new_client.session_id is not None
        and new_client.has_refresh_cookie()
    )

    status, body = new_client.current_user()

    check(
        "new access token is valid",
        status == 200
        and body.get("success") is True
    )

    check(
        "new session differs from old sessions",
        new_client.session_id not in old_session_ids
    )

    print("\n[GROUP 07] active session verification")

    status, body = new_client.sessions()

    print_response(
        "Active sessions response",
        status,
        body
    )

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

    for session in active_sessions:
        print(
            "Session:",
            session.get("publicId"),
            "| Status:",
            session.get("status"),
            "| Current:",
            session.get("current")
        )

    check(
        "only new session remains active",
        status == 200
        and len(active_sessions) == 1
        and active_sessions[0].get("publicId")
        == new_client.session_id
    )

    print("\nNew session:", new_client.session_id)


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
            and total == 20
            and failed == 0
        )

        print("\nTest summary")
        print("Expected: 20")
        print(f"Total: {total}")
        print(f"Passed: {passed}")
        print(f"Failed: {failed}")
        print(f"Not executed: {max(0, 20 - total)}")

        print(
            "Final result:",
            "PASS" if completed else "FAIL"
        )

        exit_code = 0 if completed else 1

    raise SystemExit(exit_code)