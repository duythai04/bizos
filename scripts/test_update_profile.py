import getpass
import http.cookiejar
import json
import urllib.error
import urllib.request


BASE_URL = "http://localhost:8080/api/v1"

EMAIL = "login.test@bizos.local"

cookie_jar = http.cookiejar.CookieJar()

client = urllib.request.build_opener(
    urllib.request.HTTPCookieProcessor(cookie_jar)
)


def request(method, path, body=None, token=None, csrf=None):
    headers = {
        "Accept": "application/json"
    }

    if token:
        headers["Authorization"] = f"Bearer {token}"

    if csrf:
        headers[csrf["headerName"]] = csrf["token"]

    raw_body = None

    if body is not None:
        headers["Content-Type"] = "application/json"

        raw_body = json.dumps(body).encode("utf-8")

    req = urllib.request.Request(
        BASE_URL + path,
        data=raw_body,
        headers=headers,
        method=method
    )

    try:
        with client.open(req, timeout=15) as response:
            return (
                response.status,
                json.loads(response.read())
            )

    except urllib.error.HTTPError as error:
        return (
            error.code,
            json.loads(error.read())
        )


def expect_status(actual, expected, test_name):
    if actual != expected:
        raise AssertionError(
            f"{test_name}: expected {expected}, received {actual}"
        )

    print(f"[PASS] {test_name}: {actual}")


def get_csrf():
    status, response = request(
        "GET",
        "/auth/csrf"
    )

    if status != 200:
        raise RuntimeError("Cannot obtain CSRF token")

    return response["data"]


def update_profile(token, data):
    return request(
        "PUT",
        "/users/me/profile",
        body=data,
        token=token,
        csrf=get_csrf()
    )


def get_profile(token):
    status, response = request(
        "GET",
        "/users/me",
        token=token
    )

    if status != 200:
        raise RuntimeError(
            f"Cannot read profile: HTTP {status}"
        )

    return response["data"]


def main():
    token = None
    original_profile = None
    mutation_attempted = False

    password = getpass.getpass(
        "Development test account password: "
    )

    try:
        status, response = request(
            "POST",
            "/auth/login",
            body={
                "email": EMAIL,
                "password": password
            },
            csrf=get_csrf()
        )

        expect_status(status, 200, "Login")

        token = response["data"]["accessToken"]

        original_profile = get_profile(token)

        update_data = {
            "fullName": "BizOS Profile Integration Test",
            "phoneNumber": "0912345678"
        }

        status, _ = request(
            "PUT",
            "/users/me/profile",
            body=update_data,
            csrf=get_csrf()
        )

        expect_status(
            status,
            401,
            "Reject missing authorization"
        )

        status, _ = request(
            "PUT",
            "/users/me/profile",
            body=update_data,
            token=token
        )

        expect_status(
            status,
            403,
            "Reject missing CSRF token"
        )

        status, _ = update_profile(
            token,
            {
                "fullName": "",
                "phoneNumber": "0912345678"
            }
        )

        expect_status(
            status,
            400,
            "Reject empty full name"
        )

        status, _ = update_profile(
            token,
            {
                "fullName": "BizOS Test Owner",
                "phoneNumber": "invalid-phone"
            }
        )

        expect_status(
            status,
            400,
            "Reject invalid phone"
        )

        assert get_profile(token) == original_profile

        print("[PASS] Rejected requests preserve profile")

        mutation_attempted = True

        status, response = update_profile(
            token,
            update_data
        )

        expect_status(status, 200, "Update profile")

        assert response["code"] == "PROFILE_UPDATED"

        updated_profile = response["data"]

        assert (
            updated_profile["fullName"]
            == update_data["fullName"]
        )

        assert (
            updated_profile["phoneNumber"]
            == update_data["phoneNumber"]
        )

        for field in (
            "publicId",
            "email",
            "avatarUrl",
            "status",
            "emailVerified",
            "createdAt",
            "lastLoginAt"
        ):
            assert (
                updated_profile[field]
                == original_profile[field]
            ), f"Protected field changed: {field}"

        print("[PASS] Protected fields preserved")

        persisted_profile = get_profile(token)

        assert (
            persisted_profile["fullName"]
            == update_data["fullName"]
        )

        assert (
            persisted_profile["phoneNumber"]
            == update_data["phoneNumber"]
        )

        print("[PASS] Profile changes persisted")

        status, response = update_profile(
            token,
            {
                "fullName": update_data["fullName"],
                "phoneNumber": None
            }
        )

        expect_status(status, 200, "Remove phone number")

        assert response["data"]["phoneNumber"] is None

        assert get_profile(token)["phoneNumber"] is None

        print("[PASS] Phone number removal persisted")

        print("[PASS] Existing access token remains valid")

    finally:
        try:
            if mutation_attempted and original_profile and token:
                status, _ = update_profile(
                    token,
                    {
                        "fullName": original_profile["fullName"],
                        "phoneNumber": original_profile["phoneNumber"]
                    }
                )

                expect_status(
                    status,
                    200,
                    "Restore original profile"
                )

                restored_profile = get_profile(token)

                assert restored_profile == original_profile

        finally:
            if token:
                status, _ = request(
                    "POST",
                    "/auth/logout",
                    token=token,
                    csrf=get_csrf()
                )

                expect_status(
                    status,
                    200,
                    "Logout test session"
                )

    print("\nAll profile integration checks passed.")


if __name__ == "__main__":
    main()