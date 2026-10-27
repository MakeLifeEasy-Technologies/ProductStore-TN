# Product Store features and user stories

**Product:** MakeLifeEasy Product Store for Tamil Nadu  
**Document purpose:** Product behavior, role responsibilities, user stories, and acceptance criteria  
**Status:** Current implementation reference; this is not a promise that every production workflow has been independently verified.

Use this document with the [UML system models](../architecture/UML-SYSTEM-MODELS.md), [end-to-end architecture](../architecture/END-TO-END-ARCHITECTURE.md), [operator handover](../deployment/ProductStore-TN-Operator-FAQ-and-Release-Handover.md), and [feature/testing/security report](../testing/ProductStore-TN-1.0.0-Release-Feature-Security-Testing-Report.md). “Implemented” means the UI/API/schema contain the behavior; it does not imply a production end-to-end test with real accounts or data.

## Product goal

Help people discover products from local Tamil Nadu shops, help local sellers publish and manage approved shops, and provide appropriate tools for marketplace operations. The product should explain actions in plain language, support English and Tamil, work on phone browsers, and make account and application status understandable.

### Actors and responsibilities

| Actor | Responsibilities and permitted product area |
|---|---|
| Visitor | Browse public products, active shops, public profiles, public community posts, and the how-it-works guide; sign in or create an account when an action requires it. |
| Shopper | Maintain a personal account and profile; search, save, follow, order, receive order updates, participate in public community features, message eligible sellers, and apply to sell from My Shop. |
| Seller applicant / pending seller | Keep the shopper account role while applying; use My Shop to submit or correct shop information, track review status, and receive the decision. Publishing and seller order tools remain unavailable until approval. |
| Approved seller | Use the separate My Shop workspace to review shop performance, manage products and orders, publish eligible shoppable posts, configure delivery/contact options, see followers, share a public shop, and export shop records. |
| Administrator | Review seller applications, moderate reported posts, manage product categories, and issue audience-scoped in-app announcements. |
| Superadministrator | Perform administrator lifecycle tasks and inspect protected operational usage/security tools. Superadmin privileges do not turn the account into a seller. |
| Marketplace service | Enforce authentication, role and ownership checks, validation, quotas, persistence, notification delivery, and state transitions. |

## Feature inventory and stories

### A. Find the right starting point

**Features:** Public welcome page; shopper/seller explanations; guided “How it works” slides; English/Tamil control; light/dark appearance; role-aware page access; responsive navigation.

- **VIS-01 — Browse without terminology knowledge.** As a first-time visitor, I want plain-language choices so I can start shopping or understand selling without knowing “sign up” or “sign in.”
  - Acceptance: the public welcome explains shopper and seller paths; account actions use plain labels; browsing does not force account creation.
- **VIS-02 — Learn one task at a time.** As a shopper or seller, I want a step-by-step guide with previews and navigation tips so I know where to go next.
  - Acceptance: the guide distinguishes shopper, seller, and operations journeys; next/back/close controls work; guide actions navigate to their described destination.
- **VIS-03 — Use my language and appearance.** As a visitor or account holder, I want English/Tamil and light/dark controls so the interface remains readable to me.
  - Acceptance: changing language updates navigation labels without losing icons; theme and language controls remain reachable at phone widths; content uses the selected theme.
- **VIS-04 — Navigate on a narrow phone.** As a phone user, I want a short, stable primary bar and a clearly labeled More menu so routes do not overflow or become tiny.
  - Acceptance: Discover, Explore, Innovate, Messages, and More fit at 320px; destinations that do not fit (Following, My Shop when applicable, profile, notifications, Saved picks, and Deliver with us) remain available through the mobile More menu; the desktop sidebar keeps Following, profile, notifications, and Saved picks in its main navigation and puts only Deliver with us under More; active routes are indicated; the mobile menu closes after navigation, outside click, or Escape.

### B. Account, identity, and access

**Features:** Username/password; email sign-in code and verification/recovery; guided account profile; session and sign-out; user preferences; role-specific landing; server-side RBAC.

- **ACC-01 — Create an account.** As a new shopper, I want to create an account using the supported sign-in options and complete a short profile.
  - Acceptance: required identity fields are validated; usernames are unique case-insensitively; the selected district is validated; verified setup is persisted.
- **ACC-02 — Return to my account.** As a returning member, I want a clear login and recovery path.
  - Acceptance: valid credentials establish a secure session; invalid credentials produce an explicit error; logout revokes the session.
- **ACC-03 — Keep my workspace role-correct.** As an admin, superadmin, seller, or shopper, I want routes and controls for my role only.
  - Acceptance: UI visibility is role-aware; API authorization independently checks role and ownership; administrative accounts are not treated as sellers; unauthorized page requests are redirected to the permitted workspace.
- **ACC-04 — Edit my profile.** As an account holder, I want to update my public identity details and district.
  - Acceptance: profile edits validate fields and district; private email/contact/order fields are not included in public member or shop responses.

**Current authentication boundaries:** Google sign-in is disabled in the current production configuration. Phone OTP is not offered unless provider and data-protection configuration makes it ready. Email-provider acceptance is not proof that a message reached an inbox.

### C. Discovery and catalog

**Features:** Product catalog; shop discovery; featured and regional sellers; categories; district selection; search/filter; bilingual category labels; active/available inventory visibility.

- **DIS-01 — Find a nearby product.** As a shopper, I want to browse, search, filter, and choose a local item or shop.
  - Acceptance: public listings expose only active product/shop data; inventory availability is respected; filters and categories can narrow results.
- **DIS-02 — Choose a shop by location.** As a shopper, I want district and statewide discovery so I can find local or broader options.
  - Acceptance: only active districts/categories are offered; seller discovery supports district filtering; featured ordering is activity-based and is not represented as an endorsement.
- **DIS-03 — Understand category labels.** As an English- or Tamil-speaking shopper, I want category names in my selected language.
  - Acceptance: category records support English and Tamil display names; administrators can create searchable category entries with both names.
- **DIS-04 — Return to an item.** As a shopper, I want to save an item and see my saved list later.
  - Acceptance: preference changes require an authenticated session; saved items are scoped to the current user; missing products return an explicit not-found response.

### D. Shops, followers, and sharing

**Features:** Public shop pages; active product display; shop sharing; locally generated QR/flyer; seller follower count/list; member profile/shop navigation.

- **SHOP-01 — Inspect a public shop.** As a visitor, I want to see approved public shop information and active listings.
  - Acceptance: inactive/missing shops do not resolve; public responses exclude seller phone/email and private application fields.
- **SHOP-02 — See who follows my shop.** As a seller, I want to open my follower count and browse a paginated list.
  - Acceptance: follower list uses bounded limit/offset, reports a total and next page; rows contain public identity details only; each row opens the member profile or seller’s public shop.
- **SHOP-03 — Share my shop simply.** As a seller, I want a URL, downloadable QR, and printable flyer for my shop.
  - Acceptance: QR is created client-side; URL opens the public shop; flyer has a readable shop name, scan instruction, and restrained MakeLifeEasy identity; long names wrap rather than overflow.

### E. Seller application and shop operations

**Features:** Shopper-to-seller application from My Shop; role-preserving review status and notes; approve/reject; application notifications; a separate seller dashboard; seller profile and public shop; ordered shop video/photo galleries; per-product photo galleries; multi-photo updates and individual reels; editable seller media and posts; order management; delivery/contact settings; complete paginated CSV exports for orders and products; shop-metrics CSV.

- **APP-01 — Apply without a second account.** As a shopper, I want to use my existing account to request seller access.
  - Acceptance: account remains a shopper until the seller application is approved; admin/superadmin accounts cannot apply; required business, contact, address, district, category, delivery, and policy data is validated.
- **APP-02 — Know that review is pending.** As a seller applicant, I want a clear pending state across my profile and seller-facing entry points.
  - Acceptance: submitted application status remains visible; publishing stays locked; status explains that admin review is outstanding.
- **APP-03 — Receive the decision.** As an applicant, I want an in-app notification for approval or rejection and, on rejection, a reason.
  - Acceptance: an admin decision updates application and account role/status; rejection requires a review note; resubmission is limited to a rejected application.
- **APP-04 — Keep shop setup together.** As a shopper or seller applicant, I want My Shop to show application requirements, pending/rejected status, and review feedback without mixing shop setup into my personal profile.
  - Acceptance: shoppers can reach My Shop from desktop navigation and mobile More; submitted applications clearly say they are waiting for admin review; pending applicants remain shoppers and see no seller-only controls; approval changes the role and opens the seller workspace.
- **SELL-01 — Publish and manage products.** As an approved seller, I want to create, edit, archive, and manage available product inventory.
  - Acceptance: API verifies active approved seller membership and ownership; invalid values and unavailable products fail explicitly; active public listings are separate from drafts/archived items.
- **SELL-02 — Share shoppable updates.** As an approved seller, I want to publish allowed shop photos/videos and tag my own eligible product.
  - Acceptance: uploads are type/size/quota checked; asset ownership is required; product tags must point to an active available product owned by my shop.
- **SELL-03 — Set delivery/contact preferences.** As a seller, I want my delivery range and customer-contact setting to be explicit.
  - Acceptance: delivery values are bounded and validated; disabled contact prevents starting a new conversation through the seller contact flow.
- **SELL-04 — Run my shop from one dashboard.** As an approved seller, I want a My Shop overview for products, stock, followers, orders, delivery/contact settings, and published shop updates.
  - Acceptance: overview counts come from seller-scoped API data; all order history and product records are paginated; management actions remain owner- and approval-checked by the API.
- **SELL-05 — Export shop records.** As an approved seller, I want CSV downloads for all orders, active products, and shop metrics.
  - Acceptance: exports paginate through every available order/product record; order CSV contains only order-fulfilment fields and warns that delivery contact/address data is sensitive; CSV values are escaped against spreadsheet formula injection; exports are generated on demand and do not create extra server-side copies.
- **SELL-06 — Manage shop media separately.** As an approved seller, I want independent shop videos, shop photos, and per-product photo galleries so I can tell my shop story without mis-tagging media as a product.
  - Acceptance: sellers can upload, caption, replace, reorder, and delete owned media; shop videos/photos do not require product association; product photos require an active product from the seller's shop; the public shop shows videos, then photos, then products.
- **SELL-07 — Publish and correct updates.** As an approved seller, I want multi-photo posts to stay together and reels to remain individual so shoppers can browse content clearly and I can fix mistakes.
  - Acceptance: one post supports up to 5 photos or one video; photos are ordered within a post; duplicate assets prompt before a copy is retained; owners can edit captions and delete their posts and attached unused media; reels render as individual tiles.
- **SELL-08 — Finish shop media setup.** As an approved seller, I want a reminder beside my profile setup and in My Shop until I add shop-level media.
  - Acceptance: the reminder is shown to active sellers without a shop photo/video, links directly to My Shop media, and clears after the first shop-level photo or video is saved; product photos alone do not clear it.

### F. Orders, messages, and notifications

**Features:** COD checkout; shopper order list/cancel; seller order list/accept/reject/status; event history; recipient-scoped notification center; order status messages; seller-shopper conversations.

- **ORD-01 — Place a cash-on-delivery order.** As a shopper, I want to place an order with a clear payment and delivery summary.
  - Acceptance: checkout is available only when enabled; buyer session, active product/stock, address, and delivery eligibility are validated; payment method is COD only.
- **ORD-02 — Know whether the shop accepted my order.** As a shopper, I want an order status and notice when the seller accepts or rejects.
  - Acceptance: placed status is visible while awaiting the shop; seller decisions are recorded; the shopper receives a recipient-scoped notification.
- **ORD-03 — Follow delivery progress.** As a shopper, I want notices when the seller packs, dispatches, and marks delivery complete.
  - Acceptance: only valid seller transitions apply; each successful transition records an event and notifies the shopper; shopper cancellation is restricted to eligible placed/pending orders.
- **ORD-04 — Fulfill orders.** As an approved seller, I want to read my shop’s orders and move them through allowed fulfillment states.
  - Acceptance: only the owning active seller can read/update an order; invalid state jumps produce a conflict/error; the marketplace does not process buyer payments.
- **MSG-01 — Contact an eligible shop.** As a shopper, I want to message a seller when the shop enables contact.
  - Acceptance: a conversation is between its participants; requests require a session and CSRF protection; message content is not described as end-to-end encrypted.
- **NTF-01 — See updates meant for me.** As a member, I want my application, order, report, and platform notices in one place.
  - Acceptance: notification reads and updates are restricted to the current account; marking one/all read is supported; notification bodies avoid delivery/contact PII.

### G. Community and trust

**Features:** Innovate posts; public profiles; media; likes/reposts; reports; blocks; admin report queue; hide/dismiss decisions; reviewer/reporter notices; activity leaderboards.

- **COM-01 — Share an update.** As a verified shopper or seller, I want to publish a text or permitted media post.
  - Acceptance: post creation requires a verified account; asset ownership/quotas are enforced; published posts are public.
- **COM-02 — Interact with a post.** As a member, I want to like or repost a post and follow public creators.
  - Acceptance: interactions are authenticated, rate-limited where applicable, and cannot award self-engagement points.
- **COM-03 — Report a post.** As a member, I want to flag content for administrator review.
  - Acceptance: the report is attached to a post and enters an open review queue; when more than ten open reports accrue, the post is hidden automatically while it awaits moderator review; active administrators and superadministrators are notified.
- **COM-04 — Resolve a report fairly.** As an administrator, I want to hide a reported post or dismiss its report.
  - Acceptance: hide removes the post from the feed and resolves open reports; dismiss records a reviewed dismissal; the post author and report submitters receive the corresponding notice. Automatic hiding is a safety measure, not a finding that the report is valid.
- **COM-05 — Limit unwanted contact/content.** As a member, I want to block an account in community surfaces.
  - Acceptance: blocked relationships affect the blocking viewer's feed/profile/leaderboard/media views; public content may already have been copied and blocking is not a guarantee of erasure.

### H. Administration and platform operations

**Features:** Seller and delivery-work application queues; bilingual category management/search; expiring and disableable in-app announcements; admin invitations and role grant/revocation; audit; usage panels; personal-data maintenance.

- **ADM-01 — Review seller applications.** As an administrator, I want a queue of submitted applications and approve or reject with a reason.
  - Acceptance: only authorized admins can decide; approval activates seller access; rejection records a note, preserves correction/resubmission, and notifies the applicant.
- **ADM-02 — Maintain categories.** As an administrator, I want to search and add English/Tamil product categories.
  - Acceptance: admin-only API; validated bilingual values; duplicate normalized codes are rejected; active categories appear in shopper/seller forms.
- **ADM-03 — Send an in-app announcement.** As an administrator, I want to notify shoppers, sellers, or all active accounts.
  - Acceptance: only admin roles can send; audience and expiry (1, 7, or 30 days, or forever) are explicit; campaign history shows delivery/read counts and active/expired/disabled state; an administrator can disable a campaign immediately; announcements are in-app and do not imply email/SMS.
- **ADM-04 — Manage administrator access.** As a superadministrator, I want to invite, grant, list, and revoke admin access.
  - Acceptance: only superadmin can perform these operations; administrator memberships are separate from shopper/seller account type; changes are auditable and never grant seller access.
- **DEL-01 — Apply for delivery work.** As a signed-in member, I want to apply for delivery-partner or packaging work using a short form and see whether it is awaiting review.
  - Acceptance: required contact, district, transport, and availability are validated; contact phone is encrypted at rest; only one submitted application per member is allowed; the application does not create a new account role or grant seller access.
- **DEL-02 — Review delivery applications.** As an administrator, I want to review applications and approve or dismiss them with clear feedback.
  - Acceptance: only administrators can view applicant contact information and decide; new submissions notify administrators; applicants can see submitted/reviewed status and receive an in-app decision notice; dismissal requires a reason; decisions cannot be repeated.
- **OPS-01 — Inspect pilot capacity and cloud usage.** As a superadministrator, I want usage information to plan operations.
  - Acceptance: protected usage routes require superadmin; provider tokens stay server-side; displayed measurements are on-demand and not a bill or quota-control surface.
- **OPS-02 — Maintain protected personal data.** As a superadministrator/operator, I want encryption/backfill operations to be explicit and bounded.
  - Acceptance: keys are configured and backed up before use; errors are surfaced; migration/backfill completion is verified without exposing secret or customer values.

## Feature-to-surface traceability

| Feature family | Primary UI surfaces | API/domain surfaces | Main verification evidence |
|---|---|---|---|
| Visitor guide and mobile navigation | Welcome, topbar, sidebar, phone bottom nav, More menu | Static app and runtime config | Browser viewport/language/theme review |
| Accounts and roles | Sign-in, signup, profile, account menu, role landing | `/auth/*`, `/auth/me`, `/users/me/*`, session and RBAC helpers | Pages auth, role, and access tests |
| Discovery and catalog | Discover, Explore, category/district controls, product details | `/products`, `/categories`, `/districts`, `/discovery/*` | Catalog and discovery tests |
| Shops and followers | Public shop, My Shop, follower modal, share flyer | `/sellers/:slug`, `/sellers/:slug/followers` | Public-seller and follower pagination tests |
| Applications and seller tools | Profile/application, My Shop, product/media manager | `/seller/application`, `/admin/sellers/:id/*`, `/seller/products`, `/seller/media` | Seller application/review/product tests |
| Delivery-work applications | Deliver with us, application status, admin review queue | `/delivery/application`, `/admin/delivery-applications/*` | Delivery submission, notification, review, and authorization tests |
| Orders and messages | Cart/checkout, shopper orders, seller orders, messages | `/orders*`, `/seller/orders*`, `/conversations*` | Order transition, scope, and chat tests |
| Community | Innovate, profiles, post editor, report/block controls | `/community/*`, `/community-media/*`, `/users/me/blocks` | Community mutation/moderation/media tests |
| Notifications | Notification center, badges, campaign history | `/notifications*`, `/admin/notifications*` | Recipient scoping, campaign expiry/disable, and admin permission tests |
| Admin/superadmin | Admin profile workspaces and operational panels | `/admin/*`, `/superadmin/*` | Privileged access and admin action tests |

The route names above summarize the Pages API; they are not an exhaustive public API reference. For exact request/response schemas, use the handlers and their tests. Feature behavior changes should update this document, the relevant tests, and the matching UML diagram together.
