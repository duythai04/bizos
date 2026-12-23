import getpass
import uuid

from test_tenant_management import Client, expect, check


def create_tenant(client, prefix):

    status, body = client.request(
        "POST",
        "/tenants",
        {
            "name": f"{prefix} {uuid.uuid4().hex[:8]}"
        }
    )

    expect(status, 201, "Create test tenant")

    return body["data"]["publicId"]


def main():

    print("BizOS Branch and Product Integration Test")

    email_a = input("Owner email: ").strip()
    password_a = getpass.getpass("Owner password: ")

    email_b = input("Member email: ").strip()
    password_b = getpass.getpass("Member password: ")

    owner = Client()

    member = Client()

    try:

        user_a = owner.login(email_a, password_a)

        user_b = member.login(email_b, password_b)

        check(user_a != user_b, "Independent accounts")

        tenant_a = create_tenant(owner, "Branch Test Tenant A")

        tenant_b = create_tenant(member, "Branch Test Tenant B")

        path_a = f"/tenants/{tenant_a}"

        path_b = f"/tenants/{tenant_b}"

        status, body = owner.request(
            "POST",
            f"{path_a}/branches",
            {
                "name": "Chi nhanh Cau Giay",
                "address": "Ha Noi"
            }
        )

        expect(status, 201, "Create branch")

        branch_id = body["data"]["publicId"]

        branch_path = f"{path_a}/branches/{branch_id}"

        status, body = owner.request(
            "GET",
            f"{path_a}/branches"
        )

        expect(status, 200, "List branches")

        check(
            any(
                item["publicId"] == branch_id
                for item in body["data"]
            ),
            "Branch appears in tenant list"
        )

        status, _ = member.request(
            "GET",
            f"{path_b}/branches/{branch_id}"
        )

        expect(status, 404, "Reject foreign branch ID")

        status, _ = member.request(
            "PUT",
            f"{path_b}/branches/{branch_id}",
            {
                "name": "Unauthorized update",
                "address": "Invalid"
            }
        )

        expect(status, 404, "Reject cross-tenant branch update")

        status, _ = owner.request(
            "PUT",
            branch_path,
            {
                "name": "Chi nhanh Ha Dong",
                "address": "Ha Noi"
            }
        )

        expect(status, 200, "Update branch")

        status, body = owner.request(
            "PUT",
            f"{branch_path}/status",
            {
                "status": "DISABLED"
            }
        )

        expect(status, 200, "Disable branch")

        check(
            body["data"]["status"] == "DISABLED",
            "Branch disabled"
        )

        status, _ = owner.request(
            "PUT",
            f"{branch_path}/status",
            {
                "status": "ACTIVE"
            }
        )

        expect(status, 200, "Reactivate branch")

        product_a = f"{path_a}/products/BIZCOFFEE"

        product_b = f"{path_b}/products/BIZCOFFEE"

        status, _ = owner.request(
            "GET",
            f"{product_a}/access"
        )

        expect(status, 403, "Reject inactive product access")

        status, body = owner.request(
            "POST",
            f"{product_a}/activate"
        )

        expect(status, 200, "Activate BizCoffee")

        check(
            body["data"]["activated"],
            "BizCoffee activated"
        )

        print("Product activation response:", body["data"])

        activated_at = body["data"]["activatedAt"]

      

        status, body = owner.request(
            "POST",
            f"{product_a}/activate"
        )

        expect(status, 200, "Repeat activation")

        check(
            body["data"]["activatedAt"] == activated_at,
            "Activation is idempotent"
        )

        status, _ = owner.request(
            "GET",
            f"{product_a}/access"
        )

        expect(status, 200, "Access activated product")

        status, _ = member.request(
            "GET",
            f"{product_b}/access"
        )

        expect(status, 403, "Product activation is tenant scoped")

        status, _ = owner.request(
            "POST",
            f"{path_a}/members/invitations",
            {
                "email": email_b,
                "role": "STAFF"
            }
        )

        expect(status, 201, "Invite staff")

        status, body = member.request(
            "GET",
            "/tenant-invitations"
        )

        expect(status, 200, "List invitations")

        invitation_id = next(
            item["publicId"]
            for item in body["data"]
            if item["tenantPublicId"] == tenant_a
        )

        status, _ = member.request(
            "POST",
            f"/tenant-invitations/{invitation_id}/accept"
        )

        expect(status, 200, "Accept staff invitation")

        status, _ = member.request(
            "GET",
            f"{path_a}/branches"
        )

        expect(status, 200, "Staff reads branches")

        status, _ = member.request(
            "POST",
            f"{path_a}/branches",
            {
                "name": "Unauthorized branch"
            }
        )

        expect(status, 403, "Reject staff branch creation")

        status, _ = member.request(
            "POST",
            f"{product_a}/activate"
        )

        expect(status, 403, "Reject staff product activation")

        status, _ = member.request(
            "GET",
            f"{product_a}/access"
        )

        expect(status, 200, "Staff accesses activated product")

        print("\nAll branch and product checks passed.")

    finally:

        for client in (owner, member):

            try:

                client.logout()

            except Exception as error:

                print(
                    f"[WARNING] Logout cleanup: "
                    f"{type(error).__name__}"
                )


if __name__ == "__main__":

    main()