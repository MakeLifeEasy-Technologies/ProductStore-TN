# Marketplace roles and page access

## Current roles

| Role | How it is assigned | Page access currently implemented |
| --- | --- | --- |
| Shopper | Public signup or Google sign-in | Shopper profile, saved items, followed shops, community participation, and buyer orders when those services are enabled. Seller conversion is available from shopper account settings. |
| Seller | Shopper submits a seller application; admin approval activates seller access | Application status and review feedback while pending; own product/media tools, seller inbox, and order queue when approved |
| Admin | Granted by a superadmin to an active, email-verified account | Operations workspace for reviewing completed seller applications and community reports; no shopper or seller workspace |
| Superadmin | One-time bootstrap by a trusted operator; never selectable at signup | Admin operations plus verified-user search, administrator invitations, and admin role grant/revoke |

Riders and delivery partners do not have production role access yet. No role selector in the public signup form can grant admin or superadmin. The API checks authorization on each protected request; hiding a page in the browser is not the security boundary.

## Admin access and credentials

Do not create shared employee passwords or send credentials to employees. Each employee creates and verifies their own account. A superadmin searches for the employee by verified name/email and grants admin access; the employee signs in using their own account. Admins and superadmins see role-appropriate operations in their profile page. The API enforces roles on every protected request; hiding a control in the UI is not authorization.

The superadmin panel is the recommended path for granting regular admin access because it enforces the administrator limit and records an audit entry. The direct SQL bootstrap below is only for the initial owner superadmin. In current production, account emails are encrypted; use the unique username for SQL identity lookup instead of `users.email`.

Admin and superadmin are role assignments on the existing user account, not separate user tables. This keeps one identity/session and lets the service audit who granted or revoked access.

Admins and superadmins can add product categories from their operations profile. Each category has English and Tamil display names; its search code is generated from the English name. Categories are immediately available to shoppers and seller applications.

The `users.account_type` column permits `buyer`, `seller`, and `admin`. A superadmin is stored as `account_type = 'admin'` plus an active `user_roles.role_code = 'superadmin'` assignment; the client and API resolve that assignment as the higher-priority superadmin role. Administrator accounts are normalized away from seller account type, and seller memberships are not exposed to their sessions.

## Seller application review

Shoppers start seller conversion from account settings and keep their shopper account type while the application is pending. They submit a business name/type, contact phone, business address and district, product categories, business description, and policy acknowledgement. Do not request PAN, GSTIN, bank information, or identity document uploads in this pilot. The profile shows submitted/rejected status and reviewer feedback; approval or rejection creates an in-app notification. Admins review the submitted information; pending sellers cannot publish products or upload media. Approval changes the account type to seller and unlocks the seller product workspace.

Shopper and seller message screens identify the signed-in role and explain the appropriate conversation purpose and safety guidance. The People & boards page shows leaderboards in pages of ten, with results ranked by recent activity score.

## Community reports and order updates

Signed-in members can report another member's published community post once per post. Each report notifies active admins and appears in their community moderation queue. Admins can remove a post, which hides it from the public feed, resolves its open reports, and notifies the post author and reporters. When a post receives more than ten reports from distinct accounts, it is hidden automatically while its reports remain open for admin review. Dismissing a report notifies its reporter; if admins dismiss all reports on an automatically hidden post, it is restored and its author is notified.

After checkout, shoppers receive an in-app notification that the order is waiting for the shop to accept it. Seller acceptance, packing, dispatch, delivery, and seller decline each update the shopper through notifications. Shoppers can open their orders from an order notification to review the current status; sellers receive new-order and shopper-cancellation notifications.

## Bootstrap the first superadmin

Apply all migrations to the intended environment. Create your owner account and verify its email. In the Cloudflare D1 console for that environment, verify the unique username belongs to your active, email-verified account, then grant the initial superadmin role:

```sql
INSERT INTO user_roles (id, user_id, role_code, granted_by_user_id)
SELECT lower(hex(randomblob(16))), u.id, 'superadmin', NULL
FROM users AS u
WHERE u.username = 'YOUR_UNIQUE_USERNAME' COLLATE NOCASE
  AND u.status = 'active'
  AND u.email_verified_at IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM user_roles AS r
    WHERE r.role_code = 'superadmin' AND r.revoked_at IS NULL
  );
```

Confirm one row was added and verify it by username. Never paste credentials into the application or chat. Sign out and sign back in so the session profile reflects the new role. Keep superadmins limited to trusted owners. The UI cannot grant or revoke superadmin. To revoke a superadmin, use the trusted operator process and preserve at least one owner. The full query and verification steps are in [SQLCOMMAND.MD](./SQLCOMMAND.MD).

## Known limits

The admin panel currently reviews seller applications. The superadmin panel can search verified accounts and grant/revoke admin roles with an audit record. It does not yet provide user suspension, product moderation queues, payment/refund controls, or delivery operations.
