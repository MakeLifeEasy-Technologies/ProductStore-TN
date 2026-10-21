# Marketplace roles and page access

## Current roles

| Role | How it is assigned | Page access currently implemented |
| --- | --- | --- |
| Shopper | Public signup or Google sign-in | Account profile, saved items/followed shops, and buyer orders when those services are enabled |
| Seller | Public seller application, then admin approval | Seller profile, own products, and own order queue when approved |
| Admin | Set by an existing trusted operator in D1 | Review pending seller applications; approve or reject them |
| Superadmin | Manually assigned in D1; never selectable at signup | Current admin tools plus the platform-owner role label. Superadmin management and broader platform controls are not implemented yet. |

Riders and delivery partners do not have production role access yet. No role selector in the public signup form can grant admin or superadmin. The API checks authorization on each protected request; hiding a page in the browser is not the security boundary.

## Opening the operations page

Sign in with the account that has the role, then open the account/profile page from the avatar button. Admins and superadmins see the seller application review panel there. There is no public `/admin` URL and no public admin signup.

## Bootstrap the first superadmin

Apply the database migrations through `0007_superadmin_rbac.sql` to the intended environment. Then create a normal account and verify its email (or use an existing verified Google account). In the Cloudflare D1 console for that environment, replace the email placeholder and run:

```sql
INSERT INTO user_roles (id, user_id, role_code, granted_by_user_id)
SELECT lower(hex(randomblob(16))), u.id, 'superadmin', NULL
FROM users AS u
WHERE u.email = 'YOUR_VERIFIED_OWNER_EMAIL' COLLATE NOCASE
  AND u.status = 'active'
  AND u.email_verified_at IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM user_roles AS r
    WHERE r.user_id = u.id AND r.role_code = 'superadmin' AND r.revoked_at IS NULL
  );
```

Confirm exactly one row was added. Sign out and sign back in so the session profile reflects the new role. Keep the number of superadmins small. To revoke this assignment, set `revoked_at` to the current UTC timestamp for that user's active `superadmin` row. Do not edit the public signup path to grant elevated roles.

## Known limits

The current admin panel only reviews seller applications. It does not yet provide user suspension, product moderation queues, payment/refund controls, audit-log review, admin-role management, or delivery operations. Superadmin currently uses the same implemented seller-review controls; it is not a complete enterprise control panel.
