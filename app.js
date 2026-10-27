import QRCode from 'qrcode';

(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
  const money = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;
  const LANGUAGE_KEY = 'mle-product-store-language';
  const PROFILE_CHECKLIST_VERSION = 2;
  const copy = {
    en: {
      languageLabel:'EN',
      languageAction:'Switch language to Tamil',
      darkModeAction:'Switch to dark appearance',
      lightModeAction:'Switch to light appearance',
      heroKicker:'PRODUCTS, SHOPS & MAKER UPDATES',
      heroTitle:'Fresh from your circle and across Tamil Nadu.',
      heroDescription:'Products from shops you follow, nearby makers, and sellers across the state.',
      discoverFollowingKicker:'YOUR LOCAL CIRCLE',
      discoverFollowingTitle:'Fresh from shops you follow',
      discoverFollowingMore:'Manage followed shops',
      discoverNoFollowsTitle:'Follow a shop to personalize Discover.',
      discoverNoFollowsBody:'Follow local makers to see their latest products and video updates here.',
      discoverFindShops:'Find shops to follow',
      discoverShopsKicker:'SUGGESTED SHOPS',
      discoverShopsTitle:'Shops to follow',
      discoverDistrictScope:'In your district',
      discoverStateScope:'Across Tamil Nadu',
      discoverScopeChoose:'Choose shop area',
      discoverScopeDistrictNote:'Suggested shops in {district}',
      discoverScopeStateNote:'Suggested shops from across Tamil Nadu',
      homeProductsInDistrict:'Products from shops in {district}',
      homeProductsAcrossState:'Products across Tamil Nadu',
      homeProductsDistrictScope:'In {district}',
      homeProductsStateScope:'Across Tamil Nadu',
      homeProductsDistrictNote:'Showing shops based in {district}. Check each listing for delivery coverage.',
      homeProductsStateNote:'Showing published products from across Tamil Nadu.',
      homeProductsDistrictEmpty:'No active product listings from shops based in {district} yet.',
      homeProductsBrowseState:'Browse products across Tamil Nadu',
      districtShopCountOne:'{count} shop',
      districtShopCountMany:'{count} shops',
      discoverFollowedProducts:'New products from followed shops',
      discoverFollowedUpdates:'Product posts and reels from shops you follow',
      discoverFollowedEmpty:'No new shoppable posts from your followed shops yet.',
      explore:'Explore the store',
      startSelling:'Start selling',
      welcomeKicker:'MADE WITH CARE IN TAMIL NADU',
      welcomeTitle:'Discover local.<br><em>Support local.</em>',
      welcomeDescription:'Find something made nearby, or bring your shop online.',
      welcomeExplore:'I’m here to shop',
      welcomeContinueGuest:'Continue without signing in',
      welcomeSeller:'I have a shop',
      welcomeExistingAccount:'Already have an account?',
      welcomeHowItWorks:'How it works',
      welcomeGuideShortLabel:'Guide',
      welcomeGuideNote:'Simple steps for shoppers and sellers',
      journeyKicker:'MADE FOR TAMIL NADU',
      journeyTitle:'A local marketplace for everyone.',
      shopperPathKicker:'FOR SHOPPERS',
      shopperPathTitle:'Find something made nearby.',
      shopperPathDescription:'Browse freely. Create an account when you’re ready to order.',
      shopperStepOne:'Explore local finds',
      shopperStepTwo:'Choose a local shop',
      shopperStepThree:'Pay cash on delivery',
      sellerPathKicker:'FOR SELLERS',
      sellerPathTitle:'Bring your shop online.',
      sellerPathDescription:'A few simple steps to reach local customers.',
      sellerStepOne:'Create your account',
      sellerStepTwo:'Submit your shop for review',
      sellerStepThree:'Publish after approval',
      localEdit:'ACROSS TAMIL NADU',
      sellerArtKicker:'FROM TAMIL NADU',
      sellerHere:'Your shop,<br>right here.',
      sellerOpen:'Seller sign-up is open',
      sellerSignup:'Open a seller account',
      categoryIntro:'SHOP BY CATEGORY',
      categoryHeading:'Find your feeling.',
      marketplace:'LOCAL FINDS',
      marketplaceHeading:'Products from local shops',
      viewAll:'Explore all',
      peopleToKnow:'LOCAL MAKERS',
      madeBy:'Made nearby.',
      discoverMakers:'Meet makers across Tamil Nadu.',
      homePrivacyTitle:'Your privacy matters.',
      homePrivacyLink:'Privacy & security',
      shoppingIn:'SHOPPING IN',
      searchPlaceholder:'Find something made nearby...',
      sellerNudge:'Made something worth sharing?',
      sellerNudgeDescription:'Bring your local shop online.',
      sellerNudgeButton:'Open your store',
      madeForMakers:'Made for the people who make Tamil Nadu.',
      serviceStatus:'SERVICE STATUS',
      serviceNotConfigured:'Marketplace coming soon. No demo items are shown.',
      serviceUnavailable:'Marketplace temporarily unavailable.',
      footerNote:'Made with care in Tamil Nadu',
      aboutStore:'About Product Store',
      companyLink:'Discover MakeLifeEasy Technologies',
      sidebarCollapse:'Collapse sidebar',
      sidebarExpand:'Expand sidebar',
      dashboardOverview:'Store overview',
      publishedListings:'Published listings',
      lowStockItems:'Low-stock items',
      outOfStockItems:'Out of stock',
      deliveryArea:'Delivery area',
      operationsOverview:'Operations overview',
      pendingSellerApplications:'Seller applications awaiting review',
      openCommunityReports:'Open community reports',
      username:'Choose a username',
      usernamePlaceholder:'e.g. arun.kumar',
      usernameHint:'Try arun.kumar or madurai_maker. No spaces; dots and underscores are okay. We’ll check if it’s available.',
      usernameInvalid:'Try a name like arun.kumar or madurai_maker. No spaces; dots and underscores are okay.',
      usernameChecking:'Checking username…',
      usernameCheckFailed:'Could not check availability now. We’ll check again when you save.',
      usernameAvailable:'@{username} is available.',
      usernameTaken:'That username is taken.',
      usernameSuggestion:'Try',
      marketplaceEmpty:'MARKETPLACE',
      marketplaceEmptyHeading:'New finds from Tamil Nadu',
      noResultsHeading:'No matching products yet.',
      previewEmptyHeading:'No local finds just yet.',
      catalogEmptyHeading:'Local finds are on the way.',
      noResultsDescription:'Try a different search or category.',
      previewEmptyDescription:'Try another search or category.',
      catalogEmptyDescription:'Approved local products will appear here soon.',
      clearFilters:'Clear filters',
      everything:'Everything',
      categories:{
        food:'Food & pantry',textiles:'Wear & weave',home:'Home & living',fresh:'Fresh picks',
        bike:'Bike & ride',beauty:'Beauty & care','wall-art':'Wall art','fan-art':'Fan art',
      },
      signIn:'Open my account',
      createAccount:'Create my account',
      authLoginTab:'I already have an account',
      authCreateTab:'I’m new here',
      authLoginTitle:'Welcome back',
      authCreateTitle:'Let’s get started',
      authLoginButton:'Continue',
      authCreateButton:'Create my account',
      usernameHelp:'This is the name you chose when you made your account.',
      emailHelp:'We’ll use this email to protect your account and send updates.',
      passwordLoginHelp:'Enter the password you chose before.',
      passwordSignupHelp:'Use at least 12 characters. Keep it private.',
      fieldHelpLabel:'Help for',
      categoryAdminTitle:'Product categories',
      categoryAdminIntro:'Add a category shoppers and sellers can use. Enter its name in English and Tamil.',
      categoryNameEnglish:'Category name in English',
      categoryNameTamil:'Category name in Tamil',
      categoryNameHelp:'Use a short name that tells people what belongs in this group.',
      categoryNameTamilHelp:'Add the Tamil name shoppers will see when they choose Tamil.',
      categoryCreateButton:'Add category',
      categorySearch:'Search categories',
      categorySearchHelp:'Search by the English name, Tamil name, or category code.',
      categoryCodeAuto:'A search code will be created from the English name.',
      categorySearchEmpty:'No categories match that search.',
      categoryActive:'Active',
      fullNameHelp:'Use the name you want shoppers and shop owners to see.',
      authCreating:'Creating account…',
      authSigningIn:'Signing in…',
      authTooShort:'Use a password with at least 12 characters.',
      authServiceUnavailable:'The account service is not connected. Please try again later.',
      authNetworkError:'Could not reach the account service. Check your connection and try again.',
      authEmailExists:'An account already exists for this email. Sign in, use an email code, or reset your password.',
      authUsernameTaken:'That username is already taken. Choose another.',
      authAccountMissing:'No account was found for that username. Check it or create an account.',
      authPasswordMismatch:'That password does not match this username. Try again or reset your password.',
      authExistingSignIn:'Go to sign in',
      authUseEmailCode:'Use an email sign-in code',
      authCreateAccountLink:'Create an account',
      authResetPassword:'Reset password',
      googleContinueHint:'Existing accounts sign in; new accounts complete a short setup.',
      authGoogleDivider:'Or continue with Google',
      authMessageSellerTitle:'Sign in to message this seller.',
      authMessageSellerHelp:'Sign in to contact the shop.',
      emailCode:'Email me a one-time sign-in code',
      signInHelp:'Enter the username and password you chose before.',
      createAccountHelp:'Create a shopper account to save items and place orders.',
      accountSecurity:'Keep your password and codes private. We will never ask you to send them.',
      accountMenuTitle:'Your account',
      accountProfile:'See profile',
      accountSignOut:'Sign out',
      readPrivacy:'Read the privacy notice',
      shopper:'Shopper',
      seller:'Seller',
      fullName:'Your name',
      shopName:'Shop name',
      email:'Email address',
      loginUsername:'Username',
      password:'Password',
      namePlaceholder:'Full name',
      emailPlaceholder:'you@example.com',
      passwordPlaceholder:'At least 12 characters',
      passwordHint:'Use at least 12 characters. A memorable phrase is a good choice.',
      signInButton:'Sign in',
      createAccountButton:'Create account',
      pilotNote:'Limited pilot: 50 accounts. Existing members can still sign in.',
      contactSupport:'Questions? Email info@makelifeeasy.co.in',
      notifications:'Notifications',
      notificationsTitle:'Your notifications',
      notificationsEmpty:'You’re all caught up.',
      markAllRead:'Mark all as read',
      markRead:'Mark as read',
      openOrders:'View orders',
      adminAnnouncement:'Send an announcement',
      announcementAudience:'Audience',
      announcementShoppers:'Shoppers',
      announcementSellers:'Sellers',
      announcementEveryone:'Everyone',
      announcementTitle:'Title',
      announcementMessage:'Message',
      sendAnnouncement:'Send announcement',
      announcementExpiry:'Show until',
      announcementOneDay:'1 day',
      announcementOneWeek:'7 days',
      announcementOneMonth:'30 days',
      announcementForever:'Forever',
      announcementHistory:'Announcement history',
      announcementActive:'Active',
      announcementDisabled:'Disabled',
      announcementExpired:'Expired',
      announcementReadStats:'{read} of {delivered} read',
      announcementDisable:'Disable for everyone',
      announcementNoHistory:'No announcements have been sent yet.',
      deliveryApplicationTitle:'Delivery work application',
      deliveryApplicationIntro:'Tell us how to reach you and when you are available. Your contact number is kept private and is only shared with the review team.',
      deliveryContactPhone:'Mobile number',
      deliveryDistrict:'District',
      deliveryAvailability:'When are you usually available?',
      deliveryTransport:'How will you travel?',
      deliveryWalking:'Walking',
      deliveryBicycle:'Bicycle',
      deliveryMotorcycle:'Motorcycle',
      deliveryOther:'Other',
      deliveryExperience:'Relevant experience (optional)',
      deliveryApplicantNote:'Anything else we should know? (optional)',
      deliverySubmit:'Send application',
      deliveryPending:'Waiting for review',
      deliveryApproved:'Application approved',
      deliveryDismissed:'Application not approved',
      deliveryReviewNote:'Review note',
      deliveryApplicationReceived:'Your application has been received. It is waiting for review.',
      deliveryApplicationThanks:'Thank you. Your details have been recorded and your application is waiting for review.',
      deliveryReviewQueue:'Delivery applications',
      pendingDeliveryApplications:'Delivery applications awaiting review',
      deliveryQueueEmpty:'No delivery applications are waiting for review.',
      deliveryApprove:'Approve application',
      deliveryDismiss:'Dismiss application',
      deliveryDismissReason:'Explain why this application cannot be approved right now.',
      deliveryDismissReasonRequired:'Please provide a clear reason, at least 8 characters.',
      deliveryStatusLink:'View application status',
      statusAwaitingSeller:'Awaiting shop approval',
      statusAccepted:'Accepted',
      statusPacked:'Packed',
      statusInTransit:'In transit',
      statusDelivered:'Delivered',
      statusRejected:'Rejected',
      statusCancelled:'Cancelled',
      exploreTitle:'Explore Tamil Nadu',
      exploreHeadline:'Products and reels from Tamil Nadu',
      exploreDescription:'Browse popular products and maker videos from across the state. Switch to Search shops to find a shop; district and category filters narrow the product and shop lists. Seller delivery ranges are self-reported; confirm your PIN code before ordering.',
      exploreSearchPlaceholder:'Search products, reels, or shops',
      exploreSearchMode:'Choose whether to browse products or shops',
      exploreProductsAndVideos:'Products & videos',
      exploreSearchShops:'Search shops',
      exploreShopSearchHint:'Browse four shops picked from across Tamil Nadu, or use the filters above to find matching shops.',
      exploreReelsKicker:'FROM THE COMMUNITY',
      exploreReelsTitle:'Shoppable maker reels',
      exploreReelsLoading:'Loading community videos…',
      exploreReelsEmpty:'No product-linked public videos match this area yet.',
      exploreReelsUnavailable:'Community videos could not be loaded.',
      communityLinkedProduct:'FEATURED PRODUCT',
      viewProductOrder:'View product · order',
      communityTagProductHint:'Tag one of your active products to feature this seller post in Discover.',
      communitySelectOwnProduct:'Choose a product from your shop',
      communityNoProductsToTag:'Publish a product first to create a shoppable seller post.',
      communitySellerNeedsApproval:'Your shop can post product promotions after admin approval and product publishing are enabled.',
      communityPostPublishedShoppable:'Your product post is live and shoppable in Discover.',
      productUnavailable:'This product is no longer available.',
      exploreDistrict:'Filter by district',
      exploreAllDistricts:'All districts',
      exploreSellersTitle:'Local sellers',
      exploreSellersKicker:'SHOP LOCALLY',
      matchingShops:'Matching shops',
      exploreProductsHeading:'Products',
      explorePopularProducts:'Popular products',
      exploreSellersLoading:'Finding local sellers…',
      exploreSellersEmpty:'No shops match these filters. Try another district, category, or search.',
      exploreSellersUnavailable:'Local sellers could not be loaded.',
      exploreViewShop:'View shop',
      shopFollowersTitle:'People who follow this shop',
      shopFollowersEmpty:'No one follows this shop yet.',
      back:'Back',
      backToResults:'Back to results',
      exploreProductsCount:'products',
      followSellerAction:'Follow',
      followingSellerAction:'Followed',
      retry:'Try again',
      extendedDeliveryTitle:'Sellers offering 30+ km delivery',
      extendedDeliveryNote:'Shown across districts because the seller reports a 30+ km range. This does not guarantee delivery to every PIN code; please confirm with the seller.',
      exploreNoResults:'No products match these filters. Try another search or district.',
      messageSeller:'Contact seller',
      sellerChatNotEnabled:'This seller has not enabled messages.',
      sellerContactSettings:'Shopper messages',
      sellerContactDescription:'Choose whether shoppers may contact your shop. Messages are stored in readable form by the service, not end-to-end encrypted. Do not share sensitive information.',
      allowShopperMessages:'Allow shoppers to contact my shop',
      saveContactPreference:'Save contact setting',
      productPhotoVideoCaps:'Pilot limits: 20 products and up to 20 media files per shop. Photos up to 10 MB; videos up to 40 MB. Uploads are saved only after cloud storage and database checks succeed.',
      communityMediaLimit:'Per account: up to 5 photos (10 MB each) and 5 MP4/WebM videos (40 MB each). Uploads are saved only after cloud and database checks succeed.',
      forgotPassword:'Forgot your password?',
      googleOrMobile:'Use Google to sign in. New members complete a short setup.',
      googleSignup:'Choose shopper or seller, then continue with Google to create your account.',
      noEmailPassword:'Passwords are not available in this mode. Use Google or request a one-time email code.',
      mobileSignup:'Create account with mobile number',
      mobileSignin:'Sign in with mobile number',
      otpChannel:'Send the code using',
      smsChannel:'Text message (SMS)',
      whatsappChannel:'WhatsApp',
      whatsappUnavailable:'Not set up yet',
      smsCodeSent:'We’ll text a one-time code to verify your mobile number. No email address is needed.',
      whatsappCodeSent:'We’ll send a one-time code to your WhatsApp number. No email address is needed.',
      smsCodeLogin:'Enter the mobile number linked to your account. We’ll send a one-time code by SMS.',
      whatsappCodeLogin:'Enter the mobile number linked to your account. We’ll send a one-time code by WhatsApp.',
      smsCodePrompt:'Enter the one-time code sent by SMS to',
      whatsappCodePrompt:'Enter the one-time code sent by WhatsApp to',
      innovate:'Innovate',
      deliveryLimit:'Your self-delivery limit',
      deliverySliderHelp:'Choose the distance your shop can deliver without a delivery partner. Buyers should confirm their exact area with you.',
      deliveryOver30:'We deliver beyond 30 km',
      deliveryZero:'Pickup / confirm with seller',
      deliveryKm:'Up to {km} km',
      delivery30Plus:'30+ km · confirm the area with seller',
      locateSeller:'Locate shop by district',
      shopProfile:'View shop profile',
      followers:'followers',
      follower:'follower',
      sellerEngagementPoints:'seller engagement points',
      innovatePoints:'Innovate points',
      top30DayEngagement:'TOP 30-DAY ENGAGEMENT',
      last30Days:'last 30 days',
      localSellers:'Local sellers',
      innovateShoppers:'Innovate shoppers',
      innovatorScore:'Innovate Score',
      sellerScore:'Seller Score',
      scoreRecentActivity:'30-day activity',
      codOnly:'Cash on delivery (COD) only',
      codNotice:'For ProductStore TN 1.0.0, payment is made in cash to the seller when the order arrives. No online payment is collected.',
      appVersion:'ProductStore TN 1.0.0',
      developerCredit:'Developed by ARAVINDH RAAM MAHARAJAN',
      profileRoleSeller:'Seller',
      profileRoleShopper:'Shopper',
      shopperMemberBadge:'SHOPPER MEMBER',
      sellerMemberBadge:'SELLER',
      administratorMemberBadge:'ADMINISTRATOR',
      superadminMemberBadge:'SUPERADMIN',
      riderMemberBadge:'DELIVERY PARTNER',
      accountSetupTitle:'Set up your profile.',
      accountSetupIntro:'Two quick steps. Finish now or come back later.',
      accountSetupPrivacyNotice:'Your district is public. Keep personal details private.',
      accountSetupStepOne:'Step 1 of 2 · About you',
      accountSetupStepTwo:'Step 2 of 2 · Your local profile',
      accountSetupName:'Display name',
      accountSetupUsername:'Username',
      accountSetupDistrict:'Your district',
      accountSetupBio:'A little about you (optional)',
      accountSetupPhoto:'Profile photo (optional)',
      accountSetupNext:'Continue',
      accountSetupBack:'Back',
      accountSetupFinish:'Finish setup',
      becomeSeller:'Become a seller',
      upgradeSellerTitle:'Open your seller account.',
      upgradeSellerIntro:'Start with your shop name. You’ll then complete the seller application before publishing products.',
      saveAndContinueSeller:'Continue to seller application',
      accountSetupSaved:'Your profile is ready.',
      shopperAccountIntro:'Your shopper account is ready. You can apply to sell whenever you’re ready.',
      accountSetupCancel:'Do this later',
      accountSetupResume:'Finish profile setup',
      accountSetupReminder:'Finish your profile when you’re ready.',
      profileChecklistTitle:'Your profile is almost complete.',
      profileChecklistUpdate:'Profile checklist updated. Take a quick look.',
      profileChecklistProgress:'{done} of {total} key details added',
      profileChecklistName:'Display name',
      profileChecklistUsername:'Username',
      profileChecklistDistrict:'District',
      profileChecklistOptional:'A short bio and profile photo are optional.',
      profileChecklistComplete:'Your profile basics are complete.',
      profileChecklistLater:'Later',
      profileChecklistReview:'Review profile',
      shopSetupReminderTitle:'Give your shop its own story.',
      shopSetupReminderBody:'Add at least one shop-level photo or video in My Shop. This reminder clears after your first shop photo or video; product photos do not replace shop-level media.',
      shopSetupReminderPosts:'Your earlier product updates and reels stay separate. Edit or remove an unwanted duplicate in Shop updates.',
      shopSetupReminderAction:'Open My Shop media',
      shopShareTitle:'Share your shop',
      shopSharePublicTitle:'Share this shop',
      shopShareIntro:'One link for your customers.',
      shopCopyLink:'Copy shop link',
      shopCopied:'Shop link copied.',
      shopQrDownload:'Download QR',
      shopPrintFlyer:'Print shop flyer',
      shopQrAlt:'QR code linking to this public shop page',
      shopPublicLabel:'OFFICIAL SHOP PAGE',
      shopBrowse:'Browse products',
      shopPageTitle:'A local shop, close to home.',
      shopPageNotFound:'This shop page is unavailable.',
      shopDeliveryNote:'Delivery areas are seller-reported. Confirm your exact location with the shop.',
      shopGoDiscover:'Back to Discover',
      shopQrUnavailable:'Could not create the shop QR. Please try again.',
      scoreRules:'Innovate Score: +2 to the post author for each like; +2 to the shopper who reposts; +1 to the original author for each repost.',
      sellerScoreRules:'Seller Score: +3 per active product published in the last 30 days, plus +1 per like received on active products in the last 30 days.',
      innovateScoreContext:'Shopper community activity points from likes and reposts.',
      sellerScoreContext:'Recent publishing and likes activity; this is not a product quality or trust rating.',
      productsVideos:'Products & videos',
      sellerDeliveryUnset:'Delivery area not set',
    },
    ta: {
      languageLabel:'தமிழ்',
      languageAction:'மொழியை ஆங்கிலத்திற்கு மாற்று',
      darkModeAction:'இருண்ட தோற்றத்திற்கு மாற்று',
      lightModeAction:'ஒளிரும் தோற்றத்திற்கு மாற்று',
      heroKicker:'பொருட்கள், கடைகள் மற்றும் புதிய பதிவுகள்',
      heroTitle:'உங்கள் கடைகள் மற்றும் தமிழ்நாடு முழுவதிலுமிருந்து புதியவை.',
      heroDescription:'நீங்கள் பின்தொடரும் கடைகள், அருகிலுள்ள தயாரிப்பாளர்கள், மாநிலம் முழுவதிலுமுள்ள விற்பனையாளர்களின் பொருட்கள்.',
      discoverFollowingKicker:'உங்கள் உள்ளூர் வட்டம்',
      discoverFollowingTitle:'நீங்கள் பின்தொடரும் கடைகளின் புதியவை',
      discoverFollowingMore:'பின்தொடரும் கடைகளை நிர்வகிக்கவும்',
      discoverNoFollowsTitle:'Discover-ஐ தனிப்பயனாக்க ஒரு கடையைப் பின்தொடருங்கள்.',
      discoverNoFollowsBody:'உள்ளூர் தயாரிப்பாளர்களைப் பின்தொடர்ந்து அவர்களின் புதிய பொருட்களையும் வீடியோ புதுப்பிப்புகளையும் இங்கே காணுங்கள்.',
      discoverFindShops:'பின்தொடர கடைகளைக் கண்டறியுங்கள்',
      discoverShopsKicker:'பரிந்துரைக்கப்படும் கடைகள்',
      discoverShopsTitle:'பின்தொடர கடைகள்',
      discoverDistrictScope:'உங்கள் மாவட்டத்தில்',
      discoverStateScope:'தமிழ்நாடு முழுவதும்',
      discoverScopeChoose:'கடைகளைத் தேடும் பகுதியைத் தேர்ந்தெடுக்கவும்',
      discoverScopeDistrictNote:'{district} மாவட்டத்தில் பரிந்துரைக்கப்படும் கடைகள்',
      discoverScopeStateNote:'தமிழ்நாடு முழுவதிலுமுள்ள பரிந்துரைக்கப்படும் கடைகள்',
      homeProductsInDistrict:'{district} மாவட்டக் கடைகளின் பொருட்கள்',
      homeProductsAcrossState:'தமிழ்நாடு முழுவதும் உள்ள பொருட்கள்',
      homeProductsDistrictScope:'{district} மாவட்டம்',
      homeProductsStateScope:'தமிழ்நாடு முழுவதும்',
      homeProductsDistrictNote:'{district} மாவட்டத்தில் உள்ள கடைகள் காட்டப்படுகின்றன. விநியோகப் பகுதிக்கு ஒவ்வொரு பொருள் விவரத்தையும் சரிபார்க்கவும்.',
      homeProductsStateNote:'தமிழ்நாடு முழுவதும் வெளியிடப்பட்ட பொருட்கள் காட்டப்படுகின்றன.',
      homeProductsDistrictEmpty:'{district} மாவட்டக் கடைகளில் செயலில் உள்ள பொருட்கள் இன்னும் இல்லை.',
      homeProductsBrowseState:'தமிழ்நாடு முழுவதும் பொருட்களைப் பாருங்கள்',
      districtShopCountOne:'{count} கடை',
      districtShopCountMany:'{count} கடைகள்',
      discoverFollowedProducts:'பின்தொடரும் கடைகளின் புதிய பொருட்கள்',
      discoverFollowedUpdates:'நீங்கள் பின்தொடரும் கடைகளின் பொருள் பதிவுகளும் ரீல்களும்',
      discoverFollowedEmpty:'நீங்கள் பின்தொடரும் கடைகளிலிருந்து புதிய பொருள் இணைக்கப்பட்ட பதிவுகள் இல்லை.',
      explore:'கடைகளைப் பாருங்கள்',
      startSelling:'விற்பனையைத் தொடங்குங்கள்',
      welcomeKicker:'தமிழ்நாட்டின் அன்புடன் உருவாக்கப்பட்டது',
      welcomeTitle:'உள்ளூரைக் கண்டறியுங்கள்.<br><em>உள்ளூரை ஆதரியுங்கள்.</em>',
      welcomeDescription:'அருகில் உருவான பொருட்களைப் பாருங்கள் அல்லது உங்கள் கடையை இணையத்தில் தொடங்குங்கள்.',
      welcomeExplore:'பொருட்கள் வாங்க வந்துள்ளேன்',
      welcomeContinueGuest:'உள்நுழையாமல் தொடருங்கள்',
      welcomeSeller:'எனக்கு ஒரு கடை உள்ளது',
      welcomeExistingAccount:'ஏற்கெனவே கணக்கு உள்ளதா?',
      welcomeHowItWorks:'எப்படிச் செயல்படுகிறது',
      welcomeGuideShortLabel:'வழிகாட்டி',
      welcomeGuideNote:'வாடிக்கையாளர், விற்பனையாளர் வழிகாட்டி',
      journeyKicker:'தமிழ்நாட்டிற்காக உருவான சந்தை',
      journeyTitle:'அனைவருக்கும் உள்ளூர் சந்தை.',
      shopperPathKicker:'வாடிக்கையாளர்களுக்கு',
      shopperPathTitle:'அருகிலுள்ள பொருட்களைக் கண்டறியுங்கள்.',
      shopperPathDescription:'சுதந்திரமாகப் பாருங்கள். ஆர்டர் செய்யும்போது கணக்கை உருவாக்குங்கள்.',
      shopperStepOne:'உள்ளூர் பொருட்களைப் பாருங்கள்',
      shopperStepTwo:'உள்ளூர் கடையைத் தேர்ந்தெடுங்கள்',
      shopperStepThree:'பொருள் வரும்போது பணம் செலுத்துங்கள்',
      sellerPathKicker:'விற்பனையாளர்களுக்கு',
      sellerPathTitle:'உங்கள் கடையை இணையத்தில் தொடங்குங்கள்.',
      sellerPathDescription:'உள்ளூர் வாடிக்கையாளர்களைச் சென்றடைய சில எளிய படிகள்.',
      sellerStepOne:'கணக்கை உருவாக்குங்கள்',
      sellerStepTwo:'கடை விவரங்களைச் சமர்ப்பியுங்கள்',
      sellerStepThree:'ஒப்புதல் கிடைத்ததும் பொருட்களைப் பதிவிடுங்கள்',
      localEdit:'தமிழ்நாடு முழுவதும்',
      sellerArtKicker:'தமிழ்நாட்டிலிருந்து',
      sellerHere:'உங்கள் கடை,<br>இங்கே.',
      sellerOpen:'விற்பனையாளர் பதிவு திறந்துள்ளது',
      sellerSignup:'விற்பனையாளராக இணையுங்கள்',
      categoryIntro:'வகை வாரியாகப் பாருங்கள்',
      categoryHeading:'உங்களுக்குப் பிடித்ததைத் தேடுங்கள்.',
      marketplace:'உள்ளூர் பொருட்கள்',
      marketplaceHeading:'உள்ளூர் கடைகளின் பொருட்கள்',
      viewAll:'அனைத்தையும் தேடுங்கள்',
      peopleToKnow:'உள்ளூர் கடைகள்',
      madeBy:'அருகிலுள்ள படைப்புகள்.',
      discoverMakers:'தமிழ்நாட்டு படைப்பாளர்களைச் சந்தியுங்கள்.',
      homePrivacyTitle:'உங்கள் தனியுரிமை முக்கியம்.',
      homePrivacyLink:'தனியுரிமை & பாதுகாப்பு',
      shoppingIn:'கடை பார்க்கும் இடம்',
      searchPlaceholder:'அருகிலுள்ள பொருட்களைத் தேடுங்கள்...',
      sellerNudge:'உங்கள் தயாரிப்பைப் பலருடன் பகிர விரும்புகிறீர்களா?',
      sellerNudgeDescription:'உங்கள் உள்ளூர் கடையை இணையத்தில் அறிமுகப்படுத்துங்கள்.',
      sellerNudgeButton:'உங்கள் கடையைத் தொடங்குங்கள்',
      madeForMakers:'தமிழ்நாட்டில் உருவாக்குபவர்களுக்காக.',
      serviceStatus:'சேவை நிலை',
      serviceNotConfigured:'சந்தை விரைவில் தொடங்கும். மாதிரிப் பொருட்கள் காட்டப்படவில்லை.',
      serviceUnavailable:'சந்தை தற்காலிகமாகக் கிடைக்கவில்லை.',
      footerNote:'தமிழ்நாட்டின் அன்புடன் உருவாக்கப்பட்டது',
      aboutStore:'Product Store பற்றி',
      companyLink:'MakeLifeEasy Technologies பற்றி அறியுங்கள்',
      sidebarCollapse:'பக்கப்பட்டியைச் சுருக்குங்கள்',
      sidebarExpand:'பக்கப்பட்டியை விரிவாக்குங்கள்',
      dashboardOverview:'கடை மேலோட்டம்',
      publishedListings:'வெளியிடப்பட்ட பொருட்கள்',
      lowStockItems:'குறைந்த இருப்புள்ள பொருட்கள்',
      outOfStockItems:'இருப்பு தீர்ந்தவை',
      deliveryArea:'விநியோக வரம்பு',
      operationsOverview:'செயல்பாட்டு நிலை',
      pendingSellerApplications:'மதிப்பாய்வுக்காக காத்திருக்கும் கடை விண்ணப்பங்கள்',
      openCommunityReports:'திறந்த சமூகப் புகார்கள்',
      username:'பயனர் பெயரைத் தேர்வு செய்யவும்',
      usernamePlaceholder:'எ.கா. arun_kumar',
      usernameHint:'arun.kumar அல்லது madurai_maker போன்ற பெயரை முயற்சிக்கவும். இடைவெளி வேண்டாம்; புள்ளி அல்லது அடிக்கோடு பயன்படுத்தலாம். கிடைக்கிறதா என்று சரிபார்க்கிறோம்.',
      usernameInvalid:'arun.kumar அல்லது madurai_maker போன்ற பெயரை முயற்சிக்கவும். இடைவெளி வேண்டாம்; புள்ளி அல்லது அடிக்கோடு பயன்படுத்தலாம்.',
      usernameChecking:'பயனர் பெயரைச் சரிபார்க்கிறது…',
      usernameCheckFailed:'இப்போது சரிபார்க்க முடியவில்லை. கணக்கை உருவாக்கும்போது மீண்டும் சரிபார்க்கப்படும்.',
      usernameAvailable:'@{username} கிடைக்கிறது.',
      usernameTaken:'இந்தப் பயனர் பெயர் ஏற்கெனவே பயன்பாட்டில் உள்ளது.',
      usernameSuggestion:'இதைக் முயற்சிக்கவும்:',
      marketplaceEmpty:'சந்தை',
      marketplaceEmptyHeading:'தமிழ்நாட்டின் புதிய பொருட்கள்',
      noResultsHeading:'பொருட்கள் எதுவும் கிடைக்கவில்லை.',
      previewEmptyHeading:'உள்ளூர் பொருட்கள் விரைவில் வரும்.',
      catalogEmptyHeading:'உள்ளூர் பொருட்கள் விரைவில் வரும்.',
      noResultsDescription:'வேறு சொல் அல்லது வகையைத் தேடுங்கள்.',
      previewEmptyDescription:'வேறு சொல் அல்லது வகையைத் தேடுங்கள்.',
      catalogEmptyDescription:'அங்கீகரிக்கப்பட்ட உள்ளூர் பொருட்கள் விரைவில் இங்கே வரும்.',
      clearFilters:'வடிகட்டலை நீக்கு',
      everything:'அனைத்தும்',
      categories:{
        food:'உணவு மற்றும் மளிகை',textiles:'ஆடை மற்றும் நெசவு',home:'வீடு மற்றும் அன்றாடம்',fresh:'புதிய பொருட்கள்',
        bike:'இருசக்கர வாகனம்',beauty:'அழகு மற்றும் பராமரிப்பு','wall-art':'சுவர் அலங்காரம்','fan-art':'ரசிகர் கலை',
      },
      signIn:'என் கணக்கைத் திறக்கவும்',
      createAccount:'என் கணக்கை உருவாக்குங்கள்',
      authLoginTab:'எனக்கு ஏற்கெனவே கணக்கு உள்ளது',
      authCreateTab:'நான் புதியவர்',
      authLoginTitle:'மீண்டும் வரவேற்கிறோம்',
      authCreateTitle:'இங்கே தொடங்குங்கள்',
      authLoginButton:'தொடரவும்',
      authCreateButton:'என் கணக்கை உருவாக்குங்கள்',
      usernameHelp:'கணக்கை உருவாக்கும்போது நீங்கள் தேர்ந்தெடுத்த பெயர் இது.',
      emailHelp:'கணக்குப் பாதுகாப்புக்கும் முக்கிய அறிவிப்புகளுக்கும் இந்த மின்னஞ்சலைப் பயன்படுத்துவோம்.',
      passwordLoginHelp:'முன்பு தேர்ந்தெடுத்த கடவுச்சொல்லை உள்ளிடுங்கள்.',
      passwordSignupHelp:'குறைந்தது 12 எழுத்துகள் பயன்படுத்துங்கள். இதை ரகசியமாக வைத்திருங்கள்.',
      fieldHelpLabel:'உதவி:',
      categoryAdminTitle:'பொருள் வகைகள்',
      categoryAdminIntro:'வாடிக்கையாளர்களும் விற்பனையாளர்களும் பயன்படுத்தும் வகையைச் சேர்க்கவும். ஆங்கிலம், தமிழில் பெயரை உள்ளிடுங்கள்.',
      categoryNameEnglish:'வகையின் பெயர் — ஆங்கிலம்',
      categoryNameTamil:'வகையின் பெயர் — தமிழ்',
      categoryNameHelp:'இந்த வகையில் வரும் பொருட்களை எளிதாகப் புரிய வைக்கும் சுருக்கமான பெயரைத் தேர்ந்தெடுக்கவும்.',
      categoryNameTamilHelp:'தமிழைத் தேர்ந்தெடுக்கும் வாடிக்கையாளர்கள் பார்க்கும் பெயரை உள்ளிடுங்கள்.',
      categoryCreateButton:'வகையைச் சேர்க்கவும்',
      categorySearch:'வகைகளைத் தேடுங்கள்',
      categorySearchHelp:'ஆங்கிலப் பெயர், தமிழ்ப் பெயர் அல்லது குறியீட்டால் தேடுங்கள்.',
      categoryCodeAuto:'ஆங்கிலப் பெயரிலிருந்து தேடல் குறியீடு உருவாக்கப்படும்.',
      categorySearchEmpty:'இந்தத் தேடலுக்கு வகைகள் இல்லை.',
      categoryActive:'செயலில் உள்ளது',
      fullNameHelp:'வாடிக்கையாளர்களும் கடை உரிமையாளர்களும் பார்க்க வேண்டிய பெயரை உள்ளிடுங்கள்.',
      authCreating:'கணக்கு உருவாக்கப்படுகிறது…',
      authSigningIn:'உள்நுழைகிறது…',
      authTooShort:'குறைந்தது 12 எழுத்துகள் கொண்ட கடவுச்சொல்லைப் பயன்படுத்துங்கள்.',
      authServiceUnavailable:'கணக்கு சேவையை அணுக முடியவில்லை. சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்.',
      authNetworkError:'கணக்கு சேவையுடன் இணைக்க முடியவில்லை. இணைய இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.',
      authEmailExists:'இந்த மின்னஞ்சலுக்கு ஏற்கெனவே கணக்கு உள்ளது. உள்நுழையுங்கள், மின்னஞ்சல் குறியீட்டைப் பயன்படுத்துங்கள் அல்லது கடவுச்சொல்லை மீட்டமைக்கவும்.',
      authUsernameTaken:'இந்தப் பயனர் பெயர் ஏற்கெனவே பயன்பாட்டில் உள்ளது. வேறு பெயரைத் தேர்ந்தெடுக்கவும்.',
      authAccountMissing:'இந்தப் பயனர் பெயருக்கு கணக்கு இல்லை. சரிபார்க்கவும் அல்லது புதிய கணக்கை உருவாக்கவும்.',
      authPasswordMismatch:'இந்தப் பயனர் பெயருடன் இந்தக் கடவுச்சொல் பொருந்தவில்லை. மீண்டும் முயற்சிக்கவும் அல்லது கடவுச்சொல்லை மீட்டமைக்கவும்.',
      authExistingSignIn:'உள்நுழைவு பக்கத்திற்குச் செல்லுங்கள்',
      authUseEmailCode:'மின்னஞ்சல் குறியீட்டைப் பயன்படுத்துங்கள்',
      authCreateAccountLink:'கணக்கை உருவாக்குங்கள்',
      authResetPassword:'கடவுச்சொல்லை மீட்டமைக்கவும்',
      googleContinueHint:'ஏற்கெனவே உள்ள கணக்கில் உள்நுழையலாம்; புதிய கணக்கிற்கு சிறிய அமைப்பு படிகள் உள்ளன.',
      authGoogleDivider:'அல்லது Google மூலம் தொடரவும்',
      authMessageSellerTitle:'இந்த விற்பனையாளருக்கு செய்தி அனுப்ப உள்நுழையுங்கள்.',
      authMessageSellerHelp:'இந்தக் கடையுடன் தொடர்புகொள்ள உள்நுழையுங்கள்.',
      signInHelp:'முன்பு தேர்ந்தெடுத்த பயனர் பெயரையும் கடவுச்சொல்லையும் உள்ளிடுங்கள்.',
      createAccountHelp:'பொருட்களைச் சேமிக்கவும் ஆர்டர் செய்யவும் வாடிக்கையாளர் கணக்கை உருவாக்குங்கள்.',
      accountSecurity:'கடவுச்சொல் மற்றும் குறியீடுகளை ரகசியமாக வைத்திருங்கள். அவற்றை எங்களுக்கு அனுப்பச் சொல்லமாட்டோம்.',
      accountMenuTitle:'உங்கள் கணக்கு',
      accountProfile:'சுயவிவரத்தைப் பாருங்கள்',
      accountSignOut:'வெளியேறு',
      readPrivacy:'தனியுரிமை விவரங்களைப் பாருங்கள்',
      shopper:'வாடிக்கையாளர்',
      seller:'விற்பனையாளர்',
      fullName:'உங்கள் பெயர்',
      shopName:'கடைப் பெயர்',
      email:'மின்னஞ்சல் முகவரி',
      loginUsername:'பயனர் பெயர்',
      password:'கடவுச்சொல்',
      namePlaceholder:'முழுப் பெயர்',
      emailPlaceholder:'உதாரணம்@email.com',
      passwordPlaceholder:'குறைந்தது 12 எழுத்துகள்',
      passwordHint:'குறைந்தது 12 எழுத்துகள் பயன்படுத்துங்கள். நினைவில் வைக்க எளிதான சொற்றொடரைத் தேர்ந்தெடுக்கலாம்.',
      signInButton:'உள்நுழைய',
      createAccountButton:'கணக்கை உருவாக்கு',
      pilotNote:'கணக்குத் தொடக்கம் 50 கணக்குகளுக்கு மட்டுமே. ஏற்கெனவே உள்ளவர்கள் உள்நுழையலாம்.',
      contactSupport:'கேள்விகளுக்கு info@makelifeeasy.co.in-க்கு மின்னஞ்சல் அனுப்புங்கள்',
      notifications:'அறிவிப்புகள்',
      notificationsTitle:'உங்கள் அறிவிப்புகள்',
      notificationsEmpty:'புதிய அறிவிப்புகள் எதுவும் இல்லை.',
      markAllRead:'அனைத்தையும் படித்ததாகக் குறிக்கவும்',
      markRead:'படித்ததாகக் குறிக்கவும்',
      openOrders:'ஆர்டர்களைப் பார்க்கவும்',
      adminAnnouncement:'அறிவிப்பு அனுப்புங்கள்',
      announcementAudience:'யாருக்கு',
      announcementShoppers:'வாடிக்கையாளர்கள்',
      announcementSellers:'விற்பனையாளர்கள்',
      announcementEveryone:'அனைவரும்',
      announcementTitle:'தலைப்பு',
      announcementMessage:'செய்தி',
      sendAnnouncement:'அறிவிப்பை அனுப்புங்கள்',
      announcementExpiry:'எவ்வளவு காலம் காட்ட வேண்டும்',
      announcementOneDay:'1 நாள்',
      announcementOneWeek:'7 நாட்கள்',
      announcementOneMonth:'30 நாட்கள்',
      announcementForever:'எப்போதும்',
      announcementHistory:'அறிவிப்பு வரலாறு',
      announcementActive:'செயலில்',
      announcementDisabled:'முடக்கப்பட்டது',
      announcementExpired:'காலாவதியானது',
      announcementReadStats:'{delivered}-இல் {read} பேர் படித்தனர்',
      announcementDisable:'அனைவருக்கும் முடக்கு',
      announcementNoHistory:'இதுவரை அறிவிப்புகள் எதுவும் அனுப்பப்படவில்லை.',
      deliveryApplicationTitle:'விநியோகப் பணிக்கான விண்ணப்பம்',
      deliveryApplicationIntro:'உங்களைத் தொடர்புகொள்ளவும், உங்கள் நேரத்தையும் பகிருங்கள். உங்கள் தொலைபேசி எண் தனிப்பட்டதாகப் பாதுகாக்கப்பட்டு, மதிப்பாய்வுக் குழுவிற்கு மட்டுமே காட்டப்படும்.',
      deliveryContactPhone:'கைபேசி எண்',
      deliveryDistrict:'மாவட்டம்',
      deliveryAvailability:'நீங்கள் பொதுவாக எப்போது பணியாற்ற முடியும்?',
      deliveryTransport:'எப்படிப் பயணம் செய்வீர்கள்?',
      deliveryWalking:'நடந்து',
      deliveryBicycle:'மிதிவண்டி',
      deliveryMotorcycle:'இருசக்கர வாகனம்',
      deliveryOther:'மற்றவை',
      deliveryExperience:'தொடர்புடைய அனுபவம் (விருப்பம்)',
      deliveryApplicantNote:'வேறு ஏதாவது தெரிவிக்க வேண்டுமா? (விருப்பம்)',
      deliverySubmit:'விண்ணப்பத்தை அனுப்பு',
      deliveryPending:'மதிப்பாய்வுக்காகக் காத்திருக்கிறது',
      deliveryApproved:'விண்ணப்பம் ஏற்கப்பட்டது',
      deliveryDismissed:'விண்ணப்பம் ஏற்கப்படவில்லை',
      deliveryReviewNote:'மதிப்பாய்வுக் குறிப்பு',
      deliveryApplicationReceived:'உங்கள் விண்ணப்பம் பெறப்பட்டது. அது மதிப்பாய்வுக்காகக் காத்திருக்கிறது.',
      deliveryApplicationThanks:'நன்றி. உங்கள் விவரங்கள் பதிவு செய்யப்பட்டன; விண்ணப்பம் மதிப்பாய்வுக்காகக் காத்திருக்கிறது.',
      deliveryReviewQueue:'விநியோக விண்ணப்பங்கள்',
      pendingDeliveryApplications:'மதிப்பாய்வுக்காகக் காத்திருக்கும் விநியோக விண்ணப்பங்கள்',
      deliveryQueueEmpty:'மதிப்பாய்வுக்காக விநியோக விண்ணப்பங்கள் எதுவும் இல்லை.',
      deliveryApprove:'விண்ணப்பத்தை ஏற்கவும்',
      deliveryDismiss:'விண்ணப்பத்தை நிராகரிக்கவும்',
      deliveryDismissReason:'தற்போது இந்த விண்ணப்பத்தை ஏற்க முடியாத காரணத்தை விளக்குங்கள்.',
      deliveryDismissReasonRequired:'குறைந்தது 8 எழுத்துகளில் தெளிவான காரணத்தை வழங்கவும்.',
      deliveryStatusLink:'விண்ணப்ப நிலையைப் பார்க்கவும்',
      statusAwaitingSeller:'கடை ஒப்புதலுக்காகக் காத்திருக்கிறது',
      statusAccepted:'ஏற்கப்பட்டது',
      statusPacked:'பொதியிடப்பட்டது',
      statusInTransit:'வழியில் உள்ளது',
      statusDelivered:'வழங்கப்பட்டது',
      statusRejected:'நிராகரிக்கப்பட்டது',
      statusCancelled:'ரத்து செய்யப்பட்டது',
      exploreTitle:'தமிழ்நாடு முழுவதும் தேடுங்கள்',
      exploreHeadline:'தமிழ்நாட்டு பொருட்கள் மற்றும் ரீல்கள்',
      exploreDescription:'மாநிலம் முழுவதிலுமுள்ள பொருட்களையும் தயாரிப்பாளர்களின் வீடியோக்களையும் பாருங்கள். கடையைக் கண்டறிய “கடைகளைத் தேடுங்கள்” என்பதைத் தேர்வு செய்யுங்கள்; பொருட்கள் மற்றும் கடைகளின் பட்டியல்களை மாவட்டம், வகை மூலம் வடிகட்டலாம். விநியோக வரம்பை விற்பனையாளரே குறிப்பிட்டுள்ளார்; ஆர்டர் செய்வதற்கு முன் உங்கள் அஞ்சல் குறியீட்டிற்கு விநியோகம் உள்ளதா என உறுதிப்படுத்துங்கள்.',
      exploreSearchPlaceholder:'பொருள், ரீல் அல்லது கடையைத் தேடுங்கள்',
      exploreSearchMode:'பொருட்கள் அல்லது கடைகளில் ஒன்றைத் தேர்ந்தெடுங்கள்',
      exploreProductsAndVideos:'பொருட்கள் மற்றும் வீடியோக்கள்',
      exploreSearchShops:'கடைகளைத் தேடுங்கள்',
      exploreShopSearchHint:'தமிழ்நாடு முழுவதிலுமிருந்து தேர்ந்தெடுக்கப்பட்ட நான்கு கடைகளைப் பாருங்கள்; அல்லது வடிகட்டிகளைப் பயன்படுத்தி கடைகளைத் தேடுங்கள்.',
      exploreReelsKicker:'சமூகப் பதிவுகள்',
      exploreReelsTitle:'பொருட்களுடன் இணைக்கப்பட்ட தயாரிப்பாளர் ரீல்கள்',
      exploreReelsLoading:'சமூக வீடியோக்கள் ஏற்றப்படுகின்றன…',
      exploreReelsEmpty:'இந்தப் பகுதியில் பொருட்களுடன் இணைக்கப்பட்ட பொதுவான வீடியோக்கள் இல்லை.',
      exploreReelsUnavailable:'சமூக வீடியோக்களை ஏற்ற முடியவில்லை.',
      communityLinkedProduct:'இணைக்கப்பட்ட பொருள்',
      viewProductOrder:'பொருளைப் பார்த்து ஆர்டர் செய்யுங்கள்',
      communityTagProductHint:'உங்கள் கடையின் செயலில் உள்ள பொருளை இணைத்தால், இந்த விற்பனையாளர் பதிவு Discover-இல் காட்டப்படும்.',
      communitySelectOwnProduct:'உங்கள் கடையிலிருந்து ஒரு பொருளைத் தேர்ந்தெடுக்கவும்',
      communityNoProductsToTag:'விற்பனையாளர் பதிவை இணைக்க முதலில் ஒரு பொருளை வெளியிடுங்கள்.',
      communitySellerNeedsApproval:'நிர்வாக ஒப்புதல் பெற்று பொருட்களை வெளியிடத் தொடங்கிய பிறகு உங்கள் கடை விளம்பரப் பதிவுகளைப் பகிரலாம்.',
      communityPostPublishedShoppable:'உங்கள் பொருள் பதிவு Discover-இல் ஆர்டர் செய்யக் கிடைக்கிறது.',
      productUnavailable:'இந்தப் பொருள் தற்போது கிடைக்கவில்லை.',
      exploreDistrict:'மாவட்டத்தின்படி வடிகட்டுங்கள்',
      exploreAllDistricts:'அனைத்து மாவட்டங்களும்',
      exploreSellersTitle:'உள்ளூர் விற்பனையாளர்கள்',
      exploreSellersKicker:'உள்ளூர் கடைகள்',
      matchingShops:'பொருந்தும் கடைகள்',
      exploreProductsHeading:'பொருட்கள்',
      explorePopularProducts:'பிரபலமான பொருட்கள்',
      exploreSellersLoading:'உள்ளூர் விற்பனையாளர்களைத் தேடுகிறது…',
      exploreSellersEmpty:'இந்த வடிகட்டல்களுக்கு கடைகள் இல்லை. வேறு மாவட்டம், வகை அல்லது தேடலை முயற்சிக்கவும்.',
      exploreSellersUnavailable:'உள்ளூர் விற்பனையாளர்களை ஏற்ற முடியவில்லை.',
      exploreViewShop:'கடையைப் பாருங்கள்',
      shopFollowersTitle:'இந்தக் கடையைப் பின்தொடர்பவர்கள்',
      shopFollowersEmpty:'இந்தக் கடையை இன்னும் யாரும் பின்தொடரவில்லை.',
      back:'பின் செல்லுங்கள்',
      backToResults:'முடிவுகளுக்குத் திரும்புங்கள்',
      exploreProductsCount:'பொருட்கள்',
      followSellerAction:'பின்தொடருங்கள்',
      followingSellerAction:'பின்தொடர்கிறீர்கள்',
      retry:'மீண்டும் முயற்சிக்கவும்',
      extendedDeliveryTitle:'30 கி.மீ.க்கு மேல் வழங்கும் கடைகள்',
      extendedDeliveryNote:'விற்பனையாளர் 30 கி.மீ.க்கு மேல் வழங்குவதாகக் குறிப்பிட்டதால் அனைத்து மாவட்டங்களிலும் காட்டப்படுகிறது. எல்லா அஞ்சல் குறியீடுகளுக்கும் விநியோகம் உறுதி இல்லை; விற்பனையாளரிடம் உறுதிப்படுத்துங்கள்.',
      exploreNoResults:'இந்த வடிகட்டல்களுக்கு பொருட்கள் கிடைக்கவில்லை. வேறு தேடல் அல்லது மாவட்டத்தை முயற்சிக்கவும்.',
      messageSeller:'விற்பனையாளரைத் தொடர்புகொள்ளுங்கள்',
      sellerChatNotEnabled:'இந்த விற்பனையாளர் செய்தி வசதியை அமைக்கவில்லை.',
      sellerContactSettings:'வாடிக்கையாளர் செய்திகள்',
      sellerContactDescription:'வாடிக்கையாளர்கள் உங்கள் கடைக்குச் செய்தி அனுப்பலாமா என்பதைத் தேர்ந்தெடுக்கவும். செய்திகள் சேவையில் படிக்கக்கூடிய வடிவில் சேமிக்கப்படும்; முனையம் முதல் முனையம் வரை குறியாக்கம் செய்யப்படாது. ரகசியத் தகவல்களைப் பகிர வேண்டாம்.',
      allowShopperMessages:'வாடிக்கையாளர்கள் என் கடைக்குச் செய்தி அனுப்ப அனுமதிக்கவும்',
      saveContactPreference:'தொடர்பு அமைப்பைச் சேமிக்கவும்',
      productPhotoVideoCaps:'முன்னோட்ட வரம்புகள்: ஒரு கடைக்கு 20 பொருட்கள், அதிகபட்சம் 20 படங்கள்/வீடியோ கோப்புகள். படம் 10 MB வரை; வீடியோ 40 MB வரை. கிளவுட் சேமிப்பகமும் தரவுத்தளமும் ஏற்றுக்கொண்ட பிறகே பதிவேற்றம் சேமிக்கப்படும்.',
      communityMediaLimit:'ஒரு கணக்கிற்கு 5 படங்கள் (ஒவ்வொன்றும் 10 MB வரை), 5 MP4/WebM வீடியோக்கள் (ஒவ்வொன்றும் 40 MB வரை). கிளவுட் சேமிப்பகமும் தரவுத்தளமும் ஏற்றுக்கொண்ட பிறகே பதிவேற்றம் சேமிக்கப்படும்.',
      forgotPassword:'கடவுச்சொல் மறந்துவிட்டதா?',
      emailCode:'ஒருமுறை உள்நுழைவுக் குறியீட்டை மின்னஞ்சலில் பெறுங்கள்',
      googleOrMobile:'Google மூலம் உள்நுழையுங்கள். புதியவர்கள் சில அமைப்பு படிகளை முடிக்க வேண்டும்.',
      googleSignup:'வாடிக்கையாளர் அல்லது விற்பனையாளரைத் தேர்ந்தெடுத்து Google மூலம் கணக்கை உருவாக்குங்கள்.',
      noEmailPassword:'இந்த முறையில் கடவுச்சொல் பயன்படுத்த முடியாது. Google அல்லது ஒருமுறை மின்னஞ்சல் குறியீட்டைப் பயன்படுத்துங்கள்.',
      mobileSignup:'கைபேசி எண்ணால் கணக்கைத் தொடங்கு',
      mobileSignin:'கைபேசி எண்ணால் உள்நுழை',
      otpChannel:'குறியீட்டை அனுப்பும் வழி',
      smsChannel:'குறுஞ்செய்தி (SMS)',
      whatsappChannel:'WhatsApp',
      whatsappUnavailable:'இன்னும் அமைக்கப்படவில்லை',
      smsCodeSent:'உங்கள் கைபேசி எண்ணைச் சரிபார்க்க ஒருமுறை குறியீட்டை SMS-ல் அனுப்புவோம். மின்னஞ்சல் தேவையில்லை.',
      whatsappCodeSent:'உங்கள் WhatsApp எண்ணுக்கு ஒருமுறை குறியீட்டை அனுப்புவோம். மின்னஞ்சல் தேவையில்லை.',
      smsCodeLogin:'உங்கள் கணக்குடன் இணைத்த கைபேசி எண்ணை உள்ளிடுங்கள். SMS-ல் ஒருமுறை குறியீட்டை அனுப்புவோம்.',
      whatsappCodeLogin:'உங்கள் கணக்குடன் இணைத்த கைபேசி எண்ணை உள்ளிடுங்கள். WhatsApp-ல் ஒருமுறை குறியீட்டை அனுப்புவோம்.',
      smsCodePrompt:'இந்த எண்ணுக்கு SMS-ல் வந்த ஒருமுறை குறியீட்டை உள்ளிடுங்கள்:',
      whatsappCodePrompt:'இந்த எண்ணுக்கு WhatsApp-ல் வந்த ஒருமுறை குறியீட்டை உள்ளிடுங்கள்:',
      innovate:'புதுமை',
      deliveryLimit:'உங்கள் கடையின் நேரடி விநியோக வரம்பு',
      deliverySliderHelp:'விநியோகக் கூட்டாளர் இல்லாமல் உங்கள் கடையால் பொருட்களைச் சேர்க்கக்கூடிய தூரத்தைத் தேர்ந்தெடுக்கவும். உங்கள் பகுதியை விற்பனையாளரிடம் உறுதிப்படுத்துங்கள்.',
      deliveryOver30:'30 கி.மீ.க்கு அப்பாலும் வழங்குவோம்',
      deliveryZero:'கடையில் பெற்றுக்கொள்ளவும் / விற்பனையாளரிடம் உறுதிப்படுத்தவும்',
      deliveryKm:'{km} கி.மீ. வரை',
      delivery30Plus:'30+ கி.மீ. · உங்கள் பகுதியை விற்பனையாளரிடம் உறுதிப்படுத்துங்கள்',
      locateSeller:'மாவட்டத்தில் கடையைக் கண்டறியுங்கள்',
      shopProfile:'கடைச் சுயவிவரத்தைப் பாருங்கள்',
      followers:'பின்தொடர்பவர்கள்',
      follower:'பின்தொடர்பவர்',
      sellerEngagementPoints:'விற்பனையாளர் பங்கேற்பு மதிப்பெண்கள்',
      innovatePoints:'புதுமை மதிப்பெண்கள்',
      top30DayEngagement:'கடந்த 30 நாட்களில் அதிக பங்கேற்பு',
      last30Days:'கடந்த 30 நாட்கள்',
      localSellers:'உள்ளூர் விற்பனையாளர்கள்',
      innovateShoppers:'புதுமைகளைப் பகிரும் வாடிக்கையாளர்கள்',
      innovatorScore:'புதுமை மதிப்பெண்',
      sellerScore:'விற்பனையாளர் மதிப்பெண்',
      scoreRecentActivity:'30 நாள் செயல்பாடு',
      codOnly:'பொருள் கிடைக்கும்போது பணம் (COD) மட்டும்',
      codNotice:'ProductStore TN 1.0.0-இல், ஆர்டர் வந்ததும் விற்பனையாளரிடம் பணமாகச் செலுத்த வேண்டும். இணையவழிப் பணம் பெறப்படாது.',
      appVersion:'ProductStore TN 1.0.0',
      developerCredit:'உருவாக்கம்: ARAVINDH RAAM MAHARAJAN',
      profileRoleSeller:'விற்பனையாளர்',
      profileRoleShopper:'வாடிக்கையாளர்',
      shopperMemberBadge:'வாடிக்கையாளர் உறுப்பினர்',
      sellerMemberBadge:'விற்பனையாளர்',
      administratorMemberBadge:'நிர்வாகி',
      superadminMemberBadge:'முதன்மை நிர்வாகி',
      riderMemberBadge:'விநியோகக் கூட்டாளர்',
      accountSetupTitle:'உங்கள் சுயவிவரத்தை அமைக்கவும்.',
      accountSetupIntro:'இரண்டு எளிய படிகள். இப்போது முடிக்கலாம் அல்லது பிறகு தொடரலாம்.',
      accountSetupPrivacyNotice:'உங்கள் மாவட்டம் பொதுவாகக் காட்டப்படும். தனிப்பட்ட விவரங்களைப் பகிர வேண்டாம்.',
      accountSetupStepOne:'படி 1 / 2 · உங்களைப் பற்றி',
      accountSetupStepTwo:'படி 2 / 2 · உங்கள் உள்ளூர் சுயவிவரம்',
      accountSetupName:'காட்டப்படும் பெயர்',
      accountSetupUsername:'பயனர் பெயர்',
      accountSetupDistrict:'உங்கள் மாவட்டம்',
      accountSetupBio:'உங்களைப் பற்றி (விருப்பம்)',
      accountSetupPhoto:'சுயவிவரப் படம் (விருப்பம்)',
      accountSetupNext:'தொடரவும்',
      accountSetupBack:'பின் செல்லவும்',
      accountSetupFinish:'அமைப்பை முடிக்கவும்',
      becomeSeller:'விற்பனையாளராகுங்கள்',
      upgradeSellerTitle:'விற்பனையாளர் கணக்கைத் தொடங்குங்கள்.',
      upgradeSellerIntro:'கடைப் பெயருடன் தொடங்குங்கள். பொருட்களை வெளியிடுவதற்கு முன் விற்பனையாளர் விண்ணப்பத்தை நிரப்ப வேண்டும்.',
      saveAndContinueSeller:'விற்பனையாளர் விண்ணப்பத்திற்குச் செல்லவும்',
      accountSetupSaved:'உங்கள் சுயவிவரம் தயாராக உள்ளது.',
      shopperAccountIntro:'உங்கள் வாடிக்கையாளர் கணக்கு தயாராக உள்ளது. விரும்பும்போது விற்பனைக்காக விண்ணப்பிக்கலாம்.',
      accountSetupCancel:'பிறகு தொடருங்கள்',
      accountSetupResume:'சுயவிவர அமைப்பை முடிக்கவும்',
      accountSetupReminder:'தயாரானதும் உங்கள் சுயவிவரத்தை முடிக்கலாம்.',
      profileChecklistTitle:'உங்கள் சுயவிவரம் கிட்டத்தட்ட முடிந்தது.',
      profileChecklistUpdate:'சுயவிவரப் பட்டியல் புதுப்பிக்கப்பட்டுள்ளது. ஒருமுறை பாருங்கள்.',
      profileChecklistProgress:'{total}-இல் {done} முக்கிய விவரங்கள் சேர்க்கப்பட்டுள்ளன',
      profileChecklistName:'காட்டப்படும் பெயர்',
      profileChecklistUsername:'பயனர் பெயர்',
      profileChecklistDistrict:'மாவட்டம்',
      profileChecklistOptional:'சிறு அறிமுகமும் சுயவிவரப் படமும் விருப்பமானவை.',
      profileChecklistComplete:'உங்கள் சுயவிவரத்தின் அடிப்படை விவரங்கள் முடிந்துவிட்டன.',
      profileChecklistLater:'பிறகு',
      profileChecklistReview:'சுயவிவரத்தைப் பாருங்கள்',
      shopSetupReminderTitle:'உங்கள் கடைக்கென ஒரு கதையை உருவாக்குங்கள்.',
      shopSetupReminderBody:'My Shop பகுதியில் கடைக்கான ஒரு புகைப்படம் அல்லது காணொளியையாவது சேர்க்கவும். முதல் கடைப் புகைப்படம் அல்லது காணொளியைச் சேர்த்ததும் இந்த நினைவூட்டல் மறையும்; பொருளின் புகைப்படம் மட்டும் இதற்குப் பதிலாகாது.',
      shopSetupReminderPosts:'முந்தைய பொருள் புதுப்பிப்புகளும் ரீல்களும் தனித்தனியாகவே இருக்கும். தேவையற்ற நகல் பதிவை Shop updates பகுதியில் திருத்தவும் அல்லது நீக்கவும்.',
      shopSetupReminderAction:'My Shop மீடியாவைத் திறக்கவும்',
      shopShareTitle:'கடையைப் பகிருங்கள்',
      shopSharePublicTitle:'இந்தக் கடையைப் பகிருங்கள்',
      shopShareIntro:'வாடிக்கையாளர்களுக்கான ஒரே இணைப்பு.',
      shopCopyLink:'கடை இணைப்பை நகலெடு',
      shopCopied:'கடை இணைப்பு நகலெடுக்கப்பட்டது.',
      shopQrDownload:'QR பதிவிறக்கம்',
      shopPrintFlyer:'கடை விளம்பரத்தை அச்சிடு',
      shopQrAlt:'இந்தப் பொதுக் கடைப் பக்கத்திற்கான QR குறியீடு',
      shopPublicLabel:'அதிகாரப்பூர்வ கடைப் பக்கம்',
      shopBrowse:'பொருட்களைப் பாருங்கள்',
      shopPageTitle:'அருகிலுள்ள உள்ளூர் கடை.',
      shopPageNotFound:'இந்தக் கடைப் பக்கம் கிடைக்கவில்லை.',
      shopDeliveryNote:'விநியோகப் பகுதியை விற்பனையாளரே குறிப்பிட்டுள்ளார். உங்கள் இருப்பிடத்தை கடையிடம் உறுதிப்படுத்துங்கள்.',
      shopGoDiscover:'கண்டறிதலுக்குத் திரும்பு',
      shopQrUnavailable:'கடை QR உருவாக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
      scoreRules:'புதுமை மதிப்பெண்: ஒவ்வொரு விருப்பத்திற்கும் பதிவிட்ட வாடிக்கையாளருக்கு +2; மறுபகிரும் வாடிக்கையாளருக்கு +2; ஒவ்வொரு மறுபகிர்வுக்கும் அசல் பதிவாளருக்கு +1.',
      sellerScoreRules:'விற்பனையாளர் மதிப்பெண்: கடந்த 30 நாட்களில் வெளியிட்ட ஒவ்வொரு செயலில் உள்ள பொருளுக்கும் +3; செயலில் உள்ள பொருட்களுக்கு கிடைக்கும் ஒவ்வொரு விருப்பத்திற்கும் +1.',
      innovateScoreContext:'விருப்பங்கள் மற்றும் மறுபகிர்வுகளின் அடிப்படையிலான வாடிக்கையாளர் சமூகச் செயல்பாட்டு மதிப்பெண்.',
      sellerScoreContext:'சமீபத்திய பொருள் வெளியீடு மற்றும் விருப்பச் செயல்பாடு; இது பொருள் தரம் அல்லது நம்பகத்தன்மை மதிப்பீடு அல்ல.',
      productsVideos:'பொருட்கள், வீடியோக்கள் மற்றும் ரீல்கள்',
      sellerDeliveryUnset:'விநியோகப் பகுதி அமைக்கப்படவில்லை',
    },
  };
  let currentLanguage = localStorage.getItem(LANGUAGE_KEY) === 'ta' ? 'ta' : 'en';
  const text = (key) => copy[currentLanguage][key] || copy.en[key] || key;
  const uiTranslations = {
    'Sign in':'உள்நுழைக','Create account':'கணக்கை உருவாக்குங்கள்','Sign out':'வெளியேறுங்கள்',
    'Discover':'கண்டறியுங்கள்','Ideas':'புதுமை','Following':'நீங்கள் பின்தொடர்பவை',
    'People':'மக்கள்','Messages':'செய்திகள்','My profile':'என் சுயவிவரம்',
    'Saved picks':'சேமித்தவை','Seller plans':'விற்பனையாளர் திட்டங்கள்','Deliver with us':'எங்களுடன் விநியோகியுங்கள்',
    'Seller application':'விற்பனையாளர் விண்ணப்பம்','Business / shop name':'வணிகம் / கடையின் பெயர்',
    'Business type':'வணிக வகை','Contact phone':'தொடர்பு கைபேசி எண்','Business address':'வணிக முகவரி',
    'District':'மாவட்டம்','Choose district':'மாவட்டத்தைத் தேர்ந்தெடுக்கவும்','What do you sell? Select all that apply.':'எதை விற்பனை செய்கிறீர்கள்? பொருந்தும் அனைத்தையும் தேர்ந்தெடுக்கவும்.',
    'About your business and products':'உங்கள் வணிகம் மற்றும் பொருட்களைப் பற்றி',
    'Submit for admin review':'நிர்வாக மதிப்பாய்வுக்கு அனுப்புங்கள்','Update application':'விண்ணப்பத்தைப் புதுப்பிக்கவும்',
    'Complete to request review':'மதிப்பாய்வுக்கு அனுப்ப விவரங்களை நிரப்புங்கள்','Submitted · awaiting review':'அனுப்பப்பட்டது · மதிப்பாய்வு நிலுவையில் உள்ளது',
    'Your published products':'வெளியிடப்பட்ட உங்கள் பொருட்கள்','+ Add a product':'+ பொருளைச் சேர்க்கவும்',
    'Orders':'ஆர்டர்கள்','View your orders ↗':'உங்கள் ஆர்டர்களைப் பாருங்கள் ↗','Edit profile':'சுயவிவரத்தைத் திருத்துங்கள்',
    'Account':'கணக்கு','Apply to sell ↗':'விற்பனையாளராக விண்ணப்பியுங்கள் ↗',
    'Cash on delivery':'பொருள் கிடைக்கும்போது பணம்','Cash on delivery (COD) only':'பொருள் கிடைக்கும்போது பணம் (COD) மட்டும்',
    'Place order':'ஆர்டரைப் பதிவு செய்யுங்கள்','Place order ·':'ஆர்டரைப் பதிவு செய்யுங்கள் ·',
    'Payment at delivery':'பொருள் கிடைக்கும்போது பணம் செலுத்துங்கள்',
    'Your bag is empty.':'உங்கள் பை காலியாக உள்ளது.','Keep looking':'தொடர்ந்து பாருங்கள்',
    'Report':'புகாரளி','Block':'தடு','Share':'பகிருங்கள்','Photo':'புகைப்படம்',
    'Product suggestion':'பொருள் பரிந்துரை','Maker update':'தயாரிப்பாளர் தகவல்',
    'Across Tamil Nadu':'தமிழ்நாடு முழுவதும்','Show ideas':'புதுமைகளைப் பாருங்கள்',
    'Community board':'சமூகப் பலகை','Makers':'தயாரிப்பாளர்கள்','Rising':'முன்னேறுபவர்கள்',
    'Blocked accounts':'தடுக்கப்பட்ட கணக்குகள்','Share an idea or product suggestion':'புதுமை அல்லது பொருள் பரிந்துரையைப் பகிருங்கள்',
    'What would you love to see made?':'எந்தப் பொருள் உருவாக்கப்பட வேண்டும் என்று விரும்புகிறீர்கள்?',
    'Start the conversation.':'உரையாடலைத் தொடங்குங்கள்.','Report this post':'இந்தப் பதிவைப் புகாரளியுங்கள்',
    'Reason':'காரணம்','Anything else? (optional)':'வேறு விவரம் உள்ளதா? (விருப்பத்தேர்வு)',
    'Send report ↗':'புகாரை அனுப்புங்கள் ↗','Seller account':'விற்பனையாளர் கணக்கு',
    'Your seller account':'உங்கள் விற்பனையாளர் கணக்கு','Seller packages':'விற்பனையாளர் தொகுப்புகள்',
    'How to switch from shopper to seller':'வாடிக்கையாளரிலிருந்து விற்பனையாளராக மாறுவது எப்படி','Step 1 · Choose Become a seller':'படி 1 · விற்பனையாளராகுங்கள் என்பதைத் தேர்ந்தெடுக்கவும்','Your existing shopper account is upgraded; you do not need a second account.':'உங்கள் தற்போதைய வாடிக்கையாளர் கணக்கே விற்பனையாளர் கணக்காக மாறும்; புதிய கணக்கு தேவையில்லை.','Step 2 · Add your shop details':'படி 2 · கடை விவரங்களைச் சேர்க்கவும்','Enter your shop name and district, then continue to the seller application.':'கடைப் பெயர் மற்றும் மாவட்டத்தை உள்ளிட்டு விற்பனையாளர் விண்ணப்பத்திற்குத் தொடரவும்.','Step 3 · Complete and submit the application':'படி 3 · விண்ணப்பத்தை முடித்து சமர்ப்பிக்கவும்','Provide your business type, contact, address, categories, delivery area, and description.':'வணிக வகை, தொடர்பு, முகவரி, வகைகள், விநியோகப் பகுதி மற்றும் விளக்கத்தை வழங்கவும்.','Step 4 · Wait for admin approval':'படி 4 · நிர்வாக ஒப்புதலுக்காகக் காத்திருக்கவும்','Seller tools unlock after approval. You can then add products, photos, and videos.':'ஒப்புதலுக்குப் பிறகு விற்பனையாளர் வசதிகள் திறக்கப்படும். அதன் பிறகு பொருட்கள், படங்கள், காணொளிகளைச் சேர்க்கலாம்.','How to publish products':'பொருட்களை வெளியிடுவது எப்படி','Step 1 · Complete your seller application':'படி 1 · விற்பனையாளர் விண்ணப்பத்தை முடிக்கவும்','Step 2 · Wait for admin approval':'படி 2 · நிர்வாக ஒப்புதலுக்காகக் காத்திருக்கவும்','Step 3 · Add and publish a product':'படி 3 · பொருளைச் சேர்த்து வெளியிடவும்','Add your shop, contact, address, categories, delivery area, and other required details.':'கடை, தொடர்பு, முகவரி, வகைகள், விநியோகப் பகுதி மற்றும் தேவையான விவரங்களைச் சேர்க்கவும்.','Approved · your seller tools are unlocked.':'ஒப்புதல் வழங்கப்பட்டது · விற்பனையாளர் வசதிகள் திறக்கப்பட்டுள்ளன.','Update the requested details and resubmit. Admin approval is required before publishing.':'கேட்கப்பட்ட விவரங்களைப் புதுப்பித்து மீண்டும் சமர்ப்பிக்கவும். வெளியிட நிர்வாக ஒப்புதல் தேவை.','Your application is under review. You cannot publish products or videos until it is approved.':'உங்கள் விண்ணப்பம் பரிசீலனையில் உள்ளது. ஒப்புதல் கிடைக்கும் வரை பொருட்கள் அல்லது காணொளிகளை வெளியிட முடியாது.','Under Your published products, choose + Add a product. Add the product details, photos or video, then publish it to your shop.':'வெளியிடப்பட்ட உங்கள் பொருட்கள் பகுதியில் + பொருளைச் சேர்க்கவும் என்பதைத் தேர்ந்தெடுக்கவும். விவரங்கள், படங்கள் அல்லது காணொளியைச் சேர்த்து கடையில் வெளியிடவும்.','After approval, open Your published products on this profile and choose + Add a product to add details and photos or video.':'ஒப்புதலுக்குப் பிறகு, இந்த சுயவிவரத்தில் வெளியிடப்பட்ட உங்கள் பொருட்கள் பகுதிக்குச் சென்று + பொருளைச் சேர்க்கவும் என்பதைத் தேர்ந்தெடுத்து விவரங்கள், படம் அல்லது காணொளியைச் சேர்க்கவும்.',
    'View packages ↗':'தொகுப்புகளைப் பாருங்கள் ↗','No published products yet.':'இதுவரை பொருட்கள் வெளியிடப்படவில்லை.',
    'Search':'தேடுங்கள்','Close':'மூடுங்கள்','Try again':'மீண்டும் முயற்சிக்கவும்','Loading…':'ஏற்றப்படுகிறது…',
    'Cash on delivery is the only payment method available for Product Store TN 1.0.0.':'ProductStore TN 1.0.0-இல் பொருள் கிடைக்கும்போது பணம் செலுத்துவது மட்டுமே உள்ளது.',
    'Innovate':'புதுமை','Innovate in motion.':'புதுமைகள் முன்னேறட்டும்.',
    'Share what you’re making, improving, or hoping to find.':'நீங்கள் உருவாக்குவது, மேம்படுத்துவது அல்லது தேடுவது பற்றி பகிருங்கள்.',
    'Idea-making shoppers':'புதுமைகளைப் பகிரும் வாடிக்கையாளர்கள்','People & leaderboards ↗':'மக்களும் தரவரிசையும் ↗',
    'The first high-engagement profiles will appear here as the community grows.':'சமூகம் வளரும்போது அதிகப் பங்கேற்புள்ள முதல் சுயவிவரங்கள் இங்கே தோன்றும்.',
    'Your community’s first entries belong here.':'உங்கள் சமூகத்தின் முதல் பதிவுகள் இங்கே இடம்பெறும்.',
    'Engagement reflects activity, not product quality or seller reliability.':'இந்த மதிப்பெண் பங்கேற்பைக் காட்டும்; பொருளின் தரத்தையோ விற்பனையாளரின் நம்பகத்தன்மையையோ அல்ல.',
    'Community is getting ready.':'சமூகப் பகுதி விரைவில் தயாராகும்.',
    'Ideas are getting ready.':'புதுமைப் பகுதி விரைவில் தயாராகும்.',
    'Ideas from Tamil Nadu':'தமிழ்நாட்டின் புதுமைகள்','Ideas grow together.':'புதுமைகள் ஒன்றாக வளர்கின்றன.',
    'Meet the people making things happen.':'செயல்படுபவர்களை அறிந்துகொள்ளுங்கள்.',
    'Loading people and leaderboards…':'மக்களையும் தரவரிசையையும் ஏற்றுகிறது…',
    'Leaderboards could not be loaded.':'தரவரிசையை ஏற்ற முடியவில்லை.',
    'Fresh from sellers you follow':'நீங்கள் பின்தொடரும் கடைகளின் புதிய பொருட்கள்',
    'No products have been published by this shop yet.':'இந்தக் கடையில் பொருட்கள் இன்னும் வெளியிடப்படவில்லை.',
    'Products & videos':'பொருட்கள் மற்றும் வீடியோக்கள்',
    'No public posts yet.':'பொதுப் பதிவுகள் இன்னும் இல்லை.',
    'Innovate Score':'புதுமை மதிப்பெண்','Innovate Score: +2 to the post author for each like; +2 to the shopper who reposts; +1 to the original author for each repost.':'புதுமை மதிப்பெண்: ஒவ்வொரு விருப்பத்திற்கும் பதிவிட்ட வாடிக்கையாளருக்கு +2; மறுபகிரும் வாடிக்கையாளருக்கு +2; ஒவ்வொரு மறுபகிர்வுக்கும் அசல் பதிவாளருக்கு +1.','Seller Score: +3 per active product published in the last 30 days, plus +1 per like received on active products in the last 30 days.':'விற்பனையாளர் மதிப்பெண்: கடந்த 30 நாட்களில் வெளியிட்ட ஒவ்வொரு செயலில் உள்ள பொருளுக்கும் +3; செயலில் உள்ள பொருட்களுக்கு கிடைக்கும் ஒவ்வொரு விருப்பத்திற்கும் +1.','Seller Score':'விற்பனையாளர் மதிப்பெண்','30-day activity':'30 நாள் செயல்பாடு','followers':'பின்தொடர்பவர்கள்','follower':'பின்தொடர்பவர்',
    'Sole proprietorship':'தனிநபர் உரிமையாளர் வணிகம்',
    'Individual':'தனிநபர்','Partnership':'கூட்டாண்மை','Company':'நிறுவனம்',
    'Choose one':'ஒன்றைத் தேர்ந்தெடுக்கவும்',
    'Tell us about your shop and what you make. We do not collect PAN, GSTIN, bank details, or identity documents in this application.':'உங்கள் கடை மற்றும் நீங்கள் தயாரிக்கும் பொருட்களைப் பற்றி சொல்லுங்கள். இந்த விண்ணப்பத்தில் PAN, GSTIN, வங்கிக் கணக்கு அல்லது அடையாள ஆவணங்களை நாங்கள் கேட்கமாட்டோம்.',
    'I confirm these details are accurate and agree that MakeLifeEasy may review this seller application and listing information.':'இந்த விவரங்கள் சரியானவை என்றும், MakeLifeEasy இந்த விற்பனையாளர் விண்ணப்பத்தையும் பொருள் விவரங்களையும் மதிப்பாய்வு செய்யலாம் என்றும் உறுதிப்படுத்துகிறேன்.',
    'Save delivery area':'விநியோகப் பகுதியைச் சேமிக்கவும்','Your self-delivery area is updated.':'உங்கள் நேரடி விநியோகப் பகுதி புதுப்பிக்கப்பட்டது.',
    'Profile':'சுயவிவரம்','Your corner of local.':'உள்ளூரின் ஒரு பகுதியாகுங்கள்.','Your profile, saved finds, and seller tools.':'உங்கள் சுயவிவரம், சேமித்த பொருட்கள் மற்றும் விற்பனையாளர் வசதிகள்.',
    'Your account':'உங்கள் கணக்கு',
    'Your free seller package is active. Product publishing and media uploads are available.':'உங்கள் இலவச விற்பனையாளர் திட்டம் செயல்பாட்டில் உள்ளது. பொருட்களையும் படங்களையும் வீடியோக்களையும் வெளியிடலாம்.',
    'Your application is awaiting admin approval. Product publishing and photo/video uploads unlock after your completed seller form is reviewed.':'உங்கள் விண்ணப்பம் நிர்வாக ஒப்புதலுக்காகக் காத்திருக்கிறது. விண்ணப்பம் மதிப்பாய்வு செய்யப்பட்ட பிறகு பொருட்கள், புகைப்படங்கள், வீடியோக்களை வெளியிடலாம்.',
    'Manage seller orders ↗':'விற்பனையாளர் ஆர்டர்களை நிர்வகிக்கவும் ↗',
    'Published products will appear here after approval.':'ஒப்புதல் கிடைத்த பிறகு வெளியிடும் பொருட்கள் இங்கே தோன்றும்.',
    'Your current package is free. Marketing packages are coming soon; there are no paid promotions or charges today.':'தற்போதைய திட்டம் இலவசம். விளம்பரத் திட்டங்கள் பின்னர் வரும்; இப்போது கட்டண விளம்பரமோ கட்டணமோ இல்லை.',
    'Saved products and following makers are not available yet.':'சேமித்த பொருட்களும் பின்தொடரும் கடைகளும் இன்னும் கிடைக்கவில்லை.',
    'Start selling locally.':'உள்ளூரில் விற்பனையைத் தொடங்குங்கள்.',
    'Coming soon':'விரைவில்','Pricing to be announced':'கட்டண விவரம் பின்னர் அறிவிக்கப்படும்',
    'More ways to reach local shoppers':'உள்ளூர் வாடிக்கையாளர்களைச் சென்றடைய கூடுதல் வழிகள்',
    'Choose your district.':'உங்கள் மாவட்டத்தைத் தேர்ந்தெடுக்கவும்.',
    'We’ll use this to bring nearby makers and local delivery options closer to you.':'அருகிலுள்ள கடைகளையும் விநியோக வசதிகளையும் காட்ட இந்த மாவட்டத்தைப் பயன்படுத்துவோம்.',
    'Search districts':'மாவட்டத்தைத் தேடுங்கள்','districts in Tamil Nadu':'தமிழ்நாட்டில் உள்ள மாவட்டங்கள்',
    'matching district':'பொருந்தும் மாவட்டம்','matching districts':'பொருந்தும் மாவட்டங்கள்',
    'Shopping location set to':'கடை பார்க்கும் இடம் அமைக்கப்பட்டது:',
    'Find something made nearby...':'அருகில் தயாரிக்கப்பட்ட பொருளைத் தேடுங்கள்...',
    'From':'வழங்குபவர்','Made close to home':'நம் அருகிலேயே தயாரிக்கப்பட்டது',
    'Add to bag':'பையில் சேர்க்கவும்','Out of stock':'இருப்பில் இல்லை','Follow seller to chat':'செய்தி அனுப்ப கடையைப் பின்தொடருங்கள்',
    'Message seller ↗':'விற்பனையாளருக்கு செய்தி அனுப்புங்கள் ↗','Follow +':'பின்தொடர் +','Followed':'பின்தொடர்கிறீர்கள்',
    'Ready for a local find?':'உள்ளூர் பொருளை வாங்கத் தயாரா?','Full name':'முழுப் பெயர்','Phone':'கைபேசி எண்',
    'Delivery address':'விநியோக முகவரி','PIN code':'அஞ்சல் குறியீடு',
    'Pay the seller directly at delivery by cash or UPI. The marketplace does not collect or process this payment.':'ஆர்டர் கிடைக்கும்போது விற்பனையாளரிடம் பணமாகச் செலுத்துங்கள். சந்தை இணையவழிப் பணம் பெறாது.',
    'This order cannot be placed until the seller sets a delivery area.':'விற்பனையாளர் விநியோகப் பகுதியை அமைக்கும் வரை இந்த ஆர்டரைப் பதிவு செய்ய முடியாது.',
    'I confirm my address is within the seller’s stated delivery area. If I am unsure, I will confirm with the seller before ordering.':'விற்பனையாளர் குறிப்பிட்ட விநியோகப் பகுதிக்குள் என் முகவரி உள்ளது என்பதை உறுதிப்படுத்துகிறேன். சந்தேகம் இருந்தால் ஆர்டர் செய்வதற்கு முன் விற்பனையாளரிடம் உறுதிப்படுத்துவேன்.',
    'A preview of your bag.':'உங்கள் பையின் முன்னோட்டம்.','Find something local and add it to your bag.':'உள்ளூர் பொருளைத் தேடி பையில் சேருங்கள்.',
    'Your messages could not be loaded.':'உங்கள் செய்திகளை ஏற்ற முடியவில்லை.',
    'Shopper conversation':'வாடிக்கையாளர் உரையாடல்','Message seller':'விற்பனையாளருக்கு செய்தி அனுப்புங்கள்',
    'Your message':'உங்கள் செய்தி','Send message':'செய்தி அனுப்புங்கள்',
    'Messages are stored in readable form by the marketplace service, not end-to-end encrypted. Do not send passwords, payment details, or sensitive personal information.':'செய்திகள் சந்தை சேவையில் படிக்கக்கூடிய வடிவில் சேமிக்கப்படும்; முனையம் முதல் முனையம் வரை குறியாக்கம் செய்யப்படாது. கடவுச்சொற்கள், கட்டண விவரங்கள் அல்லது ரகசிய தனிப்பட்ட தகவல்களை அனுப்ப வேண்டாம்.',
    'An earlier encrypted message is preserved but cannot be displayed in this chat version.':'முந்தைய குறியாக்கப்பட்ட செய்தி பாதுகாக்கப்பட்டுள்ளது; ஆனால் இந்த அரட்டை பதிப்பில் அதைக் காட்ட முடியாது.',
    'Your idea is live.':'உங்கள் பதிவு வெளியிடப்பட்டது.','Your post was sent for review.':'உங்கள் பதிவு மதிப்பாய்வுக்கு அனுப்பப்பட்டது.',
    'Verify your account before posting.':'பதிவிடுவதற்கு முன் உங்கள் கணக்கைச் சரிபார்க்கவும்.',
    'Keep your password and sign-in codes private. We will never ask you to share them.':'உங்கள் கடவுச்சொல் மற்றும் உள்நுழைவுக் குறியீடுகளை ரகசியமாக வைத்திருங்கள். அவற்றை எங்களிடம் பகிரச் சொல்லமாட்டோம்.',
    'Search accounts':'கணக்குகளைத் தேடுங்கள்','No verified accounts found.':'சரிபார்க்கப்பட்ட கணக்குகள் எதுவும் கிடைக்கவில்லை.',
    'Bike delivery partner':'இருசக்கர வாகன விநியோகப் பணி','Packaging associate':'பொதி செய்யும் பணி',
    'Apply as a rider ↗':'விநியோகப் பணிக்கு விண்ணப்பியுங்கள் ↗','Apply for packaging ↗':'பொதி செய்யும் பணிக்கு விண்ணப்பியுங்கள் ↗',
    'Block this account? Their posts will no longer appear in your community feed.':'இந்தக் கணக்கைத் தடுக்கவா? இவர்களின் பதிவுகள் உங்கள் சமூகப் பகுதியில் இனி தோன்றாது.',
    'Thanks. The post was sent for review.':'நன்றி. பதிவு மதிப்பாய்வுக்கு அனுப்பப்பட்டது.',
    'This public profile could not be loaded.':'இந்தப் பொதுச் சுயவிவரத்தை ஏற்ற முடியவில்லை.',
    'This shop profile could not be loaded.':'இந்தக் கடைச் சுயவிவரத்தை ஏற்ற முடியவில்லை.',
    'Your account and data protection':'உங்கள் கணக்கு மற்றும் தகவல் பாதுகாப்பு',
    'Seller engagement points':'விற்பனையாளர் பங்கேற்பு மதிப்பெண்கள்',
    'Innovate points':'புதுமை மதிப்பெண்கள்',
    'Seller approved.':'விற்பனையாளர் ஒப்புதல் பெற்றார்.','Seller application rejected.':'விற்பனையாளர் விண்ணப்பம் நிராகரிக்கப்பட்டது.',
    'Order cancelled and stock released.':'ஆர்டர் ரத்து செய்யப்பட்டது; இருப்பு மீண்டும் சேர்க்கப்பட்டது.',
    'Order declined and reserved stock released.':'ஆர்டர் நிராகரிக்கப்பட்டது; ஒதுக்கிய இருப்பு மீண்டும் சேர்க்கப்பட்டது.',
    'Order status updated.':'ஆர்டர் நிலை புதுப்பிக்கப்பட்டது.','Your email is verified.':'உங்கள் மின்னஞ்சல் சரிபார்க்கப்பட்டது.',
    'Please try again in a moment.':'சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்.',
    'A new home for local finds.':'உள்ளூர் பொருட்களுக்குப் புதிய இடம்.',
    'No matching products yet.':'பொருந்தும் பொருட்கள் இன்னும் இல்லை.','Clear filters':'வடிகட்டலை நீக்கு',
    'Browse the store':'கடையைப் பாருங்கள்','Save a thing you love.':'பிடித்த பொருளைச் சேமியுங்கள்.',
    'No orders yet.':'ஆர்டர்கள் இன்னும் இல்லை.','Orders will appear here after checkout.':'ஆர்டர் செய்த பிறகு அவை இங்கே தோன்றும்.',
  };
  const originalTextNodes = new WeakMap();
  const originalAttributes = new WeakMap();
  function translateInterface(root=document) {
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()){
      const node=walker.currentNode;
      if(!node.parentElement?.closest('script,style,textarea,[contenteditable="true"]')) {
        const original=originalTextNodes.get(node)??node.nodeValue;
        if(!originalTextNodes.has(node))originalTextNodes.set(node,original);
        const key=original.trim();
        if(key&&uiTranslations[key]){
          const leading=original.match(/^\s*/)?.[0]||'';
          const trailing=original.match(/\s*$/)?.[0]||'';
          node.nodeValue=`${leading}${currentLanguage==='ta'?uiTranslations[key]:key}${trailing}`;
        }
      }
    }
    root.querySelectorAll?.('[placeholder],[title],[aria-label]').forEach((element)=>{
      const attributes=originalAttributes.get(element)||{};
      for(const name of ['placeholder','title','aria-label']){
        const value=element.getAttribute(name);
        if(value&&!Object.hasOwn(attributes,name))attributes[name]=value;
        const original=attributes[name];
        if(original&&uiTranslations[original])element.setAttribute(name,currentLanguage==='ta'?uiTranslations[original]:original);
      }
      originalAttributes.set(element,attributes);
    });
  }
  const uiTranslationObserver=new MutationObserver((records)=>{
    records.forEach((record)=>record.addedNodes.forEach((node)=>{
      const root=node.nodeType===Node.TEXT_NODE?node.parentElement:node;
      if(root?.nodeType===Node.ELEMENT_NODE)translateInterface(root);
    }));
  });
  uiTranslationObserver.observe(document.body,{childList:true,subtree:true});
  function updateUsernameStatus(status) {
    const key=status?.dataset.messageKey;
    if(!key)return;
    if(key==='usernameTaken'){
      const suggestion=status.dataset.suggestion;
      status.innerHTML=`${text(key)}${suggestion?` ${text('usernameSuggestion')} <button type="button" class="text-button username-suggestion" data-username="${escapeHtml(suggestion)}">@${escapeHtml(suggestion)}</button>.`:''}`;
      return;
    }
    status.textContent=text(key).replace('{username}',status.dataset.username||'');
  }
  const iconPaths = {
    sparkle:'<path d="m12 2 2.3 7.7L22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3L12 2Z"/>',
    star:'<path d="m12 2.8 2.8 5.8 6.4.9-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.6-4.5 6.4-.9L12 2.8Z"/>',
    arrowUpRight:'<path d="M7 17 17 7M8 7h9v9"/>',
    arrowDownRight:'<path d="m7 7 10 10M7 17h10V7"/>',
    mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
    home:'<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/>',
    people:'<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0m1-15a3 3 0 0 1 0 6m2 2a5 5 0 0 1 3 5"/>',
    profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    heart:'<path d="M20.8 8.8c0 5-8.8 10.4-8.8 10.4S3.2 13.8 3.2 8.8A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 8.8 2.8Z"/>',
    search:'<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/>',
    location:'<path d="M20 10c0 5.5-8 11-8 11S4 15.5 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  };
  const iconSvg = (name) => {
    const path=iconPaths[name];
    return path?`<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${path}</svg>`:'';
  };
  function initializeVectorIcons() {
    const glyphs={'✳':'sparkle','❋':'sparkle','✿':'sparkle','★':'star','↗':'arrowUpRight','↘':'arrowDownRight','✉':'mail','⌂':'home','◎':'people','◉':'profile','♡':'heart','⌕':'search','⌖':'location'};
    const convert=(root)=>{
      const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
      const nodes=[];
      while(walker.nextNode()){
        const text=walker.currentNode;
        const glyph=text.nodeValue.trim();
        if(glyphs[glyph]&&['SPAN','B','DIV'].includes(text.parentElement?.tagName))nodes.push([text,glyphs[glyph]]);
      }
      nodes.forEach(([text,name])=>text.replaceWith(document.createRange().createContextualFragment(iconSvg(name))));
    };
    convert(document.body);
    const observer=new MutationObserver((records)=>records.forEach((record)=>record.addedNodes.forEach((node)=>{
      if(node.nodeType===Node.TEXT_NODE&&node.parentElement)convert(node.parentElement);
      else if(node.nodeType===Node.ELEMENT_NODE)convert(node);
    })));
    observer.observe(document.body,{childList:true,subtree:true});
  }
  const API_BASE_URL = window.MLE_CONFIG?.API_BASE_URL || '';
  const GOOGLE_CLIENT_ID = '';
  const PREVIEW_MODE = window.MLE_CONFIG?.APP_MODE === 'preview';
  const GOOGLE_ONLY_AUTH = false;
  const DISABLE_CHECKOUT = window.MLE_CONFIG?.DISABLE_CHECKOUT === true;
  const COMMUNITY_FEATURES_ENABLED = window.MLE_CONFIG?.COMMUNITY_FEATURES_ENABLED === true;
  const SELLER_VIDEO_UPLOADS_ENABLED = window.MLE_CONFIG?.SELLER_VIDEO_UPLOADS_ENABLED === true;
  const MOBILE_OTP_UI_ENABLED = false;
  const THEME_KEY = 'mle-product-store-theme';
  const SIDEBAR_KEY = 'mle-product-store-sidebar-expanded';
  let currentTheme = localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
  let csrfToken = null;
  let notificationPollingTimer = null;
  let googleScriptPromise = null;
  let googleIdentityInitialized = false;
  let categories = [];
  function categoryLabel(category) {
    return currentLanguage==='ta'?(category.name_ta||copy.ta.categories[category.code]||category.name):category.name;
  }
  function productCategoryLabel(product) {
    const category=categories.find((item)=>item.code===(product.categoryCode||categoryCodeByType[product.type]));
    return category?categoryLabel(category):currentLanguage==='ta'?(product.categoryNameTa||product.category):product.category;
  }
  const categoryIcons = { food:'◒', textiles:'▧', home:'⌂', fresh:'❋', bike:iconSvg('arrowUpRight'), beauty:'✿', 'wall-art':'▤', 'fan-art':iconSvg('star') };
  const categoryCodeByType = { Food:'food', Textiles:'textiles', Home:'home', Fresh:'fresh', Bike:'bike', Beauty:'beauty', 'Wall art':'wall-art', 'Fan art':'fan-art' };
  const previewCategories = [
    { code:'food', name:'Food & pantry' },
    { code:'textiles', name:'Wear & weave' },
    { code:'home', name:'Home & living' },
    { code:'fresh', name:'Fresh picks' },
    { code:'bike', name:'Bike & ride' },
    { code:'beauty', name:'Beauty & care' },
    { code:'wall-art', name:'Wall stickers' },
    { code:'fan-art', name:'Fan stickers' },
  ];
  const previewDistricts = ['Ariyalur','Chengalpattu','Chennai','Coimbatore','Cuddalore','Dharmapuri','Dindigul','Erode','Kallakurichi','Kancheepuram','Kanniyakumari','Karur','Krishnagiri','Madurai','Mayiladuthurai','Nagapattinam','Namakkal','Nilgiris','Perambalur','Pudukkottai','Ramanathapuram','Ranipet','Salem','Sivaganga','Tenkasi','Thanjavur','Theni','Thoothukudi','Tiruchirappalli','Tirunelveli','Tirupathur','Tiruppur','Tiruvallur','Tiruvannamalai','Tiruvarur','Vellore','Viluppuram','Virudhunagar'];
  let districts = PREVIEW_MODE ? previewDistricts : [];
  let districtRecords = [];
  const previewTamilDistrictNames = new Map([
    ['Ariyalur','அரியலூர்'],['Chengalpattu','செங்கல்பட்டு'],['Chennai','சென்னை'],
    ['Coimbatore','கோயம்புத்தூர்'],['Cuddalore','கடலூர்'],['Dharmapuri','தருமபுரி'],
    ['Dindigul','திண்டுக்கல்'],['Erode','ஈரோடு'],['Kallakurichi','கள்ளக்குறிச்சி'],
    ['Kancheepuram','காஞ்சிபுரம்'],['Kanniyakumari','கன்னியாகுமரி'],['Karur','கரூர்'],
    ['Krishnagiri','கிருஷ்ணகிரி'],['Madurai','மதுரை'],['Mayiladuthurai','மயிலாடுதுறை'],
    ['Nagapattinam','நாகப்பட்டினம்'],['Namakkal','நாமக்கல்'],['Nilgiris','நீலகிரி'],
    ['Perambalur','பெரம்பலூர்'],['Pudukkottai','புதுக்கோட்டை'],['Ramanathapuram','இராமநாதபுரம்'],
    ['Ranipet','ராணிப்பேட்டை'],['Salem','சேலம்'],['Sivaganga','சிவகங்கை'],
    ['Tenkasi','தென்காசி'],['Thanjavur','தஞ்சாவூர்'],['Theni','தேனி'],
    ['Thoothukudi','தூத்துக்குடி'],['Tiruchirappalli','திருச்சிராப்பள்ளி'],
    ['Tirunelveli','திருநெல்வேலி'],['Tirupathur','திருப்பத்தூர்'],['Tiruppur','திருப்பூர்'],
    ['Tiruvallur','திருவள்ளூர்'],['Tiruvannamalai','திருவண்ணாமலை'],['Tiruvarur','திருவாரூர்'],
    ['Vellore','வேலூர்'],['Viluppuram','விழுப்புரம்'],['Virudhunagar','விருதுநகர்'],
  ]);
  let tamilDistrictNames = new Map(previewTamilDistrictNames);
  const districtLabel = (district) => {
    if(currentLanguage!=='ta')return district;
    if(['Tamil Nadu','TAMIL NADU'].includes(district))return 'தமிழ்நாடு';
    return tamilDistrictNames.get(district)||district;
  };

  const plans = [
    { id:'local-free', name:'Local seller', label:'FREE AT LAUNCH', range:'Tamil Nadu marketplace', fee:'No subscription fee', cut:'No per-order fee published', detail:'Sellers manage packing and delivery directly with buyers.', icon:'⌂', color:'mint', features:['Create a seller account and apply for approval','Publish products after seller approval','Manage order packing and delivery yourself'] },
  ];
  const defaultProducts = [
    { id:'p1', sellerId:'maker-muthu', seller:'Muthu’s Pantry', category:'Small batch · Madurai', type:'Food', name:'Madurai filter coffee', price:320, oldPrice:380, unit:'250 g', image:'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=85', rating:'4.9', likes:128 },
    { id:'p2', sellerId:'maker-nila', seller:'Nila Handloom', category:'Handwoven · Kanchipuram', type:'Textiles', name:'Everyday cotton saree', price:1890, oldPrice:2200, unit:'1 piece', image:'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=85', rating:'4.8', likes:96 },
    { id:'p3', sellerId:'maker-ooru', seller:'Ooru Clay Studio', category:'Made by hand · Chennai', type:'Home', name:'Sunday tableware set', price:1240, oldPrice:1480, unit:'4 pieces', image:'https://images.unsplash.com/photo-1493106641515-6b5631de4bb9?auto=format&fit=crop&w=900&q=85', rating:'5.0', likes:84 },
    { id:'p4', sellerId:'maker-ammu', seller:'Ammu’s Garden', category:'Fresh today · Coimbatore', type:'Fresh', name:'Garden greens box', price:280, oldPrice:340, unit:'Seasonal box', image:'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=85', rating:'4.9', likes:63 },
    { id:'p5', sellerId:'maker-nila', seller:'Nila Handloom', category:'Handwoven · Kanchipuram', type:'Textiles', name:'Kanchi handloom tote bag', price:2650, oldPrice:2990, unit:'1 bag', image:'/products/handloom-tote.svg', rating:'4.9', likes:112 },
    { id:'p6', sellerId:'maker-muthu', seller:'Muthu’s Pantry', category:'Small batch · Madurai', type:'Food', name:'Wildflower honey', price:460, oldPrice:520, unit:'350 g', image:'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=900&q=85', rating:'4.8', likes:52 },
    { id:'p7', sellerId:'maker-thendral', seller:'Thendral Moto', category:'Ride-ready · Coimbatore', type:'Bike', name:'Everyday brake pad set', price:680, oldPrice:780, unit:'Front pair', image:'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=900&q=85', rating:'4.8', likes:46 },
    { id:'p8', sellerId:'maker-thendral', seller:'Thendral Moto', category:'Road essentials · Chennai', type:'Bike', name:'All-weather riding gloves', price:990, oldPrice:1190, unit:'1 pair', image:'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=85', rating:'4.7', likes:38 },
    { id:'p9', sellerId:'maker-aazhi', seller:'Aazhi Beauty', category:'Beauty essentials · Chennai', type:'Beauty', name:'Everyday colour lipstick', price:399, oldPrice:499, unit:'3.5 g', image:'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=900&q=85', rating:'4.9', likes:73 },
    { id:'p10', sellerId:'maker-aazhi', seller:'Aazhi Beauty', category:'Small rituals · Madurai', type:'Beauty', name:'Soft glow essentials kit', price:740, oldPrice:890, unit:'3 pieces', image:'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85', rating:'4.8', likes:57 },
    { id:'p11', sellerId:'maker-wallflower', seller:'Wallflower Studio', category:'Creative wall art · Chennai', type:'Wall art', name:'Indigo garden wall decals', price:560, oldPrice:690, unit:'Set of 12', image:'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=900&q=85', rating:'4.9', likes:41 },
    { id:'p12', sellerId:'maker-frame', seller:'Frame by Frame', category:'Tamil cinema fan art · Chennai', type:'Fan art', name:'Rajinikanth · Superstar fan sticker', price:180, oldPrice:220, unit:'Weatherproof vinyl', image:'/stickers/rajinikanth.svg', rating:'New', likes:0 },
    { id:'p13', sellerId:'maker-frame', seller:'Frame by Frame', category:'Master fan art · Chennai', type:'Fan art', name:'Vijay · Master fan sticker', price:180, oldPrice:220, unit:'Weatherproof vinyl', image:'/stickers/vijay-master.svg', rating:'New', likes:0 },
    { id:'p14', sellerId:'maker-frame', seller:'Frame by Frame', category:'Tamil cinema fan art · Madurai', type:'Fan art', name:'Ajith · Ultimate fan sticker', price:180, oldPrice:220, unit:'Weatherproof vinyl', image:'/stickers/ajith.svg', rating:'New', likes:0 },
  ];
  const defaultMakers = [
    { id:'maker-nila', name:'Nila Handloom', type:'Textiles', place:'Kanchipuram', initials:'NH', color:'rose', note:'Woven slowly, worn forever' },
    { id:'maker-ooru', name:'Ooru Clay Studio', type:'Home & living', place:'Chennai', initials:'OC', color:'terracotta', note:'Objects for everyday rituals' },
    { id:'maker-muthu', name:'Muthu’s Pantry', type:'Food & pantry', place:'Madurai', initials:'MP', color:'olive', note:'The taste of home, packed fresh' },
    { id:'maker-ammu', name:'Ammu’s Garden', type:'Fresh produce', place:'Coimbatore', initials:'AG', color:'sage', note:'Grown close. Picked this morning.' },
    { id:'maker-thendral', name:'Thendral Moto', type:'Bike parts & accessories', place:'Coimbatore', initials:'TM', color:'olive', note:'Useful gear for everyday rides' },
    { id:'maker-aazhi', name:'Aazhi Beauty', type:'Beauty & essentials', place:'Chennai', initials:'AB', color:'rose', note:'Little rituals, thoughtfully made' },
    { id:'maker-wallflower', name:'Wallflower Studio', type:'Wall art & stickers', place:'Chennai', initials:'WS', color:'terracotta', note:'Make blank walls feel like yours' },
    { id:'maker-frame', name:'Frame by Frame', type:'Tamil cinema fan art', place:'Chennai', initials:'FF', color:'sage', note:'Original fan-made graphic stickers' },
  ];
  const seed = { user:null, products:[], following:[], saved:[], savedProducts:[], likedProducts:[], cart:[], conversations:[], selectedCategory:'All', search:'', exploreQuery:'', exploreDistrict:'all', exploreCategory:'All', district:'Chennai', roleView:null, deliveryApplication:null, myShopMetrics:null };
  let savedCart=[];
  try { const parsed=JSON.parse(localStorage.getItem('mle-product-store-cart')||'[]');if(Array.isArray(parsed))savedCart=parsed.filter((id)=>typeof id==='string').slice(0,100); } catch {}
  let state = { ...seed, cart:savedCart, publicShop:null, publicShopCarouselTimer:null, sellerShopSetupUserId:null, sellerShopMediaReady:null, sellerShopSetupCheckPromise:null, sellerGalleryIntent:null };
  try { const savedDistrict=localStorage.getItem('mle-product-store-shopping-district');if(savedDistrict)state.district=savedDistrict; } catch {}
  let activeFieldHelpButton=null;
  let activeFieldHelpTooltip=null;
  state.homeSellerScope='district';
  state.homeProductScope='district';
  state.exploreMode='products';
  let exploreReelsCache={key:'',items:[]};
  let exploreSellerSearchTimer = null;
  let accountSetupDraft=null;
  let phoneAuthMethods = { phone_auth_enabled:false, whatsapp_auth_enabled:false };
  state.sellerApplication = null;
  if(PREVIEW_MODE)categories=previewCategories;
  let pendingPlanId = null;
  state.communityBoard='sellers';
  state.communityDistrict='all';
  state.peoplePages={};
  // Search and category are temporary discovery controls; don't let a stale
  // filter make products appear missing after the browser is reopened.
  state.search = '';
  state.selectedCategory = 'All';
  state.products = PREVIEW_MODE
    ? [...(state.products || []), ...defaultProducts.filter((item) => !(state.products || []).some((saved) => saved.id === item.id))]
    : [];
  const handloomProduct = state.products.find((item) => item.id === 'p5');
  if (handloomProduct) Object.assign(handloomProduct, { name:'Kanchi handloom tote bag', image:'/products/handloom-tote.svg', unit:'1 bag', category:'Handwoven · Kanchipuram', type:'Textiles' });
  // Only non-sensitive product IDs are saved locally so an interrupted bag survives refresh.
  const persist = () => { try { localStorage.setItem('mle-product-store-cart',JSON.stringify(state.cart.slice(0,100))); } catch {} };
  const productList = () => state.products;
  const makerList = () => PREVIEW_MODE
    ? defaultMakers
    : [...new Map(state.products.map((product) => [product.sellerId, {
      id: product.sellerId,
      name: product.seller,
      place: product.category?.split(' · ').at(-1) || 'Tamil Nadu',
      type: product.type || 'Local maker',
      color: 'sage',
      note: product.description || 'A local maker in Tamil Nadu.',
      avatarUrl: product.sellerAvatarUrl || null,
    }])).values()];
  let toastTimer;
  function toast(message) { const el = $('#toast'); el.textContent = PREVIEW_MODE ? `${message} · UI preview: backend integration is in progress.` : message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 3800); }
  function applyTheme(theme) {
    currentTheme=theme==='dark'?'dark':'light';
    document.documentElement.dataset.theme=currentTheme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',currentTheme==='dark'?'#171a20':'#f8f8f5');
    const toggle=$('#themeToggle');
    if(toggle){
      const nextTheme=currentTheme==='dark'?'light':'dark';
      const action=currentLanguage==='ta'
        ? text(nextTheme==='dark'?'darkModeAction':'lightModeAction')
        : `Use ${nextTheme} appearance`;
      toggle.setAttribute('aria-label',action);
      toggle.title=action;
      toggle.setAttribute('aria-pressed',String(currentTheme==='dark'));
    }
  }
  function toggleTheme() {
    currentTheme=currentTheme==='dark'?'light':'dark';
    localStorage.setItem(THEME_KEY,currentTheme);
    applyTheme(currentTheme);
    if($('#googleSignInButton'))renderGoogleButton();
  }
  function setButtonText(button, label) {
    if(!button)return;
    const icon=button.querySelector(':scope > .nav-icon');
    let labelNode=button.querySelector(':scope > .nav-label');
    if(!labelNode){
      labelNode=document.createElement('span');
      labelNode.className='nav-label';
      if(icon)icon.after(labelNode);
      else button.append(labelNode);
    }
    Array.from(button.childNodes)
      .filter((node)=>node.nodeType===Node.TEXT_NODE)
      .forEach((node)=>node.remove());
    labelNode.textContent=label;
    button.setAttribute('aria-label',label);
    button.title=label;
  }
  function syncSidebarToggle() {
    const shell=$('.app-shell');
    const toggle=$('#sidebarToggle');
    if(!shell||!toggle)return;
    const mediumViewport=window.matchMedia('(min-width: 901px) and (max-width: 1100px)').matches;
    const expanded=mediumViewport
      ?shell.classList.contains('sidebar-expanded')
      :window.matchMedia('(min-width: 1101px)').matches&&!shell.classList.contains('sidebar-collapsed');
    toggle.setAttribute('aria-expanded',String(expanded));
    toggle.setAttribute('aria-label',text(expanded?'sidebarCollapse':'sidebarExpand'));
    toggle.title=text(expanded?'sidebarCollapse':'sidebarExpand');
  }
  function applySidebarPreference() {
    const shell=$('.app-shell');
    if(!shell)return;
    const width=window.innerWidth;
    const stored=localStorage.getItem(SIDEBAR_KEY);
    if(width<=900){
      shell.classList.remove('sidebar-expanded');
      return;
    }
    const expanded=stored===null?width>1100:stored==='true';
    shell.classList.toggle('sidebar-expanded',width<=1100&&expanded);
    shell.classList.toggle('sidebar-collapsed',width>1100&&!expanded);
  }
  function applyLanguage(language=currentLanguage) {
    const languageChanged=language!==currentLanguage;
    currentLanguage=language==='ta'?'ta':'en';
    localStorage.setItem(LANGUAGE_KEY,currentLanguage);
    document.documentElement.lang=currentLanguage;
    $$('.language-toggle').forEach((languageToggle)=>{
      languageToggle.textContent=currentLanguage==='en'?'தமிழ்':'EN';
      languageToggle.title=text('languageAction');
      languageToggle.setAttribute('aria-label',text('languageAction'));
    });
    const welcomeLanguageToggle=$('#welcomeLanguageToggle');
    if(welcomeLanguageToggle){
      welcomeLanguageToggle.textContent=currentLanguage==='en'?'தமிழ்':'EN';
      welcomeLanguageToggle.title=text('languageAction');
      welcomeLanguageToggle.setAttribute('aria-label',text('languageAction'));
    }
    const welcomeSet=(selector,value,html=false)=>{
      const element=$(selector);
      if(element){if(html)element.innerHTML=value;else element.textContent=value;}
    };
    welcomeSet('#welcomeKicker',text('welcomeKicker'));
    welcomeSet('#welcomeTitle',text('welcomeTitle'),true);
    welcomeSet('#welcomeDescription',text('welcomeDescription'));
    welcomeSet('#welcomeHowItWorks',text('welcomeHowItWorks'));
    welcomeSet('#welcomeGuideNote',text('welcomeGuideNote'));
    welcomeSet('#shopperPathKicker',text('shopperPathKicker'));
    welcomeSet('#shopperPathTitle',text('shopperPathTitle'));
    welcomeSet('#shopperPathDescription',text('shopperPathDescription'));
    welcomeSet('#shopperStepOne',text('shopperStepOne'));
    welcomeSet('#shopperStepTwo',text('shopperStepTwo'));
    welcomeSet('#shopperStepThree',text('shopperStepThree'));
    welcomeSet('#welcomeExploreButton',`${text('welcomeContinueGuest')} <span>↘</span>`,true);
    welcomeSet('#sellerPathKicker',text('sellerPathKicker'));
    welcomeSet('#sellerPathTitle',text('sellerPathTitle'));
    welcomeSet('#sellerPathDescription',text('sellerPathDescription'));
    welcomeSet('#sellerStepOne',text('sellerStepOne'));
    welcomeSet('#sellerStepTwo',text('sellerStepTwo'));
    welcomeSet('#sellerStepThree',text('sellerStepThree'));
    welcomeSet('#welcomeSellerButton',`${text('welcomeSeller')} <span>↗</span>`,true);
    welcomeSet('#welcomeExistingAccountText',text('welcomeExistingAccount'));
    welcomeSet('#welcomeSigninButton',text('signIn'));
    welcomeSet('#welcomeReopenTitle',text('welcomeHowItWorks'));
    welcomeSet('#welcomeReopenNote',text('welcomeGuideNote'));
    welcomeSet('#welcomeReopenMobileLabel',text('welcomeGuideShortLabel'));
    $('#welcomeReopenButton')?.setAttribute('aria-label',text('welcomeHowItWorks'));
    applyTheme(currentTheme);
    const home=$('#view-home');
    if(home){
      const set=(selector,value,html=false)=>{
        const element=home.querySelector(selector);
        if(element){if(html)element.innerHTML=value;else element.textContent=value;}
      };
      set('#discoverKicker',text('heroKicker'));
      set('#heroTitle',text('heroTitle'),true);
      set('#heroDescription',text('heroDescription'));
      set('.category-intro small',text('categoryIntro'));
      set('.category-intro b',text('categoryHeading'));
      const hasCatalog=PREVIEW_MODE||state.products.length>0;
      const districtProducts=state.homeProductScope==='district'&&districts.includes(state.district);
      const districtName=districtLabel(state.district);
      set('.feed-section .section-heading .eyebrow',`<span class="heading-line"></span>${text(districtProducts?'homeProductsDistrictScope':'homeProductsStateScope').replace('{district}',districtName)}`,true);
      set('#homeProductsHeading',hasCatalog?(districtProducts?text('homeProductsInDistrict').replace('{district}',districtName):text('homeProductsAcrossState')):text('marketplaceEmptyHeading'));
      set('#homeProductsScopeNote',districtProducts?text('homeProductsDistrictNote').replace('{district}',districtName):text('homeProductsStateNote'));
      set('#homeProductsDistrictScope',text('homeProductsDistrictScope').replace('{district}',districtName));
      set('#homeProductsStateScope',text('homeProductsStateScope'));
      $('#homeProductsDistrictScope')?.setAttribute('aria-pressed',String(districtProducts));
      $('#homeProductsStateScope')?.setAttribute('aria-pressed',String(!districtProducts));
      set('#viewAll',`${text('viewAll')} <span>↗</span>`,true);
      set('.feed-aside .aside-head small',text('peopleToKnow'));
      set('.feed-aside .aside-head h3',text('madeBy'),true);
      set('.aside-note p',text('discoverMakers'));
      set('#homePrivacyTitle',text('homePrivacyTitle'));
      set('#homePrivacyLink',`${text('homePrivacyLink')} ↗`);
      const emptyState=home.querySelector('.product-empty');
      if(emptyState){
        const filtered=Boolean(state.search||state.selectedCategory!=='All');
        const headingKey=filtered?'noResultsHeading':districtProducts?'homeProductsDistrictEmpty':PREVIEW_MODE?'previewEmptyHeading':'catalogEmptyHeading';
        const descriptionKey=filtered?'noResultsDescription':districtProducts?'homeProductsDistrictNote':PREVIEW_MODE?'previewEmptyDescription':'catalogEmptyDescription';
        const emptyHeading=emptyState.querySelector('h2');
        const emptyDescription=emptyState.querySelector('p');
        if(emptyHeading)emptyHeading.textContent=text(headingKey).replace('{district}',districtName);
        if(emptyDescription)emptyDescription.textContent=text(descriptionKey).replace('{district}',districtName);
        const clearButton=emptyState.querySelector('[data-action="clear-filters"]');
        if(clearButton)clearButton.innerHTML=`${text('clearFilters')} <span>↗</span>`;
        const sellerButton=emptyState.querySelector('[data-action="auth-seller"]');
        if(sellerButton)sellerButton.innerHTML=`${text('sellerSignup')} <span>↗</span>`;
      }
      $$('.category',home).forEach((button)=>{
        const code=button.dataset.category;
        const label=button.querySelector('span:nth-child(2)');
        if(label)label.textContent=code==='All'?text('everything'):categoryLabel(categories.find((category)=>category.code===code)||{code,name:label.textContent});
      });
    }
    const search=$('#searchInput');
    if(search)search.placeholder=text('searchPlaceholder');
    if($('#districtSearch'))updateDistrictCount();
    const locationLabel=$('#locationSwitch small');
    if(locationLabel)locationLabel.textContent=text('shoppingIn');
    const nudge=$('.seller-nudge');
    if(nudge){
      nudge.querySelector('p').textContent=text('sellerNudge');
      nudge.querySelector('span:not(.nudge-orbit)').textContent=text('sellerNudgeDescription');
      $('#sellerCta').innerHTML=`${state.user?.role==='seller'?(currentLanguage==='ta'?'விற்பனையாளர் பக்கம்':'Seller dashboard'):text('sellerNudgeButton')} <b>↗</b>`;
    }
    const makerCaption=$('.sidebar-bottom>span:last-of-type');
    if(makerCaption)makerCaption.innerHTML=text('madeForMakers');
    const footer=$('.page-footer');
    if(footer){
      const careNote=$('#footerCareNote');
      const aboutLink=footer.querySelector('a[href*="#why-product-store"]');
      const companyLink=$('#footerCompanyLink');
      const version=$('#footerVersion');
      const developer=$('#footerDeveloper');
      if(careNote)careNote.innerHTML=`${text('footerNote')} <b>✳</b>`;
      if(aboutLink){const label=aboutLink.querySelector('.footer-link-label');if(label)label.textContent=text('aboutStore');}
      if(companyLink){const label=companyLink.querySelector('.footer-link-label');if(label)label.textContent=text('companyLink');}
      if(version)version.textContent=text('appVersion');
      if(developer)developer.textContent=text('developerCredit');
    }
    syncSidebarToggle();
    const serviceBanner=$('#previewBanner');
    if(serviceBanner?.dataset.serviceMessageKey){
      serviceBanner.innerHTML=`<span>${text('serviceStatus')}</span><b>${text(serviceBanner.dataset.serviceMessageKey)}</b>`;
    }
    const navigation={
      home:currentLanguage==='ta'?'கண்டறியுங்கள்':'Discover',
      explore:currentLanguage==='ta'?'தேடுங்கள்':'Explore',
      ideas:currentLanguage==='ta'?'புதுமை':'Innovate',
      following:currentLanguage==='ta'?'நீங்கள் பின்தொடர்பவை':'Following',
      messages:currentLanguage==='ta'?'செய்திகள்':'Messages',
      'my-shop':currentLanguage==='ta'?'என் கடை':'My Shop',
      profile:currentLanguage==='ta'?'என் சுயவிவரம்':'My profile',
      saved:currentLanguage==='ta'?'சேமித்தவை':'Saved picks',
      careers:currentLanguage==='ta'?'விநியோகப் பணிகள்':'Deliver with us',
    };
    Object.entries(navigation).forEach(([page,label])=>{
      $$('.sidebar .nav-link').filter((button)=>button.dataset.page===page).forEach((button)=>setButtonText(button,label));
      $$('.mobile-nav button').filter((button)=>button.dataset.page===page).forEach((button)=>setButtonText(button,label));
      $$('.mobile-more-menu button').filter((button)=>button.dataset.page===page).forEach((button)=>setButtonText(button,label));
    });
    const moreHeading=$('.side-section-head span');
    if(moreHeading)moreHeading.textContent=currentLanguage==='ta'?'மேலும்':'MORE';
    setButtonText($('#mobileMoreButton'),currentLanguage==='ta'?'மேலும்':'More');
    setButtonText($('#mobileAdminNotifications'),text('notifications'));
    $('#mobileAdminNotifications')?.setAttribute('aria-label',text('notifications'));
    setButtonText($('#mobileNotificationsLink'),text('notifications'));
    $('#mobileMoreMenu')?.setAttribute('aria-label',currentLanguage==='ta'?'மேலும் பக்கங்கள்':'More pages');
    const page=$$('.page-view').find((section)=>!section.classList.contains('hidden'))?.id.replace('view-','')||'home';
    if(search)search.placeholder=text(page==='explore'?'exploreSearchPlaceholder':'searchPlaceholder');
    const pageTitles={
      en:{home:'Discover',explore:'Explore',ideas:'Innovate',following:'Following',messages:'Messages','my-shop':'My Shop',profile:'My profile',saved:'Saved picks',careers:'Deliver with us'},
      ta:{home:'கண்டறியுங்கள்',explore:'தேடுங்கள்',ideas:'புதுமை',following:'நீங்கள் பின்தொடர்பவை',messages:'செய்திகள்','my-shop':'என் கடை',profile:'என் சுயவிவரம்',saved:'சேமித்தவை',careers:'விநியோகப் பணிகள்'},
    };
    $('#crumbLabel').textContent=pageTitles[currentLanguage][page]||pageTitles[currentLanguage].home;
    const authTitle=$('#modalTitle');
    if(authTitle?.dataset.i18n)authTitle.textContent=text(authTitle.dataset.i18n);
    $$('[data-i18n]').forEach((element)=>{
      if(element.matches('.form-button')){
        const icon=element.querySelector('span');
        element.replaceChildren(document.createTextNode(text(element.dataset.i18n)),...(icon?[icon]:[]));
      }else element.textContent=text(element.dataset.i18n);
    });
    $$('[data-i18n-placeholder]').forEach((element)=>{element.placeholder=text(element.dataset.i18nPlaceholder);});
    $$('.field-help[data-help-key]').forEach((button)=>{
      const helpText=text(button.dataset.helpKey);
      const labelText=text(button.dataset.helpLabelKey);
      const tooltip=button.querySelector('.field-help-tooltip')||(activeFieldHelpButton===button?activeFieldHelpTooltip:null);
      if(tooltip)tooltip.textContent=helpText;
      button.setAttribute('aria-label',`${text('fieldHelpLabel')} ${labelText}`);
    });
    positionFieldHelp();
    updateUsernameStatus($('[data-username-status]'));
    translateInterface();
    refreshDistrictLabels();
    $$('.delivery-settings-form,#sellerApplicationForm').forEach(updateDeliveryOutput);
    showOnboardingReminder();
    if(languageChanged&&$('#googleSignInButton'))renderGoogleButton();
    if(languageChanged){
      if(page==='home')renderHomeGrid();
      else if(page==='explore')renderExplore();
      else if(page==='ideas')void renderCommunity();
      else if(page==='following')void renderFollowing();
      else if(page==='messages')renderMessages();
      else if(page==='profile'&&state.user)renderPage('profile');
    }
  }
  function initializeMotion() {
    const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduceMotion||!('IntersectionObserver' in window)){
      $$('.reveal-on-scroll').forEach((element)=>element.classList.add('is-visible'));
      return;
    }
    const revealObserver=new IntersectionObserver((entries,observer)=>{
      entries.forEach((entry)=>{
        if(!entry.isIntersecting)return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },{threshold:0.12,rootMargin:'0px 0px -40px 0px'});
    $$('.reveal-on-scroll').forEach((element)=>revealObserver.observe(element));
    const hero=$('.hero');
    const art=$('#heroArt');
    if(!hero||!art||!window.matchMedia('(hover: hover) and (pointer: fine)').matches)return;
    let frame=0;
    hero.addEventListener('pointermove',(event)=>{
      if(frame)cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        const bounds=hero.getBoundingClientRect();
        const x=(event.clientX-bounds.left)/bounds.width-.5;
        const y=(event.clientY-bounds.top)/bounds.height-.5;
        art.style.setProperty('--back-x',`${-x*9}px`);
        art.style.setProperty('--back-y',`${-y*9}px`);
        art.style.setProperty('--front-x',`${x*6}px`);
        art.style.setProperty('--front-y',`${y*6}px`);
        art.style.setProperty('--ring-x',`${x*3}px`);
        art.style.setProperty('--ring-y',`${y*3}px`);
        frame=0;
      });
    },{passive:true});
    hero.addEventListener('pointerleave',()=>{
      if(frame)cancelAnimationFrame(frame);
      frame=0;
      for(const variable of ['--back-x','--back-y','--front-x','--front-y','--ring-x','--ring-y'])art.style.removeProperty(variable);
    });
  }
  function avatar(name, color='sage', imageUrl=null) { return `<span class="seller-avatar ${color}">${imageUrl?`<img src="${escapeHtml(imageUrl)}" alt="">`:escapeHtml((name || 'M').split(/\s+/).slice(0,2).map((part)=>part[0]).join('').toUpperCase())}</span>`; }
  function profileAvatar(user, fallback='M', imageUrl=user.avatarUrl) { return `<div class="profile-avatar">${imageUrl?`<img src="${escapeHtml(imageUrl)}" alt="">`:escapeHtml((user.name||fallback).slice(0,1).toUpperCase())}</div>`; }
  function getMaker(id) { return makerList().find((maker) => maker.id === id) || { id, name: 'Local maker', place: 'Tamil Nadu', type: 'Local maker', color: 'sage', note: '' }; }
  function filteredProducts() {
    const query = state.search.trim().toLowerCase();
    return productList().filter((product) => (state.selectedCategory === 'All' || (product.categoryCode || categoryCodeByType[product.type]) === state.selectedCategory) && (!query || `${product.name} ${product.seller} ${product.category} ${productCategoryLabel(product)}`.toLowerCase().includes(query)));
  }
  function exploreMatches(product) {
    const query=state.exploreQuery.trim().toLocaleLowerCase();
    const searchable=[product.name,product.seller,product.description,product.category,productCategoryLabel(product),product.sellerDistrict].join(' ').toLocaleLowerCase();
    return (!query||searchable.includes(query))
      &&(state.exploreCategory==='All'||product.categoryCode===state.exploreCategory);
  }
  async function loadFeaturedSellers(target,district='all') {
    if(!target)return;
    if(target.dataset.district===district&&(target.dataset.loading==='true'||target.dataset.loaded==='true'))return;
    const requestId=Number(target.dataset.requestId||0)+1;
    target.dataset.requestId=String(requestId);
    target.dataset.district=district;
    target.dataset.loading='true';
    target.dataset.loaded='false';
    if(!API_BASE_URL){target.classList.add('hidden');return;}
    target.innerHTML=`<div class="section-heading"><div><div class="eyebrow plain">${currentLanguage==='ta'?'சமீபத்திய ஈடுபாட்டின் அடிப்படையில்':'RANKED BY RECENT ACTIVITY'}</div><h2>${currentLanguage==='ta'?'பிரபலமான உள்ளூர் கடைகள்':'Featured local sellers'}</h2></div></div><p class="faint">${currentLanguage==='ta'?'கடந்த 30 நாட்களின் புதிய பொருட்கள் மற்றும் விருப்பங்கள்; கட்டண விளம்பரம் அல்ல.':'Based on recent product publishing and likes from the last 30 days; no paid placement.'}</p><div class="featured-seller-grid"><p class="faint">${currentLanguage==='ta'?'கடைகள் ஏற்றப்படுகின்றன…':'Loading sellers…'}</p></div>`;
    target.classList.remove('hidden');
    const response=await apiRequest(`/discovery/featured-sellers?district=${encodeURIComponent(district)}&limit=6`,{}, {silent:true});
    if(Number(target.dataset.requestId)!==requestId)return;
    target.dataset.loading='false';
    target.dataset.loaded=String(Boolean(response));
    const items=response?.items||[];
    if(!items.length){target.classList.add('hidden');return;}
    target.innerHTML=`<div class="section-heading"><div><div class="eyebrow plain">${currentLanguage==='ta'?'கடந்த 30 நாள் ஈடுபாட்டின் அடிப்படையில்':'RANKED BY RECENT ACTIVITY'}</div><h2>${currentLanguage==='ta'?'பிரபலமான உள்ளூர் கடைகள்':'Featured local sellers'}</h2></div></div><p class="faint">${currentLanguage==='ta'?'புதிய பொருட்கள் மற்றும் விருப்பங்களின் அடிப்படையில்; கட்டண விளம்பரம் அல்ல.':'Ranked by recent product publishing and likes, not paid placement.'}</p><div class="featured-seller-grid">${items.map((seller)=>`<article class="featured-seller-card"><button class="featured-seller-link" data-action="seller-profile" data-id="${escapeHtml(seller.slug)}">${avatar(seller.display_name,'sage',seller.avatar_url)}<span><b>${escapeHtml(seller.display_name)}</b><small>${escapeHtml(districtLabel(seller.district||'Tamil Nadu'))} · ${Number(seller.product_count)} ${currentLanguage==='ta'?'பொருட்கள்':'products'}</small></span><span class="featured-seller-arrow" aria-hidden="true">↗</span></button><small class="featured-seller-score">${text('sellerScore')} ${Number(seller.seller_score||0)}</small></article>`).join('')}</div>`;
  }
  async function renderDiscoverSellers(force=false) {
    const target=$('#discoverSellerList');
    const section=$('#featuredSellersHome');
    if(!target||!section)return;
    const district=state.homeSellerScope==='district'&&districts.includes(state.district)?state.district:'all';
    const key=`${district}:${state.following.join(',')}:${state.user?.sellerId||''}`;
    if(!force&&target.dataset.key===key&&(target.dataset.loading==='true'||target.dataset.loaded==='true'))return;
    target.dataset.key=key;
    const requestId=Number(target.dataset.requestId||0)+1;
    target.dataset.requestId=String(requestId);
    target.dataset.loading='true';
    target.dataset.loaded='false';
    $('#discoverSellerScopeNote').textContent=district==='all'
      ?text('discoverScopeStateNote')
      :text('discoverScopeDistrictNote').replace('{district}',districtLabel(district));
    $('#discoverDistrictScope').setAttribute('aria-pressed',String(district!=='all'));
    $('#discoverStateScope').setAttribute('aria-pressed',String(district==='all'));
    if(!API_BASE_URL){section.classList.add('hidden');return;}
    section.classList.remove('hidden');
    target.innerHTML=`<p class="faint">${currentLanguage==='ta'?'கடைகள் ஏற்றப்படுகின்றன…':'Loading shops…'}</p>`;
    const result=await apiRequest(`/discovery/featured-sellers?district=${encodeURIComponent(district)}&limit=6`,{}, {silent:true});
    if(Number(target.dataset.requestId)!==requestId)return;
    target.dataset.loading='false';
    target.dataset.loaded=String(Boolean(result));
    if(!result){target.innerHTML=`<p class="faint">${text('exploreSellersUnavailable')}</p>`;return;}
    const items=result.items||[];
    if(!items.length){target.innerHTML=`<p class="discover-empty-note">${currentLanguage==='ta'?'இந்தப் பகுதியில் செயலில் உள்ள கடைகள் இன்னும் இல்லை.':'No active shops with published products in this area yet.'}</p>`;return;}
    target.innerHTML=`<div class="featured-seller-grid">${items.map((seller)=>{
      const following=state.following.includes(seller.id);
      const ownShop=state.user?.sellerId===seller.id;
      return `<article class="featured-seller-card"><button class="featured-seller-link" data-action="seller-profile" data-id="${escapeHtml(seller.slug)}">${avatar(seller.display_name,'sage',seller.avatar_url)}<span><b>${escapeHtml(seller.display_name)}</b><small>${escapeHtml(districtLabel(seller.district||'Tamil Nadu'))} · ${Number(seller.product_count)} ${currentLanguage==='ta'?'பொருட்கள்':'products'}</small></span><span class="featured-seller-arrow" aria-hidden="true">↗</span></button><button class="seller-followers-link" data-action="seller-followers" data-id="${escapeHtml(seller.slug)}">${Number(seller.follower_count)} ${text('followers')}</button>${ownShop?'':`<button class="follow-button ${following?'following':''}" data-action="follow" data-id="${escapeHtml(seller.id)}" aria-pressed="${following}">${following?text('followingSellerAction'):`${text('followSellerAction')} +`}</button>`}</article>`;
    }).join('')}</div>`;
  }
  async function renderDiscoverFollowing(force=false) {
    const section=$('#discoverFollowingSection');
    const productTarget=$('#discoverFollowedProducts');
    const updateTarget=$('#discoverFollowedUpdates');
    if(!section||!productTarget||!updateTarget)return;
    if(!state.user){section.classList.add('hidden');return;}
    section.classList.remove('hidden');
    const followingKey=state.following.slice().sort().join(',');
    const key=`${state.user.id}:${followingKey}:${state.products.length}`;
    if(!force&&section.dataset.key===key&&(section.dataset.loading==='true'||section.dataset.loaded==='true'))return;
    section.dataset.key=key;
    const requestId=Number(section.dataset.requestId||0)+1;
    section.dataset.requestId=String(requestId);
    section.dataset.loading='true';
    section.dataset.loaded='false';
    const empty=$('#discoverFollowingEmpty');
    if(!state.following.length){
      empty?.classList.remove('hidden');
      $('.discover-followed-product-section',section)?.classList.add('hidden');
      $('.discover-followed-update-section',section)?.classList.add('hidden');
      section.dataset.loading='false';
      section.dataset.loaded='true';
      return;
    }
    empty?.classList.add('hidden');
    $('.discover-followed-product-section',section)?.classList.remove('hidden');
    const followedProducts=state.products.filter((product)=>state.following.includes(product.sellerId))
      .sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||''))).slice(0,4);
    productTarget.innerHTML=followedProducts.length?followedProducts.map(productCard).join():`<p class="faint">${text('discoverFollowedEmpty')}</p>`;
    const updateSection=$('.discover-followed-update-section',section);
    if(!COMMUNITY_FEATURES_ENABLED||!API_BASE_URL){updateSection?.classList.add('hidden');section.dataset.loading='false';section.dataset.loaded='true';return;}
    updateSection?.classList.remove('hidden');
    updateTarget.innerHTML=`<p class="faint">${currentLanguage==='ta'?'புதிய பதிவுகள் ஏற்றப்படுகின்றன…':'Loading seller updates…'}</p>`;
    const result=await apiRequest('/community/feed?following=true&product_only=true&sort=latest&limit=8',{}, {silent:true});
    if(Number(section.dataset.requestId)!==requestId)return;
    section.dataset.loading='false';
    section.dataset.loaded=String(Boolean(result));
    if(!result){updateTarget.innerHTML=`<p class="faint">${currentLanguage==='ta'?'விற்பனையாளர் பதிவுகளை ஏற்ற முடியவில்லை.':'Seller updates could not be loaded.'} <button class="text-link" data-action="refresh-discover-following">${text('retry')}</button></p>`;return;}
    const posts=result.items||[];
    updateTarget.innerHTML=posts.length?posts.map(communityPostMarkup).join():`<p class="faint">${text('discoverFollowedEmpty')}</p>`;
  }
  async function loadExploreSellers(target, requestId) {
    if(!target||Number(target.dataset.requestId)!==requestId)return;
    if(!API_BASE_URL){
      target.innerHTML=`<p class="faint">${text('exploreSellersUnavailable')}</p>`;
      return;
    }
    const hasShopFilters=Boolean(state.exploreQuery.trim())||state.exploreDistrict!=='all'||state.exploreCategory!=='All';
    const params=new URLSearchParams({district:state.exploreDistrict||'all',q:state.exploreQuery.trim()});
    let response;
    if(hasShopFilters){
      params.set('category',state.exploreCategory==='All'?'':state.exploreCategory);
      params.set('limit','12');
      response=await apiRequest(`/discovery/sellers?${params}`,{}, {silent:true});
    }else{
      response=await apiRequest('/discovery/featured-sellers?district=all&limit=4&sort=random',{}, {silent:true});
    }
    if(Number(target.dataset.requestId)!==requestId)return;
    if(!response){
      target.innerHTML=`<div class="explore-sellers-message"><p>${text('exploreSellersUnavailable')}</p><button class="text-button" data-action="retry-explore-sellers">${text('retry')}</button></div>`;
      return;
    }
    const sellers=response.items||[];
    target.innerHTML=sellers.length?`<div class="explore-seller-grid">${sellers.map((seller)=>{
      const following=state.following.includes(seller.id)||seller.viewer_follows;
      const ownShop=state.user?.sellerId===seller.id;
      const description=seller.description||seller.bio||'';
      return `<article class="explore-seller-card"><div class="explore-seller-main"><button class="explore-seller-profile" data-action="seller-profile" data-id="${escapeHtml(seller.slug)}" aria-label="${escapeHtml(text('exploreViewShop'))}: ${escapeHtml(seller.display_name)}">${avatar(seller.display_name,'sage',seller.avatar_url)}<span><b>${escapeHtml(seller.display_name)}</b><small>${escapeHtml(districtLabel(seller.district||'Tamil Nadu'))}</small></span><span class="featured-seller-arrow" aria-hidden="true">↗</span></button>${description?`<p>${escapeHtml(description)}</p>`:''}<div class="explore-seller-meta"><span>${Number(seller.product_count)} ${text('exploreProductsCount')}</span><button class="seller-followers-link" data-action="seller-followers" data-id="${escapeHtml(seller.slug)}">${Number(seller.follower_count)} ${text('followers')}</button></div></div><div class="explore-seller-actions">${ownShop?'':`<button class="follow-button ${following?'following':''}" data-action="follow" data-id="${escapeHtml(seller.id)}" aria-pressed="${following}">${following?text('followingSellerAction'):`${text('followSellerAction')} +`}</button>`}<button class="text-button" data-action="seller-profile" data-id="${escapeHtml(seller.slug)}">${text('exploreViewShop')}</button></div></article>`;
    }).join('')}</div>`:`<p class="explore-sellers-message">${text('exploreSellersEmpty')}</p>`;
  }
  function scheduleExploreSellers() {
    const target=$('#exploreShopResults');
    if(!target)return;
    const requestId=Number(target.dataset.requestId||0)+1;
    target.dataset.requestId=String(requestId);
    target.innerHTML=`<p class="explore-sellers-message">${text('exploreSellersLoading')}</p>`;
    if(exploreSellerSearchTimer)clearTimeout(exploreSellerSearchTimer);
    exploreSellerSearchTimer=setTimeout(()=>void loadExploreSellers(target,requestId),200);
  }
  function renderExploreReels() {
    const target=$('#exploreReels');
    const section=$('#exploreReelsSection');
    if(!target||!section)return;
    if(!COMMUNITY_FEATURES_ENABLED||!API_BASE_URL){section.classList.add('hidden');return;}
    section.classList.remove('hidden');
    const key=state.exploreDistrict||'all';
    if(exploreReelsCache.key===key){
      const query=state.exploreQuery.trim().toLocaleLowerCase();
      const items=exploreReelsCache.items.filter((post)=>!query||`${post.body||''} ${post.author_name||''} ${post.author_username||''}`.toLocaleLowerCase().includes(query));
      target.innerHTML=items.length?items.map(communityPostMarkup).join(''):`<p class="faint">${text('exploreReelsEmpty')}</p>`;
      return;
    }
    if(target.dataset.loading==='true')return;
    target.dataset.loading='true';
    target.innerHTML=`<p class="faint">${text('exploreReelsLoading')}</p>`;
    void apiRequest(`/community/feed?district=${encodeURIComponent(key)}&product_only=true&sort=featured&limit=50`,{}, {silent:true}).then((result)=>{
      target.dataset.loading='false';
      if(!result){target.innerHTML=`<p class="faint">${text('exploreReelsUnavailable')}</p>`;return;}
      const items=(result.items||[]).filter((post)=>post.attachment_video_url).slice(0,8);
      exploreReelsCache={key,items};
      renderExploreReels();
    });
  }
  function renderExploreResults() {
    const results=$('#exploreResults');
    const extendedResults=$('#extendedDeliveryResults');
    if(!results||!extendedResults)return;
    const products=state.products.filter((product)=>exploreMatches(product)
      &&(state.exploreDistrict==='all'||product.sellerDistrict===state.exploreDistrict));
    const extended=state.products.filter((product)=>product.deliveryOver30&&exploreMatches(product));
    const hasShopFilters=Boolean(state.exploreQuery.trim())||state.exploreDistrict!=='all'||state.exploreCategory!=='All';
    const shopHeading=$('#featuredSellersExplore h2');
    if(shopHeading)shopHeading.textContent=hasShopFilters?text('matchingShops'):text('discoverShopsTitle');
    const productHeading=$('#exploreProductsHeading');
    if(productHeading)productHeading.textContent=state.exploreDistrict==='all'?text('explorePopularProducts'):districtLabel(state.exploreDistrict);
    const productsView=$('#exploreProductsView');
    const shopsView=$('#featuredSellersExplore');
    productsView?.classList.toggle('hidden',state.exploreMode!=='products');
    shopsView?.classList.toggle('hidden',state.exploreMode!=='shops');
    $('#exploreProductsTab')?.setAttribute('aria-pressed',String(state.exploreMode==='products'));
    $('#exploreShopsTab')?.setAttribute('aria-pressed',String(state.exploreMode==='shops'));
    const sortByReach=(a,b)=>Number(b.likeCount||0)-Number(a.likeCount||0)
      ||Number(b.followerCount||0)-Number(a.followerCount||0)
      ||String(b.createdAt||'').localeCompare(String(a.createdAt||''));
    results.innerHTML=products.length
      ?products.sort(sortByReach).map(productCard).join('')
      :`<div class="empty-state"><span>⌕</span><h2>${text('exploreNoResults')}</h2></div>`;
    $('#extendedDeliverySection')?.classList.toggle('hidden',!extended.length);
    extendedResults.innerHTML=extended.sort(sortByReach).map(productCard).join('');
    if(state.exploreMode==='shops')scheduleExploreSellers();
    else renderExploreReels();
  }
  function renderExplore() {
    const section=$('#view-explore');
    if(!section)return;
    const categoryOptions=[{code:'All',name:text('everything')},...categories].map((category)=>{
      const label=category.code==='All'?category.name:categoryLabel(category);
      return `<option value="${escapeHtml(category.code)}" ${state.exploreCategory===category.code?'selected':''}>${escapeHtml(label)}</option>`;
    }).join('');
    const districtOptions=districts.map((district)=>`<option value="${escapeHtml(district)}" ${state.exploreDistrict===district?'selected':''}>${escapeHtml(districtLabel(district))}</option>`).join('');
    section.innerHTML=`<div class="explore-head"><div class="eyebrow plain">PRODUCT STORE · TAMIL NADU</div><h1>${text('exploreHeadline')}</h1><p>${text('exploreDescription')}</p></div><div class="explore-controls"><label class="explore-search"><span aria-hidden="true">⌕</span><input id="exploreSearch" type="search" value="${escapeHtml(state.exploreQuery)}" placeholder="${text('exploreSearchPlaceholder')}" autocomplete="off"></label><label><span>${text('exploreDistrict')}</span><select id="exploreDistrict"><option value="all" ${state.exploreDistrict==='all'?'selected':''}>${text('exploreAllDistricts')}</option>${districtOptions}</select></label><label><span>${text('everything')}</span><select id="exploreCategory">${categoryOptions}</select></label></div><div class="explore-mode-switch" role="group" aria-label="${text('exploreSearchMode')}"><button id="exploreProductsTab" type="button" data-action="explore-mode" data-mode="products" aria-pressed="${state.exploreMode==='products'}">${text('exploreProductsAndVideos')}</button><button id="exploreShopsTab" type="button" data-action="explore-mode" data-mode="shops" aria-pressed="${state.exploreMode==='shops'}">${text('exploreSearchShops')}</button></div><section class="explore-results-section" id="exploreProductsView"><div class="section-heading"><div><div class="eyebrow plain">${text('exploreProductsHeading')}</div><h2 id="exploreProductsHeading">${state.exploreDistrict==='all'?text('marketplaceHeading'):escapeHtml(districtLabel(state.exploreDistrict))}</h2></div></div><div class="product-grid" id="exploreResults"></div><section class="explore-reels-section" id="exploreReelsSection"><div class="section-heading"><div><div class="eyebrow plain">${text('exploreReelsKicker')}</div><h2>${text('exploreReelsTitle')}</h2></div></div><div class="idea-feed" id="exploreReels"></div></section><section class="extended-delivery-section" id="extendedDeliverySection"><div class="section-heading"><div><div class="eyebrow plain">${text('extendedDeliveryTitle')}</div><p>${text('extendedDeliveryNote')}</p></div></div><div class="product-grid" id="extendedDeliveryResults"></div></section></section><section class="featured-sellers-section" id="featuredSellersExplore"><div class="section-heading"><div><div class="eyebrow plain">${state.exploreQuery||state.exploreDistrict!=='all'||state.exploreCategory!=='All'?text('exploreSellersKicker'):text('discoverShopsKicker')}</div><h2>${state.exploreQuery||state.exploreDistrict!=='all'||state.exploreCategory!=='All'?text('matchingShops'):text('discoverShopsTitle')}</h2><p class="faint">${text('exploreShopSearchHint')}</p></div></div><div id="exploreShopResults"></div></section>`;
    const toolbarSearch=$('#searchInput');
    if(toolbarSearch)toolbarSearch.value=state.exploreQuery;
    renderExploreResults();
  }
  function renderCategories() {
    const row=$('#categoryRow');
    const available=categories.filter((category)=>PREVIEW_MODE||state.products.some((product)=>product.categoryCode===category.code));
    row.classList.toggle('hidden',!available.length||(!PREVIEW_MODE&&!state.products.length));
    $('#categoryFilters').innerHTML=[{code:'All',name:text('everything')},...available].map((category)=>`<button class="category ${state.selectedCategory===category.code?'active':''}" data-action="category" data-category="${escapeHtml(category.code)}"><span class="cat-symbol">${category.code==='All'?'✳':categoryIcons[category.code]||'✳'}</span><span>${escapeHtml(category.code==='All'?category.name:categoryLabel(category))}</span></button>`).join('');
  }
  function productCard(product) {
    const maker = getMaker(product.sellerId);
    const localizedCategory=productCategoryLabel(product);
    const delivery=product.deliveryOver30?text('delivery30Plus'):product.deliveryRadiusKm?text('deliveryKm').replace('{km}',product.deliveryRadiusKm):text('deliveryZero');
    const canSave=!state.user||['buyer','shopper'].includes(state.user.role);
    const media = product.mediaType === 'video' ? `<video src="${escapeHtml(product.image)}" muted playsinline preload="metadata" aria-label="Video preview of ${escapeHtml(product.name)}"></video><span class="video-indicator">▶</span>` : `<img src="${escapeHtml(product.image || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80')}" alt="${escapeHtml(product.name)}" loading="lazy">`;
    return `<article class="product-card" data-product="${escapeHtml(product.id)}"><div class="product-photo" data-action="product" data-id="${escapeHtml(product.id)}">${media}<span class="product-tag">${escapeHtml(product.tag || localizedCategory || 'Made nearby')}${PREVIEW_MODE?' · PREVIEW':''}</span>${(PREVIEW_MODE||API_BASE_URL)&&canSave?`<button class="save-button ${state.saved.includes(product.id)?'saved':''}" data-action="save" data-id="${escapeHtml(product.id)}" aria-label="Save ${escapeHtml(product.name)}">${state.saved.includes(product.id)?'♥':'♡'}</button>`:''}</div><div class="product-meta">${avatar(maker.name,maker.color,maker.avatarUrl)}<button class="text-link" data-action="seller-profile" data-id="${escapeHtml(product.sellerSlug||'')}" ${product.sellerSlug?'':'disabled'}>${escapeHtml(maker.name)}</button></div><h3 class="product-title">${escapeHtml(product.name)}</h3><p class="product-sub">${escapeHtml(localizedCategory||'Made in Tamil Nadu')}${product.sellerDistrict?` · ${escapeHtml(districtLabel(product.sellerDistrict))}`:''}${PREVIEW_MODE?` · ★ ${escapeHtml(product.rating || 'New')}`:''}</p><div class="product-foot"><span class="price">${money(product.price)}${PREVIEW_MODE&&product.oldPrice?` <del>${money(product.oldPrice)}</del>`:''}</span><span class="unit">${escapeHtml(product.unit || '1 piece')}</span></div><small class="product-delivery ${product.deliveryOver30?'extended-delivery-badge':''}">${escapeHtml(delivery)}</small><button type="button" class="product-details-cta" data-action="product" data-id="${escapeHtml(product.id)}">View details <span aria-hidden="true">↗</span></button>${COMMUNITY_FEATURES_ENABLED&&API_BASE_URL?`<button class="product-like ${product.liked?'liked':''}" data-action="product-like" data-id="${escapeHtml(product.id)}" aria-label="Like ${escapeHtml(product.name)}"><span aria-hidden="true">${product.liked?'♥':'♡'}</span> ${product.likeCount||0}</button>`:''}</article>`;
  }
  function renderHomeGrid() {
    const districtProducts=state.homeProductScope==='district'&&districts.includes(state.district);
    const products = filteredProducts().filter((product)=>!districtProducts||String(product.sellerDistrict||'').toLocaleLowerCase()===state.district.toLocaleLowerCase()).sort((a,b)=>{
      const followed=Number(state.following.includes(b.sellerId))-Number(state.following.includes(a.sellerId));
      if(followed)return followed;
      const nearby=Number(b.sellerDistrict===state.district)-Number(a.sellerDistrict===state.district);
      if(nearby)return nearby;
      return (b.likeCount||0)-(a.likeCount||0);
    });
    const districtName=districtLabel(state.district);
    const productsHeading=$('#homeProductsHeading');
    if(productsHeading)productsHeading.textContent=districtProducts?text('homeProductsInDistrict').replace('{district}',districtName):text('homeProductsAcrossState');
    const productScopeNote=$('#homeProductsScopeNote');
    if(productScopeNote)productScopeNote.textContent=districtProducts?text('homeProductsDistrictNote').replace('{district}',districtName):text('homeProductsStateNote');
    const districtScopeButton=$('#homeProductsDistrictScope');
    const stateScopeButton=$('#homeProductsStateScope');
    if(districtScopeButton){districtScopeButton.textContent=text('homeProductsDistrictScope').replace('{district}',districtName);districtScopeButton.setAttribute('aria-pressed',String(districtProducts));}
    if(stateScopeButton)stateScopeButton.setAttribute('aria-pressed',String(!districtProducts));
    $('#productGrid').innerHTML = products.length ? products.map(productCard).join() : `<div class="empty-state product-empty"><span>${state.search||state.selectedCategory!=='All'?'⌕':'✳'}</span><h2>${state.search||state.selectedCategory!=='All'?'No matching products yet.':districtProducts?text('homeProductsDistrictEmpty').replace('{district}',districtName):PREVIEW_MODE?'No local finds just yet.':'No published products yet.'}</h2><p>${state.search||state.selectedCategory!=='All'?'Try a different search or category.':districtProducts?text('homeProductsDistrictNote').replace('{district}',districtName):PREVIEW_MODE?'Try another search or category. The good stuff is still out there.':'New products will appear here as approved sellers publish them. Use the shop suggestions above to discover active local makers.'}</p>${state.search||state.selectedCategory!=='All'?'<button class="button-dark" data-action="clear-filters">Clear filters <span>↗</span></button>':districtProducts?`<button class="button-dark" data-action="home-product-scope" data-scope="all">${text('homeProductsBrowseState')} <span>↗</span></button>`:''}</div>`;
    const hasCatalog=PREVIEW_MODE||state.products.length>0;
    document.body.classList.toggle('catalog-empty',!hasCatalog);
    $('#viewAll').classList.remove('hidden');
    renderCategories();
    void renderDiscoverSellers();
    void renderDiscoverFollowing();
    applyLanguage();
  }
  function renderMakers() {
    const makers=makerList().slice(0,4);
    $('#makerList').innerHTML = makers.length?makers.map((maker) => `<div class="maker-row">${avatar(maker.name,maker.color,maker.avatarUrl)}<div class="maker-info"><b>${escapeHtml(maker.name)}</b><small>${escapeHtml(maker.place)} · ${escapeHtml(maker.type)}</small></div>${PREVIEW_MODE||API_BASE_URL?`<button class="follow-button ${state.following.includes(maker.id)?'following':''}" data-action="follow" data-id="${escapeHtml(maker.id)}">${state.following.includes(maker.id)?'Followed':'Follow +'}</button>`:''}</div>`).join(''):'<p class="faint">No local makers are listed yet.</p>';
  }
  function plansMarkup() {
    return `<div class="eyebrow plain">SELLER PLAN · FREE AT LAUNCH</div><h2 id="modalTitle">Start selling locally.</h2><p>The free plan includes a local storefront and product listings. Paid marketing packages are being prepared and will be published with clear pricing before they become available. For ProductStore TN 1.0.0, buyers pay sellers in cash when the order arrives. UPI and online payments are not available.</p><div class="plan-grid">${plans.map((plan) => `<article class="plan-card"><span class="plan-icon">${plan.icon}</span><span class="plan-label">${plan.label}</span><h3>${plan.name}</h3><span class="plan-range">${plan.range}</span><strong>${plan.fee}</strong><p>${plan.detail}</p><div class="plan-cut">${plan.cut}</div><button data-action="choose-plan" data-id="${plan.id}">${state.user?.role==='seller'?'Your current plan':'Apply to sell'} ↗</button></article>`).join('')}<article class="plan-card"><span class="plan-icon">✳</span><span class="plan-label">COMING SOON</span><h3>Marketing packages</h3><span class="plan-range">More ways to reach local shoppers</span><strong>Pricing to be announced</strong><p>Promotional tools and seller spotlights are being planned. No paid promotion is active yet.</p><div class="plan-cut">No charge until a package is published and selected.</div><button type="button" disabled>Coming soon</button></article></div>`;
  }
  function openDistrictPicker() {
    if(!districts.length){toast('Districts are still loading. Please try again.');return;}
    showModal(`<div class="modal-kicker">SHOPPING IN TAMIL NADU</div><h2 id="modalTitle">Choose your district.</h2><p>Choose an area with active shops and products. Counts show approved shops with available listings.</p><label class="district-search"><span>⌕</span><input id="districtSearch" type="search" placeholder="Search districts" autocomplete="off"></label><div class="district-grid" id="districtGrid">${districts.map((district)=>{
      const countLabel=districtSellerCountLabel(district);
      return `<button type="button" class="district-option ${state.district===district?'selected':''}" data-search="${escapeHtml(`${district} ${districtLabel(district)}`.toLowerCase())}" data-action="select-district" data-id="${escapeHtml(district)}"><span class="district-radio">${state.district===district?'✓':''}</span><span class="district-name">${escapeHtml(districtLabel(district))}</span>${countLabel?`<small class="district-seller-count">${escapeHtml(countLabel)}</small>`:''}</button>`;
    }).join('')}</div><p class="district-count" id="districtCount"></p>`,'district-modal');
    $('#districtSearch').addEventListener('input',(event)=>{
      const query=event.target.value.trim().toLowerCase();
      $$('.district-option').forEach((option)=>option.classList.toggle('hidden',!option.dataset.search.includes(query)));
      updateDistrictCount();
    });
    $('#districtSearch').focus();
  }
  function updateDistrictCount() {
    const count=$$('.district-option').filter((option)=>!option.classList.contains('hidden')).length;
    const query=$('#districtSearch')?.value.trim();
    const label=currentLanguage==='ta'
      ?`${query?'பொருந்தும் ':'தமிழ்நாட்டில் '}${count} மாவட்டம்${count===1?'':'கள்'}`
      :query?`${count} matching district${count===1?'':'s'}`:`${count} districts in Tamil Nadu`;
    const output=$('#districtCount');
    if(output)output.textContent=label;
  }
  function refreshDistrictLabels() {
    $$('.district-option').forEach((option)=>{
      const label=option.querySelector('.district-name');
      if(label)label.textContent=districtLabel(option.dataset.id);
      const count=option.querySelector('.district-seller-count');
      if(count)count.textContent=districtSellerCountLabel(option.dataset.id);
    });
    $$('select[name="district"],#communityDistrict,#phoneSignupDistrict,#googleProfileDistrict').forEach((select)=>{
      [...select.options].forEach((option)=>{
        if(option.value&&districts.includes(option.value))option.textContent=districtLabel(option.value);
      });
    });
    if($('#locationName'))syncLocation();
    updateDistrictCount();
  }
  function districtSellerCountLabel(district) {
    const count=Number(districtRecords.find((record)=>record.name_en===district)?.seller_count);
    return Number.isSafeInteger(count)&&count>=0
      ?text(count===1?'districtShopCountOne':'districtShopCountMany').replace('{count}',count.toLocaleString(currentLanguage==='ta'?'ta-IN':'en-IN'))
      :'';
  }
  async function updateDistrict(district) {
    if(!districts.includes(district))return;
    if(API_BASE_URL&&state.user){
      const result=await apiRequest('/users/me',{method:'PATCH',body:JSON.stringify({location:district})});
      if(!result)return;
      state.user=adaptApiUser(result.user||result);
    }
    state.district=district;
    state.homeProductScope='district';
    if(state.user)state.user.location=district;
    saveShoppingDistrict(district);
    persist();syncLocation();closeModal();renderHomeGrid();toast(`${currentLanguage==='ta'?'கடை பார்க்கும் இடம் அமைக்கப்பட்டது:':'Shopping location set to'} ${districtLabel(district)}.`);
    void renderDiscoverSellers(true);
  }
  function sellerApplicationFormMarkup(user) {
    const application=state.sellerApplication||{};
    const selectedCategories=new Set(application.product_categories||[]);
    const categoryOptions=categories.map((category)=>`<label class="seller-category-option"><input type="checkbox" name="product_categories" value="${escapeHtml(category.code)}" ${selectedCategories.has(category.code)?'checked':''}> ${escapeHtml(categoryLabel(category))}</label>`).join('');
    const districtOptions=districts.map((district)=>`<option value="${escapeHtml(district)}" ${application.district===district||(!application.district&&user.location===district)?'selected':''}>${escapeHtml(districtLabel(district))}</option>`).join('');
    if(application.status==='submitted'){
      const categoryNames=(application.product_categories||[]).map((code)=>{const category=categories.find((item)=>item.code===code);return category?categoryLabel(category):code;}).join(', ');
      const delivery=application.delivery_over_30?'30+ km':`${Number(application.delivery_radius_km||0)} km`;
      return `<section class="dashboard-section"><div class="dashboard-section-head"><h3>Seller application</h3><span>Submitted · awaiting admin review</span></div><p>Your application is complete. Product listings and shop photo/video uploads unlock after approval.</p><div class="seller-application-summary"><p><b>Shop:</b> ${escapeHtml(user.storeName||'')}</p><p><b>Business type:</b> ${escapeHtml(application.seller_type||'')}</p><p><b>Contact:</b> ${escapeHtml(application.contact_phone||'')}</p><p><b>Address:</b> ${escapeHtml(application.business_address||'')} · ${escapeHtml(districtLabel(application.district||''))}</p><p><b>Categories:</b> ${escapeHtml(categoryNames)}</p><p><b>Delivery area:</b> ${escapeHtml(delivery)}</p><p><b>About:</b> ${escapeHtml(application.business_description||'')}</p></div></section>`;
    }
    const rejected=application.status==='rejected';
    return `<section class="dashboard-section"><div class="dashboard-section-head"><h3>Seller application</h3><span>${rejected?'Needs changes':'Complete to request review'}</span></div><p>${rejected?`Your application was not approved. ${escapeHtml(application.review_note||'Please update the details below and resubmit for review.')}`:'Complete your shop details to request admin approval. You can publish products and shop photos or videos after approval.'} We do not collect PAN, GSTIN, bank details, or identity documents in this application.</p><form class="modal-form" id="sellerApplicationForm"><div class="field"><label>Business / shop name</label><input name="business_name" value="${escapeHtml(user.storeName||'')}" required minlength="2" maxlength="160"></div><div class="field"><label>Business type</label><select name="seller_type" required><option value="">Choose one</option><option value="individual" ${application.seller_type==='individual'?'selected':''}>Individual</option><option value="proprietorship" ${application.seller_type==='proprietorship'?'selected':''}>Sole proprietorship</option><option value="partnership" ${application.seller_type==='partnership'?'selected':''}>Partnership</option><option value="company" ${application.seller_type==='company'?'selected':''}>Company</option></select></div><div class="field"><label>Contact phone</label><input name="contact_phone" type="tel" autocomplete="tel" pattern="(\\+?91)?[6-9][0-9]{9}" placeholder="9876543210" value="${escapeHtml(application.contact_phone||user.phone||'')}" required></div><div class="field"><label>Business address</label><textarea name="business_address" minlength="8" maxlength="500" required>${escapeHtml(application.business_address||'')}</textarea></div><div class="field"><label>District</label><select name="district" required><option value="">Choose district</option>${districtOptions}</select></div>${deliverySettingsMarkup(application)}<fieldset class="field"><legend>What do you sell? Select all that apply.</legend><div class="seller-category-list">${categoryOptions}</div></fieldset><div class="field"><label>About your business and products</label><textarea name="business_description" maxlength="2000" required>${escapeHtml(application.business_description||'')}</textarea></div><label class="seller-policy-check"><input type="checkbox" name="policy_accepted" required><span>I confirm these details are accurate and agree that MakeLifeEasy may review this seller application and listing information.</span></label><button class="button-dark form-button" type="submit">${rejected?'Resubmit for admin review':'Submit for admin review'} <span>↗</span></button></form></section>`;
  }
  function sellerApplicationMarkup(user) {
    const application=state.sellerApplication||{};
    if(application.status==='submitted')return sellerApplicationFormMarkup(user);
    const rejected=application.status==='rejected';
    return `<section class="dashboard-section"><div class="dashboard-section-head"><h3>Seller application</h3><span>${rejected?'Needs changes':'Complete to request review'}</span></div><p>${rejected?`Your application was not approved. ${escapeHtml(application.review_note||'Update the requested details and submit again for review.')}`:'Add your shop details and delivery information for admin review.'}</p><button class="button-dark" data-action="seller-application">${rejected?'Update and resubmit application':'Complete seller application'} <span>↗</span></button></section>`;
  }
  function sellerPublishingSteps(user) {
    const approved=user.sellerStatus==='active';
    const rejected=state.sellerApplication?.status==='rejected';
    return `<div class="seller-publish-guide"><h4>${text('How to publish products')}</h4><ol><li><b>${text('Step 1 · Complete your seller application')}</b><span>${text('Add your shop, contact, address, categories, delivery area, and other required details.')}</span></li><li><b>${text('Step 2 · Wait for admin approval')}</b><span>${approved?text('Approved · your seller tools are unlocked.'):rejected?text('Update the requested details and resubmit. Admin approval is required before publishing.'):text('Your application is under review. You cannot publish products or videos until it is approved.')}</span></li><li><b>${text('Step 3 · Add and publish a product')}</b><span>${approved?text('Under Your published products, choose + Add a product. Add the product details, photos or video, then publish it to your shop.'):text('After approval, open Your published products on this profile and choose + Add a product to add details and photos or video.')}</span></li></ol></div>`;
  }
  function shopperSellerConversionSteps() {
    return `<div class="seller-publish-guide shopper-conversion-guide"><h4>${text('How to switch from shopper to seller')}</h4><ol><li><b>${text('Step 1 · Choose Become a seller')}</b><span>${text('Your existing shopper account is upgraded; you do not need a second account.')}</span></li><li><b>${text('Step 2 · Add your shop details')}</b><span>${text('Enter your shop name and district, then continue to the seller application.')}</span></li><li><b>${text('Step 3 · Complete and submit the application')}</b><span>${text('Provide your business type, contact, address, categories, delivery area, and description.')}</span></li><li><b>${text('Step 4 · Wait for admin approval')}</b><span>${text('Seller tools unlock after approval. You can then add products, photos, and videos.')}</span></li></ol></div>`;
  }
  function deliverySettingsMarkup(application={}) {
    const radius=Math.max(0,Math.min(30,Number(application.delivery_radius_km||0)));
    const over30=Boolean(application.delivery_over_30);
    return `<div class="field delivery-settings"><label>${text('deliveryLimit')}</label><p class="faint">${text('deliverySliderHelp')}</p><div class="delivery-controls"><input type="range" name="delivery_radius_km" min="0" max="30" step="1" value="${radius}" aria-label="${text('deliveryLimit')}"><output>${over30?text('delivery30Plus'):radius?text('deliveryKm').replace('{km}',radius):text('deliveryZero')}</output><label class="seller-policy-check"><input type="checkbox" name="delivery_over_30" ${over30?'checked':''}><span>${text('deliveryOver30')}</span></label></div></div>`;
  }
  function updateDeliveryOutput(form) {
    if(!form)return;
    const slider=form.querySelector('[name="delivery_radius_km"]');
    const checkbox=form.querySelector('[name="delivery_over_30"]');
    const output=form.querySelector('output');
    if(!slider||!checkbox||!output)return;
    const radius=Number(slider.value);
    output.textContent=checkbox.checked?text('delivery30Plus'):radius?text('deliveryKm').replace('{km}',radius):text('deliveryZero');
  }
  function sellerContactSettingsMarkup(user) {
    return `${sellerDashboardOverviewMarkup(user)}<section class="dashboard-section seller-contact-settings"><h3>${text('sellerContactSettings')}</h3><p class="faint">${text('sellerContactDescription')}</p><form class="seller-contact-form" id="sellerContactForm"><label class="seller-policy-check"><input type="checkbox" name="contact_enabled" ${user.contactEnabled?'checked':''}><span>${text('allowShopperMessages')}</span></label><button class="button-dark form-button" type="submit">${text('saveContactPreference')} <span>↗</span></button></form></section>`;
  }
  function memberProfilePage(user) {
    const isSeller=user.role==='seller';
    const roleLabel=isSeller?text('profileRoleSeller'):text('profileRoleShopper');
    const scoreLabel=isSeller?'sellerScore':'innovatorScore';
    const score=isSeller?Number(user.sellerScore||0):Number(user.innovateScore||0);
    return `<div class="profile-header">${profileAvatar(user,'Y',user.avatarUrl)}<div><h1>${escapeHtml(user.name)}</h1><span class="member-role-tag ${isSeller?'seller-member-tag':'shopper-member-tag'}">${roleLabel}</span><p>${escapeHtml(roleLabel)} · ${escapeHtml(user.location||'Tamil Nadu')} · ${scoreLabel==='sellerScore'?text('sellerScore'):text('innovatorScore')} ${score} ${user.email?`· ${escapeHtml(user.email)}`:''}</p><small class="score-context">${text(isSeller?'sellerScoreContext':'innovateScoreContext')}</small></div><button class="button-dark" data-action="edit-profile">Edit profile <span>↗</span></button></div><section class="dashboard-section"><div class="dashboard-section-head"><h3>Your account</h3></div><div class="profile-actions"><button class="text-link" data-action="view-orders">${text('openOrders')} ↗</button>${isSeller?'<button class="text-link" data-page="my-shop">Manage My Shop ↗</button>':'<button class="text-link" data-page="saved">Saved picks ('+state.saved.length+') ↗</button><button class="text-link" data-page="my-shop">My Shop · seller application ↗</button>'}</div></section><section class="dashboard-section"><button class="text-button" data-action="logout">Sign out</button></section>`;
  }
  function profilePage() {
    if (!state.user) return `<div class="dash-hero profile-guest"><div class="eyebrow">YOUR PRODUCT STORE PROFILE</div><h1>Your corner of local.</h1><p>Sign in to see your profile, saved finds, and seller tools.</p><div class="profile-guest-actions"><button class="button-dark" data-action="auth-login">Sign in <span>↗</span></button><button class="text-button" data-action="auth-signup">Create an account</button></div></div>`;
    const user=state.user; const isSeller=user.role==='seller'; const myProducts=state.products.filter((product)=>product.sellerId===(user.sellerId||user.id));
    if(!PREVIEW_MODE&&['buyer','shopper','seller'].includes(user.role))return memberProfilePage(user);
    const roleBadge=()=>{const role=user.role==='buyer'?'shopper':user.role;const labels={shopper:'shopperMemberBadge',seller:'sellerMemberBadge',admin:'administratorMemberBadge',superadmin:'superadminMemberBadge',rider:'riderMemberBadge'};const classes={shopper:'shopper-member-tag',seller:'seller-member-tag',admin:'admin-member-tag',superadmin:'superadmin-member-tag',rider:'rider-member-tag'};return `<span class="member-role-tag ${classes[role]||'shopper-member-tag'}">${text(labels[role]||'shopperMemberBadge')}</span>`;};
    const adminInvitationMarkup=user.role==='superadmin'?`<section class="dashboard-section"><h3>Create administrator</h3><p class="faint">Create an individual account invitation. The administrator verifies their email and sets their own password; do not share credentials.</p><form id="adminCreateForm" class="modal-form"><div class="field"><label for="adminInviteName">Full name</label><input id="adminInviteName" name="name" autocomplete="name" minlength="2" maxlength="120" required></div><div class="field"><label for="adminInviteUsername">Username</label><input id="adminInviteUsername" name="username" autocomplete="off" minlength="3" maxlength="30" pattern="[A-Za-z0-9][A-Za-z0-9._]{1,28}[A-Za-z0-9]" required></div><div class="field"><label for="adminInviteEmail">Email address</label><input id="adminInviteEmail" name="email" type="email" autocomplete="email" maxlength="254" required></div><button class="button-dark form-button" type="submit">Create and send invitation <span>↗</span></button></form></section>`:'';
    const activeAdminListMarkup=user.role==='superadmin'?'<section class="dashboard-section"><div class="dashboard-section-head"><h3>Active administrators</h3><button class="text-link" type="button" data-action="refresh-admins">Refresh ↻</button></div><div id="activeAdminList"><p class="faint">Loading active administrators…</p></div></section>':'';
    const categoryManagementMarkup=`<section class="dashboard-section admin-category-section"><div class="dashboard-section-head"><h3>${text('categoryAdminTitle')}</h3></div><p class="faint">${text('categoryAdminIntro')}</p><form id="adminCategoryForm" class="admin-category-form"><div class="field"><div class="field-label-line"><label for="categoryNameEnglish">${text('categoryNameEnglish')}</label><button type="button" class="field-help" data-help-key="categoryNameHelp" data-help-label-key="categoryNameEnglish" aria-label="${text('fieldHelpLabel')} ${text('categoryNameEnglish')}" aria-expanded="false"><span class="field-help-tooltip" role="tooltip">${text('categoryNameHelp')}</span>?</button></div><input id="categoryNameEnglish" name="name" maxlength="60" required></div><div class="field"><div class="field-label-line"><label for="categoryNameTamil">${text('categoryNameTamil')}</label><button type="button" class="field-help" data-help-key="categoryNameTamilHelp" data-help-label-key="categoryNameTamil" aria-label="${text('fieldHelpLabel')} ${text('categoryNameTamil')}" aria-expanded="false"><span class="field-help-tooltip" role="tooltip">${text('categoryNameTamilHelp')}</span>?</button></div><input id="categoryNameTamil" name="name_ta" maxlength="80" lang="ta" required></div><small class="faint">${text('categoryCodeAuto')}</small><button class="button-dark form-button" type="submit">${text('categoryCreateButton')} <span>↗</span></button><p class="form-feedback hidden" id="categoryFeedback" role="alert"></p></form><div class="field category-search-field"><div class="field-label-line"><label for="adminCategorySearch">${text('categorySearch')}</label><button type="button" class="field-help" data-help-key="categorySearchHelp" data-help-label-key="categorySearch" aria-label="${text('fieldHelpLabel')} ${text('categorySearch')}" aria-expanded="false"><span class="field-help-tooltip" role="tooltip">${text('categorySearchHelp')}</span>?</button></div><input id="adminCategorySearch" type="search" autocomplete="off"></div><div id="adminCategoryList"><p class="faint">Loading categories…</p></div></section>`;
    if(!PREVIEW_MODE&&user.role==='rider')return `<div class="profile-header">${profileAvatar(user,'R')}<div><h1>${escapeHtml(user.name)}</h1>${roleBadge()}<p>Delivery partner · ${escapeHtml(user.location||'Tamil Nadu')}</p></div><button class="button-dark" data-action="edit-profile">Edit profile <span>↗</span></button></div><div class="empty-state"><span>↗</span><h2>Delivery partner tools are not available yet.</h2><p>Routes, applications, and delivery tracking are not connected to this site.</p></div><section class="dashboard-section"><button class="text-button" data-action="logout">Sign out</button></section>`;
    if(!PREVIEW_MODE&&(user.role==='admin'||user.role==='superadmin'))return `<div class="profile-header">${profileAvatar(user,'A')}<div><h1>${escapeHtml(user.name)}</h1>${roleBadge()}<p>Product Store</p></div><button class="button-dark" data-action="edit-profile">Edit profile <span>↗</span></button></div><div class="dash-hero"><div class="eyebrow">ROLE-RESTRICTED OPERATIONS</div><h1>${user.role==='superadmin'?'Platform operations':'Seller applications'}</h1><p>${user.role==='superadmin'?'Search verified employee accounts and grant or revoke individual admin access. Never share account passwords.':'Review seller and delivery applications before confirming access.'}</p></div>${adminInvitationMarkup}${activeAdminListMarkup}${user.role==='superadmin'?'<section class="dashboard-section"><h3>Employee admin access</h3><p class="faint">Employees create and verify their own accounts first. Search by name or email to manage admin access.</p><form id="adminUserSearchForm" class="admin-user-search"><input name="query" type="search" minlength="2" maxlength="100" placeholder="Search verified name or email" required><button class="button-dark">Search accounts <span>↗</span></button></form><div id="adminUserResults"></div></section>':''}${categoryManagementMarkup}<section class="dashboard-section" id="adminSellerList"><p class="faint">Loading seller applications…</p></section><section class="dashboard-section" id="adminDeliveryApplications"><p class="faint">${text('deliveryReviewQueue')}…</p></section>${COMMUNITY_FEATURES_ENABLED?'<section class="dashboard-section" id="adminCommunityReports"><p class="faint">Loading community reports…</p></section>':''}<section class="dashboard-section"><button class="text-button" data-action="logout">Sign out</button></section>`;
    if(!PREVIEW_MODE)return `<div class="profile-header">${profileAvatar(user,'Y',isSeller?(user.storeAvatarUrl||user.avatarUrl):user.avatarUrl)}<div><h1>${escapeHtml(isSeller?(user.storeName||user.name):user.name)}</h1>${roleBadge()}<p>${escapeHtml(isSeller?text('profileRoleSeller'):text('profileRoleShopper'))} · ${escapeHtml(user.location||'Tamil Nadu')} · ${Number(user.followerCount||0)} ${text(Number(user.followerCount||0)===1?'follower':'followers')} · ${isSeller?text('sellerScore'):text('innovatorScore')} ${isSeller?Number(user.sellerScore||0):Number(user.innovateScore||0)} ${user.email?`· ${escapeHtml(user.email)}`:''}</p><small class="score-context">${text(isSeller?'sellerScoreContext':'innovateScoreContext')}</small></div><button class="button-dark" data-action="edit-profile">Edit profile <span>↗</span></button></div><section class="dashboard-section"><h3>Orders</h3><button class="text-link" data-action="view-orders">View your orders ↗</button></section>${isSeller?`<section class="dashboard-section"><div class="dashboard-section-head"><h3>Your seller account</h3><span>${escapeHtml(state.sellerApplication?.status==='rejected'?'Application needs changes':user.sellerStatus||'Status unavailable')}</span></div><p class="faint">${user.sellerStatus==='active'?'Your free seller package is active. Product publishing and media uploads are available.':state.sellerApplication?.status==='rejected'?'Your application needs changes before approval. Update and resubmit it for review.':'Your application is awaiting admin approval. Product publishing and photo/video uploads unlock after your completed seller form is reviewed.'}</p>${sellerPublishingSteps(user)}${user.sellerStatus==='active'?'<button class="text-link" data-action="view-orders" data-mode="seller">Manage seller orders ↗</button>':''}</section>${user.sellerStatus==='pending'||(user.sellerStatus==='suspended'&&state.sellerApplication?.status==='rejected')?sellerApplicationMarkup(user):''}${user.sellerStatus==='active'?`<section class="dashboard-section"><div class="dashboard-section-head"><h3>${text('deliveryLimit')}</h3><span>${user.followerCount||0} ${text((user.followerCount||0)===1?'follower':'followers')}</span></div><form class="delivery-settings-form" id="sellerDeliveryForm">${deliverySettingsMarkup(state.sellerApplication||{delivery_radius_km:user.deliveryRadiusKm,delivery_over_30:user.deliveryOver30})}<button class="button-dark form-button" type="submit">Save delivery area <span>↗</span></button></form><button type="button" class="text-link" data-action="seller-profile" data-id="${escapeHtml(user.sellerSlug||'')}">${text('shopProfile')} ↗</button></section>`:''}${user.sellerStatus==='active'?sellerContactSettingsMarkup(user):''}<section class="dashboard-section"><div class="dashboard-section-head"><h3>Your published products</h3>${user.sellerStatus==='active'?'<button class="text-link" data-action="add-product">+ Add a product</button>':''}</div>${myProducts.length?myProducts.map((product)=>`<div class="dash-product">${product.mediaType==='video'?`<video src="${escapeHtml(product.image)}" muted playsinline controls preload="metadata" style="width:54px;height:54px;object-fit:cover"></video>`:`<img src="${escapeHtml(product.image)}" alt="">`}<div><b>${escapeHtml(product.name)}</b><small>${escapeHtml(product.unit||'1 piece')} · ${product.availableQuantity??0} in stock</small></div><strong>${money(product.price)}</strong><button class="text-link" data-action="edit-inventory" data-id="${escapeHtml(product.id)}">Edit</button></div>`).join(''):'<div class="empty-state" style="margin-top:16px;padding:28px"><span>✳</span><h2>No published products yet.</h2><p>Published products will appear here after approval.</p></div>'}</section><section class="dashboard-section"><div class="dashboard-section-head"><h3>Seller packages</h3><button class="text-link" data-page="plans">View packages ↗</button></div><p class="faint">Your current package is free. Marketing packages are coming soon; there are no paid promotions or charges today.</p></section>`:`<section class="dashboard-section"><h3>Account</h3><p class="faint">${user.sellerId?'Your seller application is in progress. Complete the application below and wait for admin approval.':text('shopperAccountIntro')}</p>${user.sellerId?sellerApplicationMarkup(user):`${shopperSellerConversionSteps()}<button class="button-dark" data-action="upgrade-seller">${text('becomeSeller')} <span>↗</span></button>`}</section>`}<section class="dashboard-section"><button class="text-button" data-action="logout">Sign out</button></section>`;
    if(user.role==='rider')return `<div class="profile-header"><div class="profile-avatar">${escapeHtml((user.name||'R').slice(0,1).toUpperCase())}</div><div><h1>${escapeHtml(user.name)}</h1><p>Delivery partner · ${escapeHtml(user.location||'Tamil Nadu')}</p></div><button class="button-dark" data-action="edit-profile">Edit profile <span>↗</span></button></div><div class="dash-hero"><div class="eyebrow">DELIVERY PARTNER</div><h1>Your routes are just<br>around the corner.</h1><p>Your delivery area and completed routes at a glance.</p></div><div class="dash-stats"><div class="stat-card"><small>APPLICATION</small><b style="font-size:17px">In progress</b></div><div class="stat-card"><small>AREA</small><b style="font-size:17px">${escapeHtml(user.location||'Tamil Nadu')}</b></div><div class="stat-card"><small>DELIVERIES</small><b>—</b></div></div><section class="dashboard-section"><button class="text-button" data-action="logout">Sign out</button></section>`;
    if(user.role==='admin'||user.role==='superadmin')return PREVIEW_MODE?`<div class="dash-hero"><div class="eyebrow">PRODUCT STORE · OPERATIONS</div><h1>Good morning, ${escapeHtml(user.name)}.</h1><p>Manage seller applications. Admin roles are granted by a trusted operator, not selected at signup.</p></div><section class="dashboard-section" id="adminSellerList"><p class="faint">Loading seller applications…</p></section><section class="dashboard-section"><button class="text-button" data-action="logout">Sign out</button></section>`:'';
    return `<div class="profile-header"><div class="profile-avatar">${escapeHtml((user.name||'Y').slice(0,1).toUpperCase())}</div><div><h1>${escapeHtml(isSeller?(user.storeName||user.name):user.name)}</h1>${roleBadge()}<p>${escapeHtml(user.role)} · ${escapeHtml(user.location||'Tamil Nadu')} ${user.email?`· ${escapeHtml(user.email)}`:''}</p></div><button class="button-dark" data-action="edit-profile">Edit profile <span>↗</span></button></div>${isSeller?`<div class="dash-stats"><div class="stat-card"><small>PRODUCTS</small><b>${myProducts.length}</b></div><div class="stat-card"><small>FOLLOWERS</small><b>${state.following.filter((id)=>id===user.id).length+24}</b></div><div class="stat-card"><small>SELLER PLAN</small><b style="font-size:16px">${escapeHtml(plans.find((plan)=>plan.id===user.planId)?.name||'Local')}</b></div></div><section class="dashboard-section"><div class="dashboard-section-head"><h3>Your products</h3><button class="text-link" data-action="add-product">+ Add a product</button></div>${myProducts.length?myProducts.map((product)=>`<div class="dash-product"><img src="${escapeHtml(product.image)}" alt=""><div><b>${escapeHtml(product.name)}</b><small>${escapeHtml(product.unit||'1 piece')} · ${product.active===false?'Draft':'Live'}</small></div><strong>${money(product.price)}</strong></div>`).join(''):`<div class="empty-state" style="margin-top:16px;padding:28px"><span>✳</span><h2>Your first product belongs here.</h2><p>Add a photo, share a little story, and set your price.</p><button class="button-dark" data-action="add-product">Add your first product <span>↗</span></button></div>`}</section><section class="dashboard-section"><div class="dashboard-section-head"><h3>Your seller plan</h3><button class="text-link" data-page="plans">Explore plans ↗</button></div><p class="faint" style="font-size:10px">${escapeHtml(plans.find((plan)=>plan.id===user.planId)?.range||'Up to 5 km')} · ${escapeHtml(plans.find((plan)=>plan.id===user.planId)?.detail||'Self delivery within your neighborhood')}</p></section>`:`<div class="dashboard-section"><div class="dashboard-section-head"><h3>Your saved picks</h3><button class="text-link" data-page="saved">See all ↗</button></div><p class="faint" style="font-size:10px">${state.saved.length} things you’d like to come back to.</p></div><div class="dashboard-section"><div class="dashboard-section-head"><h3>Want to sell with us?</h3><button class="text-link" data-action="upgrade-seller">${text('becomeSeller')} ↗</button></div><p class="faint" style="font-size:10px">Your local shop can meet a whole new neighbourhood.</p>${shopperSellerConversionSteps()}</div>`}<section class="dashboard-section"><button class="text-button" data-action="logout">Sign out</button></section>`;
  }
  function renderMessages() {
    if(API_BASE_URL){renderServerMessages();return;}
    const chats=state.conversations;
    if(!PREVIEW_MODE){$('#view-messages').innerHTML='<div class="empty-state"><span>↗</span><h2>Messaging is not available yet.</h2><p>Seller messaging will appear here when it is connected.</p></div>';return;}
    const isSeller=state.user?.role==='seller';
    const list=chats.length?chats.map((chat,index)=>{const maker=getMaker(chat.sellerId);const last=chat.messages.at(-1);return `<div class="conversation-item" data-action="open-chat" data-id="${escapeHtml(chat.sellerId)}">${avatar(maker.name,maker.color,maker.avatarUrl)}<div><b>${escapeHtml(maker.name)}</b><small>${escapeHtml(last?.text||'Say hello to this maker')}</small></div></div>`}).join(''):makerList().slice(0,4).map((maker)=>`<div class="conversation-item" data-action="open-chat" data-id="${escapeHtml(maker.id)}">${avatar(maker.name,maker.color,maker.avatarUrl)}<div><b>${escapeHtml(maker.name)}</b><small>${escapeHtml(maker.place)} · ${escapeHtml(maker.type)}</small></div></div>`).join('');
    const roleLabel=isSeller?'Seller':'Shopper';
    const guidance=isSeller
      ?'Signed in as Seller. Reply to shoppers about your products, availability, and orders. Keep payment details and account credentials out of chat.'
      :'Signed in as Shopper. Message local sellers about a product, availability, or an existing order. Keep payment details and account credentials out of chat.';
    $('#view-messages').innerHTML=`<div class="message-role-guidance"><b>${roleLabel} messaging</b><p>${guidance}</p></div><div class="message-layout"><div class="conversation-list"><h2>Your messages</h2>${list}</div><div class="chat-pane"><span>↗</span><b>${isSeller?'Your seller inbox':'Good things start with hello.'}</b><small>${guidance}</small></div></div>`;
  }
  async function renderFollowing() {
    const section=$('#view-following');
    if(!PREVIEW_MODE&&!API_BASE_URL){section.innerHTML='<div class="empty-state"><span>◎</span><h2>Following is not available yet.</h2><p>Followed makers will appear here when that feature is connected.</p></div>';return;}
    if(API_BASE_URL&&COMMUNITY_FEATURES_ENABLED){
      if(!state.user){section.innerHTML='<div class="empty-state"><span>◎</span><h2>Your following feed.</h2><p>Sign in to follow shops and see their new products and shoppable updates here.</p><button class="button-dark" data-action="auth-login">Sign in <span>↗</span></button></div>';return;}
      section.innerHTML='<div class="empty-state"><span>◎</span><h2>Loading your following feed…</h2></div>';
      const [updates,productsResponse]=await Promise.all([
        apiRequest('/community/feed?following=true&product_only=true&sort=latest&limit=40',{}, {silent:true}),
        apiRequest('/users/me/following/products',{}, {silent:true}),
      ]);
      if(!updates||!productsResponse){section.innerHTML='<div class="empty-state"><span>◎</span><h2>Your following feed could not load.</h2><button class="button-dark" data-page="following">Try again</button></div>';return;}
      const followedProducts=(productsResponse.items||[]).map(adaptApiProduct);
      state.products=[...followedProducts,...state.products.filter((item)=>!followedProducts.some((product)=>product.id===item.id))];
      section.innerHTML='<div class="maker-hero"><div><div class="eyebrow plain">YOUR LOCAL CIRCLE</div><h1>Following</h1><p>New products and shoppable updates from the shops you follow.</p></div><button class="button-dark" data-page="explore">Find shops to follow <span>↗</span></button></div><section class="dashboard-section"><div class="dashboard-section-head"><h2>New products</h2></div><div class="product-grid">'+(followedProducts.map(productCard).join('')||'<p class="faint">New products from followed shops will appear here. Explore Tamil Nadu to find shops.</p>')+'</div></section><section class="dashboard-section"><div class="dashboard-section-head"><h2>Shop photos &amp; reels</h2></div><div class="idea-feed">'+((updates.items||[]).map(communityPostMarkup).join('')||'<p class="faint">Shoppable shop updates will appear here when followed sellers post them.</p>')+'</div></section>';
      return;
    }
    if(!COMMUNITY_FEATURES_ENABLED){
      const followed=makerList().filter((maker)=>state.following.includes(maker.id));
      section.innerHTML=`<div class="maker-hero"><div><div class="eyebrow plain">YOUR PEOPLE, YOUR FEED</div><h1>Good things from<br>your <em>local circle.</em></h1><p>Follow makers to keep their new finds close.</p></div><span style="font:48px var(--serif);color:#9aa78e">◎</span></div>${followed.length?`<div class="section-heading"><div><div class="eyebrow plain">FRESH FROM YOUR CIRCLE</div><h2>Made by <em>your people.</em></h2></div></div><div class="product-grid">${state.products.filter((product)=>state.following.includes(product.sellerId)).map(productCard).join('')||'<p class="faint">Your makers’ next finds will show up here.</p>'}</div>`:`<div class="empty-state"><span>◎</span><h2>Find your people.</h2><p>Follow the local makers you love. Their newest products will find their way here.</p><button class="button-dark" data-page="home">Meet some makers <span>↗</span></button></div><div style="height:22px"></div><div class="maker-list">${makerList().map((maker)=>`<div class="maker-row">${avatar(maker.name,maker.color,maker.avatarUrl)}<div class="maker-info"><b>${escapeHtml(maker.name)}</b><small>${escapeHtml(maker.place)} · ${escapeHtml(maker.type)}</small></div><button class="follow-button" data-action="follow" data-id="${escapeHtml(maker.id)}">Follow +</button></div>`).join('')}</div>`}`;
      return;
    }
    if(!state.user){section.innerHTML='<div class="empty-state"><span>◎</span><h2>Your following feed.</h2><p>Sign in to follow shops and see their updates.</p><button class="button-dark" data-action="auth-login">Sign in <span>↗</span></button></div>';return;}
    section.innerHTML='<div class="empty-state"><span>◎</span><h2>Loading people and leaderboards…</h2></div>';
    const people=await loadPeopleLeaderboards();
    if(!people){section.innerHTML='<div class="empty-state"><span>◎</span><h2>Leaderboards could not be loaded.</h2><p>Please try again in a moment.</p><button class="button-dark" data-page="following">Try again</button></div>';return;}
    const followedProducts=state.products.filter((product)=>state.following.includes(product.sellerId));
    section.innerHTML=`<div class="maker-hero"><div><div class="eyebrow plain">YOUR PEOPLE, YOUR FEED</div><h1>People & <em>leaderboards.</em></h1><p>Discover high-engagement sellers and shoppers in your district and across Tamil Nadu.</p></div><span style="font:48px var(--serif);color:#9aa78e">◎</span></div><section class="people-discovery"><div class="section-heading"><div><div class="eyebrow plain">RANKED BY RECENT COMMUNITY ACTIVITY</div><h2>Find people to <em>follow.</em></h2></div></div>${peopleScopesMarkup(people,'following')}</section><section class="dashboard-section"><div class="dashboard-section-head"><h3>Fresh from sellers you follow</h3><button class="text-link" data-page="messages">Messages ↗</button></div>${followedProducts.length?`<div class="product-grid">${followedProducts.map(productCard).join('')}</div>`:'<p class="faint">Follow a seller to see their products here and message them from your inbox.</p>'}</section>`;
  }
  async function loadPeopleLeaderboards() {
    if(!COMMUNITY_FEATURES_ENABLED||!API_BASE_URL||!state.user)return null;
    const district=[state.user.location,state.district].find((value)=>districts.includes(value))||null;
    const [regional,statewide]=await Promise.all([
      district?apiRequest(`/community/leaderboards?district=${encodeURIComponent(district)}`,{}, {silent:true}):Promise.resolve(null),
      apiRequest('/community/leaderboards?district=all',{}, {silent:true}),
    ]);
    if(!statewide||(district&&!regional))return null;
    return {district,regional,statewide};
  }
  function peopleSuggestionList(items,type,context) {
    const candidates=(items||[]).filter((item)=>Number(item.monthly_score||0)>0&&
      (type==='sellers'?item.owner_user_id!==state.user?.id:item.id!==state.user?.id));
    if(!candidates.length)return '<p class="faint">The first high-engagement profiles will appear here as the community grows.</p>';
    const pageSize=context==='messages'?4:10;
    const pageKey=`${context}:${type}:${state.peopleScope||'all'}`;
    const pageCount=Math.ceil(candidates.length/pageSize);
    const page=Math.min(Math.max(1,Number(state.peoplePages[pageKey])||1),pageCount);
    const pageItems=candidates.slice((page-1)*pageSize,page*pageSize);
    const rows=`<div class="people-suggestion-list">${pageItems.map((item,index)=>{
      const score=Number(item.monthly_score||0);
      const rank=`<span class="people-rank">#${(page-1)*pageSize+index+1}</span>`;
      if(type==='sellers'){
        const followed=state.following.includes(item.id);
        const action=context==='messages'&&followed
          ?`<button class="follow-button" data-action="start-server-chat" data-id="${escapeHtml(item.id)}">Message ↗</button>`
          :`<button class="follow-button ${followed?'following':''}" data-action="follow" data-id="${escapeHtml(item.id)}" aria-pressed="${followed}">${followed?'Followed':'Follow +'}</button>`;
        return `<article class="people-suggestion">${rank}<span class="idea-avatar" aria-hidden="true">${escapeHtml((item.display_name||'S').slice(0,1).toUpperCase())}</span><span class="people-suggestion-info"><b><button class="text-link" data-action="community-profile" data-id="${escapeHtml(item.owner_user_id)}">${escapeHtml(item.display_name)}</button> <span class="profile-role-tag">${text('profileRoleSeller')}</span></b><small>@${escapeHtml(item.owner_username)} · ${escapeHtml(districtLabel(item.district||'Tamil Nadu'))} · ${Number(item.follower_count||0)} ${text(Number(item.follower_count||0)===1?'follower':'followers')} · ${text('sellerScore')} ${score}</small></span>${action}</article>`;
      }
      const followed=Boolean(item.viewer_follows);
      return `<article class="people-suggestion">${rank}<span class="idea-avatar" aria-hidden="true">${escapeHtml((item.display_name||'P').slice(0,1).toUpperCase())}</span><span class="people-suggestion-info"><b><button class="text-link" data-action="community-profile" data-id="${escapeHtml(item.id)}">${escapeHtml(item.display_name)}</button> <span class="profile-role-tag">${text('profileRoleShopper')}</span></b><small>@${escapeHtml(item.username)} · ${escapeHtml(districtLabel(item.district||'Tamil Nadu'))} · ${Number(item.follower_count||0)} ${text(Number(item.follower_count||0)===1?'follower':'followers')} · ${score} ${text('innovatePoints')}</small></span><button class="follow-button ${followed?'following':''}" data-action="follow-shopper" data-id="${escapeHtml(item.id)}" data-following="${followed}" aria-pressed="${followed}">${followed?'Followed':'Follow +'}</button></article>`;
    }).join('')}</div>`;
    if(pageCount<=1)return rows;
    return `${rows}<nav class="leaderboard-pagination" aria-label="${escapeHtml(type==='sellers'?'Seller':'Shopper')} leaderboard pages"><button type="button" class="text-button" data-action="people-page" data-key="${escapeHtml(pageKey)}" data-page-number="${page-1}" ${page===1?'disabled':''}>Previous</button><span>Page ${page} of ${pageCount}</span><button type="button" class="text-button" data-action="people-page" data-key="${escapeHtml(pageKey)}" data-page-number="${page+1}" ${page===pageCount?'disabled':''}>Next</button></nav>`;
  }
  function peopleScopesMarkup(scopes,context) {
    const regions=[];
    if(scopes.district&&scopes.regional)regions.push({label:scopes.district,board:scopes.regional});
    regions.push({label:'Tamil Nadu',board:scopes.statewide});
    return regions.map(({label,board})=>{
      state.peopleScope=label;
      return `<section class="people-scope"><div class="people-scope-heading"><span>${escapeHtml(districtLabel(label))}</span><small>${text('top30DayEngagement')}</small></div><div class="people-scope-grid"><div><h4>${text('localSellers')}</h4>${peopleSuggestionList(board.sellers,'sellers',context)}</div><div><h4>${text('innovateShoppers')}</h4>${peopleSuggestionList(board.shoppers,'shoppers',context)}</div></div></section>`;
    }).join('');
  }
  async function renderServerMessages() {
    const target=$('#view-messages');
    if(!state.user){target.innerHTML=`<div class="empty-state"><span>↗</span><h2>${text('authMessageSellerTitle')}</h2><button class="button-dark" data-action="auth-message-seller">${text('signIn')} <span>↗</span></button></div>`;return;}
    if(['admin','superadmin','rider'].includes(state.user.role)){target.innerHTML='<div class="empty-state"><span>↗</span><h2>Messaging is not part of this workspace.</h2><p>Sign in with a shopper or seller account to use marketplace messages.</p><button class="button-dark" data-page="profile">Open your workspace <span>↗</span></button></div>';return;}
    target.innerHTML='<div class="empty-state"><span>↗</span><h2>Loading your messages…</h2></div>';
    const result=await apiRequest('/conversations',{}, {silent:true});
    if(!result){target.innerHTML='<div class="empty-state"><span>↗</span><h2>Your messages could not be loaded.</h2><button class="button-dark" data-page="messages">Try again</button></div>';return;}
    const conversations=result.items||[];
    const isSeller=state.user.role==='seller';
    const roleLabel=isSeller?'Seller':'Shopper';
    const guidance=isSeller
      ?'You are signed in as Seller. Reply to shoppers about your products, availability, and orders. Keep payment details and account credentials out of chat.'
      :'You are signed in as Shopper. Message local sellers about a product, availability, or an existing order. Keep payment details and account credentials out of chat.';
    const items=conversations.map((conversation)=>`<button class="conversation-item" data-action="open-server-chat" data-id="${escapeHtml(conversation.id)}" style="width:100%;text-align:left;border:0;cursor:pointer">${avatar(conversation.peer_name)}<span><b>${escapeHtml(conversation.peer_name)}</b><small>${isSeller?'Shopper conversation':'Seller conversation'}</small></span></button>`).join('');
    const makers=isSeller?[]:[...new Map(state.products.filter((product)=>state.following.includes(product.sellerId)).map((product)=>[product.sellerId,{id:product.sellerId,name:product.seller}])).values()];
    const startItems=makers.map((maker)=>`<button class="conversation-item" data-action="start-server-chat" data-id="${escapeHtml(maker.id)}" style="width:100%;text-align:left;border:0;cursor:pointer">${avatar(maker.name)}<span><b>${escapeHtml(maker.name)}</b><small>${text('Message seller')}</small></span></button>`).join('');
    target.innerHTML=`<div class="message-role-guidance"><b>${roleLabel} messaging</b><p>${guidance}</p></div><div class="message-layout"><div class="conversation-list"><h2>Your messages</h2>${items||'<p class="faint">No conversations yet.</p>'}${isSeller?'':'<h3>Followed shops</h3>'+(startItems||'<p class="faint">Follow a shop to start a chat.</p>')}</div><div class="chat-pane"><span>↗</span><b>${isSeller?'Your seller inbox':'Private messages with local shops.'}</b><small>${guidance} ${text('Messages are stored in readable form by the marketplace service, not end-to-end encrypted.')}</small></div></div>`;
  }
  async function openServerConversation(conversation) {
    const response=await apiRequest(`/conversations/${encodeURIComponent(conversation.id)}/messages`,{}, {silent:true});
    if(!response)return;
    const messages=(response.items||[]).map((message)=>{
      if(message.legacy_encrypted)return `<p class="faint">${text('An earlier encrypted message is preserved but cannot be displayed in this chat version.')}</p>`;
      const sender=message.sender_id===state.user.id?'You':conversation.peer_name;
      return `<p style="background:#f1f3ed;border-radius:5px;padding:8px;font-size:10px"><b>${escapeHtml(sender)}</b><br>${escapeHtml(message.message_text||'')}</p>`;
    });
    const isSeller=state.user.role==='seller';
    const roleGuidance=isSeller
      ?'You are messaging as a seller. Answer the shopper about your products, availability, or orders.'
      :'You are messaging as a shopper. Ask the seller about a product, availability, or an existing order.';
    showModal(`<div class="modal-kicker">CHAT WITH ${escapeHtml((conversation.peer_name||'MAKER').toUpperCase())}</div><h2 id="modalTitle">A note to ${escapeHtml(conversation.peer_name)}.</h2><p>${roleGuidance} ${text('Messages are stored in readable form by the marketplace service, not end-to-end encrypted. Do not send passwords, payment details, or sensitive personal information.')}</p><div class="chat-history" style="height:200px;overflow:auto;border:1px solid #eee;padding:9px;border-radius:4px">${messages.join('')||'<p class="faint">Your conversation starts here.</p>'}</div><form class="modal-form" id="serverMessageForm" data-id="${escapeHtml(conversation.id)}"><div class="field"><label for="serverMessageText">${text('Your message')}</label><textarea id="serverMessageText" name="message_text" required maxlength="2000"></textarea></div><button class="button-dark form-button">${text('Send message')} <span>↗</span></button></form>`);
  }
  async function startServerConversation(sellerId) {
    if(!state.user){authModal('login','buyer','message-seller');return;}
    const conversation=await apiRequest('/conversations',{method:'POST',body:JSON.stringify({seller_id:sellerId})});
    if(conversation)await openServerConversation(conversation);
  }
  function communityPostMediaMarkup(post, name) {
    if(post.attachment_video_url)return `<video class="idea-photo" src="${escapeHtml(post.attachment_video_url)}" controls playsinline preload="metadata" aria-label="Video shared by ${escapeHtml(name)}"></video>`;
    if(post.photos?.length)return `<div class="community-photo-gallery" aria-label="${post.photos.length} photos shared by ${escapeHtml(name)}">${post.photos.map((photo,index)=>`<img class="idea-photo" src="${escapeHtml(photo.media_url)}" alt="${escapeHtml(photo.alt_text||`Photo ${index+1} shared by ${name}`)}" loading="lazy">`).join('')}</div>`;
    if(post.attachment_media_url)return `<img class="idea-photo" src="${escapeHtml(post.attachment_media_url)}" alt="Photo shared by ${escapeHtml(name)}" loading="lazy">`;
    return '';
  }
  function shopProductVideoMarkup(post, sellerName) {
    const body=String(post.body||'').trim();
    const caption=body.length>110?`${body.slice(0,107).trimEnd()}…`:body;
    const product=state.publicShop?.products?.find((item)=>item.id===post.product_id);
    const owner=state.user?.role==='seller'&&state.user?.sellerStatus==='active'&&state.user?.sellerId===state.publicShop?.seller?.id;
    return `<article class="shop-product-video-card">${communityPostMediaMarkup(post,sellerName)}<div class="shop-product-video-copy">${caption?`<p title="${escapeHtml(body)}">${escapeHtml(caption)}</p>`:''}${post.product_id?`<button class="shop-product-video-tag" data-action="product" data-id="${escapeHtml(post.product_id)}"><span class="shop-product-video-product"><b>${escapeHtml(post.product_name||product?.name||'View product')}</b>${product?`<span>${money(product.variant?.price_paise?product.variant.price_paise/100:product.price)}</span>`:''}</span><span class="shop-product-video-cta">View product <span aria-hidden="true">↗</span></span></button>`:''}<div class="shop-product-video-meta"><span>${escapeHtml(sellerName)}</span><span>${Number(post.like_count||0)} likes</span></div>${owner?`<div class="shop-product-video-owner-actions"><button class="text-button" data-action="edit-community-post" data-id="${escapeHtml(post.id)}">Edit description</button><button class="text-button archive-product-action" data-action="delete-community-post" data-id="${escapeHtml(post.id)}">Remove video</button></div>`:''}</div></article>`;
  }
  function productMediaCarouselMarkup(product) {
    const media=[
      ...(product.image?[{
        id:`cover-${product.id}`,
        media_type:product.mediaType==='video'?'video':'image',
        media_url:product.image,
        alt_text:product.name,
        caption:'',
      }]:[]),
      ...(product.productMedia||[]),
      ...(product.gallery||[]).map((item)=>({...item,media_type:'image'})),
    ].filter((item,index,items)=>item.media_url&&items.findIndex((other)=>other.media_url===item.media_url)===index);
    if(!media.length)return '<div class="product-media-empty">Product photos and videos are not available.</div>';
    const slides=media.map((item,index)=>{
      const alt=escapeHtml(item.alt_text||product.name);
      const content=item.media_type==='video'
        ?`<video src="${escapeHtml(item.media_url)}" controls playsinline preload="metadata" aria-label="${alt}"></video>`
        :`<img src="${escapeHtml(item.media_url)}" alt="${alt}" ${index===0?'fetchpriority="high"':'loading="lazy"'}>`;
      return `<div class="product-media-slide ${index===0?'active':''}" data-product-media-slide aria-hidden="${index!==0}">${content}${item.caption?`<p>${escapeHtml(item.caption)}</p>`:''}</div>`;
    }).join('');
    const thumbnails=media.length>1?`<div class="product-media-thumbnails" role="group" aria-label="Product photos and videos">${media.map((item,index)=>`<button type="button" class="${index===0?'active':''}" data-action="product-media-go" data-index="${index}" aria-label="Show product media ${index+1}" aria-pressed="${index===0}">${item.media_type==='video'?'<span aria-hidden="true">▶</span>':`<img src="${escapeHtml(item.media_url)}" alt="" loading="lazy">`}</button>`).join('')}</div>`:'';
    return `<section class="product-media-viewer" aria-label="Product photos and videos"><div class="product-media-carousel" data-product-media-carousel>${slides}${media.length>1?`<button type="button" class="product-media-nav previous" data-action="product-media-prev" aria-label="Previous product media">←</button><span class="product-media-count" data-product-media-count>1 / ${media.length}</span><button type="button" class="product-media-nav next" data-action="product-media-next" aria-label="Next product media">→</button>`:''}</div>${thumbnails}</section>`;
  }
  function setProductMediaSlide(carousel,index) {
    const slides=[...carousel.querySelectorAll('[data-product-media-slide]')];
    if(!slides.length)return;
    const nextIndex=(index+slides.length)%slides.length;
    slides.forEach((slide,slideIndex)=>{
      slide.classList.toggle('active',slideIndex===nextIndex);
      slide.setAttribute('aria-hidden',String(slideIndex!==nextIndex));
      const video=slide.querySelector('video');
      if(video&&slideIndex!==nextIndex)video.pause();
    });
    const count=carousel.querySelector('[data-product-media-count]');
    if(count)count.textContent=`${nextIndex+1} / ${slides.length}`;
    carousel.dataset.activeIndex=String(nextIndex);
    carousel.parentElement.querySelectorAll('.product-media-thumbnails button').forEach((button,buttonIndex)=>{
      button.classList.toggle('active',buttonIndex===nextIndex);
      button.setAttribute('aria-pressed',String(buttonIndex===nextIndex));
    });
  }
  function creatorPostMarkup(post, authorName=state.user?.name||'You') {
    const isOwn=Boolean(state.user?.id&&post.author_id&&state.user.id===post.author_id);
    return '<article class="creator-post-card"><div class="creator-post-media">'+(communityPostMediaMarkup(post,authorName)||'<span>✳</span>')+'</div><div class="creator-post-copy">'+(post.body?'<p>'+escapeHtml(post.body)+'</p>':'')+'<small>'+new Date(post.created_at).toLocaleDateString()+' · ♡ '+Number(post.like_count||0)+' · ↻ '+Number(post.repost_count||0)+'</small>'+(post.product_id?'<button class="idea-product" data-action="product" data-id="'+escapeHtml(post.product_id)+'"><span>'+escapeHtml(post.product_name||'Related product')+'</span><b>View product ↗</b></button>':'')+(isOwn?`<button class="text-link" data-action="edit-community-post" data-id="${escapeHtml(post.id)}">Edit caption</button><button class="text-link archive-product-action" data-action="delete-community-post" data-id="${escapeHtml(post.id)}">Delete post</button>`:'')+'</div></article>';
  }
  function sellerUploadMarkup(product) {
    const media=product.mediaType==='video'
      ?`<video src="${escapeHtml(product.image)}" controls playsinline preload="metadata" aria-label="Video for ${escapeHtml(product.name)}"></video>`
      :product.image
        ?`<img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy">`
        :'<span>✳</span>';
    return `<article class="creator-post-card seller-upload-card"><div class="creator-post-media">${media}</div><div class="creator-post-copy"><b>${escapeHtml(product.name)}</b><p>${escapeHtml(productCategoryLabel(product)||'Made in Tamil Nadu')} · ${money(product.price)}</p><small>${escapeHtml(product.sellerDistrict?districtLabel(product.sellerDistrict):state.user?.location||'Tamil Nadu')} · ${Number(product.availableQuantity||0)} in stock</small><small>Active shop listing</small><button class="text-link" data-action="edit-inventory" data-id="${escapeHtml(product.id)}">Edit listing ↗</button>${Number(product.availableQuantity||0)>0?`<button class="button-dark product-update-button" data-action="product-update" data-id="${escapeHtml(product.id)}">Add photos / video update</button>`:''}<button class="text-link archive-product-action" data-action="archive-product" data-id="${escapeHtml(product.id)}">Archive listing</button></div></article>`;
  }
  function sellerProductManagerMarkup(products) {
    const rows=products.map((product)=>{
      const searchable=`${product.name} ${product.category||''} ${product.type||''}`.toLocaleLowerCase();
      const thumbnail=product.image
        ?product.mediaType==='video'
          ?`<video src="${escapeHtml(product.image)}" muted playsinline preload="metadata" aria-hidden="true"></video>`
          :`<img src="${escapeHtml(product.image)}" alt="" loading="lazy">`
        :'<span aria-hidden="true">✳</span>';
      return `<article class="seller-product-manager-row" data-product-search="${escapeHtml(searchable)}"><div class="seller-product-manager-thumbnail">${thumbnail}</div><div class="seller-product-manager-info"><b>${escapeHtml(product.name)}</b><span>${money(product.price)} · ${Number(product.availableQuantity||0)} in stock</span></div><div class="seller-product-manager-actions"><button type="button" class="text-button" data-action="edit-inventory" data-id="${escapeHtml(product.id)}">Edit listing</button>${Number(product.availableQuantity||0)>0?`<button type="button" class="text-button" data-action="product-update" data-id="${escapeHtml(product.id)}">Add media</button>`:''}</div></article>`;
    }).join('');
    showModal(`<div class="modal-kicker">SELLER INVENTORY</div><h2 id="modalTitle">My products · ${products.length}</h2><p>Search your listings, then edit product details or manage its photos and updates.</p><div class="field seller-product-manager-search"><label for="sellerProductSearch">Search products</label><input id="sellerProductSearch" type="search" placeholder="Search by product name or category" autocomplete="off"></div><p class="seller-product-manager-count" id="sellerProductManagerCount" aria-live="polite">${products.length} product${products.length===1?'':'s'}</p><div class="seller-product-manager-list" id="sellerProductManagerList">${rows||'<p class="faint">You have not added any products yet.</p>'}</div><p class="seller-product-manager-empty hidden" id="sellerProductManagerEmpty">No products match your search.</p>`);
    $('#sellerProductSearch')?.focus();
  }
  async function openSellerProductManager() {
    if(state.user?.role!=='seller'||state.user?.sellerStatus!=='active')return;
    let products;
    if(API_BASE_URL){
      const items=await fetchAllSellerPages('/seller/products');
      if(!items)return;
      products=items.map(adaptApiProduct);
    }else{
      products=state.products.filter((product)=>product.sellerId===state.user.sellerId);
    }
    if(state.user?.role!=='seller'||state.user?.sellerStatus!=='active')return;
    products=products.filter((product)=>product.sellerId===state.user.sellerId);
    state.myShopProducts=products;
    state.products=[...products,...state.products.filter((item)=>!products.some((product)=>product.id===item.id))];
    sellerProductManagerMarkup(products);
  }
  function communityPostMarkup(post, {kindLabel}={}) {
    const canEngage=Boolean(state.user?.emailVerified);
    const canManage=Boolean(state.user);
    const isOwn=state.user?.id===post.author_id;
    const authorRole=post.author_role||'shopper';
    const authorBadge=authorRole==='seller'?text('profileRoleSeller'):authorRole==='shopper'?text('profileRoleShopper'):(currentLanguage==='ta'?'உறுப்பினர்':'Member');
    const authorScore=authorRole==='seller'?`${text('sellerScore')} ${Number(post.author_seller_score||0)}`:authorRole==='shopper'?`${text('innovatorScore')} ${Number(post.author_innovate_score||0)}`:'';
    return `<article class="idea-card" data-author-id="${escapeHtml(post.author_id)}">${post.reposted_by?`<div class="repost-note">↻ ${escapeHtml(post.reposted_by)} (@${escapeHtml(post.reposted_by_username)}) shared this</div>`:''}<header><span class="idea-avatar" aria-hidden="true">${escapeHtml((post.author_name||'M').slice(0,1).toUpperCase())}</span><div><b><button class="text-link" data-action="community-profile" data-id="${escapeHtml(post.author_id)}">${escapeHtml(post.author_name)}</button> <span class="profile-role-tag">${authorBadge}</span></b><small>@${escapeHtml(post.author_username)} · ${escapeHtml(districtLabel(post.district||'Tamil Nadu'))} · ${Number(post.author_follower_count||0)} ${text(Number(post.author_follower_count||0)===1?'follower':'followers')}${authorScore?` · ${authorScore}`:''}</small></div><span class="idea-kind">${escapeHtml(kindLabel||post.post_type.replaceAll('_',' '))}</span></header>${post.body?`<p>${escapeHtml(post.body)}</p>`:''}${communityPostMediaMarkup(post,post.author_name)}${post.product_id?`<div class="shoppable-product-tag"><small>${text('communityLinkedProduct')}</small><button class="idea-product" data-action="product" data-id="${escapeHtml(post.product_id)}" aria-label="${escapeHtml(text('viewProductOrder'))}: ${escapeHtml(post.product_name||'')}"><span>${escapeHtml(post.product_name||text('viewProductOrder'))}</span><b>${text('viewProductOrder')} ↗</b></button></div>`:''}<footer>${canEngage?`<button data-action="community-like" data-id="${escapeHtml(post.id)}" data-active="${Boolean(post.viewer_liked)}" aria-pressed="${Boolean(post.viewer_liked)}">${post.viewer_liked?'♥':'♡'} <span>${Number(post.like_count||0)}</span></button><button data-action="community-repost" data-id="${escapeHtml(post.id)}" data-active="${Boolean(post.viewer_reposted)}" aria-pressed="${Boolean(post.viewer_reposted)}">↻ <span>${Number(post.repost_count||0)}</span></button>`:`<span>♡ ${Number(post.like_count||0)} · ↻ ${Number(post.repost_count||0)}</span><button data-action="${canManage?'resend-verification':'auth-login'}">${currentLanguage==='ta'?(canManage?'ஈடுபட மின்னஞ்சலைச் சரிபார்க்கவும்':'உள்நுழைந்து பங்கேற்கவும்'):(canManage?'Verify to engage':'Sign in to engage')}</button>`}${canManage&&!isOwn?`<button data-action="report-post" data-id="${escapeHtml(post.id)}">${currentLanguage==='ta'?'புகாரளி':'Report'}</button><button data-action="block-user" data-id="${escapeHtml(post.author_id)}">${currentLanguage==='ta'?'தடு':'Block'}</button>`:''}</footer></article>`;
  }
  function openInnovateComposer(productId=null) {
    if(!state.user){authModal('login');return;}
    if(!state.user.emailVerified){toast('Verify your account before sharing a contribution.');return;}
    if(state.user.role==='seller'&&state.user.sellerStatus!=='active'){toast('Complete your seller application and wait for approval before publishing shoppable updates.');renderPage('my-shop');return;}
    const seller=state.user.role==='seller';
    if(seller&&!productId){toast('Choose a product in My Shop before adding a photo or reel.');renderPage('my-shop');return;}
    const products=state.products.filter((item)=>Number(item.availableQuantity||0)>0&&(!seller||item.sellerId===state.user.sellerId));
    if(seller&&!products.length){toast('Add an active product in My Shop before sharing a product photo or reel.');renderPage('my-shop');return;}
    if(seller&&!products.some((item)=>item.id===productId)){toast('This product is unavailable. Restock it before adding a photo or reel.');renderPage('my-shop');return;}
    const options=products.slice(0,100).map((product)=>'<option value="'+escapeHtml(product.id)+'">'+escapeHtml(product.name)+'</option>').join('');
    showModal([
      '<div class="modal-kicker">'+(seller?'SHOP UPDATE':'MY INNOVATE')+'</div>',
      '<h2 id="modalTitle">'+(seller?'Share a product update':'Share a contribution')+'</h2>',
      '<p>'+(seller?'Every seller photo or reel must link to one of your active products.':'Share an idea, question, or update. You may optionally connect it to a product.')+'</p>',
      '<form class="idea-composer innovate-compose-modal '+(seller?'seller-post-composer':'')+'" id="communityPostForm">',
      '<label class="visually-hidden" for="communityPostText">Write your contribution</label><textarea id="communityPostText" name="body" maxlength="1200" placeholder="'+(seller?'Tell shoppers about this product':'What would you like to share with Tamil Nadu?')+'"></textarea>',
      '<label><span>Contribution type</span><select name="post_type"><option value="idea">Idea</option><option value="product_suggestion">Product suggestion</option><option value="update">'+(seller?'Product update':'Community update')+'</option></select></label>',
      seller?'<input type="hidden" name="product_id" value="'+escapeHtml(productId)+'"><p class="seller-shoppable-hint">Product: '+escapeHtml(products.find((item)=>item.id===productId)?.name||'')+'</p>':'<label class="community-product-tag"><span>Related product (optional)</span><select name="product_id"><option value="">No product tag</option>'+options+'</select></label>',
      '<label class="idea-photo-picker"><span>Photos (select up to 5) or one video</span><input name="files" type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" multiple aria-label="Attach up to five photos or one video"></label>',
      '<small class="media-cap-note">'+text('communityMediaLimit')+' Posts and media are public.</small>',
      '<button class="button-dark" type="submit">'+(seller?'Publish product update':'Share contribution')+' <span>↗</span></button></form>',
    ].join(''));
  }
  async function renderCommunity() {
    const section=$('#view-ideas');
    if(!COMMUNITY_FEATURES_ENABLED){section.innerHTML='<div class="empty-state"><span>✳</span><h2>Ideas are getting ready.</h2><p>The community space will open after its pilot setup is complete.</p></div>';return;}
    if(!API_BASE_URL){section.innerHTML='<div class="empty-state"><span>✳</span><h2>Ideas from Tamil Nadu</h2><p>Community posts will appear when the marketplace is connected.</p></div>';return;}
    const scope=state.communityDistrict||'all';
    const feed=await apiRequest(`/community/feed?district=${encodeURIComponent(scope)}&sort=featured&limit=50&innovate_only=true`,{}, {silent:true});
    if(!feed){section.innerHTML='<div class="empty-state"><span>✳</span><h2>Innovate could not load.</h2><p>Please try again in a moment.</p><button class="button-dark" data-action="refresh-community">Try again</button></div>';return;}
    const districtOptions=districts.map((district)=>`<option value="${escapeHtml(district)}" ${scope===district?'selected':''}>${escapeHtml(districtLabel(district))}</option>`).join('');
    const shareAction=state.user?.role==='seller'&&state.user.sellerStatus!=='active'
      ?`<button class="button-dark" data-page="profile">Complete seller application <span>↗</span></button>`
      :state.user?.role==='seller'
        ?`<button class="button-dark" data-page="my-shop">Choose a product to share <span>↗</span></button>`
      :state.user?`<button class="button-dark" data-action="innovate-compose">Share a contribution <span>↗</span></button>`
      :`<button class="button-dark" data-action="auth-login">Sign in to contribute <span>↗</span></button>`;
    const scoreCard=state.user?.role==='seller'
      ?`<aside class="innovate-score-card"><small>SELLER ACTIVITY</small><b>${text('sellerScore')} ${Number(state.user.sellerScore||0)}</b><p>${text('sellerScoreContext')}</p><button class="text-link" data-page="my-shop">Open My Shop ↗</button></aside>`
      :['buyer','shopper'].includes(state.user?.role)
        ?`<aside class="innovate-score-card"><small>YOUR CONTRIBUTION</small><b>${text('innovatorScore')} ${Number(state.user.innovateScore||0)}</b><p>${text('innovateScoreContext')}</p><button class="text-link" data-page="profile">My Innovate contributions ↗</button></aside>`
        :'';
    section.innerHTML=`
      <div class="community-head">
        <div><span class="community-kicker">TAMIL NADU · TOGETHER</span><h1>Innovate</h1><p>Short ideas, questions, and updates shared by shoppers across Tamil Nadu. Seller product photos and videos live with their products and in shop updates.</p></div>
        <div class="community-head-actions">${shareAction}${scoreCard}</div>
      </div>
      <section class="community-feed-section innovate-timeline"><div class="community-filters"><label for="communityDistrict">District</label><select id="communityDistrict"><option value="all" ${scope==='all'?'selected':''}>Across Tamil Nadu</option>${districtOptions}</select>${state.user?'<button class="text-button" data-action="manage-blocks">Blocked accounts</button>':''}<small>Popular contributions appear first. Scores show recent activity, not quality or trust.</small></div><div class="idea-feed">${(feed.items||[]).map(communityPostMarkup).join('')||'<div class="empty-state"><span>✳</span><h2>Be the first to share an idea.</h2><p>Shopper ideas, questions, and updates will appear here.</p></div>'}</div></section>`;
  }
  async function renderOwnCommunityPosts() {
    const target=$('#myCommunityPosts .creator-post-grid');
    if(!target||!state.user||!COMMUNITY_FEATURES_ENABLED)return;
    const result=await apiRequest(`/community/users/${encodeURIComponent(state.user.id)}`,{}, {silent:true});
    if(!result){target.innerHTML='<p class="faint">Your public posts could not be loaded. Please try again.</p>';return;}
    target.innerHTML=(result.posts||[]).map(creatorPostMarkup).join('')||`<p class="faint">${currentLanguage==='ta'?'உங்கள் பொதுப் பதிவுகள் இங்கே தோன்றும்.':'Your public posts will appear here.'}</p>`;
  }
  async function renderAdminSellers() {
    const target=$('#adminSellerList');
    if(!target)return;
    if(!$('#adminDashboardOverview'))target.insertAdjacentHTML('beforebegin',adminDashboardOverviewMarkup());
    const sellers=await apiRequest('/admin/sellers');
    if(!sellers)return;
    const pendingSellerCount=$('#pendingSellerCount');
    if(pendingSellerCount)pendingSellerCount.textContent=String(sellers.length);
    if(state.user?.role==='superadmin'&&!$('#phoneDataMigrationPanel'))target.insertAdjacentHTML('beforebegin','<section class="dashboard-section" id="phoneDataMigrationPanel"><h3>Protect stored phone data</h3><p class="faint">Encrypt existing account and seller-contact phone numbers in the database. This is safe to repeat.</p><button class="text-button" data-action="migrate-phone-data">Encrypt existing phone data</button></section>');
    target.innerHTML=sellers.length?sellers.map((seller)=>`<article class="dashboard-section"><div class="dashboard-section-head"><h3>${escapeHtml(seller.display_name)}</h3><span>${escapeHtml(seller.seller_type)} · ${escapeHtml(seller.location||'Tamil Nadu')}</span></div><p>${escapeHtml(seller.owner_name)} · ${escapeHtml(seller.email)} · ${escapeHtml(seller.contact_phone)}</p><p><b>Business address:</b> ${escapeHtml(seller.business_address)}</p><p><b>Product categories:</b> ${escapeHtml((seller.product_categories||[]).map((code)=>{const category=categories.find((item)=>item.code===code);return category?categoryLabel(category):code;}).join(', '))}</p><p class="faint">${escapeHtml(seller.business_description||'No business description provided.')}</p><p class="faint">Seller policy acknowledged ${escapeHtml(seller.policy_accepted_at)}</p><button class="button-dark" data-action="approve-seller" data-id="${escapeHtml(seller.id)}">Approve seller <span>↗</span></button> <button class="text-button" data-action="reject-seller" data-id="${escapeHtml(seller.id)}" data-name="${escapeHtml(seller.display_name)}">Request changes</button></article>`).join(''):'<div class="empty-state"><span>✓</span><h2>No completed applications awaiting review.</h2><p>Submitted seller applications will appear here.</p></div>';
  }
  async function renderAdminDeliveryApplications() {
    const target=$('#adminDeliveryApplications');
    if(!target)return;
    const result=await apiRequest('/admin/delivery-applications');
    if(!result)return;
    const applications=result.items||[];
    const pending=applications.filter((application)=>application.status==='submitted').length;
    const pendingCount=$('#pendingDeliveryCount');
    if(pendingCount)pendingCount.textContent=String(pending);
    const roleName=(type)=>type==='rider'?(currentLanguage==='ta'?'இருசக்கர வாகன விநியோகக் கூட்டாளர்':'Bike delivery partner'):(currentLanguage==='ta'?'பொதி செய்யும் உதவியாளர்':'Packaging associate');
    const transportName=(mode)=>({walking:text('deliveryWalking'),bicycle:text('deliveryBicycle'),motorcycle:text('deliveryMotorcycle'),other:text('deliveryOther')})[mode]||mode;
    target.innerHTML=`<div class="dashboard-section-head"><h3>${text('deliveryReviewQueue')}</h3><span>${pending} ${currentLanguage==='ta'?'நிலுவை':'pending'}</span></div>${applications.length?applications.map((application)=>`<article class="dashboard-section delivery-application-card"><div class="dashboard-section-head"><h3>${escapeHtml(application.display_name)}</h3><span>${escapeHtml(application.status==='submitted'?text('deliveryPending'):application.status==='approved'?text('deliveryApproved'):text('deliveryDismissed'))}</span></div><p><b>${roleName(application.application_type)}</b> · ${escapeHtml(districtLabel(application.district_name))} · ${escapeHtml(application.applicant_email)}</p><p><b>${escapeHtml(application.contact_phone||'')}</b> · ${escapeHtml(transportName(application.transport_mode))} · ${escapeHtml(application.availability)}</p>${application.experience?`<p>${escapeHtml(application.experience)}</p>`:''}${application.applicant_note?`<p class="faint">${escapeHtml(application.applicant_note)}</p>`:''}${application.review_note?`<p class="faint"><b>${text('deliveryReviewNote')}:</b> ${escapeHtml(application.review_note)}</p>`:''}<small class="faint">${currentLanguage==='ta'?'விண்ணப்பித்தது':'Submitted'} ${new Date(application.created_at).toLocaleString()}</small>${application.status==='submitted'?`<div class="profile-actions"><button class="button-dark" data-action="approve-delivery-application" data-id="${escapeHtml(application.id)}">${text('deliveryApprove')} <span>↗</span></button><button class="text-button" data-action="dismiss-delivery-application" data-id="${escapeHtml(application.id)}" data-name="${escapeHtml(application.display_name)}">${text('deliveryDismiss')}</button></div>`:''}</article>`).join(''):`<div class="empty-state"><p>${text('deliveryQueueEmpty')}</p></div>`}`;
  }
  async function renderCareers(section) {
    const isTamil=currentLanguage==='ta';
    const copyText=(en,ta)=>isTamil?ta:en;
    const header=`<div class="dash-hero"><div class="eyebrow">DELIVER WITH US · TAMIL NADU</div><h1>${copyText('Bring local orders<br>closer to home.','உள்ளூர் ஆர்டர்களை<br>வீட்டுக்கு அருகில் கொண்டு சேருங்கள்.')}</h1><p>${copyText('Join the team helping neighbourhood shops reach their customers. Applications are reviewed by our team.','அருகிலுள்ள கடைகள் வாடிக்கையாளர்களைச் சென்றடைய உதவும் குழுவில் இணையுங்கள். விண்ணப்பங்கள் எங்கள் குழுவால் மதிப்பாய்வு செய்யப்படும்.')}</p></div>`;
    let application=null;
    if(state.user&&API_BASE_URL){
      const result=await apiRequest('/delivery/application');
      if(!result){
        section.innerHTML=`${header}<div class="empty-state"><p>${copyText('Your application status could not be loaded. Please try again.','விண்ணப்ப நிலையை ஏற்ற முடியவில்லை. மீண்டும் முயற்சிக்கவும்.')}</p><button class="button-dark" data-action="refresh-delivery-status">${copyText('Try again','மீண்டும் முயற்சி')}</button></div>`;
        return;
      }
      application=result.application||null;
      state.deliveryApplication=application;
    }
    const statusText=application?application.status==='submitted'?text('deliveryPending'):application.status==='approved'?text('deliveryApproved'):text('deliveryDismissed'):'';
    const applicationStatus=application?`<section class="dashboard-section delivery-status-card"><div class="dashboard-section-head"><h3>${text('deliveryStatusLink')}</h3><span>${statusText}</span></div><p>${application.status==='submitted'?text('deliveryApplicationReceived'):application.review_note?`${text('deliveryReviewNote')}: ${escapeHtml(application.review_note)}`:''}</p><small class="faint">Submitted ${new Date(application.created_at).toLocaleDateString()}</small></section>`:'';
    const canApply=Boolean(state.user&&state.user.role!=='admin'&&state.user.role!=='superadmin'&&application?.status!=='submitted'&&application?.status!=='approved');
    const applicationLocked=application?.status==='submitted'||application?.status==='approved';
    const applicationButtonText=applicationLocked?statusText:null;
    const signInPrompt=!state.user?`<p class="faint">${copyText('Sign in or create an account before applying.','விண்ணப்பிக்க முதலில் உள்நுழையவும் அல்லது கணக்கை உருவாக்கவும்.')}</p>`:'';
    section.innerHTML=`${header}${applicationStatus}${signInPrompt}<div class="career-cards"><article class="career-card"><span>↗</span><h3>${copyText('Bike delivery partner','இருசக்கர வாகன விநியோகக் கூட்டாளர்')}</h3><p>${copyText('Deliver local orders on flexible routes across your district.','உங்கள் மாவட்டத்தில் நெகிழ்வான நேரத்தில் உள்ளூர் ஆர்டர்களை வழங்குங்கள்.')}</p><button data-action="career-rider" ${applicationLocked?'disabled':''}>${applicationButtonText||`${copyText('Apply as a delivery partner','விநியோகப் பணிக்கு விண்ணப்பிக்கவும்')} ↗`}</button></article><article class="career-card"><span>✳</span><h3>${copyText('Packaging associate','பொதி செய்யும் உதவியாளர்')}</h3><p>${copyText('Help prepare local orders for careful pickup and delivery.','உள்ளூர் ஆர்டர்களை கவனமாக எடுத்துச் செல்லத் தயாரிக்க உதவுங்கள்.')}</p><button data-action="career-packing" ${applicationLocked?'disabled':''}>${applicationButtonText||`${copyText('Apply for packaging','பொதி செய்யும் பணிக்கு விண்ணப்பிக்கவும்')} ↗`}</button></article></div>${application?.status==='dismissed'?`<p class="faint">${escapeHtml(application.review_note||'')}</p>`:''}${canApply&&!districtRecords.length?`<p class="faint">${copyText('District choices are loading. Please try again shortly.','மாவட்டங்கள் ஏற்றப்படுகின்றன. சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்.')}`:''}`;
  }
  async function renderSavedPicks(section) {
    if(!state.user)return;
    let products=state.products.filter((product)=>state.saved.includes(product.id));
    if(API_BASE_URL){
      section.innerHTML=`<div class="maker-hero"><div><div class="eyebrow plain">A LITTLE COLLECTION OF YOUR OWN</div><h1>Good things, <em>kept close.</em></h1><p>All the local finds you’ve saved for later.</p></div><span style="font:48px var(--serif);color:#9aa78e">♡</span></div><p class="faint">${currentLanguage==='ta'?'உங்கள் சேமித்த பொருட்கள் ஏற்றப்படுகின்றன…':'Loading your saved products…'}</p>`;
      const response=await apiRequest('/users/me/saved');
      if(!response){section.insertAdjacentHTML('beforeend',`<p class="form-feedback-error">${currentLanguage==='ta'?'சேமித்த பொருட்களை ஏற்ற முடியவில்லை. மீண்டும் முயற்சிக்கவும்.':'Saved picks could not be loaded. Please try again.'}</p>`);return;}
      products=(response.items||[]).map(adaptApiProduct);
      state.savedProducts=products;
    }
    section.innerHTML=`<div class="maker-hero"><div><div class="eyebrow plain">A LITTLE COLLECTION OF YOUR OWN</div><h1>${currentLanguage==='ta'?'நல்ல பொருட்கள், <em>உங்களுக்காக.</em>':'Good things, <em>kept close.</em>'}</h1><p>${currentLanguage==='ta'?'பின்னர் பார்க்க நீங்கள் சேமித்த உள்ளூர் பொருட்கள்.':'All the local finds you’ve saved for later.'}</p></div><span style="font:48px var(--serif);color:#9aa78e">♡</span></div><div class="product-grid">${products.length?products.map(productCard).join(''):`<div class="empty-state product-empty"><span>♡</span><h2>${currentLanguage==='ta'?'உங்களுக்குப் பிடித்ததைச் சேமிக்கவும்.':'Save a thing you love.'}</h2><p>${currentLanguage==='ta'?'பொருளின் இதயக் குறியைத் தட்டுங்கள். பின்னர் மீண்டும் இங்கே பார்க்கலாம்.':'Tap the heart on anything that catches your eye. We’ll keep it here for you.'}</p><button class="button-dark" data-page="home">${currentLanguage==='ta'?'கடையைப் பாருங்கள்':'Browse the store'} <span>↗</span></button></div>`}</div>`;
  }
  function deliveryApplicationModal(applicationType) {
    if(!state.user){authModal('login');return;}
    if(['admin','superadmin'].includes(state.user.role)){toast('Administrator accounts cannot apply for delivery work.');return;}
    if(!state.user.emailVerified){toast(currentLanguage==='ta'?'விண்ணப்பிக்கும் முன் உங்கள் மின்னஞ்சலைச் சரிபார்க்கவும்.':'Verify your email address before applying.');verificationPendingModal(state.user.email||'');return;}
    if(state.deliveryApplication?.status==='submitted'){renderPage('careers');return;}
    if(state.deliveryApplication?.status==='approved'){toast('Your delivery application has already been approved.');return;}
    const options=districtRecords.map((district)=>`<option value="${escapeHtml(district.code)}">${escapeHtml(districtLabel(district.name_en))}</option>`).join('');
    showModal(`<div class="modal-kicker">${text('deliveryApplicationTitle')}</div><h2 id="modalTitle">${applicationType==='rider'?(currentLanguage==='ta'?'விநியோகக் கூட்டாளராக இணையுங்கள்':'Apply as a delivery partner'):(currentLanguage==='ta'?'பொதி உதவியாளராக இணையுங்கள்':'Apply as a packaging associate')}</h2><p>${text('deliveryApplicationIntro')}</p><form class="modal-form" id="deliveryApplicationForm"><input type="hidden" name="application_type" value="${escapeHtml(applicationType)}"><div class="field"><label for="deliveryPhone">${text('deliveryContactPhone')}</label><input id="deliveryPhone" name="contact_phone" type="tel" autocomplete="tel" inputmode="tel" maxlength="16" placeholder="+91 98765 43210" required></div><div class="field"><label for="deliveryDistrict">${text('deliveryDistrict')}</label><select id="deliveryDistrict" name="district_code" required><option value="">${currentLanguage==='ta'?'மாவட்டத்தைத் தேர்ந்தெடுக்கவும்':'Choose a district'}</option>${options}</select></div><div class="field"><label for="deliveryTransport">${text('deliveryTransport')}</label><select id="deliveryTransport" name="transport_mode" required><option value="motorcycle">${text('deliveryMotorcycle')}</option><option value="bicycle">${text('deliveryBicycle')}</option><option value="walking">${text('deliveryWalking')}</option><option value="other">${text('deliveryOther')}</option></select></div><div class="field"><label for="deliveryAvailability">${text('deliveryAvailability')}</label><input id="deliveryAvailability" name="availability" maxlength="160" required placeholder="${currentLanguage==='ta'?'எ.கா. வார நாட்கள், காலை நேரம்':'e.g. Weekdays, mornings'}"></div><div class="field"><label for="deliveryExperience">${text('deliveryExperience')}</label><textarea id="deliveryExperience" name="experience" maxlength="1000"></textarea></div><div class="field"><label for="deliveryApplicantNote">${text('deliveryApplicantNote')}</label><textarea id="deliveryApplicantNote" name="applicant_note" maxlength="1000"></textarea></div><button class="button-dark form-button" type="submit">${text('deliverySubmit')} <span>↗</span></button></form>`);
  }
  async function renderAdminCommunityReports() {
    const target=$('#adminCommunityReports');
    if(!target||!COMMUNITY_FEATURES_ENABLED)return;
    const response=await apiRequest('/admin/community/reports');
    if(!response)return;
    const reports=response.items||[];
    const reportCount=$('#openCommunityReportCount');
    if(reportCount)reportCount.textContent=String(reports.length);
    target.innerHTML=`<div class="dashboard-section-head"><h3>Community reports</h3><span>${reports.length} open</span></div>${reports.length?reports.map((report)=>`<article class="community-report"><p><b>${escapeHtml(report.reason)}</b> · ${escapeHtml(report.reporter_name)} reported ${escapeHtml(report.author_name)} · ${Number(report.report_count||1)} ${Number(report.report_count||1)===1?'report':'reports'}</p><blockquote>${escapeHtml(report.body)}</blockquote>${report.details?`<p>${escapeHtml(report.details)}</p>`:''}<button class="button-dark" data-action="moderate-community-hide" data-id="${escapeHtml(report.post_id)}" data-report="${escapeHtml(report.id)}">Remove post & resolve reports</button> <button class="text-button" data-action="moderate-community-dismiss" data-id="${escapeHtml(report.post_id)}" data-report="${escapeHtml(report.id)}">Dismiss report</button></article>`).join(''):'<p class="faint">No community posts are awaiting review.</p>'}`;
  }
  function renderAdminCategoryList() {
    const target=$('#adminCategoryList');
    if(!target)return;
    const query=String($('#adminCategorySearch')?.value||'').trim().toLocaleLowerCase();
    const filtered=(state.adminCategories||categories).filter((category)=>`${category.name} ${category.name_ta||''} ${category.code}`.toLocaleLowerCase().includes(query));
    target.innerHTML=filtered.length?`<ul class="admin-category-list">${filtered.map((category)=>`<li><span><b>${escapeHtml(categoryLabel(category))}</b><small>${escapeHtml(category.name)} · ${escapeHtml(category.code)}</small></span><span class="category-active-status">${category.is_active?text('categoryActive'):(currentLanguage==='ta'?'செயலற்றது':'Inactive')}</span></li>`).join('')}</ul>`:`<p class="faint">${text('categorySearchEmpty')}</p>`;
  }
  async function renderAdminCategories() {
    const target=$('#adminCategoryList');
    if(!target)return;
    const response=await apiRequest('/admin/categories');
    if(!response)return;
    state.adminCategories=response.items||[];
    renderAdminCategoryList();
  }
  function adminDashboardOverviewMarkup() {
    return `<section class="dashboard-section dashboard-overview" id="adminDashboardOverview" aria-live="polite"><div class="dashboard-section-head"><h3>${text('operationsOverview')}</h3><span>${state.user?.role==='superadmin'?'Superadmin':'Admin'}</span></div><div class="dashboard-metrics"><div class="dashboard-metric"><b id="pendingSellerCount">—</b><span>${text('pendingSellerApplications')}</span></div><div class="dashboard-metric"><b id="pendingDeliveryCount">—</b><span>${text('pendingDeliveryApplications')}</span></div>${COMMUNITY_FEATURES_ENABLED?`<div class="dashboard-metric"><b id="openCommunityReportCount">—</b><span>${text('openCommunityReports')}</span></div>`:''}</div></section>`;
  }
  function sellerDashboardOverviewMarkup(user) {
    const sellerId=user.sellerId||user.id;
    const products=state.products.filter((product)=>product.sellerId===sellerId);
    const lowStock=products.filter((product)=>Number(product.availableQuantity??0)>0&&Number(product.availableQuantity??0)<=5).length;
    const outOfStock=products.filter((product)=>product.availableQuantity!=null&&Number(product.availableQuantity)===0).length;
    const radius=user.deliveryOver30?text('delivery30Plus'):user.deliveryRadiusKm?text('deliveryKm').replace('{km}',user.deliveryRadiusKm):text('deliveryZero');
    return `<section class="dashboard-section dashboard-overview"><div class="dashboard-section-head"><h3>${text('dashboardOverview')}</h3><span>${escapeHtml(user.sellerStatus||'')}</span></div><div class="dashboard-metrics"><div class="dashboard-metric"><b>${products.length}</b><span>${text('publishedListings')}</span></div><div class="dashboard-metric"><b>${lowStock}</b><span>${text('lowStockItems')}</span></div><div class="dashboard-metric"><b>${outOfStock}</b><span>${text('outOfStockItems')}</span></div><div class="dashboard-metric"><b>${Number(user.followerCount||0)}</b><span>${text(Number(user.followerCount||0)===1?'follower':'followers')}</span></div><div class="dashboard-metric"><b>${escapeHtml(radius)}</b><span>${text('deliveryArea')}</span></div></div></section>`;
  }
  async function manageBlockedAccounts() {
    const result=await apiRequest('/users/me/blocks');
    if(!result)return;
    const items=result.items||[];
    showModal(`<div class="modal-kicker">COMMUNITY</div><h2 id="modalTitle">Blocked accounts</h2>${items.length?items.map((user)=>`<div class="blocked-account"><span>${escapeHtml(user.display_name)}</span><button class="text-button" data-action="unblock-user" data-id="${escapeHtml(user.id)}">Unblock</button></div>`).join(''):'<p class="faint">You have not blocked any accounts.</p>'}`);
  }
  async function renderAdminUsers(query) {
    const target=$('#adminUserResults');
    if(!target||!query)return;
    target.innerHTML='<p class="faint">Searching verified accounts…</p>';
    const users=await apiRequest(`/admin/users?q=${encodeURIComponent(query)}`);
    if(!users)return;
    target.innerHTML=users.length?users.map((user)=>`<article class="dashboard-section"><div class="dashboard-section-head"><h3>${escapeHtml(user.display_name)}</h3><span>${user.is_superadmin?'Superadmin':user.is_admin?'Admin':'No admin access'}</span></div><p>${escapeHtml(user.email)}</p>${user.is_superadmin?'<p class="faint">Superadmin access is managed separately.</p>':`<button class="${user.is_admin?'text-button':'button-dark'}" data-action="${user.is_admin?'revoke-admin':'grant-admin'}" data-id="${escapeHtml(user.id)}">${user.is_admin?'Remove admin access':'Grant admin access'}</button>`}</article>`).join(''):'<div class="empty-state"><h2>No verified accounts found.</h2><p>Employees must create an account and verify their email before admin access can be granted.</p></div>';
  }
  async function renderActiveAdmins() {
    const target=$('#activeAdminList');
    if(!target)return;
    target.innerHTML='<p class="faint">Loading active administrators…</p>';
    const users=await apiRequest('/admin/users/active');
    if(!users)return;
    target.innerHTML=users.length?users.map((user)=>`<article class="active-admin-row"><div><b>${escapeHtml(user.display_name)}</b><small>@${escapeHtml(user.username)} · ${escapeHtml(user.email||'No email on file')}</small></div><span class="admin-status-badge ${user.email_verified?'verified':'pending'}">${user.is_superadmin?'Superadmin':user.email_verified?'Active admin':'Invited · verify email'}</span>${user.is_admin&&!user.is_superadmin?`<button class="text-button" data-action="revoke-admin" data-id="${escapeHtml(user.id)}">Remove admin access</button>`:''}</article>`).join(''):'<p class="faint">No active administrators are listed.</p>';
  }
  function formatResourceBytes(value) {
    const bytes=Number(value)||0;
    if(bytes<1024)return `${bytes} B`;
    const units=['KiB','MiB','GiB','TiB'];
    let size=bytes;
    let unitIndex=-1;
    do {size/=1024;unitIndex++;} while(size>=1024&&unitIndex<units.length-1);
    return `${size.toFixed(2)} ${units[unitIndex]}`;
  }
  async function renderCloudResourceUsage(target=$('#cloudResourceUsage')) {
    if(!target)return;
    target.innerHTML='<p class="faint">Loading Cloudflare usage…</p>';
    const usage=await apiRequest('/superadmin/cloud-usage');
    if(!usage)return;
    target.innerHTML=`<div class="dashboard-metrics"><div class="dashboard-metric"><b>${escapeHtml(formatResourceBytes(usage.d1.file_size_bytes))}</b><span>D1 database size</span></div><div class="dashboard-metric"><b>${Number(usage.d1.table_count)}</b><span>D1 tables</span></div><div class="dashboard-metric"><b>${Number(usage.r2.object_count)}</b><span>R2 objects</span></div><div class="dashboard-metric"><b>${escapeHtml(formatResourceBytes(usage.r2.stored_bytes))}</b><span>R2 stored object bytes</span></div></div><p class="faint">${escapeHtml(usage.note)} Measured ${new Date(usage.measured_at).toLocaleString()}.</p>`;
  }
  function showWelcome() {
    if(state.user){openHowItWorks();return;}
    $('.app-shell').classList.add('hidden');
    $('.mobile-nav').classList.add('hidden');
    $('#welcomeScreen').classList.remove('hidden');
    window.scrollTo({top:0});
    $('#welcomeExploreButton').focus();
  }
  function dismissWelcome(page='home') {
    $('#welcomeScreen').classList.add('hidden');
    $('.app-shell').classList.remove('hidden');
    $('.mobile-nav').classList.remove('hidden');
    if(page)renderPage(page);
    window.scrollTo({top:0});
    (page==='explore'?$('#searchInput'):$('#viewAll')||$('#searchInput'))?.focus();
  }
  function openHowItWorks() {
    const role=['admin','superadmin'].includes(state.user?.role)?'admin':state.user?.role==='seller'?'seller':'shopper';
    state.howItWorksRole=role;
    state.howItWorksSlide=0;
    renderHowItWorks();
  }
  function renderHowItWorks() {
    const isTa=currentLanguage==='ta';
    const tr=(en,ta)=>isTa?ta:en;
    const role=['seller','admin'].includes(state.howItWorksRole)?state.howItWorksRole:'shopper';
    const slides=role==='admin'?[
      {title:tr('Review seller applications with clear decisions.','தெளிவான முடிவுகளுடன் விற்பனையாளர் விண்ணப்பங்களை மதிப்பாய்வு செய்யுங்கள்.'),body:tr('Use your admin workspace to review applications, approve eligible shops, or request changes with a reason applicants can act on.','விண்ணப்பங்களை மதிப்பாய்வு செய்யவும், தகுதியான கடைகளை அங்கீகரிக்கவும் அல்லது விண்ணப்பதாரர்கள் செயல்படுத்தக்கூடிய காரணத்துடன் திருத்தம் கோரவும் நிர்வாகப் பணியிடத்தைப் பயன்படுத்துங்கள்.'),steps:[tr('Open your account profile and the seller review tools.','கணக்கு சுயவிவரத்தையும் விற்பனையாளர் மதிப்பாய்வு கருவிகளையும் திறக்கவும்.'),tr('Check application details before deciding.','முடிவெடுக்கும் முன் விண்ணப்ப விவரங்களைச் சரிபார்க்கவும்.'),tr('Approvals and feedback notify the applicant and update their status.','அங்கீகாரமும் கருத்தும் விண்ணப்பதாரருக்குத் தெரிவிக்கப்பட்டு நிலையைப் புதுப்பிக்கும்.')],preview:'review',page:'profile',nav:tr('Admin profile · seller application review','நிர்வாக சுயவிவரம் · விற்பனையாளர் விண்ணப்ப மதிப்பாய்வு'),action:tr('Open admin workspace','நிர்வாகப் பணியிடத்தைத் திறக்கவும்')},
      {title:tr('Keep decisions visible and accountable.','முடிவுகளைத் தெளிவாகவும் பொறுப்புடனும் வைத்திருங்கள்.'),body:tr('Application updates and review feedback are recorded for the applicant. Use notifications to follow important account events.','விண்ணப்ப புதுப்பிப்புகளும் மதிப்பாய்வு கருத்துகளும் விண்ணப்பதாரருக்காகப் பதிவு செய்யப்படும். முக்கிய கணக்கு நிகழ்வுகளைப் பின்தொடர அறிவிப்புகளைப் பயன்படுத்துங்கள்.'),steps:[tr('Give a specific, actionable reason when requesting changes.','திருத்தம் கோரும்போது குறிப்பிட்ட, செயல்படுத்தக்கூடிய காரணத்தைக் கூறுங்கள்.'),tr('Avoid sharing private applicant details outside the review tools.','மதிப்பாய்வு கருவிகளுக்கு வெளியே தனிப்பட்ட விண்ணப்பதாரர் விவரங்களைப் பகிர வேண்டாம்.'),tr('Use Notifications to keep track of platform updates.','தள புதுப்பிப்புகளைப் பின்தொடர Notifications-ஐப் பயன்படுத்துங்கள்.')],preview:'profile',page:'profile',nav:tr('Profile · role-based admin tools and notifications','சுயவிவரம் · பங்கு சார்ந்த நிர்வாகக் கருவிகள் மற்றும் அறிவிப்புகள்'),action:tr('View admin tools','நிர்வாகக் கருவிகளைப் பாருங்கள்')},
      {title:tr('Your admin role stays separate.','உங்கள் நிர்வாகப் பங்கு தனித்துவமாக இருக்கும்.'),body:tr('Admin and superadmin accounts use administrative permissions—not seller membership. Your workspace and actions depend on your assigned role.','நிர்வாகி மற்றும் superadmin கணக்குகள் விற்பனையாளர் உறுப்புரிமையல்ல, நிர்வாக அனுமதிகளைப் பயன்படுத்துகின்றன. உங்கள் பணியிடமும் செயல்களும் ஒதுக்கப்பட்ட பங்கின் அடிப்படையில் இருக்கும்.'),steps:[tr('Do not create a seller application from an admin account.','நிர்வாகக் கணக்கிலிருந்து விற்பனையாளர் விண்ணப்பத்தை உருவாக்க வேண்டாம்.'),tr('Use only the review and moderation tools assigned to your role.','உங்கள் பங்கிற்கு ஒதுக்கப்பட்ட மதிப்பாய்வு மற்றும் கண்காணிப்பு கருவிகளை மட்டும் பயன்படுத்துங்கள்.'),tr('Contact the superadmin for access changes.','அணுகல் மாற்றங்களுக்கு superadmin-ஐத் தொடர்புகொள்ளுங்கள்.')],preview:'messages',page:'profile',nav:tr('Admin profile · assigned permissions','நிர்வாக சுயவிவரம் · ஒதுக்கப்பட்ட அனுமதிகள்'),action:tr('Open your admin profile','நிர்வாக சுயவிவரத்தைத் திறக்கவும்')},
    ]:role==='shopper'?[
      {title:tr('Find local products, your way.','உங்கள் விருப்பப்படி உள்ளூர் பொருட்களைக் கண்டறியுங்கள்.'),body:tr('Search by name, browse categories, and explore shops across Tamil Nadu or close to your district.','பெயரால் தேடுங்கள், வகைகளைப் பாருங்கள்; தமிழ்நாடு முழுவதும் அல்லது உங்கள் மாவட்டத்திற்கு அருகிலுள்ள கடைகளை ஆராயுங்கள்.'),steps:[tr('Choose Explore from the main navigation.','முதன்மை வழிசெலுத்தலில் Explore-ஐத் தேர்ந்தெடுக்கவும்.'),tr('Search, then narrow by district or category.','தேடிவிட்டு மாவட்டம் அல்லது வகை மூலம் வடிகட்டவும்.'),tr('Open a listing to see the shop and product details.','கடை மற்றும் பொருள் விவரங்களைப் பார்க்க பட்டியலைத் திறக்கவும்.')],preview:'discover',page:'explore',nav:tr('Explore · search and shop filters','Explore · தேடல் மற்றும் கடை வடிகட்டிகள்'),action:tr('Explore local finds','உள்ளூர் பொருட்களை ஆராயுங்கள்')},
      {title:tr('Get to know the maker.','தயாரிப்பாளரை அறிந்துகொள்ளுங்கள்.'),body:tr('Visit a public shop profile, see its active listings, follow the shop, or ask the seller a product question.','பொது கடை சுயவிவரத்தைப் பாருங்கள், செயலில் உள்ள பொருட்களைக் காணுங்கள், கடையைப் பின்தொடருங்கள் அல்லது பொருள் குறித்து விற்பனையாளரிடம் கேளுங்கள்.'),steps:[tr('Open a shop from a product or Explore.','ஒரு பொருளிலிருந்து அல்லது Explore-இலிருந்து கடையைத் திறக்கவும்.'),tr('Save a product or follow the shop for updates.','ஒரு பொருளைச் சேமிக்கவும் அல்லது புதுப்பிப்புகளுக்காக கடையைப் பின்தொடரவும்.'),tr('Use Messages for a product or order question.','பொருள் அல்லது ஆர்டர் கேள்விக்கு Messages-ஐப் பயன்படுத்தவும்.')],preview:'shop',page:'explore',nav:tr('Explore · shop profiles','Explore · கடை சுயவிவரங்கள்'),action:tr('Find a local shop','உள்ளூர் கடையைக் கண்டறியுங்கள்')},
      {title:tr('Order with clear next steps.','தெளிவான அடுத்த படிகளுடன் ஆர்டர் செய்யுங்கள்.'),body:tr('Review your bag and delivery details before placing an order. At launch, shoppers pay cash on delivery; order updates appear in your account.','ஆர்டர் செய்வதற்கு முன் பை மற்றும் விநியோக விவரங்களைச் சரிபார்க்கவும். தொடக்கத்தில் பணம் விநியோகத்தின் போது செலுத்தப்படும்; ஆர்டர் புதுப்பிப்புகள் உங்கள் கணக்கில் வரும்.'),steps:[tr('Add an available product to your bag.','கிடைக்கும் பொருளை உங்கள் பையில் சேர்க்கவும்.'),tr('Check the order and delivery details.','ஆர்டர் மற்றும் விநியோக விவரங்களைச் சரிபார்க்கவும்.'),tr('Track updates from your profile and notifications.','சுயவிவரம் மற்றும் அறிவிப்புகளில் புதுப்பிப்புகளைப் பாருங்கள்.')],preview:'order',page:'explore',nav:tr('Shopping bag · order review','ஷாப்பிங் பை · ஆர்டர் சரிபார்ப்பு'),action:tr('Start exploring','ஆராயத் தொடங்குங்கள்')},
      {title:tr('Share ideas on Innovate.','Innovate-இல் கருத்துகளைப் பகிருங்கள்.'),body:tr('Innovate is the community feed for ideas, questions, and local maker updates. Posting is optional; the feed stays open to browse.','கருத்துகள், கேள்விகள் மற்றும் உள்ளூர் தயாரிப்பாளர் புதுப்பிப்புகளுக்கான சமூக ஊட்டம் Innovate. பதிவு செய்வது விருப்பமானது; ஊட்டத்தைப் பார்க்கலாம்.'),steps:[tr('Choose Innovate in the main navigation.','முதன்மை வழிசெலுத்தலில் Innovate-ஐத் தேர்ந்தெடுக்கவும்.'),tr('Browse by district or across Tamil Nadu.','மாவட்டம் அல்லது தமிழ்நாடு முழுவதும் பார்க்கவும்.'),tr('When ready, choose Share a contribution; the form opens separately.','தயாரானதும் Share a contribution-ஐத் தேர்ந்தெடுக்கவும்; படிவம் தனியாகத் திறக்கும்.')],preview:'community',page:'ideas',nav:tr('Innovate · browse first, post when ready','Innovate · முதலில் பாருங்கள், தயாரானதும் பதிவிடுங்கள்'),action:tr('Visit Innovate','Innovate-ஐப் பாருங்கள்')},
      {title:tr('Your account, your controls.','உங்கள் கணக்கு, உங்கள் கட்டுப்பாடு.'),body:tr('Use your profile for saved picks, followed shops, orders, messages, and notifications. You decide when to join in.','சேமித்த பொருட்கள், பின்தொடரும் கடைகள், ஆர்டர்கள், செய்திகள் மற்றும் அறிவிப்புகளுக்கு உங்கள் சுயவிவரத்தைப் பயன்படுத்துங்கள். எப்போது பங்கேற்பது என்பதை நீங்களே தீர்மானிக்கலாம்.'),steps:[tr('Open your profile from the account button.','கணக்கு பொத்தானிலிருந்து உங்கள் சுயவிவரத்தைத் திறக்கவும்.'),tr('Review order and application notifications there.','ஆர்டர் மற்றும் விண்ணப்ப அறிவிப்புகளை அங்கே பாருங்கள்.'),tr('Never share passwords or sign-in codes in a message.','செய்தியில் கடவுச்சொற்களையோ உள்நுழைவு குறியீடுகளையோ பகிர வேண்டாம்.')],preview:'profile',page:'profile',nav:tr('Profile · saved items and updates','சுயவிவரம் · சேமித்தவை மற்றும் புதுப்பிப்புகள்'),action:tr('Open your profile','சுயவிவரத்தைத் திறக்கவும்')},
    ]:[
      {title:tr('Start with your shopper account.','உங்கள் வாடிக்கையாளர் கணக்கில் தொடங்குங்கள்.'),body:tr('No second account is needed. From account settings, choose to apply as a seller and add your shop details.','இரண்டாவது கணக்கு தேவையில்லை. கணக்கு அமைப்புகளில் விற்பனையாளராக விண்ணப்பித்து கடை விவரங்களைச் சேர்க்கவும்.'),steps:[tr('Sign in or create a shopper account.','உள்நுழையுங்கள் அல்லது வாடிக்கையாளர் கணக்கை உருவாக்குங்கள்.'),tr('Open your profile and account settings.','உங்கள் சுயவிவரம் மற்றும் கணக்கு அமைப்புகளைத் திறக்கவும்.'),tr('Choose Apply to become a seller.','விற்பனையாளராக விண்ணப்பிக்கவும் என்பதைத் தேர்ந்தெடுக்கவும்.')],preview:'application',page:'profile',nav:tr('Profile → Settings · seller application','சுயவிவரம் → கணக்கு அமைப்புகள் · விற்பனையாளர் விண்ணப்பம்'),action:tr('Open account settings','கணக்கு அமைப்புகளைத் திறக்கவும்')},
      {title:tr('Know what happens during review.','மதிப்பாய்வில் என்ன நடக்கிறது என்பதை அறியுங்கள்.'),body:tr('Your profile shows when the application is waiting, approved, or needs changes. Admin decisions also arrive as notifications.','விண்ணப்பம் காத்திருக்கிறதா, அங்கீகரிக்கப்பட்டதா அல்லது திருத்தம் வேண்டுமா என்பதை சுயவிவரம் காட்டும். நிர்வாக முடிவுகளும் அறிவிப்பாக வரும்.'),steps:[tr('Complete and submit your shop application.','கடை விண்ணப்பத்தை நிரப்பி சமர்ப்பிக்கவும்.'),tr('While it is under review, seller publishing stays locked.','மதிப்பாய்வில் இருக்கும் வரை விற்பனையாளர் வெளியீடு பூட்டப்பட்டிருக்கும்.'),tr('If changes are requested, read the feedback and resubmit.','திருத்தம் கேட்டால் கருத்தைப் படித்து மீண்டும் சமர்ப்பிக்கவும்.')],preview:'review',page:'profile',nav:tr('Profile · application status and feedback','சுயவிவரம் · விண்ணப்ப நிலை மற்றும் கருத்து'),action:tr('View application steps','விண்ணப்பப் படிகளைப் பாருங்கள்')},
      {title:tr('Build your shop after approval.','அங்கீகாரத்திற்குப் பிறகு உங்கள் கடையை உருவாக்குங்கள்.'),body:tr('My Shop is your workspace for product listings, stock, shoppable photos and reels, and orders.','பொருள் பட்டியல்கள், இருப்பு, வாங்கக்கூடிய புகைப்படங்கள் மற்றும் reels, ஆர்டர்கள் ஆகியவற்றுக்கான பணியிடம் My Shop.'),steps:[tr('Add a clear product name, price, stock, and photo.','தெளிவான பொருள் பெயர், விலை, இருப்பு மற்றும் புகைப்படத்தைச் சேர்க்கவும்.'),tr('Keep availability and listing details current.','கிடைப்பையும் பட்டியல் விவரங்களையும் புதுப்பித்துக் கொள்ளுங்கள்.'),tr('Manage shopper conversations and order responses.','வாடிக்கையாளர் உரையாடல்கள் மற்றும் ஆர்டர் பதில்களை நிர்வகிக்கவும்.')],preview:'workspace',page:'my-shop',nav:tr('My Shop · products and orders','My Shop · பொருட்கள் மற்றும் ஆர்டர்கள்'),action:tr('Open My Shop','My Shop-ஐத் திறக்கவும்')},
      {title:tr('Share your shop with your community.','உங்கள் சமூகத்துடன் கடையைப் பகிருங்கள்.'),body:tr('Share your public shop link so customers can view your approved shop and active listings. Add product updates from the product you want to feature.','உங்கள் பொது கடை இணைப்பைப் பகிர்ந்து வாடிக்கையாளர்கள் அங்கீகரிக்கப்பட்ட கடையையும் செயலில் உள்ள பொருட்களையும் பார்க்கச் செய்யுங்கள். காட்ட விரும்பும் பொருளிலிருந்து புதுப்பிப்பைச் சேர்க்கவும்.'),steps:[tr('Choose Share shop in My Shop.','My Shop-இல் Share shop-ஐத் தேர்ந்தெடுக்கவும்.'),tr('Send the public link through a channel you trust.','நம்பகமான வழியில் பொது இணைப்பைப் பகிருங்கள்.'),tr('Create a photo or reel from an active product listing.','செயலில் உள்ள பொருள் பட்டியலிலிருந்து புகைப்படம் அல்லது reel உருவாக்குங்கள்.')],preview:'share',page:'my-shop',nav:tr('My Shop · share your public storefront','My Shop · பொது கடையைப் பகிருங்கள்'),action:tr('Preview My Shop','My Shop முன்னோட்டம்')},
      {title:tr('Grow at a pace that feels right.','உங்களுக்கு ஏற்ற வேகத்தில் வளருங்கள்.'),body:tr('Follow your application status, reply to shoppers, and keep product information clear. Trust grows through honest details and consistent care.','விண்ணப்ப நிலையைப் பாருங்கள், வாடிக்கையாளர்களுக்குப் பதிலளியுங்கள், பொருள் விவரங்களைத் தெளிவாக வைத்திருங்கள். நேர்மையான விவரங்களும் தொடர்ச்சியான கவனமும் நம்பிக்கையை உருவாக்கும்.'),steps:[tr('Use Messages for product and order questions.','பொருள் மற்றும் ஆர்டர் கேள்விகளுக்கு Messages-ஐப் பயன்படுத்துங்கள்.'),tr('Notifications bring important account updates together.','முக்கிய கணக்கு புதுப்பிப்புகளை Notifications ஒருங்கிணைக்கும்.'),tr('Never ask shoppers for passwords, sign-in codes, or sensitive payment details in chat.','செய்தியில் கடவுச்சொல், உள்நுழைவு குறியீடு அல்லது முக்கிய கட்டண விவரங்களை வாடிக்கையாளர்களிடம் கேட்க வேண்டாம்.')],preview:'messages',page:'messages',nav:tr('Messages · seller and shopper conversations','Messages · விற்பனையாளர் மற்றும் வாடிக்கையாளர் உரையாடல்கள்'),action:tr('Open messages','Messages-ஐத் திறக்கவும்')},
    ];
    const slideIndex=Math.min(Math.max(0,Number(state.howItWorksSlide)||0),slides.length-1);
    state.howItWorksSlide=slideIndex;
    const slide=slides[slideIndex];
    const preview={
      discover:`<div class="guide-preview-window"><div class="guide-preview-top"><span>⌕</span>${tr('Search local products','உள்ளூர் பொருட்களைத் தேடுங்கள்')}</div><div class="guide-preview-chips"><i>${tr('All','அனைத்தும்')}</i><i>${tr('Food','உணவு')}</i><i>${tr('Textiles','ஆடை')}</i><i>${tr('Home','வீடு')}</i></div><div class="guide-preview-product"><span class="guide-preview-art">✳</span><div><b>${tr('Handmade, close to home','கைக்கு அருகிலான கைவினை')}</b><small>${tr('Local shop · Tamil Nadu','உள்ளூர் கடை · தமிழ்நாடு')}</small></div><strong>♡</strong></div></div>`,
      shop:`<div class="guide-preview-window guide-preview-shop"><span class="guide-preview-avatar">O</span><div><b>Ooru Clay Studio</b><small>${tr('Local shop · Chennai','உள்ளூர் கடை · சென்னை')}</small></div><span class="guide-preview-follow">${tr('Follow','பின்தொடர்')} +</span><div class="guide-preview-product-line"><span>◒</span>${tr('Shop profile · products · updates','கடை சுயவிவரம் · பொருட்கள் · புதுப்பிப்புகள்')}</div></div>`,
      order:`<div class="guide-preview-window guide-preview-order"><div><span>${tr('YOUR BAG','உங்கள் பை')}</span><b>${tr('Order summary','ஆர்டர் சுருக்கம்')}</b></div><p>${tr('Local product','உள்ளூர் பொருள்')} <strong>₹1,240</strong></p><p>${tr('Payment','கட்டணம்')} <strong>${tr('Cash on delivery','பணம் விநியோகத்தில்')}</strong></p><small>✓ ${tr('Review before placing your order','ஆர்டர் செய்வதற்கு முன் சரிபார்க்கவும்')}</small></div>`,
      community:`<div class="guide-preview-window guide-preview-community"><div class="guide-preview-post-head"><span class="guide-preview-avatar">M</span><div><b>${tr('A local maker','உள்ளூர் தயாரிப்பாளர்')}</b><small>${tr('Community update · Tamil Nadu','சமூகப் புதுப்பிப்பு · தமிழ்நாடு')}</small></div></div><p>${tr('An idea, a question, or a little story from your corner of Tamil Nadu.','தமிழ்நாட்டின் உங்கள் பகுதியிலிருந்து ஒரு கருத்து, கேள்வி அல்லது சிறு கதை.')}</p><div class="guide-preview-product-line">♡ 12　↻ 3　<span>${tr('Optional product link','விருப்பப் பொருள் இணைப்பு')}</span></div></div>`,
      profile:`<div class="guide-preview-window guide-preview-menu"><b>${tr('YOUR ACCOUNT','உங்கள் கணக்கு')}</b><span>◉　${tr('Profile & saved picks','சுயவிவரம் மற்றும் சேமித்தவை')}</span><span>♧　${tr('Orders & notifications','ஆர்டர்கள் மற்றும் அறிவிப்புகள்')}</span><span>✉　${tr('Messages','செய்திகள்')}</span></div>`,
      application:`<div class="guide-preview-window guide-preview-status"><span>${tr('SHOPPER ACCOUNT','வாடிக்கையாளர் கணக்கு')}</span><b>${tr('Seller application','விற்பனையாளர் விண்ணப்பம்')}</b><p>${tr('One account · one application','ஒரு கணக்கு · ஒரு விண்ணப்பம்')}</p><div><i></i><i></i><i></i></div><small>${tr('Start from Account settings','கணக்கு அமைப்புகளில் தொடங்குங்கள்')}</small></div>`,
      review:`<div class="guide-preview-window guide-preview-status"><span>${tr('APPLICATION STATUS','விண்ணப்ப நிலை')}</span><b>${tr('Waiting for admin review','நிர்வாக மதிப்பாய்வுக்காகக் காத்திருக்கிறது')}</b><p>${tr('Your seller tools unlock after approval.','அங்கீகாரத்திற்குப் பிறகு விற்பனையாளர் கருவிகள் திறக்கும்.')}</p><small>♧ ${tr('Status updates appear in Notifications','நிலை புதுப்பிப்புகள் அறிவிப்புகளில் வரும்')}</small></div>`,
      workspace:`<div class="guide-preview-window guide-preview-workspace"><div class="guide-preview-top"><b>My Shop</b><span>${tr('Share shop ↗','கடையைப் பகிர் ↗')}</span></div><div class="guide-preview-product"><span class="guide-preview-art">▧</span><div><b>${tr('Your product listing','உங்கள் பொருள் பட்டியல்')}</b><small>${tr('Price · stock · photo or reel','விலை · இருப்பு · புகைப்படம் அல்லது reel')}</small></div><strong>↗</strong></div><small>${tr('Orders and shop updates in one workspace','ஆர்டர்கள் மற்றும் கடை புதுப்பிப்புகள் ஒரே இடத்தில்')}</small></div>`,
      share:`<div class="guide-preview-window guide-preview-share"><span>⌂　MAKELIFEEASY · PRODUCT STORE</span><b>Ooru Clay Studio</b><small>${tr('Your public shop link','உங்கள் பொது கடை இணைப்பு')}</small><div>store.makelifeeasy.co.in/shop/ooru-clay… <strong>↗</strong></div><small>${tr('Share your approved storefront','அங்கீகரிக்கப்பட்ட கடையைப் பகிருங்கள்')}</small></div>`,
      messages:`<div class="guide-preview-window guide-preview-menu"><b>${tr('YOUR MESSAGES','உங்கள் செய்திகள்')}</b><span>◉　${tr('Shopper asks about a product','பொருள் குறித்து வாடிக்கையாளர் கேட்கிறார்')}</span><span>↗　${tr('Reply with clear details','தெளிவான விவரங்களுடன் பதிலளிக்கவும்')}</span><small>${tr('Never share passwords or sign-in codes','கடவுச்சொல் அல்லது உள்நுழைவு குறியீடுகளைப் பகிர வேண்டாம்')}</small></div>`,
    }[slide.preview];
    const primaryAction=role==='seller'
      ?state.user?.role==='seller'?`<button class="button-dark" data-action="tour-navigate" data-page="${slide.page}">${escapeHtml(slide.action)} <span>↗</span></button>`
        :state.user?`<button class="button-dark" data-action="welcome-account-settings">${tr('Open account settings','கணக்கு அமைப்புகளைத் திறக்கவும்')} <span>↗</span></button>`
          :`<button class="button-dark" data-action="welcome-signup" data-role="seller">${tr('Start a seller application','விற்பனையாளர் விண்ணப்பத்தைத் தொடங்குங்கள்')} <span>↗</span></button>`
      :`<button class="button-dark" data-action="tour-navigate" data-page="${slide.page}">${escapeHtml(slide.action)} <span>↗</span></button>`;
    const dots=slides.map((item,index)=>`<button type="button" class="guide-dot" data-action="tour-slide" data-slide="${index}" aria-label="${tr('Go to step','படிக்குச் செல்லுங்கள்')} ${index+1}" aria-current="${index===slideIndex?'step':'false'}"></button>`).join('');
    const progress=slides.map((item,index)=>`<span class="guide-progress-step ${index<=slideIndex?'is-complete':''}"></span>`).join('');
    const content=`<div class="guide-tour">
      <div class="guide-tour-brand"><span class="guide-tour-mark">✳</span><span><b>MakeLifeEasy Product Store</b><small>${tr('A founder-built local marketplace for Tamil Nadu','தமிழ்நாட்டிற்காக நிறுவனரால் உருவாக்கப்பட்ட உள்ளூர் சந்தை')}</small></span></div>
      <div class="guide-tour-heading"><div><div class="modal-kicker">${tr('PRODUCT STORE · HOW IT WORKS','PRODUCT STORE · எப்படி செயல்படுகிறது')}</div><h2 id="modalTitle">${tr('A simple guide to your local marketplace.','உங்கள் உள்ளூர் சந்தைக்கான எளிய வழிகாட்டி.')}</h2></div><span class="guide-step-count">${String(slideIndex+1).padStart(2,'0')} / ${String(slides.length).padStart(2,'0')}</span></div>
      <div class="guide-role-switch" role="group" aria-label="${tr('Choose your guide','வழிகாட்டியைத் தேர்ந்தெடுக்கவும்')}">${role==='admin'?`<button type="button" data-action="tour-role" data-role="admin" aria-pressed="true">${tr('Admin workspace','நிர்வாகப் பணியிடம்')}</button>`:`<button type="button" data-action="tour-role" data-role="shopper" aria-pressed="${role==='shopper'}">${tr('I’m here to shop','நான் வாங்க வந்துள்ளேன்')}</button><button type="button" data-action="tour-role" data-role="seller" aria-pressed="${role==='seller'}">${tr('I have a shop','எனக்கு ஒரு கடை உள்ளது')}</button>`}</div>
      <div class="guide-tour-slide" aria-live="polite"><div class="guide-tour-copy"><span class="journey-card-kicker">${role==='seller'?tr('FOR SELLERS','விற்பனையாளர்களுக்கு'):role==='admin'?tr('ADMIN & SUPERADMIN','நிர்வாகி மற்றும் superadmin'):tr('FOR SHOPPERS','வாடிக்கையாளர்களுக்கு')} · ${String(slideIndex+1).padStart(2,'0')}</span><h3>${escapeHtml(slide.title)}</h3><p>${escapeHtml(slide.body)}</p><ol>${slide.steps.map((step,index)=>`<li><span>${String(index+1).padStart(2,'0')}</span>${escapeHtml(step)}</li>`).join('')}</ol><div class="guide-nav-tip"><span>↗</span><span><b>${tr('Where to go','எங்கே செல்லலாம்')}</b><small>${escapeHtml(slide.nav)}</small></span></div><div class="guide-tour-cta">${primaryAction}<button class="text-button" data-action="close-modal">${tr('Maybe later','பிறகு பார்க்கலாம்')}</button></div></div><div class="guide-tour-visual" aria-label="${tr('Feature preview','அம்ச முன்னோட்டம்')}">${preview}</div></div>
      <div class="guide-tour-footer"><div class="guide-progress" aria-hidden="true">${progress}</div><div class="guide-tour-controls">${slideIndex?`<button type="button" class="guide-prev" data-action="tour-prev">${tr('← Back','← பின்')}</button>`:''}<div class="guide-dots" aria-label="${tr('Guide steps','வழிகாட்டிப் படிகள்')}">${dots}</div><button type="button" class="guide-next" data-action="${slideIndex===slides.length-1?'close-modal':'tour-next'}">${slideIndex===slides.length-1?tr('Done','முடிந்தது'):tr('Next','அடுத்து →')}</button></div></div>
      <p class="guide-trust-note">${tr('Thoughtfully built, carefully improved. We’ll never ask you to share your password or sign-in code in a message.','கவனமாக உருவாக்கி தொடர்ந்து மேம்படுத்துகிறோம். செய்தியில் உங்கள் கடவுச்சொல் அல்லது உள்நுழைவு குறியீட்டை நாங்கள் கேட்கமாட்டோம்.')}</p>
    </div>`;
    showModal(content,'how-it-works-modal');
    $('.how-it-works-modal').scrollTop=0;
  }
  function renderPage(page) {
    if(['admin','superadmin'].includes(state.user?.role)&&page!=='profile')page='profile';
    if(page==='my-shop'&&state.user&&!['buyer','shopper','seller'].includes(state.user.role))page='profile';
    if(page==='saved'&&state.user&&!['buyer','shopper'].includes(state.user.role))page='profile';
    if(page!=='shop'){clearInterval(state.publicShopCarouselTimer);state.publicShopCarouselTimer=null;}
    closeFieldHelp();
    closeAccountMenu();
    const titles={home:'Discover',shop:'Shop profile','my-shop':'My Shop',explore:'Explore',ideas:'Ideas',following:'Following',messages:'Messages',profile:'My profile',saved:'Saved picks',plans:'Seller plans',careers:'Deliver with us'};
    const tamilTitles={home:'கண்டறியுங்கள்',shop:'கடை விவரம்','my-shop':'என் கடை',explore:'தேடுங்கள்',ideas:'யோசனைகள்',following:'நீங்கள் பின்தொடர்பவை',messages:'செய்திகள்',profile:'என் சுயவிவரம்',saved:'சேமித்தவை',plans:'விற்பனையாளர் திட்டம்',careers:'வேலைவாய்ப்புகள்'};
    $$('.page-view').forEach((section)=>section.classList.add('hidden'));
    const section=$(`#view-${page}`); if(section)section.classList.remove('hidden');
    $('#crumbLabel').textContent=(currentLanguage==='ta'?tamilTitles[page]:titles[page])||(currentLanguage==='ta'?'கண்டறியுங்கள்':'Discover');
    $$('.nav-link').forEach((link)=>{
      const active=link.dataset.page===page;
      link.classList.toggle('active',active);
      if(active)link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
    $$('.mobile-nav button[data-page]').forEach((link)=>{
      const active=link.dataset.page===page;
      link.classList.toggle('selected',active);
      if(active)link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
    const moreActive=['following','my-shop','profile','saved','careers'].includes(page);
    $('#mobileMoreButton')?.classList.toggle('selected',moreActive);
    $$('.mobile-more-menu [data-page]').forEach((link)=>{
      const active=link.dataset.page===page;
      link.classList.toggle('selected',active);
      if(active)link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
    if(page==='explore')renderExplore();
    if(page==='following')renderFollowing();
    if(page==='ideas')renderCommunity();
    if(page==='messages')renderMessages();
    if(page==='shop')renderPublicShop();
    if(page==='my-shop')renderMyShop();
    if(page==='profile'){section.innerHTML=profilePage();if(state.user&&!['admin','superadmin'].includes(state.user.role)&&!profileBasicsComplete(state.user))section.insertAdjacentHTML('afterbegin',`<section class="dashboard-section onboarding-profile-reminder">${profileChecklistMarkup(state.user)}<button class="button-dark" data-action="resume-onboarding">${text('accountSetupResume')} <span>↗</span></button></section>`);const profileHeading=section.querySelector('.profile-header h1');if(state.user?.username&&profileHeading)profileHeading.insertAdjacentHTML('afterend',`<p class="profile-handle">@${escapeHtml(state.user.username)}</p>`);if(['admin','superadmin'].includes(state.user?.role)&&API_BASE_URL){renderAdminSellers();renderAdminDeliveryApplications();renderAdminCommunityReports();renderAdminCategories();}if(state.user?.role==='superadmin'&&API_BASE_URL){renderAdminUsers($('#adminUserSearchForm [name="query"]')?.value);renderActiveAdmins();}if(state.user&&!state.user.emailVerified&&!GOOGLE_ONLY_AUTH)section.insertAdjacentHTML('afterbegin','<div class="empty-state" style="margin-bottom:18px;padding:18px"><b>Verify your email</b><p>Check your inbox for a verification link.</p><button class="text-button" data-action="resend-verification">Resend verification email</button></div>');}
    if(page==='profile'&&state.user?.role==='seller'&&state.user?.sellerStatus==='active'){
      if(state.sellerShopSetupUserId!==state.user.id||state.sellerShopMediaReady!==true)section.insertAdjacentHTML('afterbegin',sellerShopSetupReminderMarkup());
      void checkSellerShopSetupStatus(state.user.id);
    }
    if(page==='profile'&&['buyer','shopper'].includes(state.user?.role)&&!state.user?.sellerId){
      section.querySelector('.shopper-conversion-guide')?.remove();
      section.querySelector('[data-action="upgrade-seller"]')?.remove();
    }
    if(page==='profile'&&['buyer','shopper','seller'].includes(state.user?.role))section.querySelector('.profile-header')?.insertAdjacentHTML('beforeend','<button class="text-button account-settings-button" data-action="account-settings">Settings ⚙</button>');
    if(page==='profile'&&state.user?.role==='superadmin'&&API_BASE_URL){
      const resourceSection=document.createElement('section');
      resourceSection.className='dashboard-section';
      resourceSection.innerHTML='<div class="dashboard-section-head"><h3>Cloud resource usage</h3><button class="text-link" data-action="cloud-usage">Refresh metrics ↻</button></div><div id="cloudResourceUsage"><p class="faint">Usage metrics are requested only when a superadmin opens this panel.</p></div><p class="faint">This view is read-only. Adjust application caps through the protected deployment configuration after reviewing usage and a rollback plan.</p><button class="text-button" data-action="encrypt-personal-data">Encrypt legacy personal data</button>';
      section.insertBefore(resourceSection,section.querySelector('#adminSellerList'));
    }
    if(page==='profile'&&state.user&&!PREVIEW_MODE&&!['admin','superadmin','rider','seller'].includes(state.user.role)){
      const profileHeader=section.querySelector('.profile-header');
      if(profileHeader){
        let insertAfter=profileHeader;
        if(state.user.role==='seller'&&state.user.sellerStatus==='active'){
          const shareSection=document.createElement('section');
          shareSection.className='dashboard-section seller-share-section';
          shareSection.innerHTML=`<div><h3>${text('shopShareTitle')}</h3><p class="faint">${text('shopShareIntro')}</p></div><button class="button-dark" data-action="share-shop">${text('shopShareTitle')} <span>↗</span></button>`;
          insertAfter.insertAdjacentElement('afterend',shareSection);
          insertAfter=shareSection;
        }
        if(state.user.role==='seller'){
          const sellerSection=document.createElement('section');
          sellerSection.className='dashboard-section';
          sellerSection.id='mySellerUploads';
          const products=state.products.filter((product)=>product.sellerId===(state.user.sellerId||state.user.id));
          const sellerContext=state.user.sellerStatus==='active'
            ?currentLanguage==='ta'?'உங்கள் கடையில் வெளியிடப்பட்ட படங்கள் மற்றும் வீடியோக்கள். புதிய பட்டியலைச் சேர்க்க அல்லது இருப்பை நிர்வகிக்கவும்.':'Your published shop photos and videos. Add a listing or manage its inventory.'
            :currentLanguage==='ta'?'கடை அங்கீகரிக்கப்பட்ட பிறகு உங்கள் பொருட்களின் படங்களும் வீடியோக்களும் இங்கே தோன்றும்.':'Your product photos and videos will appear here after your shop is approved.';
          sellerSection.innerHTML=`<div class="dashboard-section-head"><h3>${currentLanguage==='ta'?'உங்கள் பொருள் பதிவேற்றங்கள்':'Your product uploads'}</h3>${state.user.sellerStatus==='active'?'<button class="text-link" data-action="add-product">+ Upload a product</button>':''}</div><p class="faint">${sellerContext}</p><div class="creator-post-grid seller-upload-grid">${products.map(sellerUploadMarkup).join('')||`<p class="faint">${currentLanguage==='ta'?'வெளியிடப்பட்ட பொருட்கள் இன்னும் இல்லை.':'No published product uploads yet.'}</p>`}</div>`;
          insertAfter.insertAdjacentElement('afterend',sellerSection);
          insertAfter=sellerSection;
        }
        if(COMMUNITY_FEATURES_ENABLED){
          const postsSection=document.createElement('section');
          postsSection.className='dashboard-section';
          postsSection.id='myCommunityPosts';
          const postContext=state.user.role==='seller'
            ?currentLanguage==='ta'?'உங்கள் பொது கருத்துகள் மற்றும் புதுமைப் பதிவுகள் இங்கேயும் Innovate ஊட்டத்திலும் தோன்றும்.':'Your public ideas and maker updates appear here and in the Innovate feed.'
            :currentLanguage==='ta'?'படங்கள் அல்லது வீடியோக்களுடன் பொது கருத்துகளைப் பகிருங்கள். இவை Innovate ஊட்டத்திலும் சிறப்புப் பதிவுகளிலும் தோன்றலாம்.':'Share public ideas with photos or videos. They may appear in the featured and regional Innovate feeds.';
          postsSection.innerHTML=`<div class="dashboard-section-head"><div><h3>${currentLanguage==='ta'?'எனது Innovate பங்களிப்புகள்':'My Innovate contributions'}</h3><p class="faint">${text('innovateScoreContext')}</p></div><button class="button-dark" data-action="innovate-compose">${currentLanguage==='ta'?'பங்களிப்பைப் பகிர்':'Share a contribution'} ↗</button></div><div class="creator-post-grid"><p class="faint">${currentLanguage==='ta'?'உங்கள் பங்களிப்புகள் ஏற்றப்படுகின்றன…':'Your contributions are loading…'}</p></div>`;
          insertAfter.insertAdjacentElement('afterend',postsSection);
          void renderOwnCommunityPosts();
        }
      }
    }
    if(page==='saved'){
      if(!state.user){section.innerHTML=`<div class="empty-state"><span>♡</span><h2>${currentLanguage==='ta'?'உங்கள் சேமித்த தேர்வுகளைப் பாருங்கள்':'Keep your favourite local finds close.'}</h2><p>${currentLanguage==='ta'?'உள்நுழைந்து உங்கள் சேமித்த பொருட்களைப் பார்க்கவும்.':'Sign in to keep and revisit your saved products across devices.'}</p><button class="button-dark" data-action="auth-login">${text('signIn')} <span>↗</span></button></div>`;return;}
      if(!PREVIEW_MODE&&!API_BASE_URL){section.innerHTML='<div class="empty-state"><span>♡</span><h2>Saved picks are not available yet.</h2><p>Saved products will appear here when that feature is connected.</p></div>';return;}
      renderSavedPicks(section);
    }
    if(page==='plans')section.innerHTML=`<div class="dash-hero"><div class="eyebrow">SELLER PLAN · FREE AT LAUNCH</div><h1>Bring your shop<br>to the neighbourhood.</h1><p>One free plan to start. Sellers manage their own packing and delivery. Paid plans and online payment are not enabled.</p></div>${plansMarkup()}`;
    if(page==='careers')renderCareers(section);
    applyLanguage();
  }
  function showModal(content, className='') {
    closeAccountMenu();
    $('#modalBody').innerHTML=`${PREVIEW_MODE?'<div class="preview-notice"><b>UI preview</b><span>Backend integration is in progress.</span></div>':''}${content}`;
    const modal=$('.modal');
    if(!modal.querySelector('.modal-language-toggle')){
      const languageButton=document.createElement('button');
      languageButton.type='button';
      languageButton.className='language-toggle modal-language-toggle';
      languageButton.addEventListener('click',()=>{
        applyLanguage(currentLanguage==='en'?'ta':'en');
        if(modal.classList.contains('how-it-works-modal'))renderHowItWorks();
      });
      modal.append(languageButton);
    }
    $('#modalBackdrop').classList.remove('hidden');
    modal.className=`modal ${className}`;
    applyLanguage();
  }
  function closeModal() {
    $('#modalBackdrop').classList.add('hidden');
    const form=$('#accountSetupForm');
    if(state.user&&!profileBasicsComplete(state.user)&&form){
      const values=Object.fromEntries(new FormData(form));
      accountSetupDraft={userId:state.user.id,step:Number(form.dataset.step)||1,values:{
        display_name:values.display_name,
        username:values.username,
        location:values.location,
        bio:values.bio,
      }};
      showOnboardingReminder();
    }else if(state.user&&profileBasicsComplete(state.user))accountSetupDraft=null;
  }
  function attachUsernameField(form, initialValue='') {
    if(!form)return;
    const field=document.createElement('div');
    field.className='field username-field';
    field.innerHTML=`<label for="accountUsername" data-i18n="username">${text('username')}</label><input id="accountUsername" name="username" type="text" minlength="3" maxlength="30" pattern="[A-Za-z0-9][A-Za-z0-9._]{1,28}[A-Za-z0-9]" autocomplete="username" autocapitalize="none" spellcheck="false" data-i18n-placeholder="usernamePlaceholder" placeholder="${text('usernamePlaceholder')}" required><small data-username-status data-message-key="usernameHint" aria-live="polite">${text('usernameHint')}</small>`;
    const input=field.querySelector('input');
    input.value=initialValue;
    const nameInput=form.querySelector('[name="name"], [name="display_name"]');
    const reference=nameInput?.closest('.field')?.nextElementSibling
      || form.querySelector('[name="location"]')?.closest('.field')
      || form.querySelector('button[type="submit"]');
    if(reference)reference.before(field);else form.append(field);
    const status=field.querySelector('[data-username-status]');
    let timer;
    let requestId=0;
    const checkAvailability=async()=>{
      const username=input.value.trim().replace(/^@/,'').toLowerCase();
      if(!/^[a-z0-9](?:[a-z0-9._]{1,28}[a-z0-9])$/.test(username)){
        status.dataset.messageKey='usernameInvalid';
        status.dataset.username='';
        status.dataset.suggestion='';
        updateUsernameStatus(status);
        return;
      }
      const currentRequest=++requestId;
      status.dataset.messageKey='usernameChecking';
      status.dataset.username='';
      status.dataset.suggestion='';
      updateUsernameStatus(status);
      const result=await apiRequest(`/auth/username-availability?username=${encodeURIComponent(username)}`,{}, {silent:true});
      if(currentRequest!==requestId)return;
      if(!result){status.dataset.messageKey='usernameCheckFailed';}
      else if(result.available){status.dataset.messageKey='usernameAvailable';status.dataset.username=result.username;}
      else{status.dataset.messageKey='usernameTaken';status.dataset.suggestion=result.suggestion||'';}
      updateUsernameStatus(status);
    };
    input.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(checkAvailability,300);});
    field.addEventListener('click',(event)=>{
      const suggestion=event.target.closest('[data-username]');
      if(!suggestion)return;
      input.value=suggestion.dataset.username;
      checkAvailability();
    });
    if(nameInput&&!initialValue){
      nameInput.addEventListener('input',()=>{
        if(input.dataset.edited==='true')return;
        const candidate=nameInput.value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9._]/g,'').replace(/^[._]+|[._]+$/g,'').slice(0,30).replace(/[._]+$/g,'');
        if(candidate.length>=3){input.value=candidate;clearTimeout(timer);timer=setTimeout(checkAvailability,300);}
      });
    }
    input.addEventListener('input',()=>{input.dataset.edited='true';});
    if(initialValue)checkAvailability();
  }
  function authFieldLabel(id,labelKey,helpKey) {
    return `<div class="field-label-line"><label for="${id}" data-i18n="${labelKey}">${text(labelKey)}</label><button type="button" class="field-help" data-help-key="${helpKey}" data-help-label-key="${labelKey}" aria-label="${text('fieldHelpLabel')} ${text(labelKey)}" aria-expanded="false"><span class="field-help-tooltip" role="tooltip">${text(helpKey)}</span>?</button></div>`;
  }
  function authModal(mode='login', presetRole='buyer', purpose='') {
    if(!API_BASE_URL&&!PREVIEW_MODE){showModal('<div class="modal-kicker">ACCOUNT SERVICES</div><h2 id="modalTitle">Sign-in is not available yet.</h2><p>This site is not connected to its account service. No account can be created or accessed right now.</p><button class="button-dark" data-action="close-modal">Close</button>');return;}
    const signup=mode==='signup';
    const authSwitch=`<div class="auth-switch"><button class="${!signup?'selected':''}" data-action="auth-mode" data-mode="login" data-i18n="authLoginTab">${text('authLoginTab')}</button><button class="${signup?'selected':''}" data-action="auth-mode" data-mode="signup" data-i18n="authCreateTab">${text('authCreateTab')}</button></div>`;
    const authTitleKey=purpose==='message-seller'?'authMessageSellerTitle':signup?'authCreateTitle':'authLoginTitle';
    const introKey=purpose==='message-seller'?'authMessageSellerHelp':signup?'createAccountHelp':'signInHelp';
    const signupCapNote=signup&&API_BASE_URL&&!PREVIEW_MODE?`<p class="pilot-cap-note">${text('pilotNote')} <a href="mailto:info@makelifeeasy.co.in">${text('contactSupport')}</a></p>`:'';
    const securityNote=`<p class="security-note"><strong data-i18n="accountSecurity">${text('accountSecurity')}</strong> <a href="/privacy" target="_blank" rel="noopener" data-i18n="readPrivacy">${text('readPrivacy')}</a>.</p>`;
    if(GOOGLE_ONLY_AUTH){
      showModal(`<div class="modal-kicker">PRODUCT STORE</div><h2 id="modalTitle" data-i18n="${authTitleKey}">${text(authTitleKey)}</h2><p class="auth-intro" data-i18n="${purpose==='message-seller'?'authMessageSellerHelp':signup?'googleSignup':'googleOrMobile'}">${purpose==='message-seller'?text('authMessageSellerHelp'):text(signup?'googleSignup':'googleOrMobile')}</p>${authSwitch}${signupCapNote}${securityNote}<p class="auth-mode-note" data-i18n="noEmailPassword">${text('noEmailPassword')}</p>${GOOGLE_CLIENT_ID?`<form class="modal-form" id="googleAuthForm" data-mode="${mode}">${signup?`<div class="role-picker"><button type="button" class="role-option ${presetRole==='buyer'?'selected':''}" data-role="buyer" data-i18n="shopper">${text('shopper')}</button><button type="button" class="role-option ${presetRole==='seller'?'selected':''}" data-role="seller" data-i18n="seller">${text('seller')}</button><input type="hidden" name="role" value="${escapeHtml(presetRole)}"><div class="field ${presetRole==='seller'?'':'hidden'}"><label for="storeName">${text('shopName')}</label><input id="storeName" name="storeName" placeholder="${text('shopName')}" ${presetRole==='seller'?'':'disabled'}></div>`:''}<p class="google-auth-hint" data-i18n="googleContinueHint">${text('googleContinueHint')}</p><div class="google-signin"><div id="googleSignInButton"></div></div></form>`:''}${!signup?`<button type="button" class="text-button email-code-option" data-action="email-otp-signin" data-i18n="emailCode">${text('emailCode')}</button>`:''}<button type="button" class="text-button mobile-auth-option hidden" data-action="${signup?'phone-otp-signup':'phone-otp-login'}" data-i18n="${signup?'mobileSignup':'mobileSignin'}">${text(signup?'mobileSignup':'mobileSignin')}</button><div class="signup-help"><span>${currentLanguage==='ta'?'உதவி வேண்டுமா?':'Need help?'}</span><button type="button" data-action="support-info" aria-label="Help and support">?</button></div>`);
      refreshPhoneAuthOption();
      if(GOOGLE_CLIENT_ID)renderGoogleButton();
      return;
    }
    const formTitle=text(introKey);
    const googleOption=API_BASE_URL&&GOOGLE_CLIENT_ID?`<div class="google-signin"><p class="auth-divider" data-i18n="authGoogleDivider">${text('authGoogleDivider')}</p><div id="googleSignInButton"></div></div>`:'';
    showModal(`<div class="modal-kicker">PRODUCT STORE</div><h2 id="modalTitle" data-i18n="${authTitleKey}">${text(authTitleKey)}</h2><p class="auth-intro" data-i18n="${introKey}">${formTitle}</p>${authSwitch}${signupCapNote}${securityNote}<form class="modal-form" id="authForm" data-mode="${mode}">${signup?`<div class="role-picker"><button type="button" class="role-option ${presetRole==='buyer'?'selected':''}" data-role="buyer" data-i18n="shopper">${text('shopper')}</button><button type="button" class="role-option ${presetRole==='seller'?'selected':''}" data-role="seller" data-i18n="seller">${text('seller')}</button>${PREVIEW_MODE?`<button type="button" class="role-option" data-role="rider">${currentLanguage==='ta'?'விநியோகிப்பாளர்':'Rider'}</button>`:''}</div><input type="hidden" name="role" value="${escapeHtml(presetRole)}"><div class="field">${authFieldLabel('authName','fullName','fullNameHelp')}<input id="authName" name="name" autocomplete="name" placeholder="${text('namePlaceholder')}" data-i18n-placeholder="namePlaceholder" required minlength="2"></div>`:''}${signup?`<div class="field">${authFieldLabel('authEmail','email','emailHelp')}<input id="authEmail" name="email" type="email" autocomplete="email" placeholder="${text('emailPlaceholder')}" data-i18n-placeholder="emailPlaceholder" required></div>`:`<div class="field">${authFieldLabel('authUsername','loginUsername','usernameHelp')}<input id="authUsername" name="username" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="${text('usernamePlaceholder')}" data-i18n-placeholder="usernamePlaceholder" required></div>`}<div class="field">${authFieldLabel('authPassword','password',signup?'passwordSignupHelp':'passwordLoginHelp')}<input id="authPassword" name="password" type="password" autocomplete="${signup?'new-password':'current-password'}" placeholder="${signup?text('passwordPlaceholder'):text('password')}" data-i18n-placeholder="${signup?'passwordPlaceholder':'password'}" required ${signup?'minlength="12"':''}></div>${signup?`<p class="password-hint" data-i18n="passwordHint">${text('passwordHint')}</p>`:''}<button class="button-dark form-button" type="submit" data-i18n="${signup?'authCreateButton':'authLoginButton'}">${text(signup?'authCreateButton':'authLoginButton')} <span>↗</span></button><p class="form-feedback hidden" id="authFeedback" role="alert" aria-live="assertive"></p><div class="form-feedback-actions hidden" id="authFeedbackActions"></div>${signup?`<button type="button" class="text-button mobile-auth-option hidden" data-action="phone-otp-signup" data-i18n="mobileSignup">${text('mobileSignup')}</button>`:`<button type="button" class="text-button" data-action="forgot-password" data-i18n="forgotPassword">${text('forgotPassword')}</button><button type="button" class="text-button" data-action="email-otp-signin" data-i18n="emailCode">${text('emailCode')}</button><button type="button" class="text-button mobile-auth-option hidden" data-action="phone-otp-login" data-i18n="mobileSignin">${text('mobileSignin')}</button>`}</form>${googleOption}`);
    if(signup)attachUsernameField($('#authForm'));
    refreshPhoneAuthOption();
    if(API_BASE_URL&&GOOGLE_CLIENT_ID)renderGoogleButton();
  }
  async function refreshPhoneAuthOption() {
    if(!MOBILE_OTP_UI_ENABLED){
      $$('.mobile-auth-option').forEach((button)=>button.classList.add('hidden'));
      return;
    }
    const result=await apiRequest('/auth/methods',{}, {silent:true});
    phoneAuthMethods={
      phone_auth_enabled:result?.phone_auth_enabled===true,
      whatsapp_auth_enabled:result?.whatsapp_auth_enabled===true,
    };
    $$('.mobile-auth-option').forEach((button)=>button.classList.toggle('hidden',!phoneAuthMethods.phone_auth_enabled));
    const whatsappOption=$('.phone-channel-option[data-phone-channel="whatsapp"]');
    if(whatsappOption){
      whatsappOption.disabled=!phoneAuthMethods.whatsapp_auth_enabled;
      whatsappOption.querySelector('.channel-note')?.classList.toggle('hidden',phoneAuthMethods.whatsapp_auth_enabled);
    }
  }
  function phoneChannelPicker() {
    return `<div class="field"><label>${text('otpChannel')}</label><div class="role-picker"><button type="button" class="role-option phone-channel-option selected" data-phone-channel="sms">${text('smsChannel')}</button><button type="button" class="role-option phone-channel-option" data-phone-channel="whatsapp" ${phoneAuthMethods.whatsapp_auth_enabled?'':'disabled'}>${text('whatsappChannel')} <small class="channel-note ${phoneAuthMethods.whatsapp_auth_enabled?'hidden':''}">${text('whatsappUnavailable')}</small></button></div><input type="hidden" name="channel" value="sms"></div>`;
  }
  function attachPhoneChannelPicker(form) {
    if(!form)return;
    $$('.phone-channel-option',form).forEach((button)=>button.addEventListener('click',()=>{
      if(button.disabled)return;
      form.elements.channel.value=button.dataset.phoneChannel;
      $$('.phone-channel-option',form).forEach((option)=>option.classList.toggle('selected',option===button));
    }));
  }
  function emailOtpRequestModal(email='') {
    showModal(`<div class="modal-kicker">SIGN IN WITH A CODE</div><h2 id="modalTitle">Get a one-time code.</h2><p>We’ll email a six-digit sign-in code if your address has a verified account. New accounts need to verify their email first.</p><form class="modal-form" id="emailOtpRequestForm"><div class="field"><label for="emailOtpEmail">Email address</label><input id="emailOtpEmail" name="email" type="email" autocomplete="email" value="${escapeHtml(email)}" required></div><button class="button-dark form-button" type="submit">Send sign-in code <span>↗</span></button></form><button type="button" class="text-button" data-action="email-otp-back">Use password instead</button>`);
  }
  function emailOtpVerifyModal(email) {
    showModal(`<div class="modal-kicker">SIGN IN WITH A CODE</div><h2 id="modalTitle">Check your email.</h2><p>If an eligible account matches <b>${escapeHtml(email)}</b>, a six-digit code is on its way. It expires in 10 minutes.</p><form class="modal-form" id="emailOtpVerifyForm" data-email="${escapeHtml(email)}"><div class="field"><label for="emailOtpCode">Sign-in code</label><input id="emailOtpCode" name="code" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" placeholder="000000" required></div><button class="button-dark form-button" type="submit">Verify and sign in <span>↗</span></button></form><button type="button" class="text-button" data-action="email-otp-resend" data-email="${escapeHtml(email)}">Send a new code</button><button type="button" class="text-button" data-action="email-otp-back">Use password instead</button>`);
  }
  function phoneSignupModal() {
    showModal(`<div class="modal-kicker">CREATE ACCOUNT WITH MOBILE</div><h2 id="modalTitle">Start with your number.</h2><p data-phone-channel-description>${text('smsCodeSent')}</p><form class="modal-form" id="phoneSignupRequestForm"><div class="role-picker"><button type="button" class="role-option selected" data-phone-role="buyer">Shopper</button><button type="button" class="role-option" data-phone-role="seller">Seller</button></div><input type="hidden" name="account_type" value="buyer">${phoneChannelPicker()}<div class="field"><label for="phoneSignupName">Your name</label><input id="phoneSignupName" name="display_name" autocomplete="name" minlength="2" maxlength="120" required></div><div class="field hidden" id="phoneSignupStoreField"><label for="phoneSignupStore">Shop name</label><input id="phoneSignupStore" name="store_name" minlength="2" maxlength="160" placeholder="Your shop name" disabled></div><div class="field"><label for="phoneSignupDistrict">District (optional)</label><select id="phoneSignupDistrict" name="location"><option value="">Choose your district</option>${districts.map((district)=>`<option value="${escapeHtml(district)}">${escapeHtml(district)}</option>`).join('')}</select></div><div class="field"><label for="phoneSignupNumber">Mobile number</label><div class="phone-input"><span>+91</span><input id="phoneSignupNumber" name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" pattern="[6-9][0-9]{9}" maxlength="10" placeholder="9876543210" required></div></div><button class="button-dark form-button" type="submit">Send verification code <span>↗</span></button></form>`);
    attachPhoneChannelPicker($('#phoneSignupRequestForm'));
    attachUsernameField($('#phoneSignupRequestForm'));
    $$('#phoneSignupRequestForm [data-phone-role]').forEach((button)=>button.addEventListener('click',()=>{const seller=button.dataset.phoneRole==='seller';$('#phoneSignupRequestForm [name="account_type"]').value=seller?'seller':'buyer';$$('#phoneSignupRequestForm [data-phone-role]').forEach((item)=>item.classList.toggle('selected',item===button));$('#phoneSignupStoreField').classList.toggle('hidden',!seller);$('#phoneSignupStore').disabled=!seller;$('#phoneSignupStore').required=seller;}));
    $$('#phoneSignupRequestForm [data-phone-channel]').forEach((button)=>button.addEventListener('click',()=>{$('[data-phone-channel-description]').textContent=text(button.dataset.phoneChannel==='whatsapp'?'whatsappCodeSent':'smsCodeSent');}));
  }
  function phoneLoginModal() {
    showModal(`<div class="modal-kicker">MOBILE SIGN IN</div><h2 id="modalTitle">Sign in with your number.</h2><p data-phone-channel-description>${text('smsCodeLogin')}</p><form class="modal-form" id="phoneLoginRequestForm">${phoneChannelPicker()}<div class="field"><label for="phoneLoginNumber">Mobile number</label><div class="phone-input"><span>+91</span><input id="phoneLoginNumber" name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" pattern="[6-9][0-9]{9}" maxlength="10" placeholder="9876543210" required></div></div><button class="button-dark form-button" type="submit">Send sign-in code <span>↗</span></button></form>`);
    attachPhoneChannelPicker($('#phoneLoginRequestForm'));
    $$('#phoneLoginRequestForm [data-phone-channel]').forEach((button)=>button.addEventListener('click',()=>{$('[data-phone-channel-description]').textContent=text(button.dataset.phoneChannel==='whatsapp'?'whatsappCodeLogin':'smsCodeLogin');}));
  }
  function phoneCodeModal(phone, signup, details={}, channel='sms') {
    const target=signup?'phoneSignupVerifyForm':'phoneLoginVerifyForm';
    const profile=signup?`<input type="hidden" name="display_name" value="${escapeHtml(details.display_name||'')}"><input type="hidden" name="username" value="${escapeHtml(details.username||'')}"><input type="hidden" name="account_type" value="${escapeHtml(details.account_type||'buyer')}"><input type="hidden" name="store_name" value="${escapeHtml(details.store_name||'')}"><input type="hidden" name="location" value="${escapeHtml(details.location||'')}">`:'';
    const codePrompt=text(channel==='whatsapp'?'whatsappCodePrompt':'smsCodePrompt');
    showModal(`<div class="modal-kicker">${signup?'VERIFY MOBILE NUMBER':'MOBILE SIGN IN'}</div><h2 id="modalTitle">Enter your ${channel==='whatsapp'?'WhatsApp':'SMS'} code.</h2><p>${codePrompt} <b>+91 ${escapeHtml(phone)}</b>.</p><form class="modal-form" id="${target}" data-phone="${escapeHtml(phone)}">${profile}<div class="field"><label for="phoneOtpCode">One-time code</label><input id="phoneOtpCode" name="code" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{4,10}" maxlength="10" placeholder="123456" required></div><button class="button-dark form-button" type="submit">${signup?'Verify and create account':'Verify and sign in'} <span>↗</span></button></form>`);
  }
  async function renderGoogleButton() {
    try {
      if(!googleScriptPromise)googleScriptPromise=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://accounts.google.com/gsi/client';script.async=true;script.onload=resolve;script.onerror=()=>reject(new Error('Google Identity Services failed to load.'));document.head.append(script);});
      await googleScriptPromise;
      const container=$('#googleSignInButton');
      if(!container||!window.google?.accounts?.id)return;
      if(!googleIdentityInitialized){
        window.google.accounts.id.initialize({client_id:GOOGLE_CLIENT_ID,callback:handleGoogleCredential,locale:currentLanguage==='ta'?'ta':'en'});
        googleIdentityInitialized=true;
      }
      const buttonWidth=Math.max(200,Math.min(320,Math.floor(container.getBoundingClientRect().width)));
      container.replaceChildren();
      window.google.accounts.id.renderButton(container,{theme:currentTheme==='dark'?'filled_black':'outline',size:'medium',text:'continue_with',shape:'rectangular',width:buttonWidth});
    } catch(error) {
      googleScriptPromise=null;
      toast(GOOGLE_ONLY_AUTH?'Google sign-in could not load. Please try again later.':'Google sign-in could not load. Please use email and password.');
      console.error(error);
    }
  }
  async function handleGoogleCredential(response) {
    const form=$('#authForm')||$('#googleAuthForm');
    if(!response.credential||!form)return;
    const values=Object.fromEntries(new FormData(form));
    const accountType=form.dataset.mode==='signup'?values.role:undefined;
    const result=await apiRequest('/auth/google',{method:'POST',body:JSON.stringify({credential:response.credential,account_type:accountType})});
    if(!result)return;
    await continueAfterAuthentication(result,'Signed in with Google.');
  }
  function showOnboardingReminder() {
    const reminder=$('#onboardingReminder');
    if(!reminder)return;
    const completion=profileBasicsCompletion(state.user);
    const dismissed=state.user&&localStorage.getItem(profileChecklistSeenKey(state.user))==='seen';
    reminder.classList.toggle('hidden',!state.user||Boolean(dismissed));
    if(!state.user||dismissed)return;
    $('#onboardingReminderTitle').textContent=text(completion.complete?'profileChecklistUpdate':'profileChecklistTitle');
    $('#onboardingReminderProgress').textContent=text('profileChecklistProgress').replace('{done}',completion.done).replace('{total}',completion.total);
    $('#onboardingReminderMeter').style.width=`${Math.round(completion.done/completion.total*100)}%`;
    $('[data-action="resume-onboarding"]',reminder).textContent=text(completion.complete?'profileChecklistReview':'accountSetupResume');
  }
  function profileChecklistSeenKey(user) {
    return `mle-profile-checklist:${user.id}:v${PROFILE_CHECKLIST_VERSION}`;
  }
  function markProfileChecklistSeen(user=state.user) {
    if(user)localStorage.setItem(profileChecklistSeenKey(user),'seen');
  }
  function profileBasicsCompletion(user=state.user) {
    if(!user)return {done:0,total:3,complete:false};
    // Keep this list role-neutral. Adding a new required profile field here
    // automatically surfaces the optional reminder to existing accounts.
    const items=[
      {key:'profileChecklistName',complete:Boolean(String(user.name||user.display_name||'').trim())},
      {key:'profileChecklistUsername',complete:Boolean(String(user.username||'').trim())},
      {key:'profileChecklistDistrict',complete:Boolean(String(user.profileDistrict||user.shopping_district_name||'').trim())},
    ];
    const done=items.filter((item)=>item.complete).length;
    return {done,total:items.length,complete:done===items.length,items};
  }
  function profileBasicsComplete(user=state.user) {
    return profileBasicsCompletion(user).complete;
  }
  function sellerShopSetupReminderMarkup() {
    return `<section class="dashboard-section seller-shop-setup-reminder"><div><h3>${text('shopSetupReminderTitle')}</h3><p>${text('shopSetupReminderBody')}</p><p>${text('shopSetupReminderPosts')}</p></div><button class="button-dark" data-page="my-shop">${text('shopSetupReminderAction')} <span>↗</span></button></section>`;
  }
  function clearSellerShopSetupStatus() {
    state.sellerShopSetupUserId=null;
    state.sellerShopMediaReady=null;
    state.sellerShopSetupCheckPromise=null;
  }
  async function checkSellerShopSetupStatus(userId) {
    if(!API_BASE_URL||state.user?.id!==userId||state.user?.role!=='seller'||state.user?.sellerStatus!=='active')return;
    if(state.sellerShopSetupUserId===userId&&state.sellerShopMediaReady!==null)return;
    if(state.sellerShopSetupCheckPromise){
      await state.sellerShopSetupCheckPromise;
      if(state.user?.id!==userId||state.sellerShopSetupUserId===userId&&state.sellerShopMediaReady!==null)return;
    }
    const request=apiRequest('/seller/gallery');
    state.sellerShopSetupCheckPromise=request;
    const result=await request;
    if(state.sellerShopSetupCheckPromise===request)state.sellerShopSetupCheckPromise=null;
    if(!result||state.user?.id!==userId)return;
    state.sellerShopSetupUserId=userId;
    state.sellerShopMediaReady=(result.items||[]).some((item)=>item.media_kind==='shop_photo'||item.media_kind==='shop_video');
    const profile=$('#view-profile');
    if(profile&&!profile.classList.contains('hidden'))renderPage('profile');
  }
  function profileChecklistMarkup(user=state.user) {
    const progress=profileBasicsCompletion(user);
    return `<div><b>${text('profileChecklistTitle')}</b><p>${text('profileChecklistProgress').replace('{done}',progress.done).replace('{total}',progress.total)}</p><ul class="profile-checklist">${progress.items.map((item)=>`<li class="${item.complete?'complete':''}"><span aria-hidden="true">${item.complete?'✓':'○'}</span>${text(item.key)}</li>`).join('')}</ul><p>${text('profileChecklistOptional')}</p></div>`;
  }
  function accountSetupModal(user=state.user) {
    if(!user)return;
    markProfileChecklistSeen(user);
    const draft=accountSetupDraft?.userId===user.id?accountSetupDraft:null;
    const draftValues=draft?.values||{};
    const name=draftValues.display_name??user.name??user.display_name??'';
    const username=draftValues.username??user.username??'';
    const location=draftValues.location??user.profileDistrict??user.shopping_district_name??'';
    const bio=draftValues.bio??user.bio??'';
    const options=districts.map((district)=>`<option value="${escapeHtml(district)}" ${location===district?'selected':''}>${escapeHtml(districtLabel(district))}</option>`).join('');
    $('#onboardingReminder')?.classList.add('hidden');
    showModal(`<div class="modal-kicker">${text('accountSetupStepOne')}</div><h2 id="modalTitle">${text('accountSetupTitle')}</h2><p>${text('accountSetupIntro')}</p><div class="onboarding-progress" id="accountSetupProgress" role="progressbar" aria-valuemin="1" aria-valuemax="2" aria-valuenow="1" aria-label="${text('accountSetupStepOne')}"><span class="active"></span><span></span></div><form class="modal-form" id="accountSetupForm" data-step="1">
      <section class="onboarding-step" data-step-content="1"><div class="field"><label for="onboardingName">${text('accountSetupName')}</label><input id="onboardingName" name="display_name" autocomplete="name" value="${escapeHtml(name)}" minlength="2" maxlength="120" required></div></section>
      <section class="onboarding-step hidden" data-step-content="2"><p class="onboarding-privacy-note">${text('accountSetupPrivacyNotice')}</p><div class="field"><label for="onboardingDistrict">${text('accountSetupDistrict')}</label><select id="onboardingDistrict" name="location" required><option value="">${text('accountSetupDistrict')}</option>${options}</select></div><div class="field"><label for="onboardingBio">${text('accountSetupBio')}</label><textarea id="onboardingBio" name="bio" maxlength="500">${escapeHtml(bio)}</textarea></div><div class="field"><label for="onboardingPhoto">${text('accountSetupPhoto')}</label><input id="onboardingPhoto" name="file" type="file" accept="image/jpeg,image/png,image/webp"></div><p class="field-hint">JPEG, PNG, or WebP · up to 5 MB. This photo is private to your account.</p></section>
      <div class="onboarding-actions"><button type="button" class="text-button hidden" data-action="account-setup-back">${text('accountSetupBack')}</button><button type="button" class="button-dark" data-action="account-setup-next">${text('accountSetupNext')} <span>↗</span></button><button type="submit" class="button-dark hidden" id="accountSetupFinish">${text('accountSetupFinish')} <span>↗</span></button></div><button type="button" class="text-button onboarding-signout" data-action="close-modal">${text('accountSetupCancel')}</button></form>`);
    attachUsernameField($('#accountSetupForm'),username);
    $('#onboardingName').closest('.field').after($('#accountUsername').closest('.username-field'));
    if(draft)setAccountSetupStep(draft.step);
  }
  function setAccountSetupStep(step) {
    const form=$('#accountSetupForm');
    if(!form)return;
    form.dataset.step=String(step);
    $$('.onboarding-step',form).forEach((section)=>section.classList.toggle('hidden',section.dataset.stepContent!==String(step)));
    $('#accountSetupProgress').setAttribute('aria-label',text(step===1?'accountSetupStepOne':'accountSetupStepTwo'));
    $('#accountSetupProgress').setAttribute('aria-valuenow',String(step));
    $('#accountSetupProgress').innerHTML=`<span class="${step===1?'active':''}"></span><span class="${step===2?'active':''}"></span>`;
    $('[data-action="account-setup-back"]',form).classList.toggle('hidden',step===1);
    $('[data-action="account-setup-next"]',form).classList.toggle('hidden',step===2);
    $('#accountSetupFinish').classList.toggle('hidden',step===1);
  }
  function sellerUpgradeModal() {
    const location=state.user?.profileDistrict||state.user?.location||'';
    const options=districts.map((district)=>`<option value="${escapeHtml(district)}" ${location===district?'selected':''}>${escapeHtml(districtLabel(district))}</option>`).join('');
    const districtField=districts.includes(location)?`<input type="hidden" name="location" value="${escapeHtml(location)}">`:`<div class="field"><label for="upgradeDistrict">${text('accountSetupDistrict')}</label><select id="upgradeDistrict" name="location" required><option value="">${text('accountSetupDistrict')}</option>${options}</select></div>`;
    showModal(`<div class="modal-kicker">SELLER ONBOARDING</div><h2 id="modalTitle">${text('upgradeSellerTitle')}</h2><p>${text('upgradeSellerIntro')} You’ll add your shop and business details in the seller application next.</p><form class="modal-form" id="sellerUpgradeForm"><input type="hidden" name="store_name" value="${escapeHtml(state.user?.name||'')}" />${districtField}<button class="button-dark form-button">Continue to seller application <span>↗</span></button></form>`);
  }
  function forgotPasswordModal() {
    showModal(`<div class="modal-kicker">ACCOUNT RECOVERY</div><h2 id="modalTitle">Reset your password.</h2><p>We’ll send instructions if an account matches that email.</p><form class="modal-form" id="passwordResetRequestForm"><div class="field"><label for="resetEmail">Email address</label><input id="resetEmail" name="email" type="email" autocomplete="email" required></div><button class="button-dark form-button" type="submit">Send instructions <span>↗</span></button></form>`);
  }
  function verificationPendingModal(identifier, newlyCreated=false) {
    const accountIdentifier = identifier ? `<b>${escapeHtml(identifier)}</b>` : 'your account';
    if(newlyCreated){emailVerificationOtpModal(identifier);return;}
    showModal(`<div class="modal-kicker">EMAIL VERIFICATION</div><h2 id="modalTitle">Verify your email to continue.</h2><p>The email linked to ${accountIdentifier} needs verification. We’ll send a six-digit code to confirm it.</p><button class="button-dark form-button" data-action="send-verification-code" data-identifier="${escapeHtml(identifier)}">Send verification code <span>↗</span></button>`);
  }
  function emailVerificationOtpModal(identifier) {
    const destination=identifier.includes('@')?`<b>${escapeHtml(identifier)}</b>`:`the email linked to <b>${escapeHtml(identifier)}</b>`;
    showModal(`<div class="modal-kicker">VERIFY YOUR EMAIL</div><h2 id="modalTitle">Enter your verification code.</h2><p>We sent a six-digit code to ${destination}. It expires in 10 minutes.</p><form class="modal-form" id="emailVerificationOtpForm" data-identifier="${escapeHtml(identifier)}"><div class="field"><label for="emailVerificationCode">Email verification code</label><input id="emailVerificationCode" name="code" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" placeholder="000000" required></div><button class="button-dark form-button" type="submit">Verify email and continue <span>↗</span></button></form><button type="button" class="text-button" data-action="send-verification-code" data-identifier="${escapeHtml(identifier)}">Send a new code</button>`);
  }
  function passwordResetModal(token) {
    showModal(`<div class="modal-kicker">ACCOUNT RECOVERY</div><h2 id="modalTitle">Choose a new password.</h2><p>Use at least 12 characters. This link can only be used once.</p><form class="modal-form" id="passwordResetConfirmForm" data-token="${escapeHtml(token)}"><div class="field"><label for="newPassword">New password</label><input id="newPassword" name="new_password" type="password" minlength="12" maxlength="128" autocomplete="new-password" required></div><button class="button-dark form-button" type="submit">Update password <span>↗</span></button></form>`);
  }
  function updateSignupRole(role) {
    const form=$('#authForm')||$('#googleAuthForm'); if(!form)return; form.querySelector('[name=role]').value=role;
    $$('.role-option',form).forEach((button)=>button.classList.toggle('selected',button.dataset.role===role));
    const storeField=$('#storeName')?.closest('.field');
    if(GOOGLE_ONLY_AUTH){
      if(role==='seller'&&!storeField)form.querySelector('[name=role]').insertAdjacentHTML('afterend','<div class="field"><label for="storeName">Your shop name</label><input id="storeName" name="storeName" maxlength="160" placeholder="Your shop name"><small class="field-hint">This is how your store will appear to shoppers.</small></div>');
      const updatedStoreField=$('#storeName')?.closest('.field');
      if(updatedStoreField){updatedStoreField.classList.toggle('hidden',role!=='seller');$('#storeName').disabled=role!=='seller';$('#storeName').required=role==='seller';}
      return;
    }
    if(storeField)storeField.remove();
  }
  function supportInfoModal() {
    showModal('<div class="modal-kicker">HELP & SUPPORT</div><h2 id="modalTitle">We’re here to help.</h2><p>For Product Store questions, email our support team. For general information, visit MakeLifeEasy.</p><a class="button-dark support-site-link" href="mailto:info@makelifeeasy.co.in">info@makelifeeasy.co.in <span>↗</span></a><a class="text-link support-site-link" href="https://www.makelifeeasy.co.in" target="_blank" rel="noreferrer">www.makelifeeasy.co.in ↗</a>');
  }
  function findPlan(id) { return plans.find((plan)=>plan.id===id); }
  function selectPlan(id) {
    const plan=findPlan(id); if(!plan)return;
    if(!state.user){pendingPlanId=plan.id;closeModal();authModal('signup','seller');toast(`Create a seller account to start with ${plan.name}.`);return;}
    if(state.user.role!=='seller'){toast('Seller tools are for seller accounts.');return;}
    if(!PREVIEW_MODE){toast('Your free seller package is active. Marketing packages are coming soon.');return;}
    state.user.planId=plan.id;persist();closeModal();renderPage('profile');toast(`${plan.name} package selected.`);
  }
  async function apiRequest(path, options={}, {silent=false,onError}={}) {
    if(!API_BASE_URL) return null;
    try {
      const method=(options.method||'GET').toUpperCase();
      const headers={...(options.body instanceof FormData?{}:{'content-type':'application/json'}),...(options.headers||{})};
      if(csrfToken&&!['GET','HEAD','OPTIONS'].includes(method))headers['X-CSRF-Token']=csrfToken;
      const response=await fetch(`${API_BASE_URL.replace(/\/$/,'')}${path}`,{...options,method,credentials:'include',headers});
      const data=await response.json().catch(()=>({}));
      if(data.csrf_token)csrfToken=data.csrf_token;
      if(!response.ok){const error=new Error(data.error?.message||data.message||'The API could not complete that request.');error.status=response.status;throw error;}
      return data;
    } catch(error){const handled=onError?.(error)===true;if(!handled&&!silent)toast(error.message||'Please try again in a moment.');return null;}
  }
  function adaptApiUser(user) {
    const membership=user?.seller_memberships?.[0];
    return user?{
      id:user.id,
      name:user.display_name,
      username:user.username,
      email:user.email,
      phone:user.phone_number||null,
      role:user.is_superadmin?'superadmin':user.is_admin||user.account_type==='admin'?'admin':user.account_type==='seller'?'seller':user.account_type,
      emailVerified:user.email_verified===true,
      profileSetupComplete:user.profile_setup_complete===true,
      avatarUrl:user.has_avatar?`${API_BASE_URL}/users/me/avatar`:null,
      storeName:membership?.seller_name||'',
      sellerId:membership?.seller_id||null,
      sellerSlug:membership?.seller_slug||null,
      sellerStatus:membership?.seller_status||null,
      storeAvatarUrl:membership?.seller_avatar_url||null,
      bio:user.bio||'',
      shopBio:membership?.bio||'',
      profileDistrict:user.shopping_district_name||'',
      location:membership?.location||user.shopping_district_name||'Chennai',
      deliveryRadiusKm:Number(membership?.delivery_radius_km||0),
      deliveryOver30:membership?.delivery_over_30===true||membership?.delivery_over_30===1,
      contactEnabled:membership?.contact_enabled===true||membership?.contact_enabled===1,
      followerCount:Number(membership?.follower_count||user.follower_count||0),
      innovateScore:Number(user.innovate_score||0),
      sellerScore:Number(membership?.seller_score||0),
    }:null;
  }
  function roleLandingPage(user) {
    if(['admin','superadmin'].includes(user?.role))return 'profile';
    if(user?.role==='seller')return 'my-shop';
    if(['buyer','shopper'].includes(user?.role)&&user.sellerId)return 'my-shop';
    return 'home';
  }
  function adaptApiProduct(item) {
    const typeByCode={food:'Food',textiles:'Textiles',home:'Home',fresh:'Fresh',bike:'Bike',beauty:'Beauty','wall-art':'Wall art','fan-art':'Fan art'};
    return {id:item.id,variantId:item.variant.id,availableQuantity:item.variant.available_quantity,sellerId:item.seller.id,sellerSlug:item.seller.slug,seller:item.seller.display_name,sellerDistrict:item.seller.district||'',sellerAvatarUrl:item.seller.avatar_url||null,deliveryRadiusKm:Number(item.seller.delivery_radius_km||0),deliveryOver30:item.seller.delivery_over_30===true,sellerContactEnabled:item.seller.contact_enabled===true,followerCount:Number(item.seller.follower_count||0),name:item.name,price:item.variant.price_paise/100,oldPrice:item.variant.compare_at_price_paise?item.variant.compare_at_price_paise/100:null,unit:item.variant.unit_label,type:typeByCode[item.category.code]||'All',categoryCode:item.category.code,category:item.category.name,categoryNameTa:item.category.name_ta||'',image:item.media_url||'',mediaType:item.media_type,description:item.description,createdAt:item.created_at||'',rating:'New',likeCount:Number(item.like_count||0),liked:false,gallery:item.gallery||[]};
  }
  async function openSellerProfile(slug,{pushHistory=true}={}) {
    if(!slug||!API_BASE_URL)return;
    closeModal();
    if(pushHistory){
      const routeUrl=new URL('/',window.location.origin);
      routeUrl.hash=`shop/${encodeURIComponent(slug)}`;
      window.history.pushState({},'',routeUrl);
    }
    state.publicShop=null;
    renderPage('shop');
    const result=await apiRequest(`/sellers/${encodeURIComponent(slug)}`,{}, {silent:true});
    if(!result?.seller){
      state.publicShop={unavailable:true};
      renderPublicShop();
      return;
    }
    state.publicShop={...result,sellerSlug:slug};
    renderPublicShop();
    window.scrollTo({top:0,behavior:'smooth'});
  }
  function publicShopCarouselMarkup(items, kind, title, autoAdvance=false) {
    if(!items.length)return '';
    const slides=items.map((item,index)=>`<article class="shop-media-slide ${index===0?'active':''}" data-shop-slide="${kind}" aria-hidden="${index!==0}">${item.media_type==='video'?`<video src="${escapeHtml(item.media_url)}" controls muted playsinline preload="metadata" aria-label="${escapeHtml(item.alt_text||title)}"></video>`:`<img src="${escapeHtml(item.media_url)}" alt="${escapeHtml(item.alt_text||title)}" loading="${index===0?'eager':'lazy'}">`}${item.caption?`<p>${escapeHtml(item.caption)}</p>`:''}</article>`).join('');
    return `<section class="public-shop-media-section"><div class="section-heading"><div><div class="eyebrow plain">OUR SHOP</div><h2>${title}</h2></div><div class="shop-carousel-controls"><button type="button" class="text-button" data-action="shop-carousel-prev" data-carousel="${kind}" aria-label="Previous ${title}">←</button><span data-carousel-position="${kind}">1 / ${items.length}</span><button type="button" class="text-button" data-action="shop-carousel-next" data-carousel="${kind}" aria-label="Next ${title}">→</button>${autoAdvance?`<button type="button" class="text-button" data-action="shop-carousel-pause" data-carousel="${kind}" aria-pressed="false">Pause</button>`:''}</div></div><div class="shop-media-carousel" data-shop-carousel="${kind}" ${autoAdvance?'data-auto-advance="true"':''}>${slides}</div></section>`;
  }
  function setShopCarouselSlide(carousel, nextIndex) {
    const slides=[...carousel.querySelectorAll('.shop-media-slide')];
    if(!slides.length)return;
    const index=(nextIndex+slides.length)%slides.length;
    slides.forEach((slide,slideIndex)=>{
      slide.classList.toggle('active',slideIndex===index);
      slide.setAttribute('aria-hidden',String(slideIndex!==index));
      const video=slide.querySelector('video');
      if(video&&slideIndex!==index)video.pause();
    });
    const position=carousel.parentElement.querySelector(`[data-carousel-position="${carousel.dataset.shopCarousel}"]`);
    if(position)position.textContent=`${index+1} / ${slides.length}`;
    carousel.dataset.activeIndex=String(index);
  }
  function startShopPhotoCarouselTimer() {
    clearInterval(state.publicShopCarouselTimer);
    const carousel=$('#view-shop [data-shop-carousel="shop_photo"][data-auto-advance="true"]');
    if(!carousel||carousel.querySelectorAll('.shop-media-slide').length<2||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    state.publicShopCarouselTimer=setInterval(()=>{
      if(document.hidden||carousel.matches(':hover,:focus-within')||carousel.dataset.autoPaused==='true')return;
      const index=Number(carousel.dataset.activeIndex||0);
      setShopCarouselSlide(carousel,index+1);
    },3000);
  }
  function renderPublicShop() {
    const target=$('#view-shop');
    if(!target)return;
    clearInterval(state.publicShopCarouselTimer);
    const data=state.publicShop;
    if(!data){
      target.innerHTML=`<div class="public-shop-loading"><span class="eyebrow">${text('profileRoleSeller')}</span><h1>${text('shopPageTitle')}</h1><p class="faint">Loading shop…</p></div>`;
      return;
    }
    if(data.unavailable||!data.seller){
      target.innerHTML=`<div class="empty-state public-shop-empty"><span>⌂</span><h1>${text('shopPageNotFound')}</h1><button class="button-dark" data-page="home">${text('shopGoDiscover')} <span>↗</span></button></div>`;
      return;
    }
    const {seller}=data;
    const products=(data.products||[]).map(adaptApiProduct);
    const shopVideos=(data.gallery||[]).filter((item)=>item.media_kind==='shop_video');
    const shopPhotos=(data.gallery||[]).filter((item)=>item.media_kind==='shop_photo');
    const productVideos=(data.posts||[]).filter((post)=>post.attachment_video_url);
    const shopOwner=state.user?.role==='seller'&&state.user?.sellerStatus==='active'&&state.user?.sellerId===seller.id;
    const delivery=seller.delivery_over_30?text('delivery30Plus'):seller.delivery_radius_km?text('deliveryKm').replace('{km}',seller.delivery_radius_km):text('deliveryZero');
    const map=data.map_url?`<a class="text-link" href="${escapeHtml(data.map_url)}" target="_blank" rel="noopener noreferrer">${text('locateSeller')} ↗</a>`:'';
    const message=seller.contact_enabled?`<button class="button-dark" data-action="message-maker" data-id="${escapeHtml(seller.id)}">${text('messageSeller')} <span>↗</span></button>`:'';
    const isFollowing=state.following.includes(seller.id);
    const follow=state.user&&state.user.sellerId!==seller.id?`<button class="follow-button ${isFollowing?'following':''}" data-action="follow" data-id="${escapeHtml(seller.id)}" aria-pressed="${isFollowing}">${isFollowing?text('followingSellerAction'):`${text('followSellerAction')} +`}</button>`:'';
    target.innerHTML=`<article class="public-shop-page">
      <button class="text-link public-shop-back" data-action="shop-history-back">← ${text('backToResults')}</button>
      <div class="public-shop-ad">
        <div class="public-shop-brand"><span class="eyebrow">${text('shopPublicLabel')}</span><span class="shop-district">${escapeHtml(districtLabel(seller.district||'TAMIL NADU'))} · ${text('profileRoleSeller')}</span></div>
        <div class="public-shop-intro">${profileAvatar({name:seller.display_name},'S',seller.avatar_url)}<div><h1>${escapeHtml(seller.display_name)}</h1><p class="shop-owner">${escapeHtml(seller.owner_name||'')} ${seller.owner_username?`· @${escapeHtml(seller.owner_username)}`:''}</p></div></div>
        <p class="public-shop-description">${escapeHtml(seller.business_description||seller.bio||text('shopPageTitle'))}</p>
        <div class="public-shop-stats"><button class="seller-followers-link" data-action="seller-followers" data-id="${escapeHtml(seller.slug)}">${Number(seller.follower_count||0)} ${text(Number(seller.follower_count||0)===1?'follower':'followers')}</button><span>${text('sellerScore')} ${Number(seller.seller_score||0)}</span><span>${escapeHtml(delivery)}</span></div><small class="score-context">${text('sellerScoreContext')}</small>
        <div class="profile-actions"><button class="button-dark" data-action="shop-products">${text('shopBrowse')} <span>↓</span></button>${follow}${message}${map}</div>
        <p class="public-shop-note">${text('shopDeliveryNote')}</p>
      </div>
      ${publicShopCarouselMarkup(shopVideos,'shop_video','Shop videos')}
      ${publicShopCarouselMarkup(shopPhotos,'shop_photo','Shop photos',true)}
      <section class="public-shop-listings" id="publicShopListings"><div class="section-heading"><div><div class="eyebrow plain">${text('profileRoleSeller')}</div><h2>Products</h2><p class="public-shop-media-note">${currentLanguage==='ta'?'பொருளின் கூடுதல் புகைப்படங்களும் வீடியோக்களும் View details-இலும் ஒன்றாகக் காட்டப்படும்.':'Product photos and videos are also grouped under View details.'}</p></div><div class="shop-listing-actions">${shopOwner?'<button class="shop-media-add-button" type="button" data-action="seller-add-product-media" aria-label="Add product photos or videos"><span aria-hidden="true">＋</span> Add media</button>':''}<button class="text-link" data-action="share-public-shop" data-id="${escapeHtml(seller.slug)}">${text('shopSharePublicTitle')} ↗</button></div></div>
        <div class="product-grid">${products.map(productCard).join('')||`<p class="faint">${currentLanguage==='ta'?'இந்தக் கடையில் பொருட்கள் இன்னும் வெளியிடப்படவில்லை.':'This shop is getting ready to publish its first products.'}</p>`}</div>
      </section>
      ${productVideos.length?`<section class="public-shop-reels"><div class="section-heading"><div><div class="eyebrow plain">WATCH</div><h2>Product videos</h2></div></div><div class="shop-reels-grid">${productVideos.map((post)=>shopProductVideoMarkup(post,seller.display_name||'Shop')).join('')}</div></section>`:''}
    </article>`;
    startShopPhotoCarouselTimer();
  }
  function sellerApplicationWorkspaceMarkup(user) {
    const application=state.sellerApplication;
    const submitted=application?.status==='submitted';
    const rejected=application?.status==='rejected';
    const status=submitted?'Waiting for admin approval':rejected?'Changes requested':'Application not submitted';
    const message=submitted
      ?'Your application is with the admin review team. You remain a shopper while it is under review; seller publishing and order tools unlock only after approval. We will also notify you when there is a decision.'
      :rejected
        ?'Your account remains a shopper. Review the feedback below, update your application, and resubmit it for admin review.'
        :user.sellerId
          ?'Your seller application has not been submitted yet. Complete the required shop details so an administrator can review it. Your account remains a shopper until approval.'
          :'Use your existing shopper account to apply. Seller tools and permissions are granted only after an administrator approves your application.';
    const applicationContent=application
      ?sellerApplicationFormMarkup(user)
      :user.sellerId
        ?`<section class="dashboard-section" id="sellerApplicationEntry"><button class="button-dark" data-action="seller-application">Complete seller application <span>↗</span></button></section>`
        :`<section class="dashboard-section"><div class="dashboard-section-head"><h2>Start your seller application</h2></div><p class="faint">Tell us about your shop to begin admin review. This does not change your account role.</p><button class="button-dark" data-action="upgrade-seller">Start application <span>↗</span></button></section>`;
    return `<header class="my-shop-hero"><div><span class="eyebrow">SHOPPER · SELLER APPLICATION</span><h1>My Shop</h1><p>Your seller application and review status live here. Your personal profile stays separate.</p></div></header><section class="dashboard-section seller-approval-notice" aria-live="polite"><div class="dashboard-section-head"><h2>Seller application</h2><span>${status}</span></div><p>${message}</p>${submitted?'<p class="faint">Check Notifications for the approval or rejection notice. You can continue shopping while you wait.</p><button class="text-link" data-action="notifications">Open notifications ↗</button>':''}</section>${applicationContent}`;
  }
  function csvCell(value) {
    let cell=String(value??'');
    if(/^[\s\uFEFF]*[=+\-@]/.test(cell))cell=`'${cell}`;
    return `"${cell.replaceAll('"','""')}"`;
  }
  function downloadCsv(filename,headers,rows) {
    const csv='\uFEFF'+[headers,...rows].map((row)=>row.map(csvCell).join(',')).join('\r\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a');
    link.href=url;
    link.download=filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  async function fetchAllSellerPages(path) {
    const items=[];
    let offset=0;
    while(true){
      const response=await apiRequest(`${path}?limit=100&offset=${offset}`,{}, {silent:true});
      if(!response){
        toast(path==='/seller/orders'
          ?'The complete order export could not be loaded. Please try again.'
          :path==='/seller/products'
            ?'Your product list could not be loaded. Please try again.'
            :'The complete product export could not be loaded. Please try again.');
        return null;
      }
      items.push(...(response.items||[]));
      if(response.next_offset===null||response.next_offset===undefined)return items;
      if(!Number.isSafeInteger(response.next_offset)||response.next_offset<=offset){
        toast('The export stopped because the server returned an invalid page sequence.');
        return null;
      }
      offset=response.next_offset;
    }
  }
  function sellerGalleryManagerMarkup(items, products) {
    const shopItems=items.filter((item)=>item.media_kind==='shop_video'||item.media_kind==='shop_photo');
    const productGalleryItems=items.filter((item)=>item.media_kind==='product_photo');
    const card=(item,groupItems)=>`<article class="seller-gallery-item" data-gallery-item="${escapeHtml(item.id)}"><div class="seller-gallery-preview">${item.media_type==='video'?`<video src="${escapeHtml(item.media_url)}" controls muted playsinline preload="metadata"></video>`:`<img src="${escapeHtml(item.media_url)}" alt="${escapeHtml(item.alt_text||'Shop gallery photo')}" loading="lazy">`}</div><div class="seller-gallery-tools"><b>${item.media_kind==='shop_video'?'Shop video':item.media_kind==='shop_photo'?'Shop photo':escapeHtml(item.product_name||'Product photo')}</b><form class="seller-gallery-alt-form" data-id="${escapeHtml(item.id)}"><label>Caption<input name="caption" maxlength="300" value="${escapeHtml(item.caption||'')}" placeholder="Caption shown to shoppers"></label><label>Image description<input name="alt_text" maxlength="200" value="${escapeHtml(item.alt_text||'')}" placeholder="Describe this image"></label><button class="text-link">Save details</button></form><div class="seller-gallery-item-actions"><button type="button" class="text-button" data-action="seller-gallery-order" data-id="${escapeHtml(item.id)}" data-direction="-1" aria-label="Move earlier" ${groupItems[0]?.id===item.id?'disabled':''}>Move up ↑</button><button type="button" class="text-button" data-action="seller-gallery-order" data-id="${escapeHtml(item.id)}" data-direction="1" aria-label="Move later" ${groupItems.at(-1)?.id===item.id?'disabled':''}>Move down ↓</button><button type="button" class="text-button archive-product-action" data-action="seller-gallery-delete" data-id="${escapeHtml(item.id)}">Delete</button></div><form class="seller-gallery-replace-form" data-id="${escapeHtml(item.id)}"><label>Replace file<input type="file" name="file" accept="${item.media_type==='video'?'video/mp4,video/webm':'image/jpeg,image/png,image/webp'}" required></label><button class="text-link">Replace</button></form></div></article>`;
    const shopPhotos=shopItems.filter((item)=>item.media_kind==='shop_photo');
    const shopVideos=shopItems.filter((item)=>item.media_kind==='shop_video');
    const productsMarkup=products.map((product)=>{
      const productItems=productItemsFor(productGalleryItems,product.id);
      return `<section class="seller-gallery-product-group"><h3>${escapeHtml(product.name)}</h3><div class="seller-gallery-grid">${productItems.map((item)=>card(item,productItems)).join('')||'<p class="faint">No additional product photos yet.</p>'}</div></section>`;
    }).join('');
    return `<section class="dashboard-section seller-gallery-manager"><div class="dashboard-section-head"><div><h2>Shop media</h2><p class="faint">Upload shop photos and videos, add product images, edit captions and descriptions, replace files, and control display order. Photos advance every three seconds on the public shop; videos only play when a shopper presses play.</p></div></div><form class="seller-gallery-upload-form" id="sellerGalleryUploadForm"><label>Gallery<select name="media_kind"><option value="shop_video">Shop videos</option><option value="shop_photo">Shop photos</option><option value="product_photo">Product photos</option></select></label><label class="seller-gallery-product-select hidden">Product<select name="product_id"><option value="">Select a product</option>${products.map((product)=>`<option value="${escapeHtml(product.id)}">${escapeHtml(product.name)}</option>`).join('')}</select></label><label>Caption<input name="caption" maxlength="300" placeholder="Optional caption for shoppers"></label><label>Choose files<input type="file" name="files" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" multiple required></label><small>Photos: JPEG, PNG or WebP up to 10 MB each. Videos: MP4 or WebM up to 40 MB each. Uploading the same file again will trigger a duplicate confirmation.</small><button class="button-dark" type="submit">Upload selected media</button></form><div class="seller-gallery-group"><h3>Shop videos · ${shopVideos.length}</h3><div class="seller-gallery-grid">${shopVideos.map((item)=>card(item,shopVideos)).join('')||'<p class="faint">Add a shop video to introduce your business.</p>'}</div></div><div class="seller-gallery-group"><h3>Shop photos · ${shopPhotos.length}</h3><div class="seller-gallery-grid">${shopPhotos.map((item)=>card(item,shopPhotos)).join('')||'<p class="faint">Add shop photos to tell shoppers about your business.</p>'}</div></div><div class="seller-gallery-group"><h3>Product photo galleries</h3>${productsMarkup||'<p class="faint">Publish a product before adding its extra photos.</p>'}</div></section>`;
  }
  function productItemsFor(items, productId) {
    return items.filter((item)=>item.product_id===productId);
  }
  function sellerMediaProducts() {
    const publicProducts=(state.publicShop?.products||[]).map(adaptApiProduct);
    return [...new Map([...publicProducts,...state.products]
      .filter((product)=>product.sellerId===state.user?.sellerId&&Number(product.availableQuantity)>0)
      .map((product)=>[product.id,product])).values()];
  }
  function openSellerProductMediaOptions() {
    if(state.user?.role!=='seller'||state.user?.sellerStatus!=='active')return;
    const products=sellerMediaProducts();
    if(!products.length){toast('Add an active, in-stock product before adding product photos or videos.');renderPage('my-shop');return;}
    showModal(`<div class="modal-kicker">PRODUCT MEDIA</div><h2 id="modalTitle">Add photos or a product video.</h2><p>Choose the product first. Product photos appear in its gallery; a product video is published as a shoppable update linked to that product.</p><form class="modal-form seller-product-media-form" id="sellerProductMediaForm"><div class="field"><label for="sellerProductMediaProduct">Product (required)</label><select id="sellerProductMediaProduct" name="product_id" required><option value="">Choose a product</option>${products.map((product)=>`<option value="${escapeHtml(product.id)}">${escapeHtml(product.name)}</option>`).join('')}</select></div><div class="seller-product-media-actions"><button type="button" class="button-dark" data-action="seller-product-media-choice" data-mode="photos">＋ Add product photos</button><button type="button" class="text-button" data-action="seller-product-media-choice" data-mode="post">＋ Create product update / video</button></div></form>`);
  }
  function focusProductGalleryUpload(productId) {
    const form=$('#sellerGalleryUploadForm');
    if(!form)return;
    form.elements.media_kind.value='product_photo';
    form.querySelector('.seller-gallery-product-select')?.classList.remove('hidden');
    form.elements.product_id.value=productId;
    form.scrollIntoView({behavior:'smooth',block:'center'});
    form.elements.files.focus({preventScroll:true});
  }
  async function exportShopOrders() {
    const orders=await fetchAllSellerPages('/seller/orders');
    if(!orders)return;
    const rows=orders.flatMap((order)=>(
      (order.items?.length?order.items:[{}]).map((item)=>[
        order.order_number,order.status,order.created_at,order.buyer_name,
        order.address_name,order.address_phone,order.address_line,
        order.address_district,order.address_postal_code,item.product_name,
        item.unit_label,item.quantity,Number(item.unit_price_paise||0)/100,
        Number(item.line_total_paise||0)/100,Number(order.total_paise||0)/100,
        order.payment_method,
      ])
    ));
    downloadCsv('my-shop-orders.csv',[
      'Order number','Status','Placed at','Shopper name','Delivery name',
      'Delivery phone','Delivery address','District','PIN code','Product',
      'Unit','Quantity','Unit price INR','Line total INR','Order total INR',
      'Payment method',
    ],rows);
    toast(`Downloaded ${orders.length} order record(s). Keep delivery details private.`);
  }
  async function exportShopProducts() {
    const items=await fetchAllSellerPages('/seller/products');
    if(!items)return;
    downloadCsv('my-shop-products.csv',[
      'Product ID','Variant ID','Name','Category','Price INR','Unit',
      'Available quantity','Status','Created at',
    ],items.map((product)=>[
      product.id,product.variant?.id,product.name,product.category?.name,
      Number(product.variant?.price_paise||0)/100,product.variant?.unit_label,
      product.variant?.available_quantity,product.status,product.created_at,
    ]));
    toast(`Downloaded ${items.length} product record(s).`);
  }
  function exportShopMetrics(seller,productSummary,orderSummary) {
    const rows=[
      ['Shop name',seller.display_name],
      ['Shop district',seller.district],
      ['Active product records',productSummary.total],
      ['Low-stock records (1–5 units)',productSummary.low_stock],
      ['Out-of-stock records',productSummary.out_of_stock],
      ['Followers',seller.follower_count],
      ['Seller score',seller.seller_score],
      ['Total orders',orderSummary.total_orders],
      ['New orders awaiting action',orderSummary.placed_orders],
      ['Orders in progress',orderSummary.in_progress_orders],
      ['Delivered orders',orderSummary.delivered_orders],
      ['Cancelled orders',orderSummary.cancelled_orders],
      ['Self-delivery radius (km)',seller.delivery_radius_km],
      ['Self-delivery over 30 km',seller.delivery_over_30?'Yes':'No'],
      ['Shopper messages enabled',seller.contact_enabled?'Yes':'No'],
      ['Generated at',new Date().toISOString()],
    ];
    downloadCsv('my-shop-metrics.csv',['Metric','Value'],rows);
    toast('Downloaded the latest shop metrics.');
  }
  async function renderMyShopDashboard(target) {
    if(!state.user){
      target.innerHTML='<div class="empty-state"><span>⌂</span><h2>My Shop starts with your account.</h2><p>Sign in or create a shopper account to apply to sell.</p><button class="button-dark" data-action="auth-login">Sign in <span>↗</span></button><button class="text-button" data-action="auth-signup">Create account</button></div>';
      return;
    }
    if(state.user.role!=='seller') {
      target.innerHTML=sellerApplicationWorkspaceMarkup(state.user);
      return;
    }
    if(state.user.sellerStatus!=='active'){
      target.innerHTML=sellerApplicationWorkspaceMarkup(state.user);
      return;
    }
    target.innerHTML='<div class="public-shop-loading"><span class="eyebrow">SELLER WORKSPACE</span><h1>My Shop</h1><p class="faint">Loading your shop dashboard…</p></div>';
    let sellerData,inventoryItems,ordersResponse,galleryResponse;
    if(API_BASE_URL){
      if(!state.user.sellerSlug){
        target.innerHTML='<div class="empty-state"><h2>Your shop details are unavailable.</h2><p>Refresh your account and try again. Seller tools remain protected.</p><button class="button-dark" data-page="my-shop">Try again</button></div>';
        return;
      }
      [sellerData,inventoryItems,ordersResponse,galleryResponse]=await Promise.all([
        apiRequest(`/sellers/${encodeURIComponent(state.user.sellerSlug)}`,{}, {silent:true}),
        apiRequest('/seller/products?limit=100&offset=0',{}, {silent:true}),
        apiRequest('/seller/orders?limit=100&offset=0',{}, {silent:true}),
        apiRequest('/seller/gallery',{}, {silent:true}),
      ]);
      if(!sellerData?.seller||!inventoryItems||!ordersResponse||!galleryResponse){
        target.innerHTML='<div class="empty-state"><h2>Your shop dashboard could not be loaded.</h2><p>Please check your connection and try again. Your products and orders have not been changed.</p><button class="button-dark" data-page="my-shop">Retry <span>↻</span></button></div>';
        return;
      }
    } else {
      sellerData={seller:{display_name:state.user.storeName||state.user.name,slug:state.user.sellerSlug,follower_count:state.user.followerCount,seller_score:state.user.sellerScore,delivery_radius_km:state.user.deliveryRadiusKm,delivery_over_30:state.user.deliveryOver30,contact_enabled:state.user.contactEnabled},products:state.products.filter((item)=>item.sellerId===(state.user.sellerId||state.user.id)),posts:[]};
      inventoryItems={items:sellerData.products,posts:[],total:sellerData.products.length,summary:{total:sellerData.products.length,low_stock:0,out_of_stock:0}};
      ordersResponse={items:[],total:0,summary:{total_orders:0,placed_orders:0,in_progress_orders:0,delivered_orders:0,cancelled_orders:0}};
      galleryResponse={items:[]};
    }
    const seller=sellerData.seller;
    const products=(inventoryItems.items||[]).map(adaptApiProduct);
    state.myShopProducts=products;
    const productSummary=inventoryItems.summary||{total:Number(inventoryItems.total||products.length),low_stock:0,out_of_stock:0};
    const orderSummary=ordersResponse.summary||{total_orders:Number(ordersResponse.total||0),placed_orders:0,in_progress_orders:0,delivered_orders:0,cancelled_orders:0};
    state.myShopMetrics={seller,productSummary,orderSummary};
    state.products=[...products,...state.products.filter((item)=>!products.some((product)=>product.id===item.id))];
    const taggableProducts=products.filter((product)=>Number(product.availableQuantity||0)>0);
    const posts=inventoryItems.posts||sellerData.posts||[];
    state.myShopPosts=posts;
    state.myShopGallery=galleryResponse.items||[];
    state.sellerShopSetupUserId=state.user.id;
    state.sellerShopMediaReady=state.myShopGallery.some((item)=>item.media_kind==='shop_photo'||item.media_kind==='shop_video');
    const postCards=posts.map((post)=>`<article class="seller-post-manage-card"><div class="seller-post-manage-media">${communityPostMediaMarkup(post,seller.display_name||'Shop')}</div><div class="seller-post-manage-body"><p>${escapeHtml(post.body||'Shop update')}</p><small>${new Date(post.created_at).toLocaleDateString()} · ♡ ${Number(post.like_count||0)} · ↻ ${Number(post.repost_count||0)}</small>${post.product_id?`<button class="idea-product" data-action="product" data-id="${escapeHtml(post.product_id)}"><span>${escapeHtml(post.product_name||'Tagged product')}</span><b>View product ↗</b></button>`:''}<form class="seller-post-tag-form" data-id="${escapeHtml(post.id)}"><label>Product tag<select name="product_id" required><option value="">Choose product (required)</option>${taggableProducts.map((product)=>`<option value="${escapeHtml(product.id)}" ${product.id===post.product_id?'selected':''}>${escapeHtml(product.name)}</option>`).join('')}</select></label><button class="text-link">Save tag</button></form><div class="seller-gallery-item-actions"><button type="button" class="text-button" data-action="edit-community-post" data-id="${escapeHtml(post.id)}">Edit description</button><button type="button" class="text-button archive-product-action" data-action="delete-community-post" data-id="${escapeHtml(post.id)}">Remove video/post</button></div></div></article>`).join('');
    const recentOrders=(ordersResponse.items||[]).slice(0,5);
    const deliveryLabel=seller.delivery_over_30?text('delivery30Plus'):Number(seller.delivery_radius_km||0)?text('deliveryKm').replace('{km}',seller.delivery_radius_km):text('deliveryZero');
    target.innerHTML=`<header class="my-shop-hero"><div><span class="eyebrow">PRIVATE SELLER WORKSPACE</span><h1>${escapeHtml(seller.display_name||'My Shop')}</h1><p>Shop performance, products, orders, customer delivery settings, and share tools in one place.</p></div><div class="my-shop-actions"><button class="button-dark" data-action="add-product">+ Add product</button><button class="text-link" data-action="share-shop">Share shop ↗</button><button class="text-link" data-action="seller-profile" data-id="${escapeHtml(seller.slug||'')}">View public shop ↗</button></div></header><section class="my-shop-dashboard"><div class="my-shop-dashboard-heading"><div><span class="eyebrow">SHOP OVERVIEW</span><h2>Your shop at a glance</h2></div><small>Live account and order data</small></div><div class="my-shop-stats"><article><small>ACTIVE PRODUCTS</small><b>${Number(productSummary.total||0)}</b><span>${Number(productSummary.low_stock||0)} low stock · ${Number(productSummary.out_of_stock||0)} out of stock</span></article><article><small>ALL ORDERS</small><b>${Number(orderSummary.total_orders||0)}</b><span>${Number(orderSummary.placed_orders||0)} need your attention</span></article><article><small>IN PROGRESS</small><b>${Number(orderSummary.in_progress_orders||0)}</b><span>${Number(orderSummary.delivered_orders||0)} delivered</span></article><button type="button" class="my-shop-followers-card" data-action="seller-followers" data-id="${escapeHtml(seller.slug||'')}" aria-label="View shop followers"><small>SHOP FOLLOWERS</small><b>${Number(seller.follower_count||0)}</b></button></div><p class="my-shop-data-note">Order totals are account-wide. Product inventory and orders are securely loaded for your shop only.</p></section><section class="dashboard-section"><div class="dashboard-section-head"><div><h2>Recent orders</h2><p class="faint">Latest ${Math.min(5,Number(orderSummary.total_orders||0))} of ${Number(orderSummary.total_orders||0)} total orders.</p></div><button class="text-link" data-action="view-orders" data-mode="seller">Manage all orders ↗</button></div>${recentOrders.length?`<div class="my-shop-recent-orders">${recentOrders.map((order)=>`<article><div><b>${escapeHtml(order.order_number)}</b><small>${new Date(order.created_at).toLocaleString()} · ${(order.items||[]).length} item(s)</small></div><span class="profile-role-tag">${escapeHtml(orderStatusLabel(order.status))}</span><strong>${money(Number(order.total_paise||0)/100)}</strong></article>`).join('')}</div>`:'<p class="faint">No orders yet. New customer orders will appear here.</p>'}</section><section class="dashboard-section"><div class="dashboard-section-head"><div><h2>Products</h2><p class="faint">Manage listings, prices, stock, and visibility.</p></div><button class="text-link" data-action="add-product">+ Add product</button></div><div class="creator-post-grid seller-upload-grid">${products.map(sellerUploadMarkup).join('')||'<p class="faint">Your first product will appear here.</p>'}</div></section><section class="dashboard-section"><div class="dashboard-section-head"><div><h2>Shop updates</h2><p class="faint">Manage product-tagged photos and videos.</p></div><button class="shop-media-add-button" type="button" data-action="seller-add-product-media" aria-label="Add product photos or videos"><span aria-hidden="true">＋</span> Add media</button><span class="faint">${posts.length} published</span></div><div class="seller-post-manage-list">${postCards||'<p class="faint">Your published shop updates will appear here.</p>'}</div></section><section class="dashboard-section"><div class="dashboard-section-head"><div><h2>Delivery &amp; contact</h2><p class="faint">Current self-delivery area: ${escapeHtml(deliveryLabel)} · shopper messages ${seller.contact_enabled?'on':'off'}.</p></div></div><form class="delivery-settings-form" id="sellerDeliveryForm">${deliverySettingsMarkup({delivery_radius_km:seller.delivery_radius_km,delivery_over_30:seller.delivery_over_30})}<button class="button-dark form-button" type="submit">Save delivery area <span>↗</span></button></form><form class="seller-contact-form" id="sellerContactForm"><label class="seller-policy-check"><input type="checkbox" name="contact_enabled" ${seller.contact_enabled?'checked':''}><span>${text('allowShopperMessages')}</span></label><button class="button-dark form-button" type="submit">${text('saveContactPreference')} <span>↗</span></button></form></section><section class="dashboard-section"><div class="dashboard-section-head"><div><h2>Download shop records</h2><p class="faint">Export complete order and product history as CSV, or download a snapshot of your shop metrics.</p></div></div><div class="my-shop-export-actions"><button class="text-button" data-action="export-shop-orders">Download all orders CSV</button><button class="text-button" data-action="export-shop-products">Download products CSV</button><button class="text-button" data-action="export-shop-metrics">Download shop metrics CSV</button></div><p class="my-shop-data-note">Order CSVs include delivery contact and address details required to fulfil orders. Store downloaded files securely and share them only with people who need them.</p></section><section class="dashboard-section"><div class="dashboard-section-head"><h2>Shop operations</h2><button class="text-link" data-action="view-orders" data-mode="seller">Manage orders ↗</button></div><p class="faint">Update order status, respond to customer orders, check your followers, or share your public storefront.</p></section>`;
    target.querySelector('.dashboard-section')?.insertAdjacentHTML('beforebegin',sellerGalleryManagerMarkup(state.myShopGallery,products));
    if(state.sellerGalleryIntent){
      const {productId}=state.sellerGalleryIntent;
      state.sellerGalleryIntent=null;
      focusProductGalleryUpload(productId);
    }
    target.querySelector('.my-shop-actions')?.insertAdjacentHTML('afterbegin','<button class="text-button" data-action="edit-shop-profile">Edit shop profile</button>');
    if(!state.sellerShopMediaReady)target.querySelector('.my-shop-hero')?.insertAdjacentHTML('afterend',sellerShopSetupReminderMarkup());
    const productSection=[...target.querySelectorAll('.dashboard-section')].find((section)=>section.querySelector('.seller-upload-grid'));
    if(productSection){
      const count=Number(productSummary.total||0);
      const heading=productSection.querySelector('.dashboard-section-head h2');
      if(heading)heading.textContent=`My products · ${count}`;
      productSection.querySelector('.dashboard-section-head [data-action="add-product"]')?.remove();
      productSection.querySelector('.seller-upload-grid')?.replaceWith(Object.assign(document.createElement('div'),{
        className:'my-shop-products-summary',
        innerHTML:`<p><span>Find a product to update its listing, stock, photos, or videos.</span></p><button type="button" class="button-dark" data-action="manage-shop-products">Manage products <span>↗</span></button>`,
      }));
    }
  }
  async function renderMyShop() {
    const target=$('#view-my-shop');
    if(!target)return;
    if(!PREVIEW_MODE){
      await renderMyShopDashboard(target);
      return;
    }
    if(state.user?.role!=='seller'){
      target.innerHTML='<div class="empty-state"><span>⌂</span><h2>My Shop is for seller accounts.</h2><p>Apply to sell from your profile to unlock seller tools.</p><button class="button-dark" data-page="profile">Open my profile <span>↗</span></button></div>';
      return;
    }
    target.innerHTML='<div class="public-shop-loading"><span class="eyebrow">SELLER WORKSPACE</span><h1>My Shop</h1><p class="faint">Loading your products and shoppable posts…</p></div>';
    let sellerData=null;
    let inventoryItems=null;
    if(API_BASE_URL&&state.user.sellerSlug){[sellerData,inventoryItems]=await Promise.all([
      apiRequest(`/sellers/${encodeURIComponent(state.user.sellerSlug)}`,{}, {silent:true}),
      apiRequest('/seller/products',{}, {silent:true}),
    ]);}
    if(!sellerData?.seller){sellerData={seller:{display_name:state.user.storeName||state.user.name,slug:state.user.sellerSlug},products:state.products.filter((item)=>item.sellerId===(state.user.sellerId||state.user.id)),posts:[]};}
    const products=(inventoryItems?.items||sellerData.products||[]).map(adaptApiProduct);
    state.products=[...products,...state.products.filter((item)=>!products.some((product)=>product.id===item.id))];
    const pending=state.user.sellerStatus!=='active';
    const taggableProducts=products.filter((product)=>Number(product.availableQuantity||0)>0);
    const postCards=(inventoryItems?.posts||sellerData.posts||[]).map((post)=>`<article class="seller-post-manage-card"><div class="seller-post-manage-media">${communityPostMediaMarkup(post, sellerData.seller.display_name||'Shop')}</div><div class="seller-post-manage-body"><p>${escapeHtml(post.body||'Shop update')}</p><small>${new Date(post.created_at).toLocaleDateString()} · ♡ ${Number(post.like_count||0)} · ↻ ${Number(post.repost_count||0)}</small>${post.product_id?`<button class="idea-product" data-action="product" data-id="${escapeHtml(post.product_id)}"><span>${escapeHtml(post.product_name||'Tagged product')}</span><b>View product ↗</b></button>`:''}<form class="seller-post-tag-form" data-id="${escapeHtml(post.id)}"><label>Product tag<select name="product_id"><option value="">No product tag</option>${taggableProducts.map((product)=>`<option value="${escapeHtml(product.id)}" ${product.id===post.product_id?'selected':''}>${escapeHtml(product.name)}</option>`).join('')}</select></label><button class="text-link">Save tag</button></form></div></article>`).join('');
    target.innerHTML=`<header class="my-shop-hero"><div><span class="eyebrow">PRIVATE SELLER WORKSPACE</span><h1>${escapeHtml(sellerData.seller.display_name||'My Shop')}</h1><p>Manage your listings and the photos or reels customers can shop from.</p></div><div class="my-shop-actions">${!pending?'<button class="button-dark" data-action="add-product">+ Add product</button>':''}<button class="text-link" data-action="share-shop">Share shop ↗</button><button class="text-link" data-action="seller-profile" data-id="${escapeHtml(sellerData.seller.slug||'')}">View public shop ↗</button></div></header>${pending?`<section class="dashboard-section seller-approval-notice"><h2>Application ${escapeHtml(state.user.sellerStatus||'pending')}</h2><p>Your product publishing and shoppable seller posts unlock after admin approval.</p><button class="text-link" data-page="profile">Review seller application ↗</button></section>`:`<div class="my-shop-stats"><article><small>ACTIVE PRODUCTS</small><b>${products.length}</b></article><button type="button" class="my-shop-followers-card" data-action="seller-followers" data-id="${escapeHtml(sellerData.seller.slug||'')}" aria-label="${currentLanguage==='ta'?'கடைப் பின்தொடர்பவர்களைக் காண்க':'View shop followers'}"><small>SHOP FOLLOWERS</small><b>${Number(sellerData.seller.follower_count||0)}</b></button><article><small>SELLER SCORE</small><b>${Number(sellerData.seller.seller_score||state.user.sellerScore||0)}</b></article></div><section class="dashboard-section"><div class="dashboard-section-head"><div><h2>Products</h2><p class="faint">Create, update price and stock, or archive a listing.</p></div><button class="text-link" data-action="add-product">+ Add product</button></div><div class="creator-post-grid seller-upload-grid">${products.map(sellerUploadMarkup).join('')||'<p class="faint">Your first product will appear here.</p>'}</div></section><section class="dashboard-section"><div class="dashboard-section-head"><div><h2>Shoppable photos &amp; reels</h2><p class="faint">Tag a product so viewers can open its order page. Remove a tag any time.</p></div><span class="faint">Add each update from its product above.</span></div><div class="seller-post-manage-list">${postCards||'<p class="faint">Your published shop posts and reels will appear here.</p>'}</div></section><section class="dashboard-section"><div class="dashboard-section-head"><h2>Orders</h2><button class="text-link" data-action="view-orders" data-mode="seller">Manage orders ↗</button></div></section>`}`;
  }
  function sellerShopUrl(slug) {
    const url=new URL('/',window.location.origin);
    url.hash=`shop/${encodeURIComponent(slug)}`;
    return url.toString();
  }
  async function openShopShare(slug,publicShopShare=false) {
    if(!slug)return;
    const link=sellerShopUrl(slug);
    const shareTitle=publicShopShare?text('shopSharePublicTitle'):text('shopShareTitle');
    const publicSeller=state.publicShop?.seller?.slug===slug?state.publicShop.seller:null;
    const shopName=publicSeller?.display_name||state.user?.storeName||'';
    const shopDistrict=districtLabel(publicSeller?.district||state.user?.profileDistrict||state.user?.location||'Tamil Nadu');
    showModal(`<div class="shop-share-layout"><div class="modal-kicker">${shareTitle}</div><h2 id="modalTitle">${shareTitle}</h2><p>${text('shopShareIntro')}</p><div class="shop-ad-poster" id="shopAdPoster"><span class="eyebrow">${text('shopPublicLabel')}</span><h3>${escapeHtml(shopName)}</h3><p>${escapeHtml(shopDistrict)}</p><img id="shopShareQr" alt="${text('shopQrAlt')}" width="224" height="224"><span class="shop-poster-scan">${currentLanguage==='ta'?'கடையைப் பார்க்க QR குறியீட்டை ஸ்கேன் செய்யுங்கள்':'Scan to visit this shop'}</span><small>${escapeHtml(link)}</small><b class="shop-poster-brand"><span aria-hidden="true">m</span> MakeLifeEasy <strong>Product Store</strong></b></div><label class="field shop-share-link"><span class="field-hint">${shareTitle}</span><input id="shopShareUrl" readonly value="${escapeHtml(link)}"></label><div class="shop-share-actions"><button class="button-dark" data-action="copy-shop-link">${text('shopCopyLink')}</button><a class="text-link" id="downloadShopQr" download="${escapeHtml(slug)}-shop-qr.png">${text('shopQrDownload')}</a><button class="text-link" id="shopPrintFlyer" data-action="print-shop-flyer" disabled>${text('shopPrintFlyer')}</button></div></div>`);
    try {
      const image=await QRCode.toDataURL(link,{errorCorrectionLevel:'Q',margin:2,width:448,color:{dark:'#182118',light:'#ffffff'}});
      const qr=$('#shopShareQr');
      if(qr&&$('#shopShareUrl')?.value===link){qr.src=image;await qr.decode();}
      const download=$('#downloadShopQr');
      if(download&&$('#shopShareUrl')?.value===link)download.href=image;
      const printButton=$('#shopPrintFlyer');
      if(printButton&&qr?.naturalWidth>0)printButton.disabled=false;
    } catch(error) {
      console.error('Could not generate shop QR code.',error);
      toast(text('shopQrUnavailable'));
    }
  }
  async function openCommunityProfile(userId,{pushHistory=false}={}) {
    if(!userId)return;
    if(pushHistory){const profileUrl=new URL('/',window.location.origin);profileUrl.hash=`member/${encodeURIComponent(userId)}`;window.history.pushState({},'',profileUrl);}
    const result=await apiRequest(`/community/users/${encodeURIComponent(userId)}`,{}, {silent:true});
    if(!result?.user){toast('This public profile could not be loaded.');return;}
    const user=result.user;
    const role=user.role==='seller'?text('profileRoleSeller'):user.role==='shopper'?text('profileRoleShopper'):user.role==='admin'?'Administrator':user.role==='superadmin'?'Superadmin':'Member';
    const scoreLabel=user.role==='seller'?'sellerScore':user.role==='shopper'?'innovatorScore':null;
    const scoreSummary=scoreLabel?` · ${text(scoreLabel)} ${Number(user.role==='seller'?user.seller_score:user.innovate_score||0)}`:'';
    const followButton=state.user&&state.user.id!==user.id?`<button class="follow-button ${user.viewer_follows?'following':''}" data-action="follow-shopper" data-id="${escapeHtml(user.id)}" data-following="${Boolean(user.viewer_follows)}">${user.viewer_follows?'Followed':'Follow +'}</button>`:'';
    const posts=(result.posts||[]).map((post)=>creatorPostMarkup(post,user.display_name)).join('');
    showModal(`<button class="text-link profile-back-button" type="button" data-action="profile-history-back">← ${text('back')}</button><div class="modal-kicker">${escapeHtml(districtLabel(user.district||'TAMIL NADU'))} · ${role}</div><h2 id="modalTitle">${escapeHtml(user.display_name)}</h2><p>@${escapeHtml(user.username)} · ${Number(user.follower_count)} ${text(Number(user.follower_count)===1?'follower':'followers')}${scoreSummary}</p><p>${escapeHtml(user.bio||'')}</p><div class="profile-actions">${user.seller_slug?`<button class="text-link" data-action="seller-profile" data-id="${escapeHtml(user.seller_slug)}">${text('shopProfile')} ↗</button>`:''}${followButton}</div><h3>${user.role==='seller'?'Shop updates':text('innovate')}</h3>${scoreLabel?`<p class="faint">${escapeHtml(text(user.role==='seller'?'sellerScoreRules':'scoreRules'))}</p>`:''}<div class="creator-post-grid">${posts||`<p class="faint">${currentLanguage==='ta'?'பகிரப்பட்ட பதிவுகள் இன்னும் இல்லை.':'No public posts yet.'}</p>`}</div>`);
  }
  async function openSellerFollowers(slug,offset=0) {
    if(!slug)return;
    showModal(`<div class="modal-kicker">${text('followers')}</div><h2 id="modalTitle">${text('shopFollowersTitle')}</h2><p class="faint">${text('exploreSellersLoading')}</p>`);
    const result=await apiRequest(`/sellers/${encodeURIComponent(slug)}/followers?limit=20&offset=${offset}`,{}, {silent:true});
    if(!result){$('#modalBody').insertAdjacentHTML('beforeend',`<p class="faint">${text('exploreSellersUnavailable')}</p>`);return;}
    const items=result.items||[];
    const total=Number(result.total||0);
    const start=total?offset+1:0;
    const end=offset+items.length;
    const pageText=currentLanguage==='ta'?`${total} பேரில் ${start}–${end} காட்டப்படுகிறது`:`Showing ${start}–${end} of ${total}`;
    showModal(`<div class="modal-kicker">${text('followers')}</div><h2 id="modalTitle">${text('shopFollowersTitle')}</h2>${items.length?`<div class="seller-followers-list">${items.map((user)=>`<button type="button" class="seller-follower-row" data-action="follower-profile" data-id="${escapeHtml(user.id)}" data-shop-slug="${escapeHtml(user.seller_slug||'')}"><span class="seller-follower-avatar">${escapeHtml((user.display_name||'M').slice(0,1).toUpperCase())}</span><span><b>${escapeHtml(user.display_name)}</b><small>@${escapeHtml(user.username)} · ${escapeHtml(districtLabel(user.district||'Tamil Nadu'))}</small></span><span aria-hidden="true">↗</span></button>`).join('')}</div><div class="seller-followers-pagination"><small>${pageText}</small><div><button type="button" class="text-link" data-action="seller-followers-page" data-id="${escapeHtml(slug)}" data-offset="${Math.max(0,offset-20)}" ${offset===0?'disabled':''}>${currentLanguage==='ta'?'முந்தையது':'Previous'}</button><button type="button" class="text-link" data-action="seller-followers-page" data-id="${escapeHtml(slug)}" data-offset="${Number(result.next_offset??offset)}" ${result.next_offset===null?'disabled':''}>${currentLanguage==='ta'?'அடுத்து':'Next'}</button></div></div>`:`<p class="faint">${text('shopFollowersEmpty')}</p>`}`);
  }
  async function openSellerFollowerProfile(userId,shopSlug) {
    if(shopSlug){await openSellerProfile(shopSlug);return;}
    await openCommunityProfile(userId,{pushHistory:true});
  }
  async function processAccountLink() {
    if(!API_BASE_URL)return;
    const url=new URL(window.location.href);const linkParams=new URLSearchParams(url.hash.slice(1));const verifyToken=linkParams.get('verify_token');const resetToken=linkParams.get('reset_token');
    const shopRoute=url.hash.match(/^#shop\/([a-z0-9-]{1,100})$/i);
    if(shopRoute){await openSellerProfile(decodeURIComponent(shopRoute[1]),{pushHistory:false});return;}
    const memberRoute=url.hash.match(/^#member\/([0-9a-f-]{36})$/i);
    if(memberRoute){await openCommunityProfile(decodeURIComponent(memberRoute[1]));return;}
    if(verifyToken){url.hash='';window.history.replaceState({},'',url);const result=await apiRequest('/auth/verify-email',{method:'POST',body:JSON.stringify({token:verifyToken})});if(result?.email_verified){if(state.user)state.user.emailVerified=true;persist();renderPage('profile');toast(result.message||'Your email is verified.');}return;}
    if(resetToken){url.hash='';window.history.replaceState({},'',url);passwordResetModal(resetToken);}
  }
  async function bootstrapApi() {
    if(!API_BASE_URL){
      if(!PREVIEW_MODE)showServiceNotice('Marketplace services are not configured yet. No demo products or orders are shown.');
      return;
    }
    showServiceNotice('Connecting to marketplace services…');
    const session=await apiRequest('/auth/me',{}, {silent:true});
    if(session?.user){state.user=adaptApiUser(session.user);syncUser();if(['admin','superadmin'].includes(state.user.role))renderPage('profile');if(!$('#welcomeScreen').classList.contains('hidden'))dismissWelcome(roleLandingPage(state.user));await loadPreferences();}
    await loadSellerApplication();
    const openPage=document.querySelector('.page-view:not(.hidden)')?.id;
    if(state.sellerApplication&&(openPage==='view-profile'||openPage==='view-my-shop'))renderPage(openPage==='view-my-shop'?'my-shop':'profile');
    const districtList=await apiRequest('/districts');
    if(Array.isArray(districtList)){
      const activeDistricts=districtList.filter((district)=>district.is_active);
      districtRecords=activeDistricts;
      districts=activeDistricts.map((district)=>district.name_en);
      tamilDistrictNames=new Map([
        ...previewTamilDistrictNames,
        ...activeDistricts.filter((district)=>district.name_ta).map((district)=>[district.name_en,district.name_ta]),
      ]);
      if(!districts.includes(state.district)&&districts.length)state.district=districts[0];
      syncLocation();
    }
    const categoryList=await apiRequest('/categories');
    if(Array.isArray(categoryList))categories=categoryList.filter((category)=>category.is_active);
    const catalog=await apiRequest('/products?limit=200');
    if(!catalog){showServiceNotice('Marketplace services are temporarily unavailable.');return;}
    if(!Array.isArray(catalog.items)){showServiceNotice('The product catalog is temporarily unavailable.');return;}
    state.products=catalog.items.map(adaptApiProduct);
    state.products.forEach((product)=>{product.liked=state.likedProducts.includes(product.id);});
    state.cart=state.cart.filter((id)=>state.products.some((product)=>product.id===id));persist();$('#cartCount').textContent=state.cart.length;
    if(state.user?.location&&districts.includes(state.user.location)){state.district=state.user.location;saveShoppingDistrict(state.district);syncLocation();}
    renderHomeGrid();
    if($('#view-explore')&&!$('#view-explore').classList.contains('hidden'))renderExplore();
    $('#previewBanner')?.remove();
    showOnboardingReminder();
    startNotificationPolling();
  }
  function showServiceNotice(message) {
    const banner=$('#previewBanner');
    if(!banner)return;
    const messageKey=message.includes('not configured')?'serviceNotConfigured':'serviceUnavailable';
    banner.dataset.serviceMessageKey=messageKey;
    applyLanguage();
  }
  async function loadPreferences() {
    const preferences=await apiRequest('/users/me/preferences',{}, {silent:true});
    state.saved=preferences?.saved_product_ids||[];
    state.following=preferences?.followed_seller_ids||[];
    state.likedProducts=preferences?.liked_product_ids||[];
    state.products.forEach((product)=>{product.liked=state.likedProducts.includes(product.id);});
  }
  async function loadSellerApplication() {
    if(!state.user?.sellerId||state.user?.role==='admin'||state.user?.role==='superadmin'){state.sellerApplication=null;return;}
    const result=await apiRequest('/seller/application',{}, {silent:true});
    state.sellerApplication=result?.application||null;
  }
  async function continueAfterAuthentication(result,message) {
    csrfToken=result.csrf_token;
    const authenticatedUser=adaptApiUser(result.user);
    if(accountSetupDraft?.userId!==authenticatedUser.id)accountSetupDraft=null;
    state.user=authenticatedUser;
    await loadPreferences();
    await loadSellerApplication();
    pendingPlanId=null;
    persist();syncUser();
    showOnboardingReminder();
    startNotificationPolling();
    closeModal();renderPage(roleLandingPage(authenticatedUser));toast(message);
  }
  async function submitAuth(form) {
    if(GOOGLE_ONLY_AUTH){toast('Use Google sign-in to access your account.');return;}
    const values=Object.fromEntries(new FormData(form)); const signup=form.dataset.mode==='signup';
    if(signup&&values.password.length<12){setFormFeedback(form,text('authTooShort'));return;}
    if(!API_BASE_URL){setFormFeedback(form,text('authServiceUnavailable'));return;}
    if(form.dataset.submitting==='true')return;
    const button=form.querySelector('button[type="submit"]');
    const idleContent=button?.innerHTML;
    form.dataset.submitting='true';
    form.setAttribute('aria-busy','true');
    if(button){button.disabled=true;button.innerHTML=`<span class="button-spinner" aria-hidden="true"></span>${text(signup?'authCreating':'authSigningIn')}`;}
    setFormFeedback(form,'');
    try{
      const apiUser=await apiRequest(signup?'/auth/signup':'/auth/login',{method:'POST',body:JSON.stringify(values)},{onError:(error)=>{
        if(!signup&&/verify your email address before signing in/i.test(error.message)){verificationPendingModal(values.username);return true;}
        if(signup&&error.status===409&&/account already exists/i.test(error.message)){
          setFormFeedback(form,text('authEmailExists'),'existing-email');
          return true;
        }
        if(signup&&error.status===409&&/username is already taken/i.test(error.message)){
          setFormFeedback(form,text('authUsernameTaken'));
          $('#accountUsername')?.focus();
          return true;
        }
        if(!signup&&error.status===404){setFormFeedback(form,text('authAccountMissing'),'missing-account');return true;}
        if(!signup&&error.status===401){setFormFeedback(form,text('authPasswordMismatch'),'wrong-password');return true;}
        const message=error instanceof TypeError?text('authNetworkError'):error.message||'Account request failed. Please try again.';
        setFormFeedback(form,message);
        return true;
      }});
      if(!apiUser)return;
      if(signup){verificationPendingModal(values.email,true);return;}
      await continueAfterAuthentication(apiUser,'Signed in successfully.');
    }catch(error){
      setFormFeedback(form,error instanceof TypeError?text('authNetworkError'):error.message||'Account request failed. Please try again.');
    }finally{
      form.dataset.submitting='false';
      form.removeAttribute('aria-busy');
      if(button){button.disabled=false;button.innerHTML=idleContent;}
    }
  }
  function setFormFeedback(form,message,actionType=''){
    const feedback=form?.querySelector('#authFeedback');
    if(!feedback)return;
    const actions=form.querySelector('#authFeedbackActions');
    feedback.textContent=message;
    feedback.classList.toggle('hidden',!message);
    feedback.classList.toggle('form-feedback-error',Boolean(message));
    if(actions){
      const actionMarkup=actionType==='existing-email'
        ?`<button type="button" class="text-button" data-action="auth-mode" data-mode="login">${text('authExistingSignIn')}</button><button type="button" class="text-button" data-action="email-otp-signin">${text('authUseEmailCode')}</button>`
        :actionType==='missing-account'
          ?`<button type="button" class="text-button" data-action="auth-mode" data-mode="signup">${text('authCreateAccountLink')}</button>`
          :actionType==='wrong-password'
            ?`<button type="button" class="text-button" data-action="forgot-password">${text('authResetPassword')}</button>`
            :'';
      actions.innerHTML=actionMarkup;
      actions.classList.toggle('hidden',!actionMarkup);
    }
    if(message)feedback.scrollIntoView({block:'nearest'});
  }
  function randomId() { return Math.random().toString(36).slice(2,10); }
  function closeAccountMenu() {
    $('#accountMenu')?.classList.add('hidden');
    $('#accountButton')?.setAttribute('aria-expanded','false');
  }
  function toggleAccountMenu() {
    const menu=$('#accountMenu');
    if(!menu||!state.user)return;
    if(!menu.classList.contains('hidden')){closeAccountMenu();return;}
    menu.setAttribute('aria-label',text('accountMenuTitle'));
    menu.innerHTML=`<div class="account-menu-heading"><b>${escapeHtml(state.user.name||text('accountMenuTitle'))}</b>${state.user.username?`<small>@${escapeHtml(state.user.username)}</small>`:''}</div><button type="button" role="menuitem" data-action="account-profile">${text('accountProfile')}</button><button type="button" class="account-menu-signout" role="menuitem" data-action="logout"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 17l5-5-5-5m5 5H3"></path><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"></path></svg>${text('accountSignOut')}</button>`;
    menu.classList.remove('hidden');
    $('#accountButton').setAttribute('aria-expanded','true');
    menu.querySelector('[data-action="account-profile"]')?.focus();
  }
  function ensureMobileMoreLinks() {
    const menu=$('#mobileMoreMenu');
    if(!menu)return;
    const pages=[
      {page:'following',icon:'◎',en:'Following',ta:'நீங்கள் பின்தொடர்பவை'},
      {page:'my-shop',icon:'⌂',en:'My Shop',ta:'என் கடை'},
      {page:'profile',icon:'◉',en:'My profile',ta:'என் சுயவிவரம்'},
      {page:'saved',icon:'♡',en:'Saved picks',ta:'சேமித்தவை'},
      {page:'careers',icon:'↗',en:'Deliver with us',ta:'விநியோகப் பணிகள்'},
    ];
    pages.forEach(({page,icon,en,ta})=>{
      let button=menu.querySelector(`[data-page="${page}"]`);
      if(!button){
        button=document.createElement('button');
        button.type='button';
        button.setAttribute('role','menuitem');
        button.dataset.page=page;
        const iconNode=document.createElement('span');
        iconNode.className='nav-icon';
        iconNode.setAttribute('aria-hidden','true');
        iconNode.textContent=icon;
        const labelNode=document.createElement('span');
        labelNode.className='nav-label';
        button.append(iconNode,labelNode);
        menu.append(button);
      }
      setButtonText(button,currentLanguage==='ta'?ta:en);
    });
  }
  function syncUser() {
    const user=state.user;$('#topAvatar').textContent=user?(user.name||user.storeName||'Y').slice(0,1).toUpperCase():'G';
    const operationsRole=['admin','superadmin'].includes(user?.role);
    const shopperRole=['buyer','shopper'].includes(user?.role);
    ensureMobileMoreLinks();
    $('.mobile-nav')?.classList.toggle('operations-mode',operationsRole);
    $$('.nav-link[data-page],.mobile-nav [data-page],.mobile-more-menu [data-page]').forEach((item)=>{
      const visible=!operationsRole||item.dataset.page==='profile';
      item.classList.toggle('hidden',!visible);
      item.setAttribute('aria-hidden',String(!visible));
    });
    $('#mobileMoreButton')?.classList.toggle('hidden',operationsRole);
    $('#mobileAdminNotifications')?.classList.toggle('hidden',!operationsRole);
    $$('.mobile-more-menu [data-page="saved"]').forEach((item)=>{
      const visible=!user||shopperRole;
      item.classList.toggle('hidden',!visible);
      item.setAttribute('aria-hidden',String(!visible));
    });
    $$('.sidebar .nav-link[data-page="saved"]').forEach((item)=>item.classList.toggle('hidden',Boolean(user&&!shopperRole)));
    $('.sidebar .side-section-head')?.classList.toggle('hidden',operationsRole);
    if(operationsRole){
      $('#mobileMoreMenu')?.classList.add('hidden');
      $('#mobileMoreMenu')?.removeAttribute('style');
      $('#mobileMoreButton')?.setAttribute('aria-expanded','false');
    }
    $$('.seller-workspace-nav').forEach((item)=>{
      const mobilePrimary=item.closest('.mobile-nav');
      const visible=!mobilePrimary&&['buyer','shopper','seller'].includes(user?.role);
      item.classList.toggle('hidden',!visible);
      item.setAttribute('aria-hidden',String(!visible));
    });
    $('#accountButton').title=user?`${user.name} · ${user.role}`:`${text('signIn')} / ${text('createAccount')}`;
    $('#accountButton').setAttribute('aria-label',user?text('accountProfile'):text('signIn'));
    $('#accountButton').setAttribute('aria-haspopup',user?'menu':'dialog');
    $('#accountButton').setAttribute('aria-expanded','false');
    $('#sellerCta').classList.toggle('hidden',operationsRole||shopperRole);
    $('#sellerCta').textContent=user?.role==='seller'?'Seller dashboard':'Open your store';
    $('#topMessages')?.classList.toggle('hidden',operationsRole||!COMMUNITY_FEATURES_ENABLED);
    $('#cartButton')?.classList.toggle('hidden',operationsRole||(!PREVIEW_MODE));
    $('#locationSwitch')?.classList.toggle('hidden',operationsRole);
    $('#topLocation')?.classList.toggle('hidden',operationsRole);
    $('#welcomeSigninButton')?.closest('.welcome-signin-prompt')?.classList.toggle('hidden',!!user);
    const welcomeSellerButton=$('#welcomeSellerButton');
    if(welcomeSellerButton){welcomeSellerButton.classList.toggle('hidden',operationsRole||shopperRole);welcomeSellerButton.textContent=user?operationsRole?'Open operations dashboard ↗':user.role==='seller'?'Open seller dashboard ↗':'View seller options ↗':'Start selling ↗';welcomeSellerButton.dataset.action=user?'welcome-profile':'welcome-signup';}
    showOnboardingReminder();
  }
  async function logout() {
    if(API_BASE_URL){const result=await apiRequest('/auth/logout',{method:'POST',body:'{}'});if(result===null)return;}
    window.google?.accounts?.id?.disableAutoSelect();
    clearInterval(notificationPollingTimer);notificationPollingTimer=null;updateNotificationBadge(0);
    closeAccountMenu();csrfToken=null;state.user=null;state.sellerApplication=null;state.myShopMetrics=null;clearSellerShopSetupStatus();accountSetupDraft=null;state.saved=[];state.following=[];state.likedProducts=[];persist();syncUser();$('#onboardingReminder')?.classList.add('hidden');closeModal();renderPage('profile');toast('You’re signed out.');
  }
  function syncLocation() {
    const label=`${districtLabel(state.district)}, ${currentLanguage==='ta'?'தமிழ்நாடு':'Tamil Nadu'}`;
    $('#locationName').textContent=label;$('#topLocationName').textContent=label;
    $('#locationSwitch').setAttribute('aria-label',currentLanguage==='ta'?`${label} பகுதியில் வாங்குகிறீர்கள். வேறு மாவட்டத்தைத் தேர்ந்தெடுக்கவும்.`:`Shopping in ${label}. Choose another district.`);
  }
  function saveShoppingDistrict(district) {
    try { localStorage.setItem('mle-product-store-shopping-district',district); } catch(error) { console.error('Could not save your shopping district on this device.',error); }
  }
  async function toggleFollow(id) { if(!PREVIEW_MODE&&!API_BASE_URL){toast('Following is not available yet.');return;}if(!state.user){authModal('login');return;}const adding=!state.following.includes(id);if(API_BASE_URL){const result=await apiRequest(`/users/me/following/${encodeURIComponent(id)}`,{method:adding?'PUT':'DELETE',body:'{}'});if(!result)return;}state.following=adding?[...state.following,id]:state.following.filter((item)=>item!==id);persist();renderHomeGrid();renderPage(document.querySelector('.page-view:not(.hidden)')?.id.replace('view-','')||'home');toast(adding?'You’re following this maker.':'Removed from your following list.'); }
  async function toggleCommunityUserFollow(id,following) {
    if(!state.user){authModal('login');return;}
    const result=await apiRequest(`/community/users/${encodeURIComponent(id)}/follow`,{method:following?'DELETE':'POST',body:'{}'});
    if(!result)return;
    toast(following?'Removed from your following list.':'You’re following this idea maker.');
    renderPage(document.querySelector('.page-view:not(.hidden)')?.id.replace('view-','')||'following');
  }
  async function toggleSaved(id) { if(!PREVIEW_MODE&&!API_BASE_URL){toast('Saved picks are not available yet.');return;}if(!state.user){authModal('login');return;}if(!['buyer','shopper'].includes(state.user.role)){toast(currentLanguage==='ta'?'சேமித்த தேர்வுகள் வாடிக்கையாளர் கணக்குகளுக்கு மட்டும்.':'Saved picks are available to shopper accounts.');return;}const adding=!state.saved.includes(id);if(API_BASE_URL){const result=await apiRequest(`/users/me/saved/${encodeURIComponent(id)}`,{method:adding?'PUT':'DELETE',body:'{}'});if(!result)return;}state.saved=adding?[...state.saved,id]:state.saved.filter((item)=>item!==id);persist();if(document.querySelector('.page-view:not(.hidden)')?.id==='view-saved')renderSavedPicks($('#view-saved'));else renderHomeGrid();toast(adding?'Saved for later.':'Removed from saved picks.'); }
  async function toggleProductLike(id) {
    if(!state.user){authModal('login');return;}
    if(!state.user.emailVerified){toast('Verify your account before liking products.');return;}
    const product=state.products.find((item)=>item.id===id);if(!product)return;
    const adding=!product.liked;
    const result=await apiRequest(`/products/${encodeURIComponent(id)}/like`,{method:adding?'POST':'DELETE',body:'{}'});
    if(!result)return;
    product.liked=adding;product.likeCount=Math.max(0,(product.likeCount||0)+(adding?1:-1));
    if(state.user.role==='seller'&&product.sellerId===state.user.sellerId)state.user.sellerScore=Math.max(0,Number(state.user.sellerScore||0)+(adding?1:-1));
    state.likedProducts=adding?[...state.likedProducts,id]:state.likedProducts.filter((item)=>item!==id);
    renderHomeGrid();if(!$('#modalBackdrop').classList.contains('hidden'))productDetails(id);
  }
  function productDetails(id) {
    const product=state.products.find((item)=>item.id===id);if(!product)return;const maker=getMaker(product.sellerId);
    const media=productMediaCarouselMarkup(product);
    const district=product.sellerDistrict;
    const mapUrl=district?`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${district}, Tamil Nadu`)}`:'';
    const delivery=product.deliveryOver30?text('delivery30Plus'):product.deliveryRadiusKm?text('deliveryKm').replace('{km}',product.deliveryRadiusKm):text('deliveryZero');
    const deliveryAvailable=product.deliveryRadiusKm>0||product.deliveryOver30;
    const sellerInteraction=API_BASE_URL
      ?product.sellerContactEnabled?`<button class="follow-button" style="padding:10px 13px;font-size:9px" data-action="message-maker" data-id="${escapeHtml(maker.id)}">${text('messageSeller')} ↗</button>`:''
      :state.following.includes(maker.id)
        ?`<button class="follow-button" style="padding:10px 13px;font-size:9px" data-action="message-maker" data-id="${escapeHtml(maker.id)}">${text('messageSeller')} ↗</button>`
        :`<button class="follow-button" style="padding:10px 13px;font-size:9px" data-action="follow" data-id="${escapeHtml(maker.id)}">Follow seller to chat</button>`;
    showModal(`<div class="modal-kicker">${escapeHtml(maker.place||'TAMIL NADU')} · LOCAL MAKER</div><h2 id="modalTitle">${escapeHtml(product.name)}</h2><p>From <b>${escapeHtml(maker.name)}</b> · ${escapeHtml(productCategoryLabel(product)||'Made close to home')}</p>${media}<div style="display:flex;align-items:center;justify-content:space-between;margin:13px 0"><span class="price" style="font-size:16px">${money(product.price)} <span class="unit">/ ${escapeHtml(product.unit||'1 piece')}</span></span>${COMMUNITY_FEATURES_ENABLED&&API_BASE_URL?`<button class="product-like ${product.liked?'liked':''}" data-action="product-like" data-id="${escapeHtml(product.id)}" aria-label="Like ${escapeHtml(product.name)}">${product.liked?'♥':'♡'} ${product.likeCount||0}</button>`:''}</div><p>${escapeHtml(product.description||maker.note||'Thoughtfully made by a local seller in Tamil Nadu.')}</p><p class="faint">${escapeHtml(delivery)}</p><div class="profile-actions">${product.sellerSlug?`<button class="text-link" data-action="seller-profile" data-id="${escapeHtml(product.sellerSlug)}">${text('shopProfile')} ↗</button>`:''}${mapUrl?`<a class="text-link" href="${mapUrl}" target="_blank" rel="noopener noreferrer">${text('locateSeller')} ↗</a>`:''}</div>${PREVIEW_MODE||API_BASE_URL?`<div style="display:flex;gap:9px"><button class="button-dark" style="flex:1" data-action="add-cart" data-id="${escapeHtml(id)}" ${product.availableQuantity===0||API_BASE_URL&&!deliveryAvailable?'disabled':''}>${product.availableQuantity===0?'Out of stock':API_BASE_URL&&!deliveryAvailable?text('sellerDeliveryUnset'):'Add to bag · order'} <span>＋</span></button>${API_BASE_URL?sellerInteraction:''}</div>`:'<p class="faint">Ordering and seller messaging are not available yet. Payments are not accepted through this site.</p>'}`);
  }
  async function openProductDetails(id) {
    let product=state.products.find((item)=>item.id===id);
    if(!product){
      if(!API_BASE_URL){toast(text('productUnavailable'));return;}
      const response=await apiRequest(`/products?product_id=${encodeURIComponent(id)}&limit=1`,{}, {silent:true});
      const item=response?.items?.[0];
      if(!item){toast(text('productUnavailable'));return;}
      product=adaptApiProduct(item);
      state.products=[...state.products.filter((entry)=>entry.id!==item.id),product];
    }
    if(API_BASE_URL&&!product.productMediaLoaded){
      const media=await apiRequest(`/products/${encodeURIComponent(id)}/media`);
      if(media?.items){
        product.productMedia=media.items;
        product.productMediaLoaded=true;
      }
    }
    productDetails(id);
  }
  function addCart(id) {
    if(!PREVIEW_MODE&&!API_BASE_URL){toast('Marketplace services are not configured.');return;}
    if(API_BASE_URL&&!state.user){authModal('login','buyer');return;}
    if(API_BASE_URL&&!['buyer','shopper'].includes(state.user?.role)){
      toast('The shopping bag is available to shopper accounts.');
      return;
    }
    const item=state.products.find((product)=>product.id===id);
    if(!item)return;
    state.cart.push(id);persist();$('#cartCount').textContent=state.cart.length;closeModal();toast(`${item.name} added to your bag.`);
  }
  function openCart() {
    const items=state.cart.map((id)=>state.products.find((product)=>product.id===id)).filter(Boolean);
    if(!items.length){showModal('<div class="modal-kicker">PRODUCT STORE</div><h2 id="modalTitle">Your bag is empty.</h2><p>Find something local and add it to your bag.</p><button class="button-dark" data-action="close-modal">Keep looking <span>↗</span></button>');return;}
    const lines=[...new Map(items.map((product)=>[product.id,{product,quantity:items.filter((item)=>item.id===product.id).length}])).values()];
    const rows=lines.map(({product,quantity})=>`<div class="dash-product"><img src="${escapeHtml(product.image)}" alt=""><div><b>${escapeHtml(product.name)}</b><small>${escapeHtml(product.seller)} · Qty ${quantity}</small></div><strong>${money(product.price*quantity)}</strong><button class="text-link" data-action="remove-cart-item" data-id="${escapeHtml(product.id)}" aria-label="Remove one ${escapeHtml(product.name)}">−</button></div>`).join('');
    if(!API_BASE_URL){showModal(`<div class="modal-kicker">DEMO BAG · NO PURCHASE</div><h2 id="modalTitle">A preview of your bag.</h2>${rows}<p>This preview cannot create orders or accept payments.</p>`);return;}
    if(!state.user){showModal(`<div class="modal-kicker">YOUR BAG</div><h2 id="modalTitle">Sign in to continue.</h2>${rows}<button class="button-dark" data-action="auth-login">Sign in <span>↗</span></button>`);return;}
    const sellers=new Set(items.map((item)=>item.sellerId));
    const subtotal=items.reduce((sum,item)=>sum+item.price,0);
    const seller=items[0];
    const deliveryAvailable=seller.deliveryRadiusKm>0||seller.deliveryOver30;
    const deliveryMessage=seller.deliveryOver30?text('delivery30Plus'):seller.deliveryRadiusKm?text('deliveryKm').replace('{km}',seller.deliveryRadiusKm):text('sellerDeliveryUnset');
    const checkoutForm=DISABLE_CHECKOUT?'<p class="faint">Checkout is temporarily unavailable. Your bag is saved.</p>':`<form class="modal-form" id="checkoutForm"><div class="field"><label>Full name</label><input name="name" value="${escapeHtml(state.user.name)}" required minlength="2"></div><div class="field"><label>Phone</label><input name="phone" type="tel" autocomplete="tel" required></div><div class="field"><label>Delivery address</label><textarea name="line" required maxlength="240"></textarea></div><div class="field-row"><div class="field"><label>District</label><input name="district" value="${escapeHtml(state.district)}" required></div><div class="field"><label>PIN code</label><input name="postal_code" inputmode="numeric" pattern="[1-9][0-9]{5}" required></div></div><div class="field"><label>${text('codOnly')}</label><input type="hidden" name="payment_method" value="cash_on_delivery"></div><p class="faint">${escapeHtml(deliveryMessage)}</p>${deliveryAvailable?`<label class="seller-policy-check"><input type="checkbox" name="delivery_confirmed" required><span>${currentLanguage==='ta'?'விற்பனையாளரின் விநியோக வரம்புக்குள் என் முகவரி உள்ளது என்பதை உறுதிப்படுத்துகிறேன். சந்தேகம் இருந்தால் ஆர்டர் செய்வதற்கு முன் விற்பனையாளரிடம் உறுதிப்படுத்துவேன்.':'I confirm my address is within the seller’s stated delivery area. If I am unsure, I will confirm with the seller before ordering.'}</span></label>`:`<p class="faint">${currentLanguage==='ta'?'விற்பனையாளர் விநியோக வரம்பை அமைக்கும் வரை இந்த ஆர்டரைப் பதிவு செய்ய முடியாது.':'This order cannot be placed until the seller sets a delivery area.'}</p>`}<button class="button-dark form-button" type="submit" ${sellers.size>1||!deliveryAvailable?'disabled':''}>Place order · ${money(subtotal)} <span>↗</span></button><small>${text('codNotice')}</small></form>`;
    showModal(`<div class="modal-kicker">YOUR BAG · ${items.length} ITEM${items.length===1?'':'S'}</div><h2 id="modalTitle">Ready for a local find?</h2>${rows}<p><b>Subtotal ${money(subtotal)}</b></p>${sellers.size>1?'<p class="faint">Orders are placed one shop at a time. Remove items from other shops to continue.</p>':''}${checkoutForm}`);
  }
  function openChat(sellerId) {
    if(API_BASE_URL){startServerConversation(sellerId);return;}
    if(!state.user){authModal('login','buyer','message-seller');return;}
    const maker=getMaker(sellerId);let conversation=state.conversations.find((item)=>item.sellerId===sellerId);if(!conversation){conversation={sellerId,messages:[]};state.conversations.push(conversation);persist();}
    showModal(`<div class="modal-kicker">A NOTE TO ${escapeHtml(maker.name.toUpperCase())}</div><h2 id="modalTitle">Say hello.</h2><p>Ask about a product, how it’s made, or what’s coming next.</p><div class="chat-history" style="height:140px;overflow:auto;border:1px solid #eee;padding:9px;border-radius:4px">${conversation.messages.length?conversation.messages.map((message)=>`<p style="background:#f1f3ed;border-radius:5px;padding:8px;font-size:10px">${escapeHtml(message.text)}</p>`).join(''):`<p class="faint">Your conversation with ${escapeHtml(maker.name)} starts here.</p>`}</div><form class="modal-form" id="messageForm" data-id="${escapeHtml(sellerId)}"><div class="field"><label for="messageText">Your message</label><textarea id="messageText" name="text" required maxlength="1000" placeholder="Hi! I’d love to know more about..."></textarea></div><button class="button-dark form-button">Send message <span>↗</span></button></form>`);
  }
  function addProductModal() {
    if(!state.user){authModal('signup','seller');return;}if(state.user.role!=='seller'){toast('Create a seller account to add products.');authModal('signup','seller');return;}
    if(API_BASE_URL&&state.user.sellerStatus!=='active'){showModal(`<div class="modal-kicker">SELLER REVIEW</div><h2 id="modalTitle">Publishing unlocks after approval.</h2><p>Your seller application is ${escapeHtml(state.user.sellerStatus||'pending')}. An administrator must approve your shop before products, photos, and videos can be published.</p><button class="text-button" data-action="close-modal">Close</button>`);return;}
    const mediaFields=SELLER_VIDEO_UPLOADS_ENABLED
      ?'<div class="field-row"><div class="field"><label>Post format</label><select name="mediaType"><option value="image">Product photo</option><option value="video">Product video</option></select></div><div class="field"><label>Choose a photo or video</label><input name="mediaFile" type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" required></div></div>'
      :'<input name="mediaType" type="hidden" value="image"><div class="field"><label>Product photo (JPEG, PNG, or WebP · up to 10 MB)</label><input name="mediaFile" type="file" accept="image/jpeg,image/png,image/webp" required></div>';
    const mediaHelp=SELLER_VIDEO_UPLOADS_ENABLED
      ?`${text('productPhotoVideoCaps')}`
      :'Product videos are paused during this research pilot to keep storage use predictable.';
    showModal(`<div class="modal-kicker">A NEW LOCAL FIND</div><h2 id="modalTitle">Put your good thing out there.</h2><p>Share a product with the people who’ll love it. ${mediaHelp}</p><form class="modal-form" id="productForm"><div class="field"><label>Product name</label><input name="name" required maxlength="120" placeholder="What do you make?"></div><div class="field-row"><div class="field"><label>Price (₹)</label><input name="price" type="number" min="1" required placeholder="850"></div><div class="field"><label>Opening stock</label><input name="quantity" type="number" min="0" max="10000000" value="1" required></div></div><div class="field"><label>Unit / size</label><input name="unit" placeholder="1 piece"></div><div class="field"><label>Category</label><select name="type"><option value="Food">Food & pantry</option><option value="Textiles">Wear & weave</option><option value="Home">Home & living</option><option value="Fresh">Fresh picks</option><option value="Bike">Bike parts & accessories</option><option value="Beauty">Beauty & essentials</option><option value="Wall art">Wall stickers</option><option value="Fan art">Tamil cinema fan art</option></select></div>${mediaFields}<div id="productMediaPreview" class="hidden"></div><div class="field"><label>A little story (optional)</label><textarea name="description" maxlength="1200" placeholder="What makes this one special?"></textarea></div><button class="button-dark form-button">Share this product <span>↗</span></button></form>`);
    const form=$('#productForm');
    const fileInput=form.elements.mediaFile;
    const mediaTypeInput=form.elements.mediaType;
    let previewUrl=null;
    fileInput.addEventListener('change',()=>{
      const file=fileInput.files[0];
      const maxBytes=mediaTypeInput.value==='video'?40*1024*1024:10*1024*1024;
      if(file&&file.size>maxBytes){
        fileInput.value='';
        toast(mediaTypeInput.value==='video'?'Videos must be 40 MB or smaller.':'Photos must be 10 MB or smaller.');
        return;
      }
      if(previewUrl)URL.revokeObjectURL(previewUrl);
      previewUrl=file?URL.createObjectURL(file):null;
      const preview=$('#productMediaPreview');
      preview.classList.toggle('hidden',!file);
      preview.innerHTML=file?`<div class="product-media-preview-card"><span>${mediaTypeInput.value==='video'?'Video preview':'Photo preview'}</span>${mediaTypeInput.value==='video'?`<video src="${previewUrl}" controls playsinline></video>`:`<img src="${previewUrl}" alt="Product preview">`}</div>`:'';
    });
    mediaTypeInput.addEventListener('change',()=>{
      const file=fileInput.files[0];
      if(file&&((mediaTypeInput.value==='image'&&!file.type.startsWith('image/'))||(mediaTypeInput.value==='video'&&!file.type.startsWith('video/')))){
        fileInput.value='';$('#productMediaPreview').classList.add('hidden');$('#productMediaPreview').innerHTML='';
      }
    });
  }
  async function submitProduct(form) {
    const values=Object.fromEntries(new FormData(form));const user=state.user;
    if(String(values.name||'').trim().length<2){toast('Product names need at least 2 characters.');return;}
    const categoryPrefix={Food:'Small batch',Textiles:'Handmade',Fresh:'Fresh today',Bike:'Ride-ready',Beauty:'Beauty essentials','Wall art':'Creative wall art','Fan art':'Tamil cinema fan art'};
    if(API_BASE_URL&&user.sellerStatus!=='active'){toast('Your seller application must be approved before publishing products.');return;}
    const file=form.elements.mediaFile.files[0];
    if(!file){toast('Choose a product photo or video.');return;}
    if((values.mediaType==='image'&&!file.type.startsWith('image/'))||(values.mediaType==='video'&&!file.type.startsWith('video/'))){toast('Choose a file matching the selected post format.');return;}
    const maxMediaBytes=values.mediaType==='video'?40*1024*1024:10*1024*1024;
    if(file.size>maxMediaBytes){toast(values.mediaType==='video'?'Videos must be 40 MB or smaller.':'Photos must be 10 MB or smaller.');return;}
    let mediaUrl=URL.createObjectURL(file);
    if(API_BASE_URL){
      const uploaded=await apiRequest('/seller/media',{method:'POST',body:(()=>{const body=new FormData();body.append('file',file);return body;})()});
      if(!uploaded)return;
      mediaUrl=uploaded.media_url;
    }
    let product={id:`product-${randomId()}`,sellerId:user.id,seller:user.storeName||user.name,name:String(values.name).trim(),price:Number(values.price),unit:String(values.unit||'1 piece'),type:values.type,mediaType:values.mediaType,category:`${categoryPrefix[values.type]||'Made by hand'} · ${user.location||'Tamil Nadu'}`,image:mediaUrl,description:String(values.description||''),createdAt:new Date().toISOString(),rating:'New'};
    if(API_BASE_URL){
        const categoryCode={'Wall art':'wall-art','Fan art':'fan-art'}[values.type]||String(values.type).toLowerCase();
      const result=await apiRequest('/seller/products',{method:'POST',body:JSON.stringify({name:product.name,description:product.description,category_code:categoryCode,price_paise:Math.round(Number(values.price)*100),unit_label:product.unit,available_quantity:Number(values.quantity),media_url:product.image,media_type:values.mediaType})});
      if(!result)return;
      product=adaptApiProduct(result);
    }
    state.products.unshift(product);if(API_BASE_URL&&user.role==='seller')user.sellerScore=Number(user.sellerScore||0)+3;persist();closeModal();renderPage('my-shop');toast('Your product is now on your storefront.');
  }
  function editProfileModal() {
    if(!state.user)return;const user=state.user;
    showModal(`<div class="modal-kicker">PERSONAL PROFILE</div><h2 id="modalTitle">Your personal details.</h2><p>These details belong to your account. Shop information is managed separately in My Shop.</p><form class="modal-form" id="profileForm"><div class="field"><label>Display name</label><input name="display_name" value="${escapeHtml(user.name||'')}" minlength="2" maxlength="120" required></div><div class="field"><label>City / district</label><input name="location" value="${escapeHtml(user.profileDistrict||user.location||'Tamil Nadu')}"></div><div class="field"><label>About you</label><textarea name="bio" maxlength="2000" placeholder="A little about you">${escapeHtml(user.bio||'')}</textarea></div><button class="button-dark form-button">Save personal profile <span>↗</span></button></form><section class="dashboard-section"><h3>Private account photo</h3><p class="faint">Only you can see this photo after signing in.</p><form class="modal-form" id="accountAvatarForm"><div class="field"><label>Choose JPEG, PNG, or WebP (up to 5 MB)</label><input name="file" type="file" accept="image/jpeg,image/png,image/webp" required></div><button class="button-dark form-button">Upload private photo <span>↗</span></button></form></section>`);
    attachUsernameField($('#profileForm'), user.username||'');
  }
  function editShopProfileModal() {
    const user=state.user;
    if(user?.role!=='seller'||user.sellerStatus!=='active')return;
    showModal(`<div class="modal-kicker">MY SHOP</div><h2 id="modalTitle">Shop profile and identity.</h2><p>These details appear on your public storefront. Your personal account profile stays separate.</p><form class="modal-form" id="shopProfileForm"><div class="field"><label>Shop name</label><input name="display_name" value="${escapeHtml(user.storeName||'')}" minlength="2" maxlength="160" required></div><div class="field"><label>Shop district</label><select name="location" required>${districts.map((district)=>`<option value="${escapeHtml(district)}" ${district===(user.location||user.profileDistrict)?'selected':''}>${escapeHtml(districtLabel(district))}</option>`).join('')}</select></div><div class="field"><label>About your shop</label><textarea name="bio" maxlength="2000">${escapeHtml(user.shopBio||'')}</textarea></div><button class="button-dark form-button">Save shop profile <span>↗</span></button></form><section class="dashboard-section"><h3>Shop logo or avatar</h3><p class="faint">This photo appears publicly with your approved shop and products. JPEG, PNG, or WebP up to 5 MB.</p><form class="modal-form" id="storeAvatarForm"><div class="field"><label>Choose a shop photo</label><input name="file" type="file" accept="image/jpeg,image/png,image/webp" required></div><button class="button-dark form-button">Upload shop photo <span>↗</span></button></form></section>`);
  }
  function openAccountSettings() {
    if(!state.user)return;
    const shopperCanApply=['buyer','shopper'].includes(state.user.role)&&!state.user.sellerId;
    showModal(`<div class="modal-kicker">ACCOUNT SETTINGS</div><h2 id="modalTitle">Your account</h2><p>Manage your personal profile and privacy controls.</p><div class="account-settings-actions"><button class="button-dark" data-action="edit-profile">Edit profile details <span>↗</span></button>${shopperCanApply?'<button class="text-link" data-page="my-shop">Open My Shop to apply as a seller ↗</button>':''}${COMMUNITY_FEATURES_ENABLED?'<button class="text-link" data-action="manage-blocks">Manage blocked accounts ↗</button>':''}<button class="text-button" data-action="logout">Sign out</button></div>`);
  }
  async function openNotifications() {
    if(!state.user){authModal('login');return;}
    const isAdmin=['admin','superadmin'].includes(state.user.role);
    const [response,campaignResponse]=await Promise.all([
      apiRequest('/notifications'),
      isAdmin?apiRequest('/admin/notifications'):Promise.resolve(null),
    ]);
    if(!response)return;
    const items=response.items||[];
    updateNotificationBadge(response.unread_count);
    const cards=items.map((item)=>`<article class="dashboard-section ${item.read_at?'':'notification-unread'}"><div class="dashboard-section-head"><h3>${escapeHtml(item.title)}</h3><small>${new Date(item.created_at).toLocaleString()}</small></div><p>${escapeHtml(item.body)}</p><div class="profile-actions">${item.related_order_id?`<button class="text-link" data-action="notification-orders" data-id="${escapeHtml(item.id)}">${text('openOrders')} ↗</button>`:''}${String(item.notification_type||'').startsWith('seller_application_')?`<button class="text-link" data-action="notification-application" data-id="${escapeHtml(item.id)}">View application status ↗</button>`:''}${item.notification_type==='delivery_application_received'&&isAdmin?`<button class="text-link" data-action="notification-delivery-review" data-id="${escapeHtml(item.id)}">${text('deliveryReviewQueue')} ↗</button>`:''}${['delivery_application_approved','delivery_application_dismissed'].includes(item.notification_type)?`<button class="text-link" data-action="notification-delivery-application" data-id="${escapeHtml(item.id)}">${text('deliveryStatusLink')} ↗</button>`:''}${!item.read_at?`<button class="text-button" data-action="notification-read" data-id="${escapeHtml(item.id)}">${text('markRead')}</button>`:''}</div></article>`).join('');
    const campaigns=campaignResponse?.items||[];
    const campaignHistory=isAdmin?`<section class="dashboard-section"><div class="dashboard-section-head"><h3>${text('announcementHistory')}</h3><span>${campaigns.length}</span></div>${campaigns.length?campaigns.map((campaign)=>`<article class="announcement-history-card"><div class="dashboard-section-head"><h4>${escapeHtml(campaign.title)}</h4><span>${text(campaign.status==='disabled'?'announcementDisabled':campaign.status==='expired'?'announcementExpired':'announcementActive')}</span></div><p>${escapeHtml(campaign.body)}</p><small>${escapeHtml(campaign.audience)} · ${text('announcementReadStats').replace('{read}',Number(campaign.read_count||0)).replace('{delivered}',Number(campaign.delivered_count||0))} · ${campaign.expires_at?new Date(campaign.expires_at).toLocaleString():text('announcementForever')}</small>${campaign.status==='active'?`<button class="text-button" data-action="disable-announcement" data-id="${escapeHtml(campaign.id)}">${text('announcementDisable')}</button>`:''}</article>`).join(''):`<p class="faint">${text('announcementNoHistory')}</p>`}</section>`:'';
    showModal(`<div class="modal-kicker">${text('notifications')}</div><h2 id="modalTitle">${text('notificationsTitle')}</h2>${response.unread_count?`<button class="text-button" data-action="notifications-read-all">${text('markAllRead')}</button>`:''}${cards||`<div class="empty-state"><p>${text('notificationsEmpty')}</p></div>`}${isAdmin?`${campaignHistory}<section class="dashboard-section"><h3>${text('adminAnnouncement')}</h3><form class="modal-form" id="adminAnnouncementForm"><div class="field"><label>${text('announcementAudience')}</label><select name="audience"><option value="shoppers">${text('announcementShoppers')}</option><option value="sellers">${text('announcementSellers')}</option><option value="all">${text('announcementEveryone')}</option></select></div><div class="field"><label>${text('announcementTitle')}</label><input name="title" maxlength="120" minlength="3" required></div><div class="field"><label>${text('announcementMessage')}</label><textarea name="body" maxlength="500" minlength="3" required></textarea></div><div class="field"><label>${text('announcementExpiry')}</label><select name="expires_in"><option value="7d">${text('announcementOneWeek')}</option><option value="1d">${text('announcementOneDay')}</option><option value="30d">${text('announcementOneMonth')}</option><option value="forever">${text('announcementForever')}</option></select></div><button class="button-dark form-button">${text('sendAnnouncement')} ↗</button></form></section>`:''}`);
  }
  function updateNotificationBadge(count) {
    const badge=$('#notificationUnreadCount');
    if(!badge)return;
    const unread=Math.max(0,Number(count)||0);
    badge.textContent=unread>99?'99+':String(unread);
    badge.classList.toggle('hidden',unread===0||!state.user);
    const button=badge.closest('button');
    if(button)button.setAttribute('aria-label',unread?`Notifications, ${unread} unread`:'Notifications');
  }
  async function refreshNotificationBadge() {
    if(!state.user||!API_BASE_URL){updateNotificationBadge(0);return;}
    const response=await apiRequest('/notifications',{}, {silent:true});
    if(response)updateNotificationBadge(response.unread_count);
  }
  function startNotificationPolling() {
    clearInterval(notificationPollingTimer);
    notificationPollingTimer=null;
    if(!state.user||!API_BASE_URL){updateNotificationBadge(0);return;}
    const refresh=async()=>{
      if(!state.user)return;
      const response=await apiRequest('/notifications',{}, {silent:true});
      if(response)updateNotificationBadge(response.unread_count);
      if(state.user.sellerId&&state.user.sellerStatus!=='active'){
        const [session,application]=await Promise.all([
          apiRequest('/auth/me',{}, {silent:true}),
          apiRequest('/seller/application',{}, {silent:true}),
        ]);
        if(session?.user){
          const previous=state.user.sellerStatus;
          state.user=adaptApiUser(session.user);
          state.sellerApplication=application?.application||null;
          if(previous!==state.user.sellerStatus){
            persist();syncUser();
            toast(state.user.sellerStatus==='active'?'Your seller application was approved. Seller tools are ready.':state.sellerApplication?.status==='rejected'?'Your application needs changes. Open My Shop to review the feedback.':'Your seller application status has changed.');
            const current=document.querySelector('.page-view:not(.hidden)')?.id;
            if(current==='view-profile'||current==='view-my-shop')renderPage('my-shop');
          }
        }
      }
    };
    void refresh();
    notificationPollingTimer=setInterval(refresh,45000);
  }
  function orderStatusLabel(status) {
    const labels={placed:'statusAwaitingSeller',accepted:'statusAccepted',packed:'statusPacked',in_transit:'statusInTransit',delivered:'statusDelivered',rejected:'statusRejected',cancelled:'statusCancelled'};
    return labels[status]?text(labels[status]):status.replaceAll('_',' ');
  }
  async function openOrders(sellerMode=false,offset=0) {
    if(!state.user){authModal('login');return;}
    const orders=await apiRequest(`${sellerMode?'/seller/orders':'/orders'}?limit=20&offset=${Math.max(0,Number(offset)||0)}`);
    if(!orders)return;
    const cards=orders.items.map((order)=>`<article class="dashboard-section"><div class="dashboard-section-head"><h3>${escapeHtml(order.order_number)}</h3><span>${escapeHtml(orderStatusLabel(order.status))}</span></div><p>${sellerMode?`Buyer: ${escapeHtml(order.buyer_name)} · ${escapeHtml(order.address_district)}`:`Shop: ${escapeHtml(order.seller_name)}`} · ${new Date(order.created_at).toLocaleDateString()}</p>${sellerMode?`<p><b>Deliver to:</b> ${escapeHtml(order.address_name)} · ${escapeHtml(order.address_line)}, ${escapeHtml(order.address_district)} ${escapeHtml(order.address_postal_code)}</p><p><a href="tel:${escapeHtml(order.address_phone)}">Call ${escapeHtml(order.address_phone)}</a></p>`:''}${order.items.map((item)=>`<p>${escapeHtml(item.product_name)} × ${item.quantity} · ${money(item.line_total_paise/100)}</p>`).join('')}<p><b>Total ${money(order.total_paise/100)}</b> · ${escapeHtml(order.payment_method.replaceAll('_',' '))}</p>${sellerMode&&order.status==='placed'?`<button class="button-dark" data-action="order-status" data-id="${escapeHtml(order.id)}" data-status="accepted">Accept order ↗</button> <button class="text-button" data-action="decline-order" data-id="${escapeHtml(order.id)}">Decline</button>`:''}${sellerMode&&order.status==='accepted'?`<button class="button-dark" data-action="order-status" data-id="${escapeHtml(order.id)}" data-status="packed">Mark packed ↗</button>`:''}${sellerMode&&order.status==='packed'?`<button class="button-dark" data-action="order-status" data-id="${escapeHtml(order.id)}" data-status="in_transit">Mark in transit ↗</button>`:''}${sellerMode&&order.status==='in_transit'?`<button class="button-dark" data-action="order-status" data-id="${escapeHtml(order.id)}" data-status="delivered">Mark delivered ↗</button>`:''}${!sellerMode&&order.status==='placed'?`<button class="text-button" data-action="cancel-order" data-id="${escapeHtml(order.id)}">Cancel order</button>`:''}</article>`).join('');
    showModal(`<div class="modal-kicker">${sellerMode?'SELLER WORKSPACE':'YOUR ACCOUNT'}</div><h2 id="modalTitle">${sellerMode?'Orders':'Your orders'}</h2><p class="faint">${Number(orders.total||0)} total order(s)</p>${cards||'<div class="empty-state"><span>♧</span><h2>No orders yet.</h2><p>Orders will appear here after checkout.</p></div>'}`);
    if(Number(orders.total||0)>20)$('#modalBody')?.insertAdjacentHTML('beforeend',`<nav class="leaderboard-pagination" aria-label="Order pages"><button type="button" class="text-button" data-action="seller-order-page" data-mode="${sellerMode?'seller':'shopper'}" data-offset="${Math.max(0,Number(offset)-20)}" ${Number(offset)===0?'disabled':''}>Previous</button><span>Showing ${Number(offset)+1}–${Number(offset)+orders.items.length} of ${Number(orders.total)}</span><button type="button" class="text-button" data-action="seller-order-page" data-mode="${sellerMode?'seller':'shopper'}" data-offset="${orders.next_offset??offset}" ${orders.next_offset===null?'disabled':''}>Next</button></nav>`);
  }
  function inventoryModal(id) {
    const product=state.products.find((item)=>item.id===id);
    if(!product||state.user?.sellerId!==product.sellerId){toast('You can only edit your own products.');return;}
    const galleryItems=productItemsFor(state.myShopGallery||[],product.id);
    const galleryMarkup=galleryItems.length?`<div class="inventory-product-gallery">${galleryItems.map((item)=>`<article><img src="${escapeHtml(item.media_url)}" alt="${escapeHtml(item.alt_text||`${product.name} additional photo`)}"><div><span>${escapeHtml(item.caption||product.name)}</span><button type="button" class="text-button archive-product-action" data-action="seller-gallery-delete" data-id="${escapeHtml(item.id)}" data-product-id="${escapeHtml(product.id)}">Remove photo</button></div></article>`).join('')}</div>`:'<p class="faint">No extra product photos yet. The listing’s main photo is separate.</p>';
    const linkedPosts=(state.myShopPosts||[]).filter((post)=>post.product_id===product.id);
    const linkedPostMarkup=linkedPosts.length?linkedPosts.map((post)=>`<article class="inventory-product-post">${communityPostMediaMarkup(post,product.name)||'<span class="faint">Text update</span>'}<div><p>${escapeHtml(post.body||'Product update')}</p><button type="button" class="text-button archive-product-action" data-action="delete-community-post" data-id="${escapeHtml(post.id)}">Remove update and its media</button></div></article>`).join(''):'<p class="faint">No product videos or updates are linked to this listing.</p>';
    showModal(`<div class="modal-kicker">SELLER INVENTORY</div><h2 id="modalTitle">Edit product</h2><form class="modal-form" id="inventoryForm" data-id="${escapeHtml(product.id)}"><div class="field"><label>Product name</label><input name="name" minlength="2" maxlength="160" required value="${escapeHtml(product.name)}"></div><div class="field"><label>Description</label><textarea name="description" maxlength="5000">${escapeHtml(product.description||'')}</textarea></div><div class="field"><label>Price (₹)</label><input name="price" type="number" min="0.01" step="0.01" required value="${product.price}"></div><div class="field"><label>Available quantity (${escapeHtml(product.unit||'units')})</label><input name="quantity" type="number" min="0" max="10000000" required value="${product.availableQuantity??0}"></div><button class="button-dark form-button">Save product <span>↗</span></button></form><section class="inventory-media-editor"><h3>Extra product photos</h3><p class="faint">Add several photos or remove a single photo here. These stay grouped with ${escapeHtml(product.name)}; the listing’s main photo is managed separately.</p>${galleryMarkup}<form class="inventory-gallery-add-form" data-product-id="${escapeHtml(product.id)}"><label>Add photos<input type="file" name="files" accept="image/jpeg,image/png,image/webp" multiple required></label><button class="text-button">Upload photos</button></form><h3>Product videos and updates</h3><p class="faint">Remove a linked update here to remove its post and attached media from your shop.</p><div class="inventory-product-posts">${linkedPostMarkup}</div></section>`);
  }
  function positionFieldHelp() {
    if(!activeFieldHelpButton||!activeFieldHelpTooltip)return;
    const anchor=activeFieldHelpButton.getBoundingClientRect();
    const width=Math.min(250,window.innerWidth-32);
    activeFieldHelpTooltip.style.width=`${width}px`;
    const height=activeFieldHelpTooltip.getBoundingClientRect().height;
    const left=Math.max(16,Math.min(anchor.left+(anchor.width-width)/2,window.innerWidth-width-16));
    const above=anchor.top-height-10;
    const top=above>=12?above:Math.min(anchor.bottom+10,window.innerHeight-height-12);
    activeFieldHelpTooltip.style.left=`${left}px`;
    activeFieldHelpTooltip.style.top=`${Math.max(12,top)}px`;
  }
  function closeFieldHelp() {
    if(!activeFieldHelpButton||!activeFieldHelpTooltip)return;
    activeFieldHelpButton.setAttribute('aria-expanded','false');
    activeFieldHelpButton.append(activeFieldHelpTooltip);
    activeFieldHelpTooltip.classList.remove('field-help-tooltip-open');
    activeFieldHelpTooltip.removeAttribute('style');
    activeFieldHelpButton=null;
    activeFieldHelpTooltip=null;
  }
  async function handleClick(event) {
    if(!event.target.closest('#accountMenu,#accountButton'))closeAccountMenu();
    const button=event.target.closest('button,[data-action],[data-page]');if(!button)return;
    if(button.classList.contains('field-help')){
      const expanded=button.getAttribute('aria-expanded')==='true';
      closeFieldHelp();
      if(!expanded){
        const tooltip=button.querySelector('.field-help-tooltip');
        if(tooltip){
          button.setAttribute('aria-expanded','true');
          activeFieldHelpButton=button;
          activeFieldHelpTooltip=tooltip;
          document.body.append(tooltip);
          tooltip.classList.add('field-help-tooltip-open');
          positionFieldHelp();
        }
      }
      return;
    }
    const action=button.dataset.action;
    if(action==='tour-slide'||action==='tour-role'||action==='tour-next'||action==='tour-prev'){
      if(action==='tour-slide')state.howItWorksSlide=Number(button.dataset.slide)||0;
      if(action==='tour-role'){state.howItWorksRole=['seller','admin'].includes(button.dataset.role)?button.dataset.role:'shopper';state.howItWorksSlide=0;}
      if(action==='tour-next')state.howItWorksSlide+=1;
      if(action==='tour-prev')state.howItWorksSlide-=1;
      renderHowItWorks();
      const focusTarget=action==='tour-role'?`[data-action="tour-role"][data-role="${state.howItWorksRole}"]`:action==='tour-slide'?`[data-action="tour-slide"][data-slide="${state.howItWorksSlide}"]`:`[data-action="${action}"]`;
      $(`#modalBody ${focusTarget}`)?.focus({preventScroll:true});
      return;
    }
    if(action==='tour-navigate'){
      const page=button.dataset.page;
      closeModal();
      if(!$('#welcomeScreen').classList.contains('hidden'))dismissWelcome(page);
      else{renderPage(page);window.scrollTo({top:0,behavior:'smooth'});}
      return;
    }
    if(action==='mobile-more'){
      const menu=$('#mobileMoreMenu');
      const expanded=button.getAttribute('aria-expanded')==='true';
      menu?.removeAttribute('style');
      menu?.classList.toggle('hidden',expanded);
      button.setAttribute('aria-expanded',String(!expanded));
      return;
    }
    if(button.dataset.page&&button.dataset.action!=='close-modal'){event.preventDefault();const page=button.dataset.page;$('#mobileMoreMenu')?.classList.add('hidden');$('#mobileMoreMenu')?.removeAttribute('style');$('#mobileMoreButton')?.setAttribute('aria-expanded','false');renderPage(page);window.scrollTo({top:0,behavior:'smooth'});return;}
    const id=button.dataset.id;
    if(action==='retry-explore-sellers'){scheduleExploreSellers();return;}
    if(action==='manage-shop-products'){await openSellerProductManager();return;}
    if(action==='welcome-account-settings'){closeModal();openAccountSettings();return;}
    if(action==='innovate-compose'){openInnovateComposer();return;}
    if(action==='product-update'){openInnovateComposer(id);return;}
    if(action==='seller-application'){
      const entry=$('#sellerApplicationEntry');
      if(entry){entry.outerHTML=sellerApplicationFormMarkup(state.user);$('#sellerApplicationForm')?.scrollIntoView({behavior:'smooth',block:'start'});}
      else showModal(sellerApplicationFormMarkup(state.user),'seller-application-modal');
      return;
    }
    if(action==='explore-mode'){state.exploreMode=button.dataset.mode==='shops'?'shops':'products';renderExploreResults();return;}
    if(action==='seller-followers'){void openSellerFollowers(id);return;}
    if(action==='seller-followers-page'){void openSellerFollowers(id,Number(button.dataset.offset||0));return;}
    if(action==='follower-profile'){void openSellerFollowerProfile(id,button.dataset.shopSlug);return;}
    if(action==='profile-history-back'){if(window.location.hash.startsWith('#member/'))window.history.back();else closeModal();return;}
    if(action==='shop-history-back'){if(window.history.length>1)window.history.back();else{state.publicShop=null;renderPage('explore');}return;}
    if(action==='discover-seller-scope'){
      state.homeSellerScope=button.dataset.scope==='all'?'all':'district';
      void renderDiscoverSellers(true);
      return;
    }
    if(action==='home-product-scope'){
      state.homeProductScope=button.dataset.scope==='all'?'all':'district';
      renderHomeGrid();
      return;
    }
    if(action==='refresh-discover-following'){void renderDiscoverFollowing(true);return;}
    if(action==='welcome-guide'){openHowItWorks();return;}
    if(action==='welcome-browse'){dismissWelcome('home');return;}
    if(action==='welcome-signup'){dismissWelcome(null);authModal('signup',button.dataset.role==='seller'?'seller':'buyer');return;}
    if(action==='welcome-profile'){dismissWelcome(state.user?.role==='seller'&&state.user.sellerStatus==='active'?'my-shop':'profile');return;}
    if(action==='welcome-signin'){dismissWelcome(null);authModal('login');return;}
    if(action==='welcome-open'){showWelcome();return;}
    if(action==='cloud-usage'){renderCloudResourceUsage();return;}
    if(action==='encrypt-personal-data'){
      if(!window.confirm('Encrypt legacy order delivery details, account emails, and seller business addresses now? Confirm PERSONAL_DATA_KEY is configured and securely backed up first.'))return;
      let orders=0;let addresses=0;let emails=0;let result;
      do {
        result=await apiRequest('/superadmin/security/encrypt-personal-data',{method:'POST',body:'{}'});
        if(!result)return;
        orders+=result.orders_encrypted;
        addresses+=result.seller_addresses_encrypted;
        emails+=result.account_emails_encrypted||0;
      } while(result.has_more);
      toast(`Encrypted ${orders} order, ${addresses} seller address, and ${emails} account email record(s).`);
      return;
    }
    if(action==='notifications'){openNotifications();return;}
    if(action==='notification-read'){
      const result=await apiRequest(`/notifications/${encodeURIComponent(id)}/read`,{method:'PATCH',body:'{}'});
      if(result){await refreshNotificationBadge();openNotifications();}
      return;
    }
    if(action==='notifications-read-all'){
      const result=await apiRequest('/notifications/read-all',{method:'PATCH',body:'{}'});
      if(result){await refreshNotificationBadge();openNotifications();}
      return;
    }
    if(action==='notification-application'){
      closeModal();await apiRequest(`/notifications/${encodeURIComponent(id)}/read`,{method:'PATCH',body:'{}'});await loadSellerApplication();await refreshNotificationBadge();renderPage('my-shop');return;
    }
    if(action==='notification-delivery-application'){
      if(id){await apiRequest(`/notifications/${encodeURIComponent(id)}/read`,{method:'PATCH',body:'{}'});await refreshNotificationBadge();}
      closeModal();renderPage('careers');return;
    }
    if(action==='notification-delivery-review'){
      if(id){await apiRequest(`/notifications/${encodeURIComponent(id)}/read`,{method:'PATCH',body:'{}'});await refreshNotificationBadge();}
      closeModal();renderPage('profile');$('#adminDeliveryApplications')?.scrollIntoView({behavior:'smooth',block:'start'});return;
    }
    if(action==='notification-orders'){
      if(id){await apiRequest(`/notifications/${encodeURIComponent(id)}/read`,{method:'PATCH',body:'{}'});await refreshNotificationBadge();}
      await openOrders(state.user?.role==='seller');
      return;
    }
    if(action==='shop-carousel-next'||action==='shop-carousel-prev'){
      const carousel=$(`#view-shop [data-shop-carousel="${button.dataset.carousel}"]`);
      if(carousel)setShopCarouselSlide(carousel,Number(carousel.dataset.activeIndex||0)+(action==='shop-carousel-next'?1:-1));
      return;
    }
    if(action==='shop-carousel-pause'){
      const carousel=$(`#view-shop [data-shop-carousel="${button.dataset.carousel}"]`);
      if(carousel){
        const paused=button.getAttribute('aria-pressed')==='true';
        carousel.dataset.autoPaused=String(!paused);
        button.setAttribute('aria-pressed',String(!paused));
        button.textContent=paused?'Pause':'Resume';
      }
      return;
    }
    if(action==='product-media-prev'||action==='product-media-next'||action==='product-media-go'){
      const carousel=button.closest('.product-media-viewer')?.querySelector('[data-product-media-carousel]');
      if(carousel){
        const current=Number(carousel.dataset.activeIndex||0);
        const next=action==='product-media-go'?Number(button.dataset.index):current+(action==='product-media-next'?1:-1);
        setProductMediaSlide(carousel,next);
      }
      return;
    }
    if(action==='seller-gallery-delete'){
      if(!window.confirm('Delete this gallery item? It will disappear from your public shop.'))return;
      const result=await apiRequest(`/seller/gallery/${encodeURIComponent(id)}`,{method:'DELETE',body:'{}'});
      if(result){
        state.myShopGallery=(state.myShopGallery||[]).filter((item)=>item.id!==id);
        toast('Gallery item deleted.');
        if(button.dataset.productId)inventoryModal(button.dataset.productId);
        else renderPage('my-shop');
      }
      return;
    }
    if(action==='seller-gallery-order'){
      const item=state.myShopGallery?.find((entry)=>entry.id===id);
      if(!item)return;
      const group=state.myShopGallery.filter((entry)=>entry.media_kind===item.media_kind&&entry.product_id===item.product_id);
      const index=group.findIndex((entry)=>entry.id===id);
      const targetIndex=index+Number(button.dataset.direction);
      if(targetIndex<0||targetIndex>=group.length)return;
      [group[index],group[targetIndex]]=[group[targetIndex],group[index]];
      const result=await apiRequest('/seller/gallery/order',{method:'PUT',body:JSON.stringify({
        media_kind:item.media_kind,product_id:item.product_id,item_ids:group.map((entry)=>entry.id),
      })});
      if(result){toast('Gallery order saved.');renderPage('my-shop');}
      return;
    }
    if(action==='edit-community-post'){
      const profile=await apiRequest(`/community/users/${encodeURIComponent(state.user?.id||'')}`,{}, {silent:true});
      const post=profile?.posts?.find((entry)=>entry.id===id);
      if(!post){toast('That post could not be loaded for editing.');return;}
      showModal(`<div class="modal-kicker">SHOP UPDATE</div><h2 id="modalTitle">Edit post caption</h2><form class="modal-form" id="communityPostEditForm" data-id="${escapeHtml(id)}"><label for="communityPostEditBody">Caption</label><textarea id="communityPostEditBody" name="body" maxlength="1200">${escapeHtml(post.body||'')}</textarea><button class="button-dark form-button">Save caption <span>↗</span></button></form>`);
      return;
    }
    if(action==='delete-community-post'){
      if(!window.confirm('Delete this post and its attached media? This cannot be undone.'))return;
      const result=await apiRequest(`/community/posts/${encodeURIComponent(id)}`,{method:'DELETE',body:'{}'});
      if(result){
        closeModal();toast('Post deleted.');
        const currentView=document.querySelector('.page-view:not(.hidden)')?.id;
        if(currentView==='view-shop'&&state.publicShop?.sellerSlug)openSellerProfile(state.publicShop.sellerSlug,{pushHistory:false});
        else if(currentView==='view-ideas')renderCommunity();
        else if(currentView==='view-profile')renderPage('profile');
        else renderPage('my-shop');
      }
      return;
    }
    if(action==='seller-profile'){event.preventDefault();openSellerProfile(id);return;}
    if(action==='edit-shop-profile'){editShopProfileModal();return;}
    if(action==='account-profile'){closeAccountMenu();renderPage('profile');return;}
    if(action==='auth-message-seller'){authModal('login','buyer','message-seller');return;}
    if(action==='resume-onboarding'){accountSetupModal();return;}
    if(action==='dismiss-profile-reminder'){markProfileChecklistSeen();showOnboardingReminder();return;}
    if(action==='share-shop'){openShopShare(state.user?.sellerSlug);return;}
    if(action==='share-public-shop'){openShopShare(id,true);return;}
    if(action==='copy-shop-link'){
      const input=$('#shopShareUrl');
      if(!input)return;
      try {
        await navigator.clipboard.writeText(input.value);
        toast(text('shopCopied'));
      } catch(error) {
        input.select();
        console.error('Clipboard access was unavailable for the shop link.',error);
        toast(currentLanguage==='ta'?'இணைப்பைத் தேர்ந்தெடுத்து நகலெடுக்கவும்.':'Select and copy the shop link.');
      }
      return;
    }
    if(action==='print-shop-flyer'){const qr=$('#shopShareQr');if(!qr?.complete||!qr.naturalWidth){toast(text('shopQrUnavailable'));return;}window.print();return;}
    if(action==='shop-products'){$('#publicShopListings')?.scrollIntoView({behavior:'smooth',block:'start'});return;}
    if(action==='community-profile'){openCommunityProfile(id);return;}
    if(action==='export-shop-orders'){await exportShopOrders();return;}
    if(action==='export-shop-products'){await exportShopProducts();return;}
    if(action==='seller-order-page'){await openOrders(button.dataset.mode==='seller',Number(button.dataset.offset));return;}
    if(action==='export-shop-metrics'){
      if(state.myShopMetrics)exportShopMetrics(state.myShopMetrics.seller,state.myShopMetrics.productSummary,state.myShopMetrics.orderSummary);
      else toast('Open My Shop and wait for the dashboard to load before exporting metrics.');
      return;
    }
    if(action==='view-orders'){openOrders(button.dataset.mode==='seller');return;}
    if(action==='migrate-phone-data'){
      if(!window.confirm('Encrypt existing phone numbers in the database now? Make sure the PHONE_DATA_KEY secret is backed up securely before continuing.'))return;
      let users=0;let contacts=0;let result;
      do {
        result=await apiRequest('/admin/privacy/phone-data-migration',{method:'POST',body:'{}'});
        if(!result)return;
        users+=result.users_encrypted;contacts+=result.seller_contacts_encrypted;
      } while(result.has_more);
      toast(`Encrypted ${users} account phone number(s) and ${contacts} seller contact number(s).`);
      await renderAdminSellers();
      return;
    }
    if(action==='grant-admin'||action==='revoke-admin'){
      const result=await apiRequest(`/admin/users/${encodeURIComponent(id)}/admin`,{method:action==='grant-admin'?'POST':'DELETE',body:'{}'});
      if(result){toast(action==='grant-admin'?'Admin access granted.':'Admin access removed.');await renderAdminUsers($('#adminUserSearchForm [name="query"]')?.value||'');await renderActiveAdmins();}
      return;
    }
    if(action==='refresh-admins'){renderActiveAdmins();return;}
    if(action==='refresh-community'){renderCommunity();return;}
    if(action==='people-page'){
      const pageNumber=Number(button.dataset.pageNumber);
      if(Number.isSafeInteger(pageNumber)&&pageNumber>0&&state.peoplePages[button.dataset.key]!==pageNumber){
        state.peoplePages[button.dataset.key]=pageNumber;
        void renderFollowing();
      }
      return;
    }
    if(action==='community-board'){state.communityBoard=button.dataset.board==='innovators'?'innovators':'sellers';renderCommunity();return;}
    if(action==='manage-blocks'){manageBlockedAccounts();return;}
    if(action==='unblock-user'){
      const result=await apiRequest(`/users/${encodeURIComponent(id)}/block`,{method:'DELETE',body:'{}'});
      if(result){toast('Account unblocked.');manageBlockedAccounts();renderCommunity();}
      return;
    }
    if(action==='community-like'||action==='community-repost'){
      const verb=action==='community-like'?'like':'repost';
      const removing=button.dataset.active==='true';
      const result=await apiRequest(`/community/posts/${encodeURIComponent(id)}/${verb}`,{method:removing?'DELETE':'POST',body:'{}'});
      if(result){if(result.changed){const refreshed=await apiRequest('/auth/me',{}, {silent:true});if(refreshed?.user){state.user=adaptApiUser(refreshed.user);persist();syncUser();}}const currentPage=document.querySelector('.page-view:not(.hidden)')?.id;if(currentPage==='view-ideas')renderCommunity();else if(currentPage==='view-profile')renderPage('profile');}return;
    }
    if(action==='report-post'){
      showModal(`<div class="modal-kicker">COMMUNITY</div><h2 id="modalTitle">Report this post</h2><form class="modal-form" id="communityReportForm" data-id="${escapeHtml(id)}"><div class="field"><label for="reportReason">Reason</label><select id="reportReason" name="reason" required><option value="spam">Spam</option><option value="harassment">Harassment</option><option value="misleading">Misleading</option><option value="unsafe">Unsafe</option><option value="other">Other</option></select></div><div class="field"><label for="reportDetails">Anything else? (optional)</label><textarea id="reportDetails" name="details" maxlength="500"></textarea></div><button class="button-dark form-button">Send report <span>↗</span></button></form>`);
      return;
    }
    if(action==='block-user'){
      if(!window.confirm('Block this account? Their posts will no longer appear in your community feed.'))return;
      const result=await apiRequest(`/users/${encodeURIComponent(id)}/block`,{method:'POST',body:'{}'});
      if(result){toast('Account blocked.');renderCommunity();}return;
    }
    if(action==='product-like'){toggleProductLike(id);return;}
    if(action==='follow-shopper'){toggleCommunityUserFollow(id,button.dataset.following==='true');return;}
    if(action==='moderate-community-hide'||action==='moderate-community-dismiss'){
      const result=await apiRequest(`/admin/community/posts/${encodeURIComponent(id)}`,{method:'PATCH',body:JSON.stringify({decision:action==='moderate-community-hide'?'hide':'dismiss',report_id:button.dataset.report})});
      if(result){toast(action==='moderate-community-hide'?'Post hidden and report reviewed.':'Report dismissed.');renderAdminCommunityReports();}return;
    }
    if(action==='open-server-chat'){apiRequest('/conversations',{}, {silent:true}).then((result)=>{const conversation=result?.items?.find((item)=>item.id===id);if(conversation)openServerConversation(conversation);});return;}
    if(action==='start-server-chat'){startServerConversation(id);return;}
    if(action==='remove-cart-item'){const index=state.cart.indexOf(id);if(index>=0)state.cart.splice(index,1);persist();$('#cartCount').textContent=state.cart.length;openCart();return;}
    if(action==='seller-add-product-media'){openSellerProductMediaOptions();return;}
    if(action==='seller-product-media-choice'){
      const form=$('#sellerProductMediaForm');
      const productId=String(form?.elements.product_id.value||'');
      if(!productId){form?.elements.product_id.reportValidity();return;}
      const product=sellerMediaProducts().find((item)=>item.id===productId);
      if(product)state.products=[product,...state.products.filter((item)=>item.id!==product.id)];
      closeModal();
      if(button.dataset.mode==='photos'){
        state.sellerGalleryIntent={productId};
        renderPage('my-shop');
      }else openInnovateComposer(productId);
      return;
    }
    if(action==='edit-inventory'){inventoryModal(id);return;}
    if(action==='archive-product'){
      const product=state.products.find((item)=>item.id===id);
      if(!product||!window.confirm(`Archive “${product.name}”? It will disappear from your public shop and search.`))return;
      const result=await apiRequest(`/seller/products/${encodeURIComponent(id)}`,{method:'DELETE',body:'{}'});
      if(result){state.products=state.products.filter((item)=>item.id!==id);renderPage('my-shop');renderHomeGrid();toast('Product archived.');}
      return;
    }
    if(action==='order-status'){apiRequest(`/seller/orders/${encodeURIComponent(id)}/status`,{method:'PATCH',body:JSON.stringify({status:button.dataset.status})}).then((result)=>{if(result){toast('Order status updated.');openOrders(true);}});return;}
    if(action==='decline-order'){apiRequest(`/seller/orders/${encodeURIComponent(id)}/cancel`,{method:'POST',body:'{}'}).then((result)=>{if(result){toast('Order declined and reserved stock released.');openOrders(true);}});return;}
    if(action==='cancel-order'){apiRequest(`/orders/${encodeURIComponent(id)}/cancel`,{method:'POST',body:'{}'}).then((result)=>{if(result){toast('Order cancelled and stock released.');openOrders(false);}});return;}
    if(action==='category'){state.selectedCategory=button.dataset.category;renderHomeGrid();}
    else if(action==='support-info')supportInfoModal();
    else if(action==='save'){event.stopPropagation();toggleSaved(id);} else if(action==='follow')toggleFollow(id);
    else if(action==='product')void openProductDetails(id);
    else if(action==='auth-login')authModal('login'); else if(action==='auth-signup')authModal('signup'); else if(action==='auth-seller')authModal('signup','seller'); else if(action==='auth-mode')authModal(button.dataset.mode,($('#authForm')||$('#googleAuthForm'))?.querySelector('[name=role]')?.value||'buyer'); else if(action==='forgot-password')forgotPasswordModal(); else if(action==='resend-verification')verificationPendingModal(state.user?.email||''); else if(action==='send-verification-code'){const identifier=button.dataset.identifier||button.dataset.email;const result=await apiRequest('/auth/verify-email/resend',{method:'POST',body:JSON.stringify({identifier})});if(result)emailVerificationOtpModal(identifier);} else if(action==='email-otp-signin')emailOtpRequestModal($('#authEmail')?.value||''); else if(action==='email-otp-back')authModal('login'); else if(action==='email-otp-resend'){const email=button.dataset.email;const result=await apiRequest('/auth/otp/request',{method:'POST',body:JSON.stringify({email})});if(result)toast(result.message);} else if(action==='phone-otp-signup')phoneSignupModal(); else if(action==='phone-otp-login')phoneLoginModal();
    else if(action==='account-setup-next'){const form=$('#accountSetupForm');const name=form?.elements.display_name;const username=form?.elements.username;if(name&&!name.reportValidity())return;if(username&&!username.reportValidity())return;setAccountSetupStep(2);}else if(action==='account-setup-back')setAccountSetupStep(1);else if(action==='upgrade-seller'){if(PREVIEW_MODE||!API_BASE_URL)authModal('signup','seller');else sellerUpgradeModal();}
    else if(action==='choose-plan')selectPlan(id);else if(action==='select-district')updateDistrict(id);else if(action==='add-product')addProductModal();else if(action==='add-cart')addCart(id);else if(action==='message-maker')openChat(id);else if(action==='open-chat')openChat(id);else if(action==='edit-profile')editProfileModal();else if(action==='account-settings')openAccountSettings();
    else if(action==='logout')logout();
    else if(action==='approve-seller'){const result=await apiRequest(`/admin/sellers/${encodeURIComponent(id)}/approve`,{method:'POST',body:'{}'});if(result){toast('Seller application approved. The applicant has been notified.');await renderAdminSellers();}}
    else if(action==='reject-seller'){showModal(`<div class="modal-kicker">SELLER APPLICATION REVIEW</div><h2 id="modalTitle">Request changes from ${escapeHtml(button.dataset.name||'this applicant')}</h2><p>Write a clear reason. The applicant will see it with their application status and can update and resubmit.</p><form id="sellerRejectForm" class="modal-form" data-id="${escapeHtml(id)}"><div class="field"><label for="sellerRejectReason">Review feedback</label><textarea id="sellerRejectReason" name="reason" minlength="8" maxlength="500" required placeholder="Describe what needs to be corrected or clarified."></textarea></div><button class="button-dark form-button" type="submit">Send feedback and reject <span>↗</span></button><button class="text-button" type="button" data-action="close-modal">Cancel</button></form>`);}
    else if(action==='approve-delivery-application'){const result=await apiRequest(`/admin/delivery-applications/${encodeURIComponent(id)}/approve`,{method:'POST',body:'{}'});if(result){toast(currentLanguage==='ta'?'விநியோக விண்ணப்பம் ஏற்கப்பட்டது. விண்ணப்பதாரருக்கு அறிவிக்கப்பட்டது.':'Delivery application approved. The applicant has been notified.');await renderAdminDeliveryApplications();}}
    else if(action==='dismiss-delivery-application'){showModal(`<div class="modal-kicker">${text('deliveryReviewQueue')}</div><h2 id="modalTitle">${currentLanguage==='ta'?`${escapeHtml(button.dataset.name||'விண்ணப்பதாரர்')} விண்ணப்பத்தை நிராகரிக்கவா?`:`Dismiss application from ${escapeHtml(button.dataset.name||'this applicant')}?`}</h2><p>${text('deliveryDismissReason')}</p><form id="deliveryDismissForm" class="modal-form" data-id="${escapeHtml(id)}"><div class="field"><label for="deliveryDismissReason">${text('deliveryReviewNote')}</label><textarea id="deliveryDismissReason" name="reason" minlength="8" maxlength="450" required></textarea></div><button class="button-dark form-button" type="submit">${text('deliveryDismiss')} <span>↗</span></button></form>`);}
    else if(action==='refresh-delivery-status'){renderPage('careers');}
    else if(action==='disable-announcement'){const result=await apiRequest(`/admin/notifications/${encodeURIComponent(id)}/disable`,{method:'PATCH',body:'{}'});if(result){toast(currentLanguage==='ta'?'அறிவிப்பு அனைவருக்கும் முடக்கப்பட்டது.':'Announcement disabled for everyone.');await openNotifications();}}
    else if(action==='career-rider'||action==='career-packing'){deliveryApplicationModal(action==='career-rider'?'rider':'packaging');}
    else if(action==='checkout')openCart();
    else if(action==='clear-filters'){state.search='';state.selectedCategory='All';$('#searchInput').value='';renderHomeGrid();}
    else if(action==='close-modal'){const page=button.dataset.page;closeModal();if(page){renderPage(page);window.scrollTo({top:0,behavior:'smooth'});}}
  }
  document.addEventListener('click',handleClick);
  document.addEventListener('click',(event)=>{
    const menu=$('#mobileMoreMenu');
    if(!menu?.classList.contains('hidden')&&!event.target.closest('#mobileMoreMenu,#mobileMoreButton')){
      menu.classList.add('hidden');
      menu.removeAttribute('style');
      $('#mobileMoreButton')?.setAttribute('aria-expanded','false');
    }
  });
  document.addEventListener('click',(event)=>{
    if(activeFieldHelpButton&&!event.target.closest('.field-help'))closeFieldHelp();
  });
  document.addEventListener('change',(event)=>{
    if(event.target.id==='communityDistrict'){state.communityDistrict=event.target.value;renderCommunity();}
    if(event.target.id==='exploreDistrict'){state.exploreDistrict=event.target.value;renderExploreResults();}
    if(event.target.id==='exploreCategory'){state.exploreCategory=event.target.value;renderExploreResults();}
    const deliveryForm=event.target.closest('.delivery-settings-form,#sellerApplicationForm');
    if(deliveryForm){
      const slider=deliveryForm.querySelector('[name="delivery_radius_km"]');
      const checkbox=deliveryForm.querySelector('[name="delivery_over_30"]');
      if(event.target===checkbox&&checkbox.checked)slider.value='30';
      if(event.target===slider&&Number(slider.value)<30)checkbox.checked=false;
      updateDeliveryOutput(deliveryForm);
    }
  });
  document.addEventListener('input',(event)=>{
    if(event.target.id==='exploreSearch'){state.exploreQuery=event.target.value;$('#searchInput').value=state.exploreQuery;renderExploreResults();}
    if(event.target.id==='adminCategorySearch')renderAdminCategoryList();
    if(event.target.id==='sellerProductSearch'){
      const query=event.target.value.trim().toLocaleLowerCase();
      const rows=[...($('#sellerProductManagerList')?.querySelectorAll('[data-product-search]')||[])];
      let visible=0;
      rows.forEach((row)=>{
        const matches=row.dataset.productSearch.includes(query);
        row.hidden=!matches;
        if(matches)visible+=1;
      });
      const count=$('#sellerProductManagerCount');
      if(count)count.textContent=`${visible} product${visible===1?'':'s'}`;
      $('#sellerProductManagerEmpty')?.classList.toggle('hidden',visible>0||!query||rows.length===0);
    }
    const deliveryForm=event.target.closest('.delivery-settings-form,#sellerApplicationForm');
    if(deliveryForm){
      const checkbox=deliveryForm.querySelector('[name="delivery_over_30"]');
      if(event.target.matches('[name="delivery_radius_km"]')&&Number(event.target.value)<30)checkbox.checked=false;
      updateDeliveryOutput(deliveryForm);
    }
  });
  document.addEventListener('click',(event)=>{const card=event.target.closest('.product-card');if(card&&!event.target.closest('button'))productDetails(card.dataset.product);});
  document.addEventListener('click',(event)=>{const role=event.target.closest('.role-option');if(role)updateSignupRole(role.dataset.role);});
  document.addEventListener('change',(event)=>{
    if(event.target.matches('#sellerGalleryUploadForm [name="media_kind"]')){
      const productSelect=event.target.form.querySelector('.seller-gallery-product-select');
      productSelect?.classList.toggle('hidden',event.target.value!=='product_photo');
    }
  });
  document.addEventListener('play',(event)=>{
    if(event.target instanceof HTMLVideoElement){
      document.querySelectorAll('video').forEach((video)=>{if(video!==event.target)video.pause();});
    }
  },true);
  async function submitSellerGalleryFile(file, mediaKind, productId, caption, altText, replaceId='') {
    const body=new FormData();
    body.append('file',file);
    body.append('media_kind',mediaKind);
    if(productId)body.append('product_id',productId);
    if(caption)body.append('caption',caption);
    if(altText)body.append('alt_text',altText);
    if(replaceId)body.append('replace_id',replaceId);
    return apiRequest('/seller/gallery',{method:'POST',body});
  }
  document.addEventListener('submit',async (event)=>{
    event.preventDefault();const form=event.target;
    if(form.id==='authForm')await submitAuth(form);
    else if(form.id==='sellerGalleryUploadForm'){
      const values=new FormData(form);
      const mediaKind=String(values.get('media_kind')||'');
      const productId=String(values.get('product_id')||'');
      const files=[...form.elements.files.files];
      if(!files.length){toast('Choose at least one file to upload.');return;}
      if(files.length>10){toast('Upload up to 10 files at a time.');return;}
      if(mediaKind==='product_photo'&&!productId){toast('Choose the product for these photos.');return;}
      const imageSelection=mediaKind==='shop_photo'||mediaKind==='product_photo';
      if(files.some((file)=>imageSelection?!file.type.startsWith('image/'):!file.type.startsWith('video/'))){
        toast(imageSelection?'Choose photo files for this gallery.':'Choose video files for the shop video gallery.');
        return;
      }
      const fingerprints=new Set();
      for(const file of files){
        const fingerprint=`${file.name}:${file.size}:${file.lastModified}`;
        if(fingerprints.has(fingerprint)&&!window.confirm(`"${file.name}" was selected more than once. Upload the duplicate anyway?`))continue;
        fingerprints.add(fingerprint);
        const result=await submitSellerGalleryFile(file,mediaKind,productId,String(values.get('caption')||''),'');
        if(!result)break;
        if(result.duplicate_existing&&!window.confirm(`A matching file is already in your shop media. Keep this additional copy?`)){
          await apiRequest(`/seller/gallery/${encodeURIComponent(result.id)}`,{method:'DELETE',body:'{}'},{silent:true});
          continue;
        }
      }
      renderPage('my-shop');
    }
    else if(form.matches('.inventory-gallery-add-form')){
      const productId=form.dataset.productId;
      const files=[...form.elements.files.files];
      if(!files.length){toast('Choose at least one product photo.');return;}
      if(files.length>10){toast('Upload up to 10 photos at a time.');return;}
      if(files.some((file)=>!file.type.startsWith('image/'))){toast('Choose photo files for this product gallery.');return;}
      for(const file of files){
        const result=await submitSellerGalleryFile(file,'product_photo',productId,'','');
        if(!result)break;
        if(result.duplicate_existing&&!window.confirm('A matching file is already in your shop media. Keep this additional copy?')){
          await apiRequest(`/seller/gallery/${encodeURIComponent(result.id)}`,{method:'DELETE',body:'{}'},{silent:true});
          continue;
        }
        state.myShopGallery=[...(state.myShopGallery||[]),{
          id:result.id,media_asset_id:result.media_asset_id,media_kind:'product_photo',product_id:productId,
          caption:result.caption,alt_text:result.alt_text,media_type:result.media_type,media_url:result.media_url,
        }];
      }
      inventoryModal(productId);
    }
    else if(form.matches('.seller-gallery-replace-form')){
      const file=form.elements.file.files[0];
      const item=state.myShopGallery?.find((entry)=>entry.id===form.dataset.id);
      if(!file||!item){toast('Choose a replacement file and try again.');return;}
      if(file.type.startsWith('video/')!==(item.media_type==='video')){toast('The replacement must use the same media type.');return;}
      const result=await submitSellerGalleryFile(file,item.media_kind,item.product_id,item.caption,item.alt_text,item.id);
      if(result){
        toast(result.duplicate_existing?'Gallery media replaced. This file also appears elsewhere in your shop.':'Gallery media replaced.');
        renderPage('my-shop');
      }
    }
    else if(form.matches('.seller-gallery-alt-form')){
      const values=new FormData(form);
      const result=await apiRequest(`/seller/gallery/${encodeURIComponent(form.dataset.id)}`,{method:'PATCH',body:JSON.stringify({caption:values.get('caption'),alt_text:values.get('alt_text')})});
      if(result){toast('Image description saved.');renderPage('my-shop');}
    }
    else if(form.id==='communityPostEditForm'){
      const result=await apiRequest(`/community/posts/${encodeURIComponent(form.dataset.id)}`,{method:'PATCH',body:JSON.stringify({body:new FormData(form).get('body')})});
      if(result){
        closeModal();toast('Post caption updated.');
        if(state.publicShop?.sellerSlug)openSellerProfile(state.publicShop.sellerSlug,{pushHistory:false});
        else if(document.querySelector('.page-view:not(.hidden)')?.id==='view-ideas')renderCommunity();
        else if(document.querySelector('.page-view:not(.hidden)')?.id==='view-profile')renderPage('profile');
        else renderPage('my-shop');
      }
    }
    else if(form.id==='adminCategoryForm'){
      const values=Object.fromEntries(new FormData(form));
      const result=await apiRequest('/admin/categories',{method:'POST',body:JSON.stringify({name:values.name,name_ta:values.name_ta})});
      if(result){
        form.reset();
        await renderAdminCategories();
        const categoryList=await apiRequest('/categories');
        if(Array.isArray(categoryList))categories=categoryList.filter((category)=>category.is_active);
        renderHomeGrid();
        const feedback=$('#categoryFeedback');
        if(feedback){feedback.textContent=currentLanguage==='ta'?'வகை சேர்க்கப்பட்டது.':'Category added.';feedback.classList.remove('hidden','form-feedback-error');}
      }
    }
    else if(form.id==='sellerRejectForm'){
      const reason=String(new FormData(form).get('reason')||'').trim();
      const result=await apiRequest(`/admin/sellers/${encodeURIComponent(form.dataset.id)}/reject`,{method:'POST',body:JSON.stringify({reason})});
      if(result){closeModal();toast('Application feedback sent. The applicant has been notified.');await renderAdminSellers();}
    }
    else if(form.id==='deliveryDismissForm'){
      const reason=String(new FormData(form).get('reason')||'').trim();
      if(reason.length<8){toast(text('deliveryDismissReasonRequired'));return;}
      const result=await apiRequest(`/admin/delivery-applications/${encodeURIComponent(form.dataset.id)}/dismiss`,{method:'POST',body:JSON.stringify({reason})});
      if(result){closeModal();toast(currentLanguage==='ta'?'விண்ணப்பதாரருக்கு முடிவு அறிவிக்கப்பட்டது.':'The applicant has been notified of the decision.');await renderAdminDeliveryApplications();}
    }
    else if(form.id==='sellerApplicationForm'){
      const formData=new FormData(form);
      const values=Object.fromEntries(formData);
      const result=await apiRequest('/seller/application',{method:'PUT',body:JSON.stringify({
        business_name:values.business_name,
        seller_type:values.seller_type,
        contact_phone:values.contact_phone,
        business_address:values.business_address,
        district:values.district,
        product_categories:formData.getAll('product_categories'),
        business_description:values.business_description,
        delivery_radius_km:Number(values.delivery_radius_km),
        delivery_over_30:values.delivery_over_30==='on',
        policy_accepted:values.policy_accepted==='on',
      })});
      if(result){
        state.user.storeName=values.business_name;
        state.user.sellerStatus='pending';
        const session=await apiRequest('/auth/me',{}, {silent:true});
        if(session?.user)state.user=adaptApiUser(session.user);
        await loadSellerApplication();
        closeModal();
        renderPage('my-shop');
        toast(state.sellerApplication?.status==='submitted'?'Seller application submitted. Publishing opens after admin approval.':'Seller application saved.');
      }
    }
    else if(form.id==='sellerDeliveryForm'){
      const values=Object.fromEntries(new FormData(form));
      const result=await apiRequest('/seller/delivery',{method:'PATCH',body:JSON.stringify({
        delivery_radius_km:Number(values.delivery_radius_km),
        delivery_over_30:values.delivery_over_30==='on',
      })});
      if(result){
        state.sellerApplication={...(state.sellerApplication||{}),delivery_radius_km:result.delivery_radius_km,delivery_over_30:result.delivery_over_30};
        state.user.deliveryRadiusKm=result.delivery_radius_km;
        state.user.deliveryOver30=result.delivery_over_30;
        state.products=state.products.map((product)=>product.sellerId===state.user.sellerId
          ?{...product,deliveryRadiusKm:result.delivery_radius_km,deliveryOver30:result.delivery_over_30}
          :product);
        renderHomeGrid();
        renderPage('my-shop');
        toast('Your self-delivery area is updated.');
      }
    }
    else if(form.id==='sellerContactForm'){
      const contactEnabled=new FormData(form).get('contact_enabled')==='on';
      const result=await apiRequest('/seller/contact',{method:'PATCH',body:JSON.stringify({contact_enabled:contactEnabled})});
      if(result){
        state.user.contactEnabled=result.contact_enabled===true;
        state.products=state.products.map((product)=>product.sellerId===state.user.sellerId
          ?{...product,sellerContactEnabled:state.user.contactEnabled}
          :product);
        renderHomeGrid();
        renderPage('my-shop');
        toast(state.user.contactEnabled?'Shoppers can now contact your shop.':'Shopper messages are turned off.');
      }
    }
    else if(form.id==='adminUserSearchForm'){
      const query=String(new FormData(form).get('query')||'').trim();
      await renderAdminUsers(query);
    }
    else if(form.id==='adminCreateForm'){
      const values=Object.fromEntries(new FormData(form));
      const result=await apiRequest('/admin/users/invitations',{method:'POST',body:JSON.stringify(values)});
      if(result){form.reset();toast(result.message||'Administrator invitation sent.');await renderActiveAdmins();}
    }
    else if(form.id==='communityReportForm'){
      const values=Object.fromEntries(new FormData(form));
      const result=await apiRequest(`/community/posts/${encodeURIComponent(form.dataset.id)}/report`,{method:'POST',body:JSON.stringify(values)});
      if(result){closeModal();toast(result.auto_hidden?'Thanks. The post has been hidden while admins review the reports.':'Thanks. The post was sent for review.');renderCommunity();}
    }
    else if(form.id==='communityPostForm'){
      if(!state.user?.emailVerified){toast('Verify your account before posting.');return;}
      const isShoppableSellerPost=state.user?.role==='seller'&&state.user.sellerStatus==='active';
      const formData=new FormData(form);
      if(isShoppableSellerPost&&!formData.get('product_id')){toast(text('communitySelectOwnProduct'));return;}
      const selectedFiles=[...form.elements.files.files];
      if(selectedFiles.length>5){toast('Choose up to 5 photos for a post.');return;}
      const videos=selectedFiles.filter((file)=>file.type.startsWith('video/'));
      const photos=selectedFiles.filter((file)=>file.type.startsWith('image/'));
      if(videos.length>1||(videos.length&&photos.length)||selectedFiles.some((file)=>!file.type.startsWith('video/')&&!file.type.startsWith('image/'))){
        toast('Attach several photos or one video per post, not a mixture.');return;
      }
      const photo_ids=[];
      let attachment_video_id='';
      for(const media of selectedFiles){
        const isVideo=media.type.startsWith('video/');
        if(isVideo&&media.size>40*1024*1024){toast('Community videos must be 40 MB or smaller.');return;}
        if(!isVideo&&media.size>10*1024*1024){toast('Community photos must be 10 MB or smaller.');return;}
      }
      for(const media of selectedFiles){
        const mediaForm=new FormData();mediaForm.append('file',media);
        const uploaded=await apiRequest('/community/media',{method:'POST',body:mediaForm});
        if(!uploaded){
          for(const photoId of photo_ids)await apiRequest(`/community/media/${encodeURIComponent(photoId)}`,{method:'DELETE',body:'{}'},{silent:true});
          if(attachment_video_id)await apiRequest(`/community/media/${encodeURIComponent(attachment_video_id)}`,{method:'DELETE',body:'{}'},{silent:true});
          return;
        }
        if(uploaded.duplicate_existing&&!window.confirm(`A matching photo or video is already in your posts. Share this copy too?`)){
          await apiRequest(`/community/media/${encodeURIComponent(uploaded.id)}`,{method:'DELETE',body:'{}'},{silent:true});
          continue;
        }
        if(uploaded.media_type==='video')attachment_video_id=uploaded.id;
        else photo_ids.push(uploaded.id);
      }
      const result=await apiRequest('/community/posts',{method:'POST',body:JSON.stringify({
        body:String(formData.get('body')||''),
        post_type:formData.get('post_type'),
        product_id:formData.get('product_id'),
        attachment_video_id,
        photo_ids,
      })});
      if(result){closeModal();toast(isShoppableSellerPost?text('communityPostPublishedShoppable'):'Your idea is live.');if(document.querySelector('.page-view:not(.hidden)')?.id==='view-ideas')renderCommunity();if($('#myCommunityPosts'))void renderOwnCommunityPosts();}
      else {
        for(const photoId of photo_ids)await apiRequest(`/community/media/${encodeURIComponent(photoId)}`,{method:'DELETE',body:'{}'},{silent:true});
        if(attachment_video_id)await apiRequest(`/community/media/${encodeURIComponent(attachment_video_id)}`,{method:'DELETE',body:'{}'},{silent:true});
      }
    }
    else if(form.id==='emailOtpRequestForm'){
      const values=Object.fromEntries(new FormData(form));
      const result=await apiRequest('/auth/otp/request',{method:'POST',body:JSON.stringify(values)});
      if(result)emailOtpVerifyModal(String(values.email||'').trim());
    }
    else if(form.id==='emailOtpVerifyForm'){
      const result=await apiRequest('/auth/otp/verify',{method:'POST',body:JSON.stringify({email:form.dataset.email,code:new FormData(form).get('code')})});
      if(result)await continueAfterAuthentication(result,'Signed in with email code.');
    }
    else if(form.id==='emailVerificationOtpForm'){
      const result=await apiRequest('/auth/signup/verify-otp',{method:'POST',body:JSON.stringify({identifier:form.dataset.identifier,code:new FormData(form).get('code')})});
      if(result)await continueAfterAuthentication(result,'Email verified. Your account is ready.');
    }
    else if(form.id==='phoneSignupRequestForm'){
      const values=Object.fromEntries(new FormData(form));
      const result=await apiRequest('/auth/phone/signup/request',{method:'POST',body:JSON.stringify(values)});
      if(result)phoneCodeModal(String(values.phone||''),true,values,String(values.channel||'sms'));
    }
    else if(form.id==='phoneLoginRequestForm'){
      const values=Object.fromEntries(new FormData(form));
      const result=await apiRequest('/auth/phone/login/request',{method:'POST',body:JSON.stringify(values)});
      if(result)phoneCodeModal(String(values.phone||''),false,{},String(values.channel||'sms'));
    }
    else if(form.id==='phoneSignupVerifyForm'||form.id==='phoneLoginVerifyForm'){
      const signup=form.id==='phoneSignupVerifyForm';
      const values=Object.fromEntries(new FormData(form));
      const result=await apiRequest(`/auth/phone/${signup?'signup':'login'}/verify`,{method:'POST',body:JSON.stringify({...values,phone:form.dataset.phone})});
      if(result)await continueAfterAuthentication(result,signup?'Mobile verified. Your account is ready.':'Signed in with mobile number.');
    }
    else if(form.id==='accountSetupForm'){
      const values=Object.fromEntries(new FormData(form));
      const photo=form.elements.file.files[0];
      if(photo&&photo.size>5*1024*1024){toast('Profile photos must be 5 MB or smaller.');return;}
      const result=await apiRequest('/users/me/onboarding',{method:'POST',body:JSON.stringify({
        display_name:values.display_name,
        username:values.username,
        bio:values.bio,
        location:values.location,
      })});
      if(!result)return;
      state.user=adaptApiUser(result.user);
      if(photo){
        const body=new FormData();body.append('file',photo);
        const uploaded=await apiRequest('/users/me/avatar',{method:'POST',body});
        if(!uploaded)return;
        state.user.avatarUrl=`${API_BASE_URL}/users/me/avatar`;
      }
      await loadSellerApplication();
      accountSetupDraft=null;
      persist();syncUser();closeModal();renderPage(state.user.sellerId?'my-shop':'profile');
      toast(state.user.role==='seller'&&state.user.sellerStatus==='pending'
        ?'Profile ready. Complete your seller application below.'
        :text('accountSetupSaved'));
      if(state.user.role==='seller'&&state.user.sellerStatus==='pending')requestAnimationFrame(()=>$('#sellerApplicationForm')?.scrollIntoView({behavior:'smooth',block:'start'}));
    }
    else if(form.id==='adminAnnouncementForm'){
      const result=await apiRequest('/admin/notifications',{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(form)))});
      if(result){toast(currentLanguage==='ta'?`${result.recipient_count} கணக்குகளுக்கு அறிவிப்பு அனுப்பப்பட்டது.`:`Announcement sent to ${result.recipient_count} account(s).`);openNotifications();}
    }
    else if(form.id==='deliveryApplicationForm'){
      const values=Object.fromEntries(new FormData(form));
      const result=await apiRequest('/delivery/application',{method:'POST',body:JSON.stringify(values)});
      if(result){
        state.deliveryApplication={id:result.application_id,application_type:values.application_type,status:'submitted',created_at:new Date().toISOString()};
        closeModal();
        showModal(`<div class="modal-kicker">${text('deliveryApplicationTitle')}</div><h2 id="modalTitle">${currentLanguage==='ta'?'நன்றி. உங்கள் விண்ணப்பம் பதிவு செய்யப்பட்டது.':'Thank you. We received your application.'}</h2><p>${text('deliveryApplicationThanks')}</p><p class="faint">${currentLanguage==='ta'?'முடிவு அறிவிப்பு உங்கள் அறிவிப்புகளிலும் காணப்படும்.':'You can follow the review status on this page and in your notifications.'}</p><button class="button-dark" data-action="close-modal" data-page="careers">${currentLanguage==='ta'?'நிலை பார்க்கவும்':'Track application status'} <span>↗</span></button>`);
      }
    }
    else if(form.id==='sellerUpgradeForm'){
      const values=Object.fromEntries(new FormData(form));
      const result=await apiRequest('/users/me/seller-upgrade',{method:'POST',body:JSON.stringify(values)});
      if(result){
        state.user=adaptApiUser(result.user);await loadSellerApplication();
        persist();syncUser();closeModal();renderPage('my-shop');
        toast('Seller account created. Complete your application below.');
        requestAnimationFrame(()=>$('#sellerApplicationForm')?.scrollIntoView({behavior:'smooth',block:'start'}));
      }
    }
    else if(form.id==='verificationResendForm'){const values=Object.fromEntries(new FormData(form));const result=await apiRequest('/auth/verify-email/resend',{method:'POST',body:JSON.stringify(values)});if(result)emailVerificationOtpModal(values.email);}
    else if(form.id==='passwordResetRequestForm'){const result=await apiRequest('/auth/password-reset/request',{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(form)))});if(result){closeModal();toast(result.message);}}
    else if(form.id==='passwordResetConfirmForm'){const result=await apiRequest('/auth/password-reset/confirm',{method:'POST',body:JSON.stringify({token:form.dataset.token,new_password:new FormData(form).get('new_password')})});if(result){csrfToken=null;state.user=null;clearSellerShopSetupStatus();persist();syncUser();renderPage('profile');closeModal();toast(result.message);authModal('login');}}
    else if(form.id==='productForm')await submitProduct(form);
    else if(form.id==='inventoryForm'){
      const values=Object.fromEntries(new FormData(form));
      const result=await apiRequest(`/seller/products/${encodeURIComponent(form.dataset.id)}`,{method:'PATCH',body:JSON.stringify({name:values.name,description:values.description,price_paise:Math.round(Number(values.price)*100),available_quantity:Number(values.quantity)})});
      if(result){const updated=adaptApiProduct(result);state.products=state.products.map((item)=>item.id===updated.id?updated:item);closeModal();renderPage('my-shop');renderHomeGrid();toast('Product details and inventory updated.');}
    }
    else if(form.matches('.seller-post-tag-form')){
      const result=await apiRequest(`/community/posts/${encodeURIComponent(form.dataset.id)}/product-tag`,{method:'PATCH',body:JSON.stringify({product_id:new FormData(form).get('product_id')||null})});
      if(result){toast(result.product_id?'Product tag updated.':'Product tag removed.');renderPage('my-shop');}
    }
    else if(form.id==='accountAvatarForm'||form.id==='storeAvatarForm'){
      const file=form.elements.file.files[0];
      if(!file){toast('Choose a profile photo first.');return;}
      if(file.size>5*1024*1024){toast('Profile photos must be 5 MB or smaller.');return;}
      const body=new FormData();body.append('file',file);
      const storeAvatar=form.id==='storeAvatarForm';
      const result=await apiRequest(storeAvatar?'/seller/avatar':'/users/me/avatar',{method:'POST',body});
      if(result){
        state.user={...state.user,...(storeAvatar
          ?{storeAvatarUrl:state.user.sellerStatus==='active'?result.media_url:null}
          :{avatarUrl:`${API_BASE_URL}/users/me/avatar`})};
        if(storeAvatar&&state.user.sellerStatus==='active'){
          state.products=state.products.map((product)=>product.sellerId===state.user.sellerId?{...product,sellerAvatarUrl:result.media_url}:product);
          renderHomeGrid();
        }
        closeModal();renderPage(storeAvatar?'my-shop':'profile');
        toast(result.cleanup_pending?'Photo updated; old-photo cleanup is pending.':storeAvatar&&state.user.sellerStatus!=='active'?'Shop photo saved; it will appear publicly after approval.':'Profile photo updated.');
      }
    }
    else if(form.id==='checkoutForm'){
      if(DISABLE_CHECKOUT){toast('Checkout is temporarily unavailable.');return;}
      const values=Object.fromEntries(new FormData(form));
      const result=await apiRequest('/orders',{method:'POST',body:JSON.stringify({address:values,payment_method:values.payment_method,delivery_confirmed:values.delivery_confirmed==='on',items:state.cart.reduce((list,id)=>{const found=list.find((entry)=>entry.product_id===id);if(found)found.quantity++;else list.push({product_id:id,quantity:1});return list;},[])})});
      if(result){state.cart=[];persist();$('#cartCount').textContent='0';closeModal();toast(`Order ${result.order_number} placed. Pay ${money(result.total_paise/100)} on delivery.`);}
    }
    else if(form.id==='serverMessageForm'){
      const messageText=String(new FormData(form).get('message_text')||'').trim();
      const result=await apiRequest(`/conversations/${encodeURIComponent(form.dataset.id)}/messages`,{method:'POST',body:JSON.stringify({message_text:messageText})});
      if(result){const conversations=await apiRequest('/conversations',{}, {silent:true});const conversation=conversations?.items?.find((item)=>item.id===form.dataset.id);if(conversation)await openServerConversation(conversation);toast('Message sent.');}
    }
    else if(form.id==='messageForm'){
      if(API_BASE_URL){toast('Messaging is a preview and is not connected to the API yet.');return;}const sellerId=form.dataset.id;const text=String(new FormData(form).get('text')||'').trim();if(!text)return;let chat=state.conversations.find((item)=>item.sellerId===sellerId);if(!chat){chat={sellerId,messages:[]};state.conversations.push(chat);}chat.messages.push({text,from:state.user.id,at:new Date().toISOString()});persist();openChat(sellerId);toast('Message sent.');
    } else if(form.id==='shopProfileForm'){
      const values=Object.fromEntries(new FormData(form));
      const result=await apiRequest('/seller/me',{method:'PATCH',body:JSON.stringify(values)});
      if(!result)return;
      if(result.user)state.user=adaptApiUser(result.user);
      else state.user={...state.user,storeName:result.display_name,shopBio:result.bio,location:values.location||state.user.location};
      persist();syncUser();closeModal();renderPage('my-shop');renderHomeGrid();toast('Your shop profile is updated.');
    } else if(form.id==='profileForm'){
      const values=Object.fromEntries(new FormData(form));
      if(API_BASE_URL){const result=await apiRequest('/users/me',{method:'PATCH',body:JSON.stringify(values)});if(!result)return;state.user=adaptApiUser(result.user||result);}
      else state.user={...state.user,...values};
      persist();syncUser();closeModal();renderPage('profile');toast('Your profile is updated.');
    }
  });
  $('#modalClose').addEventListener('click',closeModal);$('#modalBackdrop').addEventListener('click',(event)=>{if(event.target.id==='modalBackdrop')closeModal();});
  document.addEventListener('error',(event)=>{
    const image=event.target;
    if(PREVIEW_MODE&&image instanceof HTMLImageElement&&image.closest('.product-photo, .modal')&&!image.dataset.fallback){
      image.dataset.fallback='true';
      image.src='https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=85';
    }
  },true);
  $$('.nav-link,[data-page]').forEach((button)=>button.addEventListener('click',()=>{if(button.dataset.page)renderPage(button.dataset.page);}));
  if(!PREVIEW_MODE){
    if(!COMMUNITY_FEATURES_ENABLED)for(const page of ['following','messages']){
      $$(`[data-page="${page}"]`).forEach((link)=>link.remove());
    }
    $('.side-rule')?.remove();
    if(!COMMUNITY_FEATURES_ENABLED)$('#topMessages').classList.add('hidden');
    $('#cartButton').classList.add('hidden');
  }
  const languageToggle=document.createElement('button');
  languageToggle.type='button';
  languageToggle.id='languageToggle';
  languageToggle.className='language-toggle';
  languageToggle.setAttribute('aria-label','Switch language to Tamil');
  $('#themeToggle').before(languageToggle);
  languageToggle.addEventListener('click',()=>applyLanguage(currentLanguage==='en'?'ta':'en'));
  const welcomeReopenButton=document.createElement('button');
  welcomeReopenButton.type='button';
  welcomeReopenButton.className='welcome-reopen-button';
  welcomeReopenButton.id='welcomeReopenButton';
  welcomeReopenButton.dataset.action='welcome-open';
  welcomeReopenButton.innerHTML='<span class="welcome-reopen-icon" aria-hidden="true">✳</span><span class="welcome-reopen-copy"><strong id="welcomeReopenTitle"></strong><small id="welcomeReopenNote"></small></span><span class="welcome-reopen-mobile-label" id="welcomeReopenMobileLabel" aria-hidden="true"></span>';
  $('#themeToggle').before(welcomeReopenButton);
  $('#welcomeLanguageToggle').addEventListener('click',()=>applyLanguage(currentLanguage==='en'?'ta':'en'));
  $('#sidebarToggle')?.addEventListener('click',()=>{
    const shell=$('.app-shell');
    const mediumViewport=window.matchMedia('(min-width: 901px) and (max-width: 1100px)').matches;
    const expanded=$('#sidebarToggle').getAttribute('aria-expanded')==='true';
    if(mediumViewport){
      shell.classList.toggle('sidebar-expanded',!expanded);
    }else if(window.matchMedia('(min-width: 1101px)').matches){
      shell.classList.toggle('sidebar-collapsed',expanded);
    }
    const expandedNow=mediumViewport
      ?shell.classList.contains('sidebar-expanded')
      :!shell.classList.contains('sidebar-collapsed');
    localStorage.setItem(SIDEBAR_KEY,String(expandedNow));
    syncSidebarToggle();
    $('.discover-scope-switch')?.setAttribute('aria-label',text('discoverScopeChoose'));
  });
  window.addEventListener('resize',()=>{
    applySidebarPreference();
    syncSidebarToggle();
    positionFieldHelp();
    if(!window.matchMedia('(max-width: 600px)').matches&&!$('#mobileMoreMenu')?.classList.contains('hidden')){
      $('#mobileMoreMenu').classList.add('hidden');
      $('#mobileMoreMenu').removeAttribute('style');
      $('#mobileMoreButton')?.setAttribute('aria-expanded','false');
    }
  });
  applySidebarPreference();
  syncSidebarToggle();
  initializeVectorIcons();
  $('#searchInput').addEventListener('input',(event)=>{
    state.exploreQuery=event.target.value;
    if(document.querySelector('.page-view:not(.hidden)')?.id!=='view-explore')renderPage('explore');
    else {const exploreSearch=$('#exploreSearch');if(exploreSearch)exploreSearch.value=state.exploreQuery;renderExploreResults();}
  });
  $('#sellerCta').addEventListener('click',()=>state.user?.role==='seller'?renderPage('my-shop'):authModal('signup','seller'));
  $('#helpButton')?.addEventListener('click',supportInfoModal);
  $('#locationSwitch').addEventListener('click',openDistrictPicker);$('#topLocation').addEventListener('click',openDistrictPicker);
  $('#accountButton').addEventListener('click',()=>state.user?toggleAccountMenu():authModal('login'));
  $('#topMessages').addEventListener('click',()=>{renderPage('messages');});
  $('#cartButton').addEventListener('click',openCart);
  window.addEventListener('popstate',()=>{
    const route=window.location.hash.match(/^#shop\/([a-z0-9-]{1,100})$/i);
    if(route){openSellerProfile(decodeURIComponent(route[1]),{pushHistory:false});return;}
    const memberRoute=window.location.hash.match(/^#member\/([0-9a-f-]{36})$/i);
    if(memberRoute){void openCommunityProfile(decodeURIComponent(memberRoute[1]));return;}
    if(!$('#modalBackdrop').classList.contains('hidden'))closeModal();
    if(!$('#view-shop').classList.contains('hidden')){state.publicShop=null;renderPage('home');}
  });
  document.addEventListener('keydown',(event)=>{
    if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){event.preventDefault();$('#searchInput').focus();}
    const menu=$('#accountMenu');
    const mobileMenu=$('#mobileMoreMenu');
    if(event.key==='Escape'&&!mobileMenu.classList.contains('hidden')){
      mobileMenu.classList.add('hidden');
      mobileMenu.removeAttribute('style');
      $('#mobileMoreButton')?.setAttribute('aria-expanded','false');
      $('#mobileMoreButton')?.focus();
      event.preventDefault();
      return;
    }
    if(event.key==='Escape'&&activeFieldHelpButton){closeFieldHelp();event.preventDefault();}
    if(event.key==='Escape'&&!menu.classList.contains('hidden')){closeAccountMenu();$('#accountButton').focus();event.preventDefault();return;}
    if(!menu.classList.contains('hidden')&&['ArrowDown','ArrowUp','Home','End'].includes(event.key)){
      const items=$$('[role="menuitem"]',menu);
      const current=items.indexOf(document.activeElement);
      const next=event.key==='Home'?0:event.key==='End'?items.length-1:event.key==='ArrowDown'?(current+1)%items.length:(current-1+items.length)%items.length;
      items[next]?.focus();event.preventDefault();return;
    }
    if(event.key==='Escape')closeModal();
    if(event.key==='Tab'&&!menu.classList.contains('hidden'))closeAccountMenu();
  });
  applyTheme(currentTheme);
  initializeMotion();
  $('#themeToggle').addEventListener('click',toggleTheme);
  $('#cartCount').textContent=state.cart.length;syncUser();syncLocation();renderHomeGrid();renderPage('home');applyLanguage();
  // Guests always start at the welcome page. Only a valid server session may
  // move them into the storefront during bootstrap; a stale local flag cannot.
  if(!state.user&&['','#home'].includes(window.location.hash))showWelcome();
  else{$('#welcomeScreen').classList.add('hidden');$('.app-shell').classList.remove('hidden');$('.mobile-nav').classList.remove('hidden');}
  bootstrapApi();processAccountLink();
})();
