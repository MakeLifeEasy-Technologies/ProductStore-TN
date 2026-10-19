# MakeLifeEasy Product Store preview

Responsive, dependency free Node.js app for the Product Store UI. The current server serves the web app and exposes `API_BASE_URL` through `/runtime-config.js`; authentication, marketplace data, chat, and checkout stay in browser preview mode until the backend API is supplied.

## Run locally

```sh
npm start
```

Open `http://localhost:3000`. To use another port, set `PORT` in `.env.local`.

## Preview behavior

- Create shopper, seller, or delivery partner accounts from the account dialog.
- A seller can add products, choose a preview seller plan, edit their profile, and share image or video URLs.
- Shoppers can search and filter products, follow makers, save products, message sellers, and add products to a preview bag.
- Preview state is stored in browser `localStorage`. It is not encrypted or suitable for real customer data. Passwords are hashed for the demo flow; production sign-in and role authorization must be enforced by the API.
- The four displayed plan prices and commissions are illustrative placeholders pending final business rules.

## Backend handoff

Set `API_BASE_URL` in `.env.local` when the backend is ready. The frontend currently expects these conventional routes; adjust the small `apiRequest` call sites in `app.js` to match the agreed contract:

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/auth/signup` | Create an account, including role |
| `POST` | `/auth/login` | Sign in |
| `POST` | `/products` | Create seller product/post |
| `POST` | `/messages` | Send seller message |
| `PATCH` | `/profile` | Update profile |

The UI recognizes `buyer`, `seller`, `rider`, and API-issued `admin` roles. The API should return a user object with at least `id`, `name`, and `role`; sellers may also include `storeName` and `planId`. Cookie authentication is sent with `credentials: include`, so configure CORS and cookie settings for the local app origin when needed. No backend authorization is implemented in this UI preview.
