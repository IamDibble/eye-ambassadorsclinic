# Eye Ambassadors Clinic — website and online shop

The website for Eye Ambassadors Clinic (Dr. Peter Aina, Ayetoro, Epe, Lagos), rebuilt from the
original one-page site as a multi-page site with an online shop and an admin dashboard.

- **Site pages:** Home, About, Services, Shop, Vision Hub, Gallery, Book an appointment, Contact,
  Delivery & returns, Privacy.
- **Shop:** frames and prescription glasses (with lens options), sunglasses and blue-light glasses,
  contact lenses. Cart, checkout with **Paystack** (card, bank transfer, USSD), prescription upload,
  pickup or delivery.
- **Admin dashboard** at `/admin`: sales overview, orders (with prescriptions and status updates),
  and products (add, edit, hide, delete, upload photos).

Built with Next.js 16 (App Router), Supabase (database, login, file storage) and Paystack.

---

## Run it on your computer

Requires Node.js 20.9 or newer.

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000. **With no keys set, the site runs in preview mode:** every page works,
the shop shows the demo products, and checkout is switched off with a notice. That is enough to
review the design.

To try the full shop and admin locally you need a Supabase project (local or hosted) and Paystack
test keys. See the next section, and copy `.env.example` to `.env.local`.

### Local Supabase (optional)

With Docker running:

```bash
npx supabase start
```

This creates the tables from `supabase/migrations/` and loads the demo products from
`supabase/seed.sql`. `npx supabase status` prints the local URL and keys for `.env.local`.

---

## Go-live checklist

### 1. Supabase (database, admin login, file storage)

1. Create a project at [supabase.com](https://supabase.com). Choose the region closest to Nigeria
   that Supabase offers.
2. Create the tables and security rules. Either:
   - run `npx supabase link --project-ref <your-project-ref>` and then `npx supabase db push`, or
   - open **SQL Editor**, paste the contents of `supabase/migrations/20261216000000_shop.sql`, and run it.
3. *(Optional)* Load the 11 demo products by running `supabase/seed.sql` in the SQL Editor. You can
   edit or delete them later in the admin dashboard. Skip this to start with an empty shop.
4. **Turn off public sign-ups:** Authentication → Sign In / Providers → untick
   *Allow new users to sign up*. Admin accounts are created by hand (next step).
5. **Create the clinic's admin account:** Authentication → Users → *Add user* → *Create new user*.
   Enter the email and a strong password, and tick *Auto Confirm User*. Then, in the SQL Editor:

   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'the-admin-email@example.com';
   ```

   Repeat for each staff member who should manage the shop. To remove someone's access, delete their
   row from `admin_users` (or delete the user).
6. Copy the keys from Project Settings → API into the environment variables below.

### 2. Paystack (payments)

1. The clinic needs a **Paystack business account** in its own name. Payments go straight to the
   clinic's bank account. To accept real payments, Paystack must verify the business (CAC
   registration and the owner's ID), so start this early.
2. Settings → API Keys & Webhooks:
   - copy the **Secret key** into `PAYSTACK_SECRET_KEY` (start with the `sk_test_…` key, then switch
     to `sk_live_…` at launch);
   - set the **Webhook URL** to `https://<your-domain>/api/paystack/webhook`.

   The webhook is **required**. It confirms payments when a customer closes the browser before
   returning to the site, and it updates stock on the shop pages.
3. Test a full order in test mode with Paystack's
   [test cards](https://paystack.com/docs/payments/test-payments/) before going live.

### 3. Hosting (Vercel or Netlify)

The site needs a host that runs Next.js server code: **Vercel** (simplest) or **Netlify**. Shared
hosting with plain HTML won't work.

1. Put the code in a Git repository (see *Where to keep the code* below) and import it into
   Vercel (Add New → Project) or Netlify (Add new site → Import an existing project).
2. Add the environment variables (Project → Settings → Environment Variables):

   | Variable | Where to find it | Notes |
   | --- | --- | --- |
   | `NEXT_PUBLIC_SITE_URL` | Your domain, e.g. `https://eyeambassadorsclinic.com` | No trailing slash |
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API | |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API (anon / public) | Safe in the browser |
   | `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API (service_role) | **Secret.** Server only |
   | `PAYSTACK_SECRET_KEY` | Paystack → Settings → API Keys & Webhooks | **Secret.** Server only |

   After changing a `NEXT_PUBLIC_…` variable, redeploy: these values are built into the site.
3. Point the domain at the new host. If the old one-page site is still live on another
   Vercel/Netlify project, move the domain from that project to this one.

### 4. Before launch, confirm with the clinic

- [ ] **Products, prices and photos.** The 11 products and their drawings are placeholders. Replace
      them with real stock in the admin dashboard.
- [ ] **Delivery fees** in `src/lib/delivery.ts` (placeholders: pickup free, Lagos ₦3,500,
      nationwide ₦6,000).
- [ ] **Delivery & returns policy** (`src/app/(site)/delivery-returns/page.tsx`). Paystack also asks
      for a refund policy during business verification.
- [ ] **Privacy policy** (`src/app/(site)/privacy/page.tsx`): check it against the Nigeria Data
      Protection Act 2023, since the shop stores prescriptions (health data).
- [ ] Phone numbers, WhatsApp number, address and opening hours in `src/lib/site.ts`.

---

## Guide for the clinic (admin dashboard)

Sign in at **`/admin`** (for example `https://eyeambassadorsclinic.com/admin`).

**Orders.** New paid orders appear on the dashboard and under *Orders → To fulfil*. Open an order to
see the items, delivery details and the customer's prescription (*View prescription*; the link lasts
10 minutes). Move the order along as you work on it:
*Paid — new → Processing → Ready for pickup / Shipped → Delivered / collected*. Orders are only ever
marked paid by Paystack, never by hand. *Unpaid checkouts* lists customers who started paying but
didn't finish, in case you want to follow up.

**Products.** *Add product* or click a product to edit it.
- **Price** is the price of the product on its own (for frames, the frame without lenses).
- **Lens options** (frames only): one per line, as `Name | extra price | rx`. Add `rx` when that
  option is made to the customer's prescription, and checkout will then ask for it. For example:

  ```text
  Frame only (no lenses) | 0
  Single-vision prescription lenses | 15000 | rx
  Blue-light prescription lenses | 22000 | rx
  ```

- **Always needs a prescription:** tick this for contact lenses.
- **Photos:** square photos on a plain background look best. The first photo is the main one.
  Phone photos are resized automatically.
- **Stock** goes down automatically when an order is paid. When it reaches 0 the product shows as
  sold out.
- To stop selling something for a while, untick *Show in the shop* instead of deleting it.

---

## How it works (for developers)

```text
src/
  app/
    (site)/            Public pages: home, about, services, shop, products, cart, checkout, order…
      checkout/actions.ts   Server Action: validates, re-prices from the database, stores the order,
                            uploads the prescription, starts the Paystack payment
      order/[reference]/    Return page after Paystack; verifies the payment with Paystack
    admin/             Admin login and dashboard (orders, products) with their Server Actions
    api/paystack/webhook/   Paystack webhook (signature-checked)
  components/          UI components (admin/ for dashboard pieces)
  lib/
    pricing.ts         The only place an order total is computed (unit-tested)
    paystack.ts        Paystack API calls and webhook signature check
    orders.ts          Payment confirmation (calls the mark_order_paid database function)
    products.ts        Cached product queries (tag "products")
    admin/auth.ts      requireAdmin(): checks the login and admin role on every admin page/action
    supabase/          Supabase clients (public, session, service-role, browser)
  proxy.ts             Refreshes the admin login session on /admin routes
supabase/
  migrations/          Tables, row-level security, storage buckets, mark_order_paid()
  seed.sql             Demo products
```

**Security in brief**

- Prices are never taken from the browser. Checkout re-prices the cart from the database, and
  payments are confirmed by asking Paystack's API, then checked against the order total in one
  database transaction (`mark_order_paid`). That step is idempotent, so the return page and the
  webhook can both run it.
- Row-level security: the public can only read products that are shown in the shop. Only admins can
  read orders or change products, and admins can only change an order's status. Orders are created by
  the server only.
- Prescriptions sit in a private storage bucket. Admins see them through 10-minute signed links.
- The admin role is checked on the server for every admin page and action, not just in `proxy.ts`.

**Commands**

```bash
npm run dev      # development server
```

```bash
npm test         # unit tests (pricing, webhook signatures, admin rules)
```

```bash
npm run lint
```

```bash
npm run build    # production build
```

**Upload limits.** Hosting platforms cap request size (about 4.5 MB on Vercel). Prescription photos
are shrunk in the browser before upload, and files are limited to 4 MB. Admin product photos upload
straight from the browser to Supabase Storage, so they don't pass through the server.

**Caching.** Product data is cached and refreshed when the admin saves a product or a payment
changes stock. The first visit to a page right after a change can still show the old version while
it rebuilds. Checkout always uses live prices and stock.

---

## Where to keep the code

If the original GitHub account is suspended, appeal it through
[GitHub Support](https://support.github.com/). Don't open a second GitHub account to get around a
suspension, as that is against GitHub's terms. Meanwhile, the code can live on **GitLab** or
**Bitbucket**; both Vercel and Netlify deploy from them directly.
