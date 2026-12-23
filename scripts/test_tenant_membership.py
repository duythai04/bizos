import getpass
import uuid

from test_tenant_management import Client, expect, check


def main():

    print("BizOS Tenant Membership Integration Test")

    email_a = input("Owner email: ").strip()
    password_a = getpass.getpass("Owner password: ")

    email_b = input("Member email: ").strip()
    password_b = getpass.getpass("Member password: ")

    owner = Client()

    member = Client()

    try:

        owner_id = owner.login(email_a, password_a)

        member_id = member.login(email_b, password_b)

        check(
            owner_id != member_id,
            "Independent accounts"
        )

        status, body = owner.request(
            "POST",
            "/tenants",
            {
                "name": f"Membership Test {uuid.uuid4().hex[:8]}"
            }
        )

        expect(status, 201, "Create tenant")

        tenant_id = body["data"]["publicId"]

        tenant_path = f"/tenants/{tenant_id}"

        members_path = f"{tenant_path}/members"

        status, body = owner.request(
            "GET",
            members_path
        )

        expect(status, 200, "Owner lists members")

        owner_membership_id = next(
            item["publicId"]
            for item in body["data"]
            if item["role"] == "OWNER"
        )

        status, body = owner.request(
            "POST",
            f"{members_path}/invitations",
            {
                "email": email_b,
                "role": "STAFF"
            }
        )

        expect(status, 201, "Invite staff")

        membership_id = body["data"]["publicId"]

        check(
            body["data"]["status"] == "PENDING",
            "Invitation pending"
        )

        status, _ = member.request(
            "GET",
            tenant_path
        )

        expect(status, 404, "Reject access before acceptance")

        status, body = member.request(
            "GET",
            "/tenant-invitations"
        )

        expect(status, 200, "Member lists invitations")

        invitation = next(
            item
            for item in body["data"]
            if item["tenantPublicId"] == tenant_id
        )

        invitation_id = invitation["publicId"]

        status, _ = owner.request(
            "POST",
            f"/tenant-invitations/{invitation_id}/accept"
        )

        expect(status, 404, "Reject acceptance by another user")

        status, _ = owner.request(
            "POST",
            f"{members_path}/invitations",
            {
                "email": email_b,
                "role": "STAFF"
            }
        )

        expect(status, 409, "Reject duplicate invitation")

        status, _ = member.request(
            "POST",
            f"/tenant-invitations/{invitation_id}/accept"
        )

        expect(status, 200, "Accept invitation")

        status, body = member.request(
            "GET",
            tenant_path
        )

        expect(status, 200, "Accepted member can access tenant")

        check(
            body["data"]["role"] == "STAFF",
            "Staff role assigned"
        )

        status, _ = member.request(
            "GET",
            members_path
        )

        expect(status, 403, "Reject staff member management")

        status, _ = member.request(
            "PUT",
            tenant_path,
            {"name": "Unauthorized update"}
        )

        expect(status, 403, "Reject staff tenant update")

        target_path = f"{members_path}/{membership_id}"

        status, _ = owner.request(
            "PUT",
            f"{target_path}/role",
            {"role": "OWNER"}
        )

        expect(status, 403, "Reject owner role assignment")

        status, body = owner.request(
            "PUT",
            f"{target_path}/role",
            {"role": "ADMIN"}
        )

        expect(status, 200, "Promote staff to admin")

        check(
            body["data"]["role"] == "ADMIN",
            "Admin role persisted"
        )

        status, _ = member.request(
            "DELETE",
            f"{members_path}/{owner_membership_id}"
        )

        expect(status, 403, "Reject admin disabling owner")

        status, _ = owner.request(
            "DELETE",
            f"{members_path}/{owner_membership_id}"
        )

        expect(status, 403, "Reject owner self-disable")

        status, _ = owner.request(
            "DELETE",
            target_path
        )

        expect(status, 200, "Disable member")

        status, _ = member.request(
            "GET",
            tenant_path
        )

        expect(status, 404, "Reject disabled member access")

        status, _ = owner.request(
            "POST",
            f"{members_path}/invitations",
            {
                "email": email_b,
                "role": "CASHIER"
            }
        )

        expect(status, 201, "Reinvite disabled member")

        status, body = member.request(
            "GET",
            "/tenant-invitations"
        )

        expect(status, 200, "Get new invitation")

        new_invitation_id = next(
            item["publicId"]
            for item in body["data"]
            if item["tenantPublicId"] == tenant_id
        )

        check(
            invitation_id != new_invitation_id,
            "Invitation ID rotated"
        )

        status, _ = member.request(
            "POST",
            f"/tenant-invitations/{invitation_id}/accept"
        )

        expect(status, 404, "Reject old invitation")

        status, _ = member.request(
            "POST",
            f"/tenant-invitations/{new_invitation_id}/decline"
        )

        expect(status, 200, "Decline invitation")

        status, _ = member.request(
            "GET",
            tenant_path
        )

        expect(status, 404, "Reject declined member access")

        print("\nAll membership integration checks passed.")

        print(f"Development tenant ID: {tenant_id}")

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