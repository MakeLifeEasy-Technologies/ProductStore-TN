Paste these commands into the **Cloudflare D1 SQL Console for the production database**. First, make sure migrations through `0012_seller_applications_and_admin_roles.sql` have been applied and you’ve created and verified your account.

**1. Check that your verified account matches exactly once**—replace the email with your own:

```sql
SELECT id, email, status, email_verified_at
FROM users
WHERE lower(email) = lower('YOUR_VERIFIED_EMAIL');
```

Proceed only if this returns **exactly one row** and it shows `status` as `active` and `email_verified_at` is not null.

**2. Grant that account superadmin access**—replace the email with the same address:

```sql
INSERT INTO user_roles (id, user_id, role_code, granted_by_user_id)
SELECT lower(hex(randomblob(16))), u.id, 'superadmin', NULL
FROM users AS u
WHERE lower(u.email) = lower('YOUR_VERIFIED_EMAIL')
  AND u.status = 'active'
  AND u.email_verified_at IS NOT NULL
  AND (
    SELECT COUNT(*)
    FROM users
    WHERE lower(email) = lower('YOUR_VERIFIED_EMAIL')
      AND status = 'active'
      AND email_verified_at IS NOT NULL
  ) = 1
  AND NOT EXISTS (
    SELECT 1
    FROM user_roles AS r
    WHERE r.user_id = u.id
      AND r.role_code = 'superadmin'
      AND r.revoked_at IS NULL
  );
```

**3. Verify the role was added:**

```sql
SELECT u.email, r.role_code, r.revoked_at
FROM users AS u
JOIN user_roles AS r ON r.user_id = u.id
WHERE lower(u.email) = lower('YOUR_VERIFIED_EMAIL')
  AND r.role_code = 'superadmin'
  AND r.revoked_at IS NULL;
```

Then sign out and back in. This SQL grants a role; it does **not** create or change your login password. Setup details are in `RBAC_ACCESS_GUIDE.md`.