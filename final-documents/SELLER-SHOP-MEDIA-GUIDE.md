# Seller shop media guide and recommendations

**Scope:** Current seller media behavior, the live Sankar shop-page observation, and a recommended media experience for public shops.
**Status:** Production behavior and seller operating guide.

## What the shared shop link currently shows

The public page at `https://store.makelifeeasy.co.in/#shop/sankar-587d306b` showed two shop-update cards with the same caption and the same tagged product. The public seller API returned two different post IDs and two different video attachment IDs. This is not one post being duplicated by the page renderer. The records represent two separately published video posts. Their IDs prove they are distinct uploads, but do not by themselves prove whether the underlying video files contain identical footage.

The likely explanation is that the video was selected and submitted twice. The seller should compare the clips in the two cards and decide which one to keep. The application now warns when an identical media file is uploaded again, but the existing posts remain separate until the seller removes the unwanted one.

## Detailed instructions to send to the seller

> **Please update your public shop media**
>
> 1. Sign in to Product Store with the approved seller account that owns your shop.
> 2. Open **My profile** and select **My Shop** (or use the seller-workspace navigation). If your shop has no shop-level photo or video yet, you will see a **Give your shop its own story** reminder. Select **Open My Shop media**.
> 3. In **Shop media**, choose **Shop videos** to add more than one shop-introduction video, or choose **Shop photos** for photos of your shop, products being made, packaging, or your team. These shop-level items do not need a product tag. Select MP4/WebM for videos (up to 40 MB each) or JPEG/PNG/WebP for photos (up to 10 MB each), add an optional caption, then choose **Upload selected media**.
> 4. To add extra photos to a listing, choose **Product photos**, select the correct active product, choose its photos, and upload. The product photos stay grouped with that product; they are not added to the shop-story gallery.
> 5. Review the **Shop videos**, **Shop photos**, and **Product photo galleries** sections in My Shop. Use **Save details** to edit a caption or image description, **Move up/Move down** to set the order, **Replace** to change a file, and **Delete** to remove an item. Exact matching uploads prompt before an additional copy is kept.
> 6. Your older product updates and videos are not automatically moved into the new shop galleries. In **Shop updates**, compare the two older videos with the same caption and product tag. They are separate posts, so choose **Remove video/post** on the unwanted copy. **Edit description** changes only its text; it does not replace the video.
> 7. My Shop keeps the product area compact. Select **Manage products** to open the searchable list, find a listing, then choose **Edit listing** for its details and extra photos or **Add media** for a linked product update/video. The editor also shows each extra photo and linked update with an individual remove action.
> 8. To add product media from your public shop, select **＋ Add media** and choose the product first so every new item is linked to it. Product photos go in that listing's image gallery; a product video/update can contain up to five photos or one video.
> 9. Select **View public shop** and check the result. Shop videos appear first, shop photos next, products after them, then shop updates and individual product videos. Shop photos advance every three seconds; shoppers can pause or move between them. Videos do not autoplay.
>
> Upload only media you have the right to publish. Do not include passwords, verification codes, customer contact details, or private information. The upload checks file type and size but does not scan for malware or inappropriate content.

Do not send passwords, customer details, or private account information to anyone offering upload help.

## Current behavior and limitations

- A shop or product gallery accepts multiple uploads per batch, subject to the seller media quota. Shop photos/product photos accept JPEG, PNG, or WebP up to 10 MB per file; shop videos accept MP4 or WebM up to 40 MB per file.
- Seller posts require a link to one of the seller's active products. They are not independent shop-profile media.
- A community post can contain up to 5 photos as one captioned carousel, or one individual video. A post with a repeated photo/video triggers a duplicate confirmation.
- Shop videos and shop photos are separate seller-managed galleries; shop photos auto-advance every three seconds with pause and navigation controls. Video playback is user-initiated.
- My Shop supports gallery captions/alternative text, replacement, deletion, and independent ordering by gallery. Shop updates support caption editing, product-tag editing, and deletion.
- Product listings can have additional seller-managed photos, shown together as a product gallery. Selecting a product opens its cover, extra photos, and all published photos/videos tagged to that product in one carousel.
- The public shop labels seller posts as **Shop update**; their internal community post type (such as “idea”) is not shown as the shop-facing label.
- The shop setup reminder appears for an approved seller until at least one shop-level photo or video has been added. Product photos alone do not clear that reminder.

## Upload safety and moderation limits

The server—not the browser's batch selector—enforces seller ownership, active seller status, supported MIME type and file signature, per-file byte limits, an hourly upload rate limit, and the configured per-seller media quota. Exact-file SHA-256 matching warns about a duplicate; it is not malware detection.

Uploaded media is not automatically scanned for malware, unsafe content, or copyright concerns, and new gallery media is not held for administrator approval. Until a scanner/review workflow is deliberately selected and implemented:

- Sellers should upload only files from sources they trust and review each item on their public shop after upload.
- If a file is suspicious or was uploaded by mistake, the owning seller should remove it from **My Shop**. Do not open an unexpected downloaded file on an operator device.
- Report a suspicious community post through its **Report** action. Shop-gallery items do not currently have a public report or administrator review queue; contact the marketplace operator at `info@makelifeeasy.co.in` with the shop link and item description.
- Before expanding uploads to a larger seller base, choose and test either an administrator-review quarantine or a privacy-reviewed scanning provider. External scanning would transmit seller media to that provider and requires a documented data-handling decision, credentials, failure/retry behavior, and a moderation queue.

## Current public shop experience

The public shop separates these media types:

1. **Shop story videos** — a seller-curated, shop-level video carousel near the top of the public shop. These describe the business and are not tied to a product.
2. **Shop photos** — a separate shop-level photo carousel below the videos. Its order is controlled by the seller.
3. **Products and community content** — each product has its own carousel containing the listing image, extra product photos, and media from posts tagged to that product. Shoppable updates remain attached to their products; product videos are also presented as individual video tiles.

### Ordering and playback

- Sellers use **Move up/Move down** controls in My Shop. The selected order is saved immediately for shop videos, shop photos, or an individual product gallery.
- Shop photos advance every three seconds, with previous/next and pause controls. Reduced-motion preferences are respected, and the timer pauses while the page is hidden, the carousel is hovered/focused, or the seller navigates away.
- Shop videos do not autoplay; only one video plays at a time.

### Posts, product videos, and product media

- A multi-photo community post remains one post with one caption and engagement counts; its photos are grouped together. Separate posts are never merged based on caption or product.
- A video community post appears as an individual product-video tile. Two separate posts with matching captions remain separate until the owner removes one.
- Extra product photos are grouped with their product rather than the shop-story gallery. Selecting a product opens a carousel of its listing image, all extra product photos, and all published photos/videos in posts tagged to that product. Product updates remain linked to the active product they describe.
- Seller posts appear as **Shop update** on the public shop, regardless of the internal community post type.

## What is currently editable

In **My Shop**, sellers can add shop photos/videos and product photos, edit gallery captions and image descriptions, change item order, replace a file, and delete a gallery item. Product editors list the product's extra photos and linked updates, with individual remove actions. The dashboard also lists product-linked updates, where sellers can edit the description or remove a post. There is no separate administrator moderation queue for gallery media, no unpublish action, and no public-shop preview inside the editor; use **View public shop** to verify the result after saving.

## Production acceptance criteria

- Approved sellers can upload several independent shop photos/videos without associating them with products and can add multiple extra photos to each active product.
- Selecting a product shows its main image, extra product-gallery photos, and all published attached or multi-photo/video post media tagged to that product in one navigable carousel.
- Gallery ordering is saved independently for shop videos, shop photos, and each product's images.
- Shop videos appear before shop photos; products remain grouped; photo posts remain one post; video posts remain individual product videos.
- The shop-photo carousel advances every three seconds by default and has pause/previous/next controls. Video playback is user-initiated and only one video plays at a time.
- Sellers can edit captions/alternative text, replace, reorder, and delete their own gallery media and posts; server-side ownership checks protect all writes.
- Identical uploads are detected by a SHA-256 digest and prompt before an additional copy is retained. Existing posts remain separate and are not silently merged.
- Migration `0031_seller_shop_media_galleries.sql` adds the gallery mappings, photo-post mappings, and duplicate-detection hashes without deleting or rewriting existing media.
- Focused API tests cover gallery ordering/authorization and multi-photo post ownership/order. Production public-shop rendering was checked on desktop and phone, but the authenticated seller editor and upload flow still require verification with an authorized seller account.

## Related documentation

See [product features and user stories](./PRODUCT-FEATURES-AND-USER-STORIES.md) for role behavior, [UML system models](./UML-SYSTEM-MODELS.md) for feature flows, and [Zero Trust and security](./ZERO-TRUST-AND-SECURITY.md) for upload and ownership controls.
