# Mobile sign-in and signup setup

Phone-only signup and sign-in use Twilio Verify to deliver and check one-time codes. Users can choose SMS or WhatsApp when the WhatsApp channel is configured. The app does not generate or store phone OTP values; Twilio performs the verification. Phone numbers are AES-GCM encrypted before D1 storage and indexed for account lookup with an HMAC derived from a dedicated secret. Seller application contact numbers are encrypted too. New buyer or seller records are created only after a valid signup code is accepted. Email is optional for these accounts. Seller applications still require administrator approval before sellers can list products.

## Required Twilio setup

1. Create a Twilio account and a Verify Service in the Twilio Console.
2. Create a Twilio API key for server-side use. Use its API key SID and secret for HTTP Basic authentication; do not use the account auth token.
3. Copy the Verify Service SID (starts with `VA`) and API key values into the Cloudflare Pages project `productstoretn-mvp`, **Production** environment, as encrypted secrets:

   - `TWILIO_API_KEY_SID`
   - `TWILIO_API_KEY_SECRET`
   - `TWILIO_VERIFY_SERVICE_SID`
   - `PHONE_DATA_KEY` — a stable 32-byte key encoded as 64 hexadecimal characters. Keep it in the Cloudflare secret store and back it up securely; losing or changing it makes stored phone ciphertext unreadable and breaks phone-number lookups.

4. Do not paste these values into chat, GitHub, `wrangler.toml`, or source files. Once the Twilio secrets and `PHONE_DATA_KEY` exist, the app will show mobile OTP signup/sign-in options automatically. Until then those options stay hidden and the API fails closed.
5. To enable WhatsApp, configure the Verify service's WhatsApp channel with an approved WhatsApp sender through an appropriate Twilio Messaging Service. Follow Twilio's WhatsApp business-initiated messaging and template requirements. Then set `TWILIO_WHATSAPP_ENABLED` to `true` in the Pages environment only after the sender is ready and tested. It defaults to `false`; users can choose either SMS or WhatsApp, and the app does not send both automatically.
6. The WhatsApp code is a Twilio Verify authentication message, not a custom marketing message. WhatsApp delivery and charges depend on Twilio account, sender, template, and recipient eligibility. Verify logs should show delivery status; the app's generic response alone does not confirm delivery.
7. Try each enabled channel with a phone you control. SMS charges may apply. Check Twilio Verify logs and delivery status if the code does not arrive.

The form currently accepts Indian mobile numbers and adds `+91`; enter the 10-digit number only. Phone OTP supports buyer and seller signup. It verifies the number during signup and signs the user in. Later phone sign-ins also require a fresh OTP. It does not provide an email address or password recovery for phone-only accounts.

## India delivery requirements

Review the SMS route and sender requirements for the Twilio account before launch. Twilio documents separate international and domestic SMS routes for India; domestic sending requires company and Sender ID registration through a DLT portal. Requirements, delivery behavior, and registration timelines can change. Follow the applicable Twilio guidance for the route enabled on your account and get qualified compliance advice where needed. [Twilio India SMS guidelines](https://www.twilio.com/en-us/guidelines/in/sms)

## Database and deployment

Apply migrations `0010_phone_accounts.sql` and `0017_phone_data_protection.sql` to D1 before deploying the matching API code. Migration `0017` adds a unique HMAC lookup index while retaining the existing phone field for ciphertext. Configure the stable `PHONE_DATA_KEY` secret before enabling phone auth. After deployment, a superadmin should use **Protect stored phone data → Encrypt existing phone data** in the admin profile to backfill legacy account and seller-contact numbers; repeat until the operation reports completion. The process is idempotent. Phone-only accounts keep a random internal `.invalid` email to satisfy the existing schema; no phone-derived value is stored in that email.

The key is not stored in the repository or `wrangler.toml`. Do not rotate it without a planned re-encryption and re-indexing migration; preserve a secure backup outside Cloudflare before rotation.

Run `npm run test:pages`, `npm run build:pages`, and `python3 scripts/verify_d1_migrations.py` before deployment. A real SMS send has a provider cost and should be tested from an account you control after the credentials and migration are configured.
