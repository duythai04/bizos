import getpass
import re
import urllib.error

from test_password_reset_sessions import ApiClient

TEST_EMAIL = "login.test@bizos.local"


def main():
    print("BizOS Test Account Recovery")
    print("Account:", TEST_EMAIL)

    password = getpass.getpass("New password: ")
    confirm = getpass.getpass("Confirm password: ")

    if password != confirm:
        raise ValueError("Passwords do not match")

    if len(password) < 12:
        raise ValueError("Minimum password length is 12")

    if len(password.encode("utf-8")) > 72:
        raise ValueError("Maximum password size is 72 bytes")

    if not password.strip():
        raise ValueError("Password must not be blank")

    client = ApiClient("BizOS-Account-Recovery")

    print("\n[STEP 01] forgot password")

    status, body = client.forgot_password(TEST_EMAIL)

    print("HTTP Status:", status)
    print("Code:", body.get("code"))
    print("Message:", body.get("message"))

    if status != 200 or body.get("code") != "FORGOT_PASSWORD_ACCEPTED":
        raise RuntimeError("Forgot password request failed")

    print("[PASS] forgot password request accepted")

    print("\n[STEP 02] retrieve reset token")
    print("Open Mailpit: http://localhost:8025")
    print("Find the latest password reset email.")
    print("Only use a newly issued token.")

    while True:
        token = getpass.getpass("Reset token or reset link: ").strip()

        if "#token=" in token:
            token = token.split("#token=", 1)[1].strip()

        if re.fullmatch(r"[A-Za-z0-9_-]{43}", token):
            print("[PASS] reset token format is valid")
            break

        print("[FAIL] invalid reset token format")
        print("Token length:", len(token))
        print("Expected length: 43")
        print("Please enter the token again.")

    print("\n[STEP 03] reset password")

    status, body = client.reset_password(token, password)

    print("HTTP Status:", status)
    print("Code:", body.get("code"))
    print("Message:", body.get("message"))

    if status != 200 or body.get("code") != "PASSWORD_RESET_SUCCESS":
        raise RuntimeError("Password reset failed")

    print("[PASS] password changed successfully")
    print("The new password is now your current password.")

    print("\n[STEP 04] verify login")

    login_client = ApiClient("BizOS-Recovery-Login")

    status, body = login_client.login(TEST_EMAIL, password)

    print("HTTP Status:", status)
    print("Code:", body.get("code"))
    print("Message:", body.get("message"))

    if status != 200 or body.get("code") != "LOGIN_SUCCESS":
        raise RuntimeError("Login verification failed")

    if not login_client.access_token:
        raise RuntimeError("Access token is missing")

    if not login_client.session_id:
        raise RuntimeError("Session ID is missing")

    if not login_client.has_refresh_cookie():
        raise RuntimeError("Refresh cookie is missing")

    print("[PASS] login successful")
    print("Session ID:", login_client.session_id)

    print("\n[STEP 05] verify authenticated refresh")

    status, body = login_client.refresh()

    print("HTTP Status:", status)
    print("Code:", body.get("code"))
    print("Message:", body.get("message"))

    if status != 200 or body.get("success") is not True:
        raise RuntimeError("Refresh verification failed")

    data = body.get("data") or {}

    if not data.get("accessToken"):
        raise RuntimeError("Refreshed access token is missing")

    if not login_client.has_refresh_cookie():
        raise RuntimeError("Rotated refresh cookie is missing")

    print("[PASS] refresh successful")
    print("\nFinal result: PASS")
    print("Use the recovered password for subsequent tests.")


if __name__ == "__main__":
    try:
        main()

    except KeyboardInterrupt:
        print("\nTest cancelled by user")
        print("Final result: FAIL")
        raise SystemExit(1)

    except urllib.error.URLError as error:
        print("\nBackend connection failed:", error.reason)
        print("Check whether Spring Boot is running on port 8080.")
        print("Final result: FAIL")
        raise SystemExit(1)

    except (ValueError, RuntimeError) as error:
        print("\nTest stopped:", error)
        print("Final result: FAIL")
        raise SystemExit(1)
