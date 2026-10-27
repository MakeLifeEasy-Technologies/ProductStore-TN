Use the Cloudflare D1 SQL Console for the intended environment. This procedure grants the **initial superadmin role** to an account that already exists and has a verified email. It does not create a user or change login credentials.

Usernames are unique case-insensitively. Use the exact username chosen at signup. Account email addresses are encrypted in production, so do not use the legacy `users.email` column to look up an account.

## 1. Verify the owner account

Replace `YOUR_UNIQUE_USERNAME` with your account username:

```sql
SELECT id, username, account_type, status, email_verified_at
FROM users
WHERE username = 'YOUR_UNIQUE_USERNAME' COLLATE NOCASE;
```

Proceed only if exactly one row is returned, `status` is `active`, and `email_verified_at` is not null. Confirm that the username belongs to you before assigning the role.

## 2. Grant the initial superadmin role

Replace `YOUR_UNIQUE_USERNAME` with the same username:

```sql
INSERT INTO user_roles (id, user_id, role_code, granted_by_user_id)
SELECT lower(hex(randomblob(16))), u.id, 'superadmin', NULL
FROM users AS u
WHERE u.username = 'YOUR_UNIQUE_USERNAME' COLLATE NOCASE
  AND u.status = 'active'
  AND u.email_verified_at IS NOT NULL
  AND NOT EXISTS (
    SELECT 1
    FROM user_roles AS r
    WHERE r.role_code = 'superadmin'
      AND r.revoked_at IS NULL
  );
```

This only inserts a role when no active superadmin exists. The database also enforces a single active superadmin. If the statement inserts zero rows, stop and inspect the account and existing role assignments; do not remove the uniqueness constraint or promote another account to work around it.

## 3. Verify the assignment

```sql
SELECT u.username, r.role_code, r.revoked_at
FROM users AS u
JOIN user_roles AS r ON r.user_id = u.id
WHERE u.username = 'YOUR_UNIQUE_USERNAME' COLLATE NOCASE
  AND r.role_code = 'superadmin'
  AND r.revoked_at IS NULL;
```

Sign out and sign back in to refresh the session's role information. Keep superadmin access restricted to the trusted owner.

## Granting regular admin access

From the superadmin profile, use **Create administrator** to send an individual invitation, or have an employee create and verify their own account and grant access from **Employee admin access**. Invitations do not share passwords: the administrator verifies their email and uses **Forgot password** to set a private password. The **Active administrators** panel shows active and invited administrator accounts and supports removing regular admin access. The backend enforces the configured administrator limit and writes role-audit records.

## About deleting accounts

Do not delete all production users as a routine pre-release cleanup. That would remove the owner/superadmin account and cascade or conflict with related sessions, role grants, seller memberships, orders, and audit records. D1 does not support `TRUNCATE`; deleting `d1_migrations` also leaves an inconsistent schema. For a clean launch database, use a newly created D1 database, apply migrations with Wrangler, switch the production binding after review, create and verify the owner account, then bootstrap the owner there. Follow [NEW-D1-AND-FIRST-SUPERADMIN-SETUP.md](../deployment/NEW-D1-AND-FIRST-SUPERADMIN-SETUP.md) and use [superadmin_creation_sql_query.sql](../../superadmin_creation_sql_query.sql). Do not run an unreviewed bulk `DELETE` against the live D1 database.
