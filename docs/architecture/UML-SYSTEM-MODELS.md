# Product Store UML and system models

**Scope:** Conceptual models of the currently implemented ProductStore TN web product.  
**Status:** Living engineering documentation; diagrams are not generated from code and must be reviewed when behavior or schema changes.

For user goals and acceptance criteria, see [Product features and user stories](../product/PRODUCT-FEATURES-AND-USER-STORIES.md). For runtime boundaries, see [End-to-end architecture](END-TO-END-ARCHITECTURE.md).

## 1. System context and use cases

```mermaid
flowchart LR
    Visitor([Visitor])
    Shopper([Shopper])
    Applicant([Seller applicant])
    Seller([Approved seller])
    Admin([Administrator])
    Superadmin([Superadministrator])
    Providers([Email / OTP providers])
    Cloudflare([Cloudflare platform APIs])

    subgraph PS["MakeLifeEasy Product Store"]
      Browse((Browse and search))
      Account((Create account and manage profile))
      Follow((Save products and follow shops))
      Apply((Apply / track seller application in My Shop))
      ShopDashboard((Review shop dashboard))
      Export((Export shop CSV records))
      Publish((Manage shop and publish products))
      Share((Share public shop and QR flyer))
      Buy((Place COD order))
      Fulfil((Accept and fulfill order))
      Communicate((Message seller / shopper))
      Community((Post, like, repost, report, block))
      Notices((Read notifications))
      Review((Review seller applications))
      DeliveryWork((Apply for and review delivery work))
      Announce((Send and manage announcements))
      Moderate((Review community reports))
      Categories((Manage bilingual categories))
      AdminOps((Manage admin access and operations))
    end

    Visitor --> Browse
    Visitor --> Account
    Shopper --> Browse
    Shopper --> Follow
    Shopper --> Apply
    Shopper --> ShopDashboard
    Shopper --> Buy
    Shopper --> Communicate
    Shopper --> Community
    Shopper --> Notices
    Applicant --> Apply
    Applicant --> ShopDashboard
    Applicant --> Notices
    Seller --> ShopDashboard
    Seller --> Export
    Seller --> Publish
    Seller --> Share
    Seller --> Fulfil
    Seller --> Communicate
    Seller --> Community
    Seller --> Notices
    Admin --> Review
    Admin --> DeliveryWork
    Admin --> Announce
    Admin --> Moderate
    Admin --> Categories
    Admin --> Notices
    Superadmin --> AdminOps
    Superadmin --> Review
    Providers --> Account
    Providers --> Notices
    Cloudflare --> AdminOps
```

**Role constraint:** admin/superadmin permissions are separate RBAC grants. They do not imply seller membership or shopper destinations. A pending seller cannot publish products or use seller fulfillment tools.

## 2. Component and deployment model

```mermaid
flowchart TB
    subgraph Client["Member or visitor device"]
      Browser["Responsive browser UI<br/>index.html · app.js · CSS"]
      LocalState["Browser preferences<br/>theme · language · location"]
      Browser --> LocalState
    end

    subgraph Edge["Cloudflare Pages production"]
      Static["Static asset delivery"]
      Runtime["Build-generated runtime config"]
      Functions["Pages Functions<br/>same-origin /api/v1"]
      Static --> Browser
      Runtime --> Browser
      Browser -->|"HTTPS API + session cookie + CSRF on mutations"| Functions
    end

    subgraph Persistence["Cloudflare data bindings"]
      D1[("D1 relational records<br/>accounts · roles · catalog · orders<br/>applications · notifications · community")]
      R2[("R2 managed media")]
      Functions --> D1
      Functions --> R2
    end

    Email["Resend email service"]
    Phone["Twilio Verify<br/>available only when configured"]
    CloudAPI["Cloudflare read API<br/>superadmin usage only"]
    Functions -->|"verification / email codes"| Email
    Functions -.->|"phone verification when enabled"| Phone
    Functions -->|"read-only usage query"| CloudAPI

    D1 -.->|"stores media keys and metadata"| R2
```

The browser receives public feature configuration only. Server secrets remain in Cloudflare's encrypted environment. Current checkout is cash on delivery; there is no online payment processor.

## 3. Domain model (conceptual ER/class view)

```mermaid
classDiagram
    class User {
      id
      username
      display_name
      account_type
      status
      email_encrypted
      district_id
    }
    class UserRole {
      user_id
      role_code
      granted_by
      revoked_at
    }
    class AuthSession {
      id
      user_id
      csrf_token
      revoked_at
    }
    class Seller {
      id
      slug
      display_name
      status
      home_district_id
    }
    class SellerMember {
      seller_id
      user_id
      role
      status
    }
    class SellerApplication {
      seller_id
      status
      business_address_encrypted
      product_categories
      review_note
    }
    class DeliveryApplication {
      id
      user_id
      application_type
      contact_phone_encrypted
      district_code
      status
      review_note
      reviewed_at
    }
    class AnnouncementCampaign {
      id
      actor_user_id
      audience
      recipient_count
      expires_at
      disabled_at
    }
    class Category {
      id
      code
      name_en
      name_ta
      is_active
    }
    class Product {
      id
      seller_id
      category_id
      status
    }
    class ProductVariant {
      product_id
      price_paise
      available_quantity
      is_active
    }
    class FollowedSeller {
      user_id
      seller_id
      created_at
    }
    class SavedProduct {
      user_id
      product_id
      created_at
    }
    class Order {
      id
      buyer_id
      seller_id
      status
      payment_method
      delivery_fields_encrypted
    }
    class OrderItem {
      order_id
      product_id
      quantity
    }
    class OrderStatusEvent {
      order_id
      actor_user_id
      status
      created_at
    }
    class Notification {
      user_id
      notification_type
      related_order_id
      read_at
    }
    class CommunityPost {
      id
      author_user_id
      status
      product_id
    }
    class CommunityPostMedia {
      post_id
      media_asset_id
      sort_order
    }
    class SellerGalleryMedia {
      seller_id
      media_asset_id
      media_kind
      product_id
      caption
      alt_text
      sort_order
    }
    class PostReport {
      post_id
      reporter_user_id
      status
      reviewed_by_user_id
    }
    class Conversation {
      buyer_id
      seller_id
    }
    class ChatMessage {
      conversation_id
      sender_user_id
      body
      created_at
    }
    class MediaAsset {
      owner_user_id
      storage_key
      media_type
      byte_size
    }

    User "1" --> "0..*" AuthSession
    User "1" --> "0..*" UserRole
    User "1" --> "0..*" SellerMember
    Seller "1" --> "1..*" SellerMember
    Seller "1" --> "0..1" SellerApplication
    User "1" --> "0..*" DeliveryApplication
    User "1" --> "0..*" AnnouncementCampaign : administrator
    AnnouncementCampaign "1" --> "0..*" Notification
    Seller "1" --> "0..*" Product
    Category "1" --> "0..*" Product
    Product "1" --> "1..*" ProductVariant
    User "1" --> "0..*" FollowedSeller
    Seller "1" --> "0..*" FollowedSeller
    User "1" --> "0..*" SavedProduct
    Product "1" --> "0..*" SavedProduct
    User "1" --> "0..*" Order : shopper
    Seller "1" --> "0..*" Order
    Order "1" --> "1..*" OrderItem
    Order "1" --> "0..*" OrderStatusEvent
    User "1" --> "0..*" Notification
    User "1" --> "0..*" CommunityPost
    CommunityPost "1" --> "0..*" PostReport
    CommunityPost "1" --> "0..*" CommunityPostMedia
    MediaAsset "1" --> "0..*" CommunityPostMedia
    Seller "1" --> "0..*" SellerGalleryMedia
    MediaAsset "1" --> "0..1" SellerGalleryMedia
    Product "1" --> "0..*" SellerGalleryMedia
    User "1" --> "0..*" PostReport : reporter
    User "1" --> "0..*" Conversation : participant
    Seller "1" --> "0..*" Conversation
    Conversation "1" --> "0..*" ChatMessage
    User "1" --> "0..*" MediaAsset : owns
```

This is a conceptual relationship map, not a complete D1 schema listing. The migration files and SQL constraints are authoritative for exact columns, nullable fields, indexes, and cascade behavior. Encrypted PII is labeled as such; public profile/shop DTOs intentionally omit private contact and order details.

## 4. Account and role-aware access sequence

```mermaid
sequenceDiagram
    actor Member
    participant UI as Browser UI
    participant API as Pages API
    participant DB as D1
    participant Mail as Email provider

    Member->>UI: Choose account action
    UI->>API: Signup / password login / email code
    API->>DB: Validate identity, username, quotas and status
    opt Email verification or code
      API->>Mail: Send verification / one-time code
      Mail-->>Member: Email delivery (provider dependent)
      Member->>UI: Enter code or follow verification link
      UI->>API: Verify token
      API->>DB: Record verified state
    end
    API->>DB: Create or validate server session
    API-->>UI: Secure session cookie + CSRF token + role-safe user
    UI->>UI: Apply only role-appropriate navigation and landing route
    Member->>UI: Request protected action
    UI->>API: Same-origin request; CSRF on mutation
    API->>DB: Recheck session, role, ownership and allowed transition
    API-->>UI: Result or explicit authorization/validation error
```

Google sign-in is disabled in the current production setup. Email-provider acceptance does not prove successful inbox delivery.

## 5. Seller application and decision sequence

```mermaid
sequenceDiagram
    actor Shopper
    actor Admin
    participant UI as Browser UI
    participant API as Pages API
    participant DB as D1
    participant N as Notification service

    Shopper->>UI: Open My Shop and choose seller application
    UI->>API: Submit shop, district, category, delivery and policy details
    API->>API: Validate current role and application fields
    API->>DB: Save encrypted contact/address; status = submitted
    API-->>UI: Pending review state
    UI-->>Shopper: Show waiting-for-approval status
    Admin->>UI: Open submitted applications
    UI->>API: Load admin review queue
    API->>DB: Verify administrator grant; load submitted applications
    Admin->>UI: Approve or reject with note when rejecting
    UI->>API: Submit decision
    API->>DB: Update application/seller/account state and audit outcome
    API->>N: Notify applicant of decision
    N-->>DB: Store recipient-scoped in-app notification
    API-->>UI: Return decision result
    UI-->>Shopper: Show seller status and any review note
```

While submitted, the account remains a shopper; My Shop shows pending status and links to notifications. Approval changes the account role and opens the seller dashboard. Rejection retains an application correction/resubmission path. Admins/superadmins are not granted seller membership as part of this flow.

## 6. My Shop dashboard and export flow

```mermaid
sequenceDiagram
    actor Seller
    participant UI as My Shop browser UI
    participant API as Pages API
    participant DB as D1
    participant File as Browser CSV download

    Seller->>UI: Open My Shop
    UI->>API: Load seller profile, products, orders and summaries
    API->>DB: Scope each query to approved owner membership
    API-->>UI: Return dashboard data and bounded pages
    Seller->>UI: Request orders or product CSV
    loop Until next_offset is null
        UI->>API: Request next 100 records
        API->>DB: Verify seller and return owner-scoped page
        API-->>UI: Return records and next offset
    end
    UI->>File: Generate escaped CSV locally
    File-->>Seller: Download CSV; no server copy is retained
```

Order exports include only fulfillment-relevant order and delivery fields. The UI warns sellers that downloaded contact/address data is private and should be securely stored.

## 6a. Seller gallery and post media lifecycle

```mermaid
sequenceDiagram
    actor Seller
    participant UI as My Shop
    participant API as Pages API
    participant D1
    participant R2
    participant Visitor as Public shop visitor

    Seller->>UI: Choose shop video, shop photo, or product photo gallery
    UI->>API: Upload media with gallery kind, optional product, caption and alt text
    API->>D1: Verify approved owner, product ownership and media quota
    API->>R2: Store validated media bytes
    API->>D1: Register asset hash and ordered gallery mapping
    API-->>UI: Return saved gallery item and duplicate warning
    Seller->>UI: Reorder, edit, replace, or delete an item
    UI->>API: Submit owner-scoped gallery change
    API->>D1: Verify ownership and persist change
    API-->>UI: Return explicit result
    Visitor->>UI: Open public shop
    UI->>API: Load ordered seller galleries, products and posts
    API->>D1: Read only active seller-owned media and active products
    API-->>UI: Return media URLs and stable ordering
    UI-->>Visitor: Show videos, timed photo carousel, grouped products, updates and individual reels
```

Photo posts store ordered media mappings under one post and keep a single caption and engagement record. Video posts remain individual reels. Replacement preserves gallery position; deletion removes the managed asset only when it is not still referenced by a product cover or another post.

## 7. COD order and status notification sequence

```mermaid
sequenceDiagram
    actor Shopper
    actor Seller
    participant UI as Browser UI
    participant API as Pages API
    participant DB as D1
    participant N as Notifications

    Shopper->>UI: Submit cart and delivery details
    UI->>API: Place order (cash_on_delivery)
    API->>API: Check session, checkout flag, stock and delivery eligibility
    API->>DB: Create order, encrypted delivery fields, items, initial event
    API->>N: Notify seller members of pending order
    N->>DB: Persist recipient notifications
    API-->>UI: Order number and placed state
    UI-->>Shopper: Show awaiting seller response
    Seller->>UI: Accept, reject, or advance fulfillment
    UI->>API: Seller order mutation
    API->>DB: Verify seller ownership and valid state transition
    API->>DB: Update order and append event
    API->>N: Notify shopper of accepted/rejected/packed/in-transit/delivered result
    N->>DB: Persist shopper notification
    Shopper->>UI: Open order / notification center
    UI->>API: Read own orders and notifications
    API->>DB: Scope records to authenticated shopper
    API-->>UI: Return current state and event history
```

The marketplace records COD orders; the buyer pays the seller at delivery. No online payment is processed. PII must not be copied into notification content.

## 8. Community report and moderation sequence

```mermaid
sequenceDiagram
    actor Reporter
    actor Admin
    actor Author
    participant UI as Browser UI
    participant API as Pages API
    participant DB as D1

    Reporter->>UI: Report a public post
    UI->>API: Create report
    API->>DB: Store open report
    alt More than ten open reports
      API->>DB: Hide the post pending review
      API->>DB: Notify active admins and superadmins
      API->>DB: Notify the post author
    else Ten or fewer open reports
      API->>DB: Notify active admins and superadmins
    end
    API-->>UI: Confirm report received
    Admin->>UI: Review report queue
    UI->>API: Load open reports
    API->>DB: Verify admin role and read queue
    Admin->>UI: Hide post or dismiss report
    UI->>API: Submit moderation decision
    API->>DB: Record reviewer and decision
    alt Hide
      API->>DB: Hide post and resolve open reports
      API->>DB: Notify author and reporters
    else Dismiss
      API->>DB: Dismiss selected report
      API->>DB: Notify the reporter
    end
    API-->>UI: Updated moderation result
    UI-->>Reporter: Show decision notification
    UI-->>Author: Show removal notice when hidden
```

Reports enter a human review queue. More than ten open reports automatically hide a post and notify active administrators, superadministrators, and the author; an administrator still reviews the reports and records the moderation outcome.

## 9. Delivery-work application and review sequence

```mermaid
sequenceDiagram
    actor Member
    actor Admin
    participant UI as Browser UI
    participant API as Pages API
    participant DB as D1
    participant N as Notifications

    Member->>UI: Choose delivery partner or packaging application
    UI->>API: Submit contact, district, transport, availability and experience
    API->>API: Validate member, rate limit and application fields
    API->>API: Encrypt contact phone
    API->>DB: Create submitted application; reject a duplicate pending application
    API->>N: Notify administrators
    API-->>UI: Return submitted status
    UI-->>Member: Show waiting-for-review status
    Admin->>UI: Open the delivery application queue
    UI->>API: Load applications and authorized contact details
    API->>DB: Verify admin grant and decrypt only for authorized review
    Admin->>UI: Approve or dismiss with a reason
    UI->>API: Submit one review decision
    API->>DB: Record reviewer, status and review note
    API->>N: Notify applicant of decision
    UI-->>Member: Show updated status and feedback
```

Delivery-work applications do not create a new account role or grant seller permissions. A delivery-partner workflow is not represented as an implemented fulfillment workspace.

## 10. Follower discovery and shop visit sequence

```mermaid
sequenceDiagram
    actor Viewer
    participant UI as Browser UI
    participant API as Pages API
    participant DB as D1

    Viewer->>UI: Open follower count on active shop
    UI->>API: GET shop followers?limit=20&offset=0
    API->>DB: Confirm active shop and count followers
    API->>DB: Select bounded page of active public identities
    API-->>UI: Items, total, limit, offset and next offset
    UI-->>Viewer: Render page and previous/next controls
    Viewer->>UI: Select a follower
    alt Follower has active public shop
      UI->>API: Load public shop by slug
    else Member profile only
      UI->>API: Load public community profile
    end
    API-->>UI: Return public fields and public content
```

The endpoint caps page size and does not expose private profile, contact, or order fields.

## 11. State machines

### Seller application lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Submitted: submit valid application
    Submitted --> Approved: admin approves
    Submitted --> Rejected: admin rejects with review note
    Rejected --> Submitted: applicant corrects and resubmits
    Approved --> [*]: seller tools unlocked
```

Application status and seller account status are related but separate records. Submitted applicants keep the shopper role and cannot use seller tools. Approval changes the account role and activates the seller workspace; rejection requires a correction/resubmission flow.

### Order lifecycle

```mermaid
stateDiagram-v2
    [*] --> Placed: shopper checkout
    Placed --> Accepted: seller accepts
    Placed --> Cancelled: seller rejects
    Placed --> Cancelled: shopper cancels while eligible
    Accepted --> Packed: seller packs
    Packed --> Shipped: seller marks in transit
    Shipped --> Delivered: seller marks delivered
    Delivered --> [*]
    Cancelled --> [*]
```

Each successful transition is conditional on the stored current status, seller ownership or shopper ownership, and payment/order rules. Cancellation after the eligible placed state is not performed by the online cancellation route.

### Community report lifecycle

```mermaid
stateDiagram-v2
    [*] --> Open: member reports published post
    Open --> AutoHidden: more than ten open reports
    Open --> Resolved: admin hides post
    Open --> Dismissed: admin dismisses report
    AutoHidden --> Resolved: admin confirms removal
    AutoHidden --> Dismissed: admin dismisses report
    Resolved --> [*]
    Dismissed --> [*]
```

### Delivery-work application lifecycle

```mermaid
stateDiagram-v2
    [*] --> Submitted: member sends a valid application
    Submitted --> Approved: administrator approves
    Submitted --> Dismissed: administrator dismisses with a reason
    Approved --> [*]
    Dismissed --> [*]
```

Administrators receive notice of submitted applications; applicants receive notice of a decision. Review changes only the application status, not the member's account role.

### Announcement campaign lifecycle

```mermaid
stateDiagram-v2
    [*] --> Active: administrator sends to a selected audience
    Active --> Expired: configured expiry elapses
    Active --> Disabled: administrator disables campaign
    Expired --> [*]
    Disabled --> [*]
```

An active campaign may be configured to expire after 1, 7, or 30 days, or never. Expired and disabled campaign notifications are excluded from recipients' notification list and unread count. Campaign history reports delivery and read counts.

## 12. Mobile navigation interaction

```mermaid
stateDiagram-v2
    [*] --> PrimaryNavigation
    PrimaryNavigation --> MoreOpen: activate More
    MoreOpen --> SecondaryPage: choose permitted destination
    SecondaryPage --> PrimaryNavigation: route renders; menu closes
    MoreOpen --> PrimaryNavigation: outside click or Escape
    MoreOpen --> MoreOpen: scroll menu for additional links
```

At narrow widths, the primary bar is Discover, Explore, Innovate, Messages, and More. My profile, Following, My Shop (for shoppers applying and approved sellers managing their shops), Notifications, Saved picks, and Deliver with us are reachable from More; the account avatar also opens profile/sign-out actions. Operations roles do not receive shopper/seller routes from this menu.
