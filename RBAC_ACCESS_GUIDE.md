# Marketplace roles and page access

## Current roles

| Role | How it is assigned | Page access currently implemented |
| --- | --- | --- |
| Shopper | Public signup or Google sign-in | Account profile, saved items/followed shops, and buyer orders when those services are enabled |
| Seller | Account signup, completed seller application, then admin approval | Seller profile and application while pending; own product/media tools and order queue when approved |
| Admin | Granted by a superadmin to an active, email-verified account | Review completed seller applications; approve or reject them |
| Superadmin | One-time bootstrap by a trusted operator; never selectable at signup | Seller review plus verified-user search and admin role grant/revoke |

Riders and delivery partners do not have production role access yet. No role selector in the public signup form can grant admin or superadmin. The API checks authorization on each protected request; hiding a page in the browser is not the security boundary.

## Admin access and credentials

Do not create shared employee passwords or send credentials to employees. Each employee creates and verifies their own account. A superadmin searches for the employee by verified name/email and grants admin access; the employee signs in using their own account. Admins and superadmins see role-appropriate operations in their profile page. The API enforces roles on every protected request; hiding a control in the UI is not authorization.

Admin and superadmin are role assignments on the existing user account, not separate user tables. This keeps one identity/session and lets the service audit who granted or revoked access.

## Seller application review

Sellers submit a business name/type, contact phone, business address and district, product categories, business description, and policy acknowledgement. Do not request PAN, GSTIN, bank information, or identity document uploads in this pilot. Admins review the submitted information; pending sellers cannot publish products or upload media. Approval unlocks their seller product workspace.

## Bootstrap the first superadmin

Apply migrations through `0012_seller_applications_and_admin_roles.sql` to the intended environment. Create your owner account and verify its email. In the Cloudflare D1 console for that environment, verify that exactly one active, email-verified account matches your owner email, then grant the initial superadmin role using that account's user ID:

```sql
INSERT INTO user_roles (id, user_id, role_code, granted_by_user_id)
SELECT lower(hex(randomblob(16))), u.id, 'superadmin', NULL
FROM users AS u
WHERE u.id = 'VERIFIED_OWNER_USER_ID'
  AND u.status = 'active'
  AND u.email_verified_at IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM user_roles AS r
    WHERE r.user_id = u.id AND r.role_code = 'superadmin' AND r.revoked_at IS NULL
  );
```

Confirm exactly one row was added. Never paste credentials into the application or chat. Sign out and sign back in so the session profile reflects the new role. Keep superadmins limited to trusted owners. The UI cannot grant or revoke superadmin. To revoke a superadmin, use the trusted operator process and preserve at least one owner.

## Known limits

The admin panel currently reviews seller applications. The superadmin panel can search verified accounts and grant/revoke admin roles with an audit record. It does not yet provide user suspension, product moderation queues, payment/refund controls, or delivery operations.
