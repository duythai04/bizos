import argparse
import copy
import json
import secrets

from dataclasses import dataclass
from getpass import getpass
from http.cookiejar import CookieJar
from http.cookies import SimpleCookie

from urllib.error import HTTPError, URLError
from urllib.request import (
    Request,
    HTTPCookieProcessor,
    HTTPRedirectHandler,
    build_opener,
)


BASE_URL = "http://127.0.0.1:8080"

TEST_EMAIL = "login.test@bizos.local"

CHANGE_PASSWORD_PATH = "/api/v1/auth/change-password"

LOGIN_PATH = "/api/v1/auth/login"

REFRESH_PATH = "/api/v1/auth/refresh"

LOGOUT_PATH = "/api/v1/auth/logout"

CURRENT_USER_PATH = "/api/v1/users/me"


class TestFailure(Exception):
    pass


class NoRedirectHandler(HTTPRedirectHandler):

    def redirect_request(
        self,
        request,
        response,
        code,
        message,
        headers,
        new_url,
    ):
        return None


@dataclass(repr=False)
class ApiResponse:

    status: int

    body: dict

    headers: object


@dataclass(repr=False)
class AuthSession:

    client: object

    access_token: str

    user_public_id: str

    session_public_id: str

    refresh_cookie: object


def check(condition, label):

    if not condition:

        raise TestFailure(label)

    print(f"[PASS] {label}")


def expect_status(response, expected, label, code=None):

    if response.status != expected:

        raise TestFailure(
            f"{label}: expected {expected}, "
            f"received {response.status}, "
            f"code={response.body.get('code')}"
        )

    if code is not None:

        if response.body.get("code") != code:

            raise TestFailure(
                f"{label}: expected code {code}, "
                f"received {response.body.get('code')}"
            )

    print(f"[PASS] {label}: {response.status}")


class ApiClient:

    def __init__(self):

        self.cookies = CookieJar()

        self.opener = build_opener(
            HTTPCookieProcessor(self.cookies),

            NoRedirectHandler(),
        )

    def request(
        self,
        method,
        path,
        payload=None,
        access_token=None,
        csrf=False,
    ):

        headers = {
            "Accept": "application/json",
        }

        if access_token:

            headers["Authorization"] = (
                f"Bearer {access_token}"
            )

        if csrf:

            header_name, token = self.get_csrf()

            headers[header_name] = token

        data = None

        if payload is not None:

            headers["Content-Type"] = "application/json"

            data = json.dumps(payload).encode("utf-8")

        request = Request(
            BASE_URL + path,

            data=data,

            headers=headers,

            method=method,
        )

        try:

            response = self.opener.open(
                request,

                timeout=15,
            )

        except HTTPError as error:

            response = error

        except (URLError, TimeoutError):

            raise TestFailure(
                "Không thể kết nối hoặc yêu cầu quá thời gian chờ"
            ) from None

        with response:

            raw_body = response.read()

            try:

                body = json.loads(
                    raw_body.decode("utf-8")
                )

                if not isinstance(body, dict):

                    body = {}

            except (ValueError, UnicodeError):

                body = {}

            return ApiResponse(
                status=response.code,

                body=body,

                headers=response.headers,
            )

    def get_csrf(self):

        response = self.request(
            "GET",

            "/api/v1/auth/csrf",
        )

        if response.status != 200:

            raise TestFailure(
                f"CSRF initialization failed: {response.status}"
            )

        data = response.body.get("data", {})

        header_name = data.get("headerName")

        token = data.get("token")

        if not header_name or not token:

            raise TestFailure(
                "Invalid CSRF response"
            )

        return header_name, token


def login_request(client, password):

    return client.request(
        "POST",

        LOGIN_PATH,

        payload={
            "email": TEST_EMAIL,

            "password": password,
        },

        csrf=True,
    )


def find_refresh_cookie(client, response):

    for header in response.headers.get_all(
        "Set-Cookie",

        [],
    ):

        parsed = SimpleCookie()

        parsed.load(header)

        for morsel in parsed.values():

            if not morsel["httponly"]:

                continue

            if not morsel.value:

                continue

            for cookie in client.cookies:

                if (
                    cookie.name == morsel.key
                    and cookie.value == morsel.value
                ):

                    return copy.copy(cookie)

    raise TestFailure(
        "Login response did not contain a refresh token cookie"
    )


def accept_login(client, response, label):

    expect_status(
        response,

        200,

        label,

        "LOGIN_SUCCESS",
    )

    data = response.body.get("data", {})

    user = data.get("user", {})

    session = data.get("session", {})

    access_token = data.get("accessToken")

    if (
        user.get("email") != TEST_EMAIL
        or not user.get("publicId")
        or not session.get("publicId")
        or not access_token
    ):

        raise TestFailure(
            "Unexpected login response or user identity"
        )

    cookie = find_refresh_cookie(
        client,

        response,
    )

    return AuthSession(
        client=client,

        access_token=access_token,

        user_public_id=user["publicId"],

        session_public_id=session["publicId"],

        refresh_cookie=cookie,
    )


def login(password, label):

    client = ApiClient()

    response = login_request(
        client,

        password,
    )

    return accept_login(
        client,

        response,

        label,
    )


def password_payload(current_password, new_password, confirm=None):

    return {
        "currentPassword": current_password,

        "newPassword": new_password,

        "confirmPassword": (
            new_password
            if confirm is None
            else confirm
        ),
    }


def change_password(
    session,
    current_password,
    new_password,
    confirm=None,
    csrf=True,
):

    return session.client.request(
        "POST",

        CHANGE_PASSWORD_PATH,

        payload=password_payload(
            current_password,

            new_password,

            confirm,
        ),

        access_token=session.access_token,

        csrf=csrf,
    )


def verify_current_user(session, label, expected=200):

    response = session.client.request(
        "GET",

        CURRENT_USER_PATH,

        access_token=session.access_token,
    )

    expect_status(
        response,

        expected,

        label,
    )

    if expected == 200:

        check(
            response.body.get("data", {}).get("publicId")
            == session.user_public_id,

            f"{label}: correct user identity",
        )


def has_refresh_cookie(session):

    return any(
        cookie.name == session.refresh_cookie.name
        and cookie.value == session.refresh_cookie.value

        for cookie in session.client.cookies
    )


def verify_cookie_cleared(session, response):

    cleared = False

    for header in response.headers.get_all(
        "Set-Cookie",

        [],
    ):

        parsed = SimpleCookie()

        parsed.load(header)

        morsel = parsed.get(
            session.refresh_cookie.name
        )

        if morsel is not None:

            if (
                morsel.value == ""
                and morsel["max-age"] == "0"
            ):

                cleared = True

    check(
        cleared,

        "Refresh token clearing header",
    )

    check(
        not has_refresh_cookie(session),

        "Refresh cookie removed from client cookie jar",
    )


def verify_revoked_refresh_cookie(session, label):

    client = ApiClient()

    client.cookies.set_cookie(
        copy.copy(session.refresh_cookie)
    )

    response = client.request(
        "POST",

        REFRESH_PATH,

        csrf=True,
    )

    expect_status(
        response,

        401,

        label,

        "INVALID_REFRESH_TOKEN",
    )


def verify_success_response(response, minimum_revoked_sessions):

    data = response.body.get("data", {})

    check(
        data.get("passwordChanged") is True,

        "Password changed flag",
    )

    check(
        data.get("reauthenticationRequired") is True,

        "Reauthentication required",
    )

    revoked_sessions = data.get("revokedSessions")

    check(
        isinstance(revoked_sessions, int)
        and revoked_sessions >= minimum_revoked_sessions,

        "Expected sessions revoked",
    )


def logout_if_active(session):

    if session is None:

        return

    response = session.client.request(
        "GET",

        CURRENT_USER_PATH,

        access_token=session.access_token,
    )

    if response.status == 401:

        return

    expect_status(
        response,

        200,

        "Check cleanup session",
    )

    response = session.client.request(
        "POST",

        LOGOUT_PATH,

        access_token=session.access_token,

        csrf=True,
    )

    expect_status(
        response,

        200,

        "Logout cleanup session",
    )


def restore_original_password(
    original_password,
    temporary_password,
    temporary_session=None,
):

    if temporary_session is None:

        print(
            "[INFO] Checking which password is currently active"
        )

        client = ApiClient()

        response = login_request(
            client,

            temporary_password,
        )

        if response.status == 401:

            expect_status(
                response,

                401,

                "Temporary password is not active",

                "INVALID_CREDENTIALS",
            )

            return login(
                original_password,

                "Verify original password remains active",
            )

        temporary_session = accept_login(
            client,

            response,

            "Recovery login with temporary password",
        )

    response = change_password(
        temporary_session,

        temporary_password,

        original_password,
    )

    expect_status(
        response,

        200,

        "Restore original password",

        "PASSWORD_CHANGED",
    )

    verify_success_response(
        response,

        minimum_revoked_sessions=1,
    )

    return login(
        original_password,

        "Login with restored original password",
    )


def verify_rate_limit(session, original_password):

    response = change_password(
        session,

        original_password,

        original_password,
    )

    expect_status(
        response,

        400,

        "Consume fifth change password attempt",

        "PASSWORD_UNCHANGED",
    )

    response = change_password(
        session,

        original_password,

        original_password,
    )

    expect_status(
        response,

        429,

        "Reject sixth change password attempt",

        "TOO_MANY_ATTEMPTS",
    )

    retry_after = response.headers.get("Retry-After")

    check(
        retry_after is not None
        and retry_after.isdigit()
        and int(retry_after) > 0,

        "Rate limit includes Retry-After",
    )


def valid_test_password(password):

    return (
        len(password) >= 12

        and len(password.encode("utf-8")) <= 72

        and bool(password.strip())
    )


def main():

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--rate-limit",

        action="store_true",

        help="Test the default account rate limit after restoration",
    )

    args = parser.parse_args()

    print("BizOS Change Password Integration Test")

    print(f"Backend: {BASE_URL}")

    print(f"Account: {TEST_EMAIL}")

    print(
        "WARNING: Successful password changes revoke "
        "all sessions of this development account."
    )

    original_password = getpass(
        "Development test account password: "
    )

    temporary_password = getpass(
        "Temporary test password: "
    )

    confirmation = getpass(
        "Confirm temporary password: "
    )

    if not valid_test_password(original_password):

        raise TestFailure(
            "Original password must satisfy the current policy "
            "so the script can restore it"
        )

    if not valid_test_password(temporary_password):

        raise TestFailure(
            "Temporary password must contain at least "
            "12 characters and at most 72 UTF-8 bytes"
        )

    if temporary_password != confirmation:

        raise TestFailure(
            "Temporary password confirmation does not match"
        )

    if temporary_password == original_password:

        raise TestFailure(
            "Temporary password must differ from original password"
        )

    devices = []

    temporary_session = None

    restored_session = None

    mutation_possible = False

    error_message = None

    recovery_failed = False

    try:

        client = ApiClient()

        response = client.request(
            "GET",

            "/api/v1/health",
        )

        expect_status(
            response,

            200,

            "Backend health",
        )

        device_a = login(
            original_password,

            "Login device A",
        )

        devices.append(device_a)

        device_b = login(
            original_password,

            "Login device B",
        )

        devices.append(device_b)

        check(
            device_a.user_public_id
            == device_b.user_public_id,

            "Both devices belong to the test account",
        )

        check(
            device_a.session_public_id
            != device_b.session_public_id,

            "Independent authentication sessions",
        )

        verify_current_user(
            device_a,

            "Device A authenticated",
        )

        verify_current_user(
            device_b,

            "Device B authenticated",
        )

        mutation_possible = True

        response = ApiClient().request(
            "POST",

            CHANGE_PASSWORD_PATH,

            payload=password_payload(
                original_password,

                temporary_password,
            ),

            csrf=True,
        )

        expect_status(
            response,

            401,

            "Reject missing authorization",

            "UNAUTHORIZED",
        )

        response = change_password(
            device_a,

            original_password,

            temporary_password,

            csrf=False,
        )

        expect_status(
            response,

            403,

            "Reject missing CSRF token",
        )

        response = change_password(
            device_a,

            "",

            temporary_password,
        )

        expect_status(
            response,

            400,

            "Reject empty current password",

            "VALIDATION_ERROR",
        )

        response = change_password(
            device_a,

            original_password,

            "short",
        )

        expect_status(
            response,

            400,

            "Reject short new password",

            "INVALID_PASSWORD",
        )

        mismatch = secrets.token_urlsafe(24)

        while mismatch == temporary_password:

            mismatch = secrets.token_urlsafe(24)

        response = change_password(
            device_a,

            original_password,

            temporary_password,

            confirm=mismatch,
        )

        expect_status(
            response,

            400,

            "Reject password confirmation mismatch",

            "PASSWORD_MISMATCH",
        )

        incorrect_password = secrets.token_urlsafe(24)

        while incorrect_password == original_password:

            incorrect_password = secrets.token_urlsafe(24)

        response = change_password(
            device_a,

            incorrect_password,

            temporary_password,
        )

        expect_status(
            response,

            400,

            "Reject incorrect current password",

            "INVALID_CURRENT_PASSWORD",
        )

        response = change_password(
            device_a,

            original_password,

            original_password,
        )

        expect_status(
            response,

            400,

            "Reject unchanged password",

            "PASSWORD_UNCHANGED",
        )

        check(
            has_refresh_cookie(device_a),

            "Rejected requests preserve refresh cookie",
        )

        verify_current_user(
            device_a,

            "Rejected requests preserve device A session",
        )

        verify_current_user(
            device_b,

            "Rejected requests preserve device B session",
        )

        response = change_password(
            device_a,

            original_password,

            temporary_password,
        )

        expect_status(
            response,

            200,

            "Change password",

            "PASSWORD_CHANGED",
        )

        verify_success_response(
            response,

            minimum_revoked_sessions=2,
        )

        verify_cookie_cleared(
            device_a,

            response,
        )

        verify_current_user(
            device_a,

            "Reject old access token on device A",

            expected=401,
        )

        verify_current_user(
            device_b,

            "Reject old access token on device B",

            expected=401,
        )

        verify_revoked_refresh_cookie(
            device_a,

            "Reject revoked refresh token A",
        )

        verify_revoked_refresh_cookie(
            device_b,

            "Reject revoked refresh token B",
        )

        response = login_request(
            ApiClient(),

            original_password,
        )

        expect_status(
            response,

            401,

            "Reject login with old password",

            "INVALID_CREDENTIALS",
        )

        temporary_session = login(
            temporary_password,

            "Login with new password",
        )

        devices.append(temporary_session)

        verify_current_user(
            temporary_session,

            "New authenticated session",
        )

    except TestFailure as error:

        error_message = str(error)

    except KeyboardInterrupt:

        error_message = "Testing interrupted"

    except Exception as error:

        error_message = (
            f"Unexpected test error: {type(error).__name__}"
        )

    finally:

        if mutation_possible:

            try:

                print(
                    "[INFO] Restoring original test password"
                )

                restored_session = restore_original_password(
                    original_password,

                    temporary_password,

                    temporary_session,
                )

                devices.append(restored_session)

            except Exception as error:

                recovery_failed = True

                if isinstance(error, TestFailure):

                    print(f"[ERROR] Recovery failed: {error}")

                else:

                    print(
                        "[ERROR] Recovery failed: "
                        f"{type(error).__name__}"
                    )

                print(
                    "[IMPORTANT] The account may still use "
                    "the temporary password. "
                    "Check the password manually before rerunning."
                )

        if (
            args.rate_limit
            and not error_message
            and not recovery_failed
            and restored_session is not None
        ):

            try:

                verify_rate_limit(
                    restored_session,

                    original_password,
                )

            except TestFailure as error:

                error_message = str(error)

        for session in devices:

            try:

                logout_if_active(session)

            except Exception as error:

                if error_message is None:

                    error_message = (
                        "Session cleanup failed: "
                        f"{type(error).__name__}"
                    )

    if error_message:

        print(f"[FAIL] {error_message}")

    if error_message or recovery_failed:

        raise SystemExit(1)

    print()

    print("All change password integration checks passed.")

    print("Original development password restored.")


if __name__ == "__main__":

    try:

        main()

    except TestFailure as error:

        print(f"[FAIL] {error}")

        raise SystemExit(1)