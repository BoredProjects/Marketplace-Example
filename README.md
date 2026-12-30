# Your Marketplace

A storefront and admin back office in one app. Shoppers browse, filter and check out; admins manage stock, suppliers and orders. Changes in the admin area show up in the shop straight away.

Built with Next.js 16, React 19 and TypeScript, with a small Express and PostgreSQL login API.

**[Try the live demo](https://marketplace-production-82c0.up.railway.app/)**: the login is already filled in, so just press **Sign in**.

![Shop page with category filters and product cards](docs/shop.png)

## What it does

**Shop**
- Product grid with category filters and a detail view
- Cart and checkout with an order confirmation
- Stock is reserved as soon as an item goes into the cart, so nobody can add more than is available

**Admin**
- Inventory: search, add, edit and delete items, with a low-stock alert you can adjust
- Vendors: contact details, vendor and resell prices, and restock emails filled in from a template
- Orders: every order placed, with customer, items and total

**Throughout**
- Guided tour that walks through each page
- Layouts for phones and desktops
- Keyboard-friendly dialogs and labelled controls

| Inventory | Vendors |
| --- | --- |
| ![Admin inventory with stock totals and low-stock alert](docs/admin.png) | ![Vendor list with the items each one supplies](docs/vendors.png) |

## How it works

| Part | Where | Notes |
| --- | --- | --- |
| Shop and admin state | [`app/lib/store.ts`](app/lib/store.ts) | One reducer handles every change to inventory, cart, vendors and orders |
| Sharing and saving state | [`app/MarketplaceContext.tsx`](app/MarketplaceContext.tsx) | React context, saved to `localStorage` |
| Prices | [`app/lib/money.ts`](app/lib/money.ts) | Stored as numbers, parsed and formatted in one place; cart totals are summed in cents |
| Guided tour | [`app/Tourcontext.tsx`](app/Tourcontext.tsx) | Steps are data, and can move between pages and tabs |
| Login gate | [`proxy.ts`](proxy.ts), [`app/lib/session.ts`](app/lib/session.ts) | Checks a signed, HttpOnly session cookie on the server before sending the shop or admin pages |
| Login API | [`server/server.ts`](server/server.ts) | Express with a parameterised PostgreSQL query and bcrypt password hashes |

Shop data lives in the visitor's browser on purpose. Everyone who tries the demo gets their own copy to change, and "Reset demo data" in the admin header restores the original.

## Run it locally

You need Node.js 22 or newer.

```bash
npm ci
npm run dev
```

Open <http://localhost:3000> and press **Sign in**. The demo login (`User` / `User`) is already filled in, and it uses the hosted login API, so you don't need a database.

<details>
<summary>Run the login API locally too</summary>

Create a PostgreSQL database called `marketplace` with a demo user:

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL
);
INSERT INTO users (username, password) VALUES ('User', crypt('User', gen_salt('bf', 10)));
```

Then copy both example env files. In `.env.local`, uncomment `LOGIN_API_URL`. In `server/.env`, match the settings to your database. Then start the API:

```bash
cp .env.example .env.local
cp server/.env.example server/.env
# edit both files, then:
cd server
npm ci
npm run dev
```

Restart `npm run dev` in the project root so it picks up the new API address.

</details>

## Tests

```bash
npm ci --prefix server            # the login API tests use the server's packages
npm test                          # unit and component tests

npx playwright install chromium   # once
npm run test:e2e                  # browser tests against a production build
```

- **Unit and component tests** (Vitest, React Testing Library) cover the store, price handling, pages, dialogs, sessions and the login API, with only the database query faked.
- **Browser tests** (Playwright) use the site as a visitor would: the login gate, checkout, managing items and vendors, the full guided tour, and phone and desktop layouts. A stand-in login API keeps them off the live site.

[GitHub Actions](.github/workflows/ci.yml) runs lint, type checks, both sets of tests and a production build.

## Known limitations

This is a demo, not a production shop:

- There is one shared demo account, with no separate admin role and no sign-out button. Sessions end after 8 hours or when the browser closes.
- Checkout takes no payment.
- Three known bugs are recorded as expected failures in the tests (search for `it.fails`).
