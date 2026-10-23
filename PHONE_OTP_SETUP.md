# Mobile sign-in and signup setup

Phone-only signup and sign-in use Twilio Verify to deliver and check one-time codes. Users can choose SMS or WhatsApp when the WhatsApp channel is configured. The app does not generate or store phone OTP values; Twilio performs the verification. New buyer or seller records are created only after a valid signup code is accepted. Email is optional for these accounts. Seller applications still require administrator approval before sellers can list products.

## Required Twilio setup

1. Create a Twilio account and a Verify Service in the Twilio Console.
2. Create a Twilio API key for server-side use. Use its API key SID and secret for HTTP Basic authentication; do not use the account auth token.
3. Copy the Verify Service SID (starts with `VA`) and API key values into the Cloudflare Pages project `productstoretn-mvp`, **Production** environment, as encrypted secrets:

   - `TWILIO_API_KEY_SID`
   - `TWILIO_API_KEY_SECRET`
   - `TWILIO_VERIFY_SERVICE_SID`

4. Do not paste these values into chat, GitHub, `wrangler.toml`, or source files. Once all three production secrets exist, the app will show mobile OTP signup/sign-in options automatically. Until then those options stay hidden and the API fails closed.
5. To enable WhatsApp, configure the Verify service's WhatsApp channel with an approved WhatsApp sender through an appropriate Twilio Messaging Service. Follow Twilio's WhatsApp business-initiated messaging and template requirements. Then set `TWILIO_WHATSAPP_ENABLED` to `true` in the Pages environment only after the sender is ready and tested. It defaults to `false`; users can choose either SMS or WhatsApp, and the app does not send both automatically.
6. The WhatsApp code is a Twilio Verify authentication message, not a custom marketing message. WhatsApp delivery and charges depend on Twilio account, sender, template, and recipient eligibility. Verify logs should show delivery status; the app's generic response alone does not confirm delivery.
7. Try each enabled channel with a phone you control. SMS charges may apply. Check Twilio Verify logs and delivery status if the code does not arrive.

The form currently accepts Indian mobile numbers and adds `+91`; enter the 10-digit number only. Phone OTP supports buyer and seller signup. It verifies the number during signup and signs the user in. Later phone sign-ins also require a fresh OTP. It does not provide an email address or password recovery for phone-only accounts.

## India delivery requirements

Review the SMS route and sender requirements for the Twilio account before launch. Twilio documents separate international and domestic SMS routes for India; domestic sending requires company and Sender ID registration through a DLT portal. Requirements, delivery behavior, and registration timelines can change. Follow the applicable Twilio guidance for the route enabled on your account and get qualified compliance advice where needed. [Twilio India SMS guidelines](https://www.twilio.com/en-us/guidelines/in/sms)

## Database and deployment

Migration `0010_phone_accounts.sql` adds a unique phone identity and verification timestamp. It is additive and does not change existing accounts. Apply it to the production D1 database before deploying the phone-auth API code. `user.email` is still non-null in the existing schema, so the database stores an internal reserved `.invalid` address for phone-only users; API responses mask it and show the verified phone number instead.

Run `npm run test:pages`, `npm run build:pages`, and `python3 scripts/verify_d1_migrations.py` before deployment. A real SMS send has a provider cost and should be tested from an account you control after the credentials and migration are configured.
