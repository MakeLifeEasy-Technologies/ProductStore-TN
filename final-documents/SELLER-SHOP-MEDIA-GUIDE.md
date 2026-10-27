# Seller shop media guide and recommendations

**Scope:** Current seller media behavior, the live Sankar shop-page observation, and a recommended media experience for public shops.
**Status:** Production behavior and seller operating guide.

## What the shared shop link currently shows

The public page at `https://store.makelifeeasy.co.in/#shop/sankar-587d306b` showed two shop-update cards with the same caption and the same tagged product. The public seller API returned two different post IDs and two different video attachment IDs. This is not one post being duplicated by the page renderer. The records represent two separately published video posts. Their IDs prove they are distinct uploads, but do not by themselves prove whether the underlying video files contain identical footage.

The likely explanation is that the video was selected and submitted twice. The seller should compare the clips in the two cards and decide which one to keep. The application now warns when an identical media file is uploaded again, but the existing posts remain separate until the seller removes the unwanted one.

## Instructions for the seller today

You can send the following to the seller:

> Open the Product Store and sign in to the approved account that owns your shop. In **My Shop**, use **Shop media** to add shop videos, shop photos, or extra photos for a product. Choose the correct gallery first; select a product when adding product photos. You can add several files at a time, write a caption, and then upload them.
>
> To change a gallery item, use **Save details** to edit its caption or image description, **Move up/Move down** to set its order, **Replace** to change its file, or **Delete** to remove it. Exact duplicate files prompt before they are kept.
>
> For an update or reel, open **My Shop** and choose a product update action for the relevant active product. Select up to five photos for one captioned photo post, or select one video for one reel. Seller updates remain linked to one of your active products. In **Shop updates**, use **Edit caption** or **Delete post** to correct an earlier post. Deleting a post also deletes its attached media when no other post uses it.
>
> The shop page shows shop videos, then shop photos, then products, followed by updates and individual reels. Shop photos advance automatically every three seconds; shoppers can pause or move between them. Videos do not autoplay.

Do not send passwords, customer details, or private account information to anyone offering upload help.

## Current behavior and limitations

- A shop or product gallery accepts multiple uploads per batch, subject to the seller media quota. Shop photos/product photos accept JPEG, PNG, or WebP up to 10 MB per file; shop videos accept MP4 or WebM up to 40 MB per file.
- Seller posts require a link to one of the seller's active products. They are not independent shop-profile media.
- A community post can contain up to 5 photos as one captioned carousel, or one video as an individual reel. A post with a repeated photo/video triggers a duplicate confirmation.
- Shop videos and shop photos are separate seller-managed galleries; shop photos auto-advance every three seconds with pause and navigation controls. Video playback is user-initiated.
- My Shop supports gallery captions/alternative text, replacement, deletion, and independent ordering by gallery. Shop updates support caption editing, product-tag editing, and deletion.
- Product listings can have additional seller-managed photos, shown together as a product gallery.

## Implemented public shop experience

Keep three kinds of media distinct so shoppers understand what they are viewing:

1. **Shop story videos** — a seller-curated, shop-level video carousel near the top of the public shop. These describe the business and are not tied to a product.
2. **Shop photos** — a separate shop-level photo carousel below the videos. Its order is controlled by the seller.
3. **Products and community content** — each product has its own grouped image gallery; shoppable updates remain attached to their products; reels are presented as individual video tiles in a side-by-side grid.

### Ordering and motion

- Give the seller explicit ordering controls in My Shop (move earlier/later, with drag-and-drop only as an optional convenience) and a clear **Save order** action. Keep independent orderings for shop videos, shop photos, and each product's images.
- Use a three-second automatic advance for **photo** slides, with visible previous/next controls, a pause control, and reduced-motion support. Pause while the carousel is hovered, focused, or outside the viewport.
- Do not automatically start videos with sound. Prefer a poster with a play button and user-initiated playback; pause other videos when one starts. If video slides advance automatically, use a duration that respects the video's length rather than cutting clips off after three seconds.
- Keep keyboard focus, touch swipe, captions, and accessible slide position labels. On phones, use full-width swipeable carousels and a two-column reels grid that collapses gracefully on narrow screens.

### Posts, reels, and product media

- Treat an uploaded multi-photo post as one post with one caption and one set of likes/reposts; show its photos together in a swipeable carousel. Do not merge unrelated posts after publication: their captions, dates, product links, and engagement are separate.
- Treat a video post as one reel and show it as its own tile in the reels grid. Opening a tile should show the video and its caption without turning multiple reels into one video stream.
- Keep product images grouped within their product card/detail view, not mixed into the shop-story carousel. A product update can link to the product but should remain clearly identified as a shoppable post.
- On the public shop, use distinct headings such as **Our shop**, **Products**, **Shop updates**, and **Reels**. Avoid showing the same update in multiple sections unless the duplication is clearly intentional and labeled.

## Implemented seller editing workflow

The **Shop media** area in My Shop provides:

- Separate tabs for **Shop videos**, **Shop photos**, **Product photos**, **Posts**, and **Reels**.
- Multi-file upload with previews, clear file type/size limits, captions/alt text, optional product association only where appropriate, and a visible upload-progress/error state.
- A list/grid that shows whether an item is published, its current order, and where it appears publicly.
- Edit caption/alt text, replace media, reorder, unpublish, and delete actions with a confirmation step. Explain when deleting a media item also removes it from a post or product gallery.
- A duplicate-upload warning when the exact same file is selected again. Allow the seller to cancel or continue intentionally; do not silently discard a valid upload.
- A preview of the public shop before saving, plus clear success/error feedback.

Store shop-level media as seller-owned assets with an explicit media category and sort order rather than forcing it into a product-linked community post. Keep ownership checks on every write, enforce upload quotas and file validation server-side, and make list ordering deterministic. Product galleries should be associated with the product; post/reel media should remain associated with the post.

## Production acceptance criteria

- Approved sellers can upload several independent shop photos/videos without associating them with products and can add multiple extra photos to each active product.
- Gallery ordering is saved independently for shop videos, shop photos, and each product's images.
- Shop videos appear before shop photos; products remain grouped; photo posts remain one post; video posts remain individual reels.
- The shop-photo carousel advances every three seconds by default and has pause/previous/next controls. Video playback is user-initiated and only one video plays at a time.
- Sellers can edit captions/alternative text, replace, reorder, and delete their own gallery media and posts; server-side ownership checks protect all writes.
- Identical uploads are detected by a SHA-256 digest and prompt before an additional copy is retained. Existing posts remain separate and are not silently merged.
- Migration `0031_seller_shop_media_galleries.sql` adds the gallery mappings, photo-post mappings, and duplicate-detection hashes without deleting or rewriting existing media.
- Desktop/phone layout, reduced motion, upload validation, gallery authorization, and multi-photo post behavior are covered by automated checks; production browser verification should still confirm authenticated seller controls using an authorized account.

## Related documentation

See [product features and user stories](./PRODUCT-FEATURES-AND-USER-STORIES.md) for role behavior, [UML system models](./UML-SYSTEM-MODELS.md) for feature flows, and [Zero Trust and security](./ZERO-TRUST-AND-SECURITY.md) for upload and ownership controls.
