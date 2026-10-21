# Google Pay online checkout

## Product requirement

Google Pay must be the only online payment option presented to shoppers. Do not offer cards, net banking, other wallets, or a generic UPI option. Existing pay-at-delivery methods are separate and are not online payment methods.

## Current state

The current order flow supports pay-at-delivery only. It does not take online payment or verify payment completion. Do not mark an order paid based on a browser redirect, screenshot, client callback, or user assertion.

## Merchant setup required

Before implementation can be enabled for real purchases, MakeLifeEasy needs an approved merchant setup with:

- A verified UPI merchant profile and merchant VPA with the required push-payment support.
- Confirmation that the merchant is eligible to use Google Pay web payments.
- An acquiring bank/PSP API or approved payment gateway server API to query and verify the status of each transaction.
- A production payment account and the provider's server credentials, configured as Cloudflare secrets (never in browser build variables or source).

Google's [India web integration introduction](https://developers.google.com/pay/india/api/web/intro) lists verified merchant, VPA, status-check API, and unique transaction IDs as requirements. Its [getting-started guide](https://developers.google.com/pay/india/api/web/getting-started) explains merchant onboarding and supported device/browser constraints. The [Payment Request API guide](https://developers.google.com/pay/india/api/web/create-payment-method) describes the Google Pay UPI instrument.

## Implementation and verification plan

1. Create the order server-side with a unique transaction reference and a pending payment status. Calculate the amount from current D1 prices.
2. Start Google Pay from a direct shopper action and present Google Pay as the only online method.
3. Send the returned transaction reference to the server. Treat the browser response as untrusted until the acquiring PSP/gateway confirms payment server-to-server.
4. Change the order to paid only after verified status, amount, currency, merchant VPA, and transaction reference match the pending order. Make verification idempotent and reject replays or mismatches.
5. Keep inventory reserved while payment is pending. Release the reservation after a defined payment timeout or failed/cancelled verification.
6. Test failure, cancellation, duplicate callbacks, delayed callbacks, mismatched amounts, and out-of-order notifications in provider sandbox mode before enabling production payments.

## Compatibility note

Google's India website integration has device/browser limitations. If Google Pay must work across iOS, desktop, and Android, use an approved payment gateway that supports Google Pay UPI and configure its checkout to expose Google Pay only. The gateway remains the processor; Google Pay remains the sole shopper-facing online payment method.

No gateway or merchant credentials are configured in this repository. Keep the Google Pay option disabled until merchant setup, server verification, and sandbox-to-production checks are complete.
