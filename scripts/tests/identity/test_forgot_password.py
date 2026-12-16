import json
import secrets
import time
import urllib.request
import urllib.error
import http.cookiejar

BASE_URL = "http://localhost:8080/api/v1"

emails = {
    "active account": "login.test@bizos.local",
    "pending account": "login.pending@bizos.local",
    "unknown account": (
        f"unknown-{secrets.token_hex(8)}@bizos.local"
    )
}

cookies = http.cookiejar.CookieJar()

opener = urllib.request.build_opener(
    urllib.request.HTTPCookieProcessor(cookies)
)


def get_csrf():
    with opener.open(
        f"{BASE_URL}/auth/csrf",
        timeout=30
    ) as response:
        return json.load(response)["data"]


def forgot_password(email, csrf):
    payload = json.dumps({
        "email": email
    }).encode("utf-8")

    request = urllib.request.Request(
        f"{BASE_URL}/auth/forgot-password",
        data=payload,
        headers={
            "Content-Type": "application/json",
            csrf["headerName"]: csrf["token"]
        },
        method="POST"
    )

    started_at = time.perf_counter()

    try:
        with opener.open(request, timeout=30) as response:
            status = response.status
            body = json.load(response)

    except urllib.error.HTTPError as error:
        status = error.code
        body = json.load(error)

    elapsed_ms = (
        time.perf_counter() - started_at
    ) * 1000

    return {
        "status": status,
        "success": body.get("success"),
        "code": body.get("code"),
        "message": body.get("message"),
        "data": body.get("data")
    }, elapsed_ms


def main():
    csrf = get_csrf()

    results = []

    print("BizOS Forgot Password Security Testing")

    for index, (name, email) in enumerate(
        emails.items(),
        start=1
    ):
        result, elapsed_ms = forgot_password(
            email,
            csrf
        )

        results.append(result)

        passed = (
            result["status"] == 200
            and result["success"] is True
            and result["code"] == "FORGOT_PASSWORD_ACCEPTED"
        )

        print(f"\n[TEST {index:02d}] {name}")
        print("HTTP Status:", result["status"])
        print("Code:", result["code"])
        print("Message:", result["message"])
        print("Data:", result["data"])
        print(f"Response time: {elapsed_ms:.2f} ms")
        print("Result:", "PASS" if passed else "FAIL")

    valid_responses = all(
        result["status"] == 200
        and result["success"] is True
        and result["code"] == "FORGOT_PASSWORD_ACCEPTED"
        for result in results
    )

    consistent_responses = all(
        result == results[0]
        for result in results
    )

    passed = valid_responses and consistent_responses

    print("\nResponse consistency:",
          "PASS" if consistent_responses else "FAIL")

    print("Final result:",
          "PASS" if passed else "FAIL")

    return 0 if passed else 1


if __name__ == "__main__":
    raise SystemExit(main())