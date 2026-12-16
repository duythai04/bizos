
import json
import time
import secrets
import urllib.request
import urllib.error
import http.cookiejar
import subprocess
import getpass
import os

BASE_URL = "http://localhost:8080/api/v1"
TEST_EMAIL = "login.test@bizos.local"
COOLDOWN_SECONDS = 62

results = []


class ApiClient:

    def __init__(self):
        self.cookies = http.cookiejar.CookieJar()

        self.opener = urllib.request.build_opener(
            urllib.request.HTTPCookieProcessor(
                self.cookies
            )
        )

        with self.opener.open(
            f"{BASE_URL}/auth/csrf",
            timeout=30
        ) as response:
            self.csrf = json.load(response)["data"]

    def forgot_password(self, email):
        request = urllib.request.Request(
            f"{BASE_URL}/auth/forgot-password",
            data=json.dumps({
                "email": email
            }).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                self.csrf["headerName"]: self.csrf["token"]
            },
            method="POST"
        )

        try:
            with self.opener.open(
                request,
                timeout=30
            ) as response:
                return response.status, json.load(response)

        except urllib.error.HTTPError as error:
            return error.code, json.load(error)


class DatabaseClient:

    def __init__(self, password):
        self.password = password

    def query(self, sql):
        env = os.environ.copy()
        env["MYSQL_PWD"] = self.password

        result = subprocess.run(
            [
                "docker", "exec",
                "-e", "MYSQL_PWD",
                "bizos-mysql",
                "mysql",
                "-u", "bizos_user",
                "-D", "bizos",
                "--batch",
                "--skip-column-names",
                "-e", sql
            ],
            env=env,
            capture_output=True,
            text=True,
            check=True
        )

        return result.stdout.strip()

    def token_count(self):
        return int(self.query("""
            SELECT COUNT(*)
            FROM user_action_tokens t
            JOIN users u ON u.id = t.user_id
            WHERE u.email = 'login.test@bizos.local'
            AND t.token_type = 'PASSWORD_RESET';
        """))

    def latest_token_id(self):
        return int(self.query("""
            SELECT COALESCE(MAX(t.id), 0)
            FROM user_action_tokens t
            JOIN users u ON u.id = t.user_id
            WHERE u.email = 'login.test@bizos.local'
            AND t.token_type = 'PASSWORD_RESET';
        """))

    def is_revoked(self, token_id):
        return self.query(f"""
            SELECT revoked_at IS NOT NULL
            FROM user_action_tokens
            WHERE id = {int(token_id)};
        """) == "1"

    def valid_token_count(self):
        return int(self.query("""
            SELECT COUNT(*)
            FROM user_action_tokens t
            JOIN users u ON u.id = t.user_id
            WHERE u.email = 'login.test@bizos.local'
            AND t.token_type = 'PASSWORD_RESET'
            AND t.used_at IS NULL
            AND t.revoked_at IS NULL
            AND t.expires_at > UTC_TIMESTAMP(6);
        """))


def check(name, condition):
    passed = bool(condition)
    results.append(passed)

    print(f"[{'PASS' if passed else 'FAIL'}] {name}")

    if not passed:
        raise RuntimeError(f"Test failed: {name}")


def accepted(status, body):
    return (
        status == 200
        and body.get("success") is True
        and body.get("code") == "FORGOT_PASSWORD_ACCEPTED"
    )


def wait_cooldown():
    print(f"\nWaiting {COOLDOWN_SECONDS} seconds...")

    for remaining in range(COOLDOWN_SECONDS, 0, -1):
        print(
            f"\rRemaining: {remaining:02d}s",
            end="",
            flush=True
        )
        time.sleep(1)

    print("\rCooldown completed.       ")


def main():
    print("BizOS Password Reset Email Rate Limit Testing")

    password = getpass.getpass("MySQL password: ")

    db = DatabaseClient(password)
    client = ApiClient()

    initial_count = db.token_count()

    print("\n[GROUP 01] first request")

    status, body = client.forgot_password(TEST_EMAIL)

    check(
        "first request accepted",
        accepted(status, body)
    )

    check(
        "first reset token created",
        db.token_count() == initial_count + 1
    )

    first_token_id = db.latest_token_id()

    print("\n[GROUP 02] resend cooldown")

    status, body = client.forgot_password(TEST_EMAIL)

    check(
        "cooldown request returns generic response",
        accepted(status, body)
    )

    check(
        "cooldown prevents token creation",
        db.token_count() == initial_count + 1
    )

    check(
        "existing token remains unchanged",
        db.latest_token_id() == first_token_id
    )

    wait_cooldown()

    print("\n[GROUP 03] resend after cooldown")

    status, body = client.forgot_password(TEST_EMAIL)

    check(
        "second eligible request accepted",
        accepted(status, body)
    )

    check(
        "second reset token created",
        db.token_count() == initial_count + 2
    )

    second_token_id = db.latest_token_id()

    check(
        "new token has a different id",
        second_token_id != first_token_id
    )

    check(
        "previous reset token revoked",
        db.is_revoked(first_token_id)
    )

    check(
        "only one valid reset token remains",
        db.valid_token_count() == 1
    )

    wait_cooldown()

    print("\n[GROUP 04] email rate limit")

    status, body = client.forgot_password(TEST_EMAIL)

    check(
        "email limit returns generic response",
        accepted(status, body)
    )

    check(
        "email limit prevents token creation",
        db.token_count() == initial_count + 2
    )

    check(
        "latest token remains unchanged",
        db.latest_token_id() == second_token_id
    )

    check(
        "latest token is not revoked",
        not db.is_revoked(second_token_id)
    )

    print("\n[GROUP 05] email isolation")

    unknown_email = (
        f"unknown-{secrets.token_hex(8)}@bizos.local"
    )

    status, body = client.forgot_password(unknown_email)

    check(
        "another email receives generic response",
        accepted(status, body)
    )

    check(
        "another email does not affect test account",
        db.token_count() == initial_count + 2
    )

    print("\n[GROUP 06] email window recovery")

    print("Waiting for the 5-minute email window to expire...")
    time.sleep(305)

    status, body = client.forgot_password(TEST_EMAIL)

    check(
        "request accepted after email window expires",
        accepted(status, body)
    )

    check(
        "token creation recovers after window expiry",
        db.token_count() == initial_count + 3
    )

    check(
        "previous token revoked after recovery",
        db.is_revoked(second_token_id)
    )

    check(
        "only one valid token remains after recovery",
        db.valid_token_count() == 1
    )


if __name__ == "__main__":
    exit_code = 0

    try:
        main()

    except Exception as error:
        print(f"\nTest stopped: {type(error).__name__}")
        exit_code = 1

    finally:
        total = len(results)
        passed = sum(results)

        print("\nTest summary")
        print(f"Total: {total}")
        print(f"Passed: {passed}")
        print(f"Failed: {total - passed}")

        print(
            "Final result:",
            "PASS" if exit_code == 0 else "FAIL"
        )

    raise SystemExit(exit_code)