import json
import getpass
import uuid
import urllib.request
import urllib.error

from http.cookiejar import CookieJar


BASE_URL = "http://127.0.0.1:8080/api/v1"


class Client:

    def __init__(self):
        self.opener = urllib.request.build_opener(
            urllib.request.HTTPCookieProcessor(CookieJar())
        )

        self.token = None

    def request(
        self,
        method,
        path,
        payload=None,
        use_csrf=True
    ):

        headers = {
            "Accept": "application/json"
        }

        if self.token:
            headers["Authorization"] = f"Bearer {self.token}"

        if use_csrf and method in ("POST", "PUT", "DELETE"):

            status, body = self.request("GET", "/auth/csrf")

            expect(status, 200, "Initialize CSRF")

            csrf = body["data"]

            headers[csrf["headerName"]] = csrf["token"]

        data = None

        if payload is not None:

            data = json.dumps(payload).encode("utf-8")

            headers["Content-Type"] = "application/json"

        request = urllib.request.Request(
            BASE_URL + path,
            data=data,
            headers=headers,
            method=method
        )

        try:

            response = self.opener.open(
                request,
                timeout=15
            )

        except urllib.error.HTTPError as error:

            response = error

        with response:

            raw = response.read()

            body = json.loads(raw) if raw else {}

            return response.status, body

    def login(self, email, password):

        status, body = self.request(
            "POST",
            "/auth/login",
            {
                "email": email,
                "password": password
            }
        )

        if status != 200:
            print("Login status:", status)

        if isinstance(body, dict):
            print("Error code:", body.get("code"))
            print("Error message:", body.get("message"))

        expect(status, 200, "Login")


        self.token = body["data"]["accessToken"]

        return body["data"]["user"]["publicId"]

    def logout(self):

        if self.token:

            status, _ = self.request(
                "POST",
                "/auth/logout"
            )

            expect(status, 200, "Logout")

            self.token = None


def expect(actual, expected, name):

    if actual != expected:
        raise AssertionError(
            f"{name}: expected {expected}, received {actual}"
        )

    print(f"[PASS] {name}: {actual}")


def check(condition, name):

    if not condition:
        raise AssertionError(name)

    print(f"[PASS] {name}")


def main():

    print("BizOS Tenant Management Integration Test")
    print("Use two different verified development accounts.")
    print("This test creates one development tenant.")

    email_a = input("Account A email: ").strip()

    password_a = getpass.getpass("Account A password: ")

    email_b = input("Account B email: ").strip()

    password_b = getpass.getpass("Account B password: ")

    if email_a.lower() == email_b.lower():
        raise ValueError("Two different accounts are required")

    client_a = Client()

    client_b = Client()

    anonymous = Client()

    try:

        user_a = client_a.login(email_a, password_a)

        user_b = client_b.login(email_b, password_b)

        check(user_a != user_b, "Independent user identities")

        status, _ = anonymous.request(
            "GET",
            "/tenants"
        )

        expect(status, 401, "Reject anonymous access")

        status, _ = client_a.request(
            "POST",
            "/tenants",
            {"name": "Invalid CSRF Tenant"},
            use_csrf=False
        )

        expect(status, 403, "Reject missing CSRF token")

        status, _ = client_a.request(
            "POST",
            "/tenants",
            {"name": ""}
        )

        expect(status, 400, "Reject invalid tenant name")

        name = f"BizOS Test Coffee {uuid.uuid4().hex[:8]}"

        status, body = client_a.request(
            "POST",
            "/tenants",
            {"name": name}
        )

        expect(status, 201, "Create tenant")

        tenant = body["data"]

        public_id = tenant["publicId"]

        check(
            tenant["role"] == "OWNER",
            "Creator is tenant owner"
        )

        check(
            tenant["status"] == "ACTIVE",
            "Tenant is active"
        )

        status, body = client_a.request(
            "GET",
            "/tenants"
        )

        expect(status, 200, "Get own tenants")

        check(
            any(
                item["publicId"] == public_id
                for item in body["data"]
            ),
            "New tenant appears in owner list"
        )

        status, body = client_b.request(
            "GET",
            "/tenants"
        )

        expect(status, 200, "Get account B tenants")

        check(
            all(
                item["publicId"] != public_id
                for item in body["data"]
            ),
            "Tenant isolation in list"
        )

        status, _ = client_a.request(
            "GET",
            f"/tenants/{public_id}"
        )

        expect(status, 200, "Owner reads tenant")

        status, _ = client_b.request(
            "GET",
            f"/tenants/{public_id}"
        )

        expect(status, 404, "Reject cross-tenant read")

        status, _ = client_b.request(
            "PUT",
            f"/tenants/{public_id}",
            {"name": "Unauthorized change"}
        )

        expect(status, 404, "Reject cross-tenant update")

        updated_name = name + " Updated"

        status, _ = client_a.request(
            "PUT",
            f"/tenants/{public_id}",
            {"name": updated_name}
        )

        expect(status, 200, "Owner updates tenant")

        status, body = client_a.request(
            "GET",
            f"/tenants/{public_id}"
        )

        expect(status, 200, "Read updated tenant")

        check(
            body["data"]["name"] == updated_name,
            "Tenant update persisted"
        )

        print("\nAll tenant integration checks passed.")

        print(f"Development tenant ID: {public_id}")

    finally:

        for client in (client_a, client_b):

            try:
                client.logout()

            except Exception as error:
                print(
                    f"[WARNING] Logout cleanup: "
                    f"{type(error).__name__}"
                )


if __name__ == "__main__":
    main()