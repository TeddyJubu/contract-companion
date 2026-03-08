# ScopeShield — Change Order Management for Contractors

> Never lose money on scope creep again. ScopeShield lets contractors create, send, and get signed approval on change orders — building a digital paper trail that prevents payment disputes.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Getting Started](#getting-started)
3. [Frontend Routes](#frontend-routes)
4. [Data Model](#data-model)
5. [Database Schema (SQL)](#database-schema-sql)
6. [Authentication](#authentication)
7. [Row-Level Security (RLS)](#row-level-security-rls)
8. [Edge Functions](#edge-functions)
9. [API Endpoints](#api-endpoints)
10. [Environment Variables & Secrets](#environment-variables--secrets)

---

## Tech Stack

| Layer        | Technology                              |
| ------------ | --------------------------------------- |
| Framework    | React 18 + TypeScript                   |
| Build        | Vite 5                                  |
| Styling      | Tailwind CSS 3 + shadcn/ui             |
| Animation    | Framer Motion                           |
| Routing      | React Router v6                         |
| State        | TanStack React Query                    |
| Forms        | React Hook Form + Zod                   |
| Backend*     | Supabase (Postgres, Auth, Edge Functions) |
| Email*       | Resend (via Edge Functions)             |
| PDF*         | jsPDF or @react-pdf/renderer (via Edge Functions) |

*Backend services are not yet connected — see integration guide below.*

---

## Getting Started

```bash
# 1. Clone the repository
git clone <YOUR_GIT_URL>
cd <YOUR_PROJECT_NAME>

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev

# 4. Run tests
npm test
```

The app runs at `http://localhost:5173` with hot module replacement.

---

## Frontend Routes

| Route                    | Component          | Access     | Description                                      |
| ------------------------ | ------------------ | ---------- | ------------------------------------------------ |
| `/`                      | `Index`            | Public     | Marketing landing page with pricing ($19/mo)     |
| `/login`                 | `Login`            | Public     | Contractor email/password sign-in                |
| `/signup`                | `Signup`           | Public     | Contractor registration                          |
| `/dashboard`             | `Dashboard`        | Protected  | List all change orders with search & filters     |
| `/dashboard/new`         | `NewChangeOrder`   | Protected  | Create a new change order with line items        |
| `/dashboard/order/:id`   | `OrderDetail`      | Protected  | View change order details, status, signature     |
| `/approve/:token`        | `Approve`          | Public     | Client approval page — no login required         |

---

## Data Model

The frontend currently uses these TypeScript interfaces (see `src/lib/mock-data.ts`):

```typescript
type ChangeOrderStatus = "draft" | "pending" | "approved" | "declined";

interface LineItem {
  id: string;
  description: string;
  amount: number;
}

interface ChangeOrder {
  id: string;
  projectName: string;
  clientName: string;
  clientEmail: string;
  items: LineItem[];
  notes: string;
  status: ChangeOrderStatus;
  total: number;
  createdAt: string;
  approvedAt?: string;
  signatureName?: string;
  declineReason?: string;
  token: string;            // unique token for public approval link
}
```

---

## Database Schema (SQL)

Below is the full Postgres schema to replace the mock data layer. Run these in order.

### 1. Enum

```sql
-- Change order statuses
CREATE TYPE public.change_order_status AS ENUM ('draft', 'pending', 'approved', 'declined');

-- User roles
CREATE TYPE public.app_role AS ENUM ('admin', 'contractor');
```

### 2. Profiles

```sql
CREATE TABLE public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name   TEXT NOT NULL,
  company     TEXT,
  email       TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
```

### 3. User Roles

```sql
CREATE TABLE public.user_roles (
  id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id  UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role     app_role NOT NULL,
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
```

### 4. Change Orders

```sql
CREATE TABLE public.change_orders (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contractor_id  UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  project_name   TEXT NOT NULL,
  client_name    TEXT NOT NULL,
  client_email   TEXT NOT NULL,
  notes          TEXT DEFAULT '',
  status         change_order_status NOT NULL DEFAULT 'draft',
  total          NUMERIC(12,2) NOT NULL DEFAULT 0,
  token          TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(24), 'hex'),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  approved_at    TIMESTAMPTZ,
  decline_reason TEXT
);

ALTER TABLE public.change_orders ENABLE ROW LEVEL SECURITY;

-- Index for public approval lookups
CREATE INDEX idx_change_orders_token ON public.change_orders(token);
```

### 5. Change Order Items (Line Items)

```sql
CREATE TABLE public.change_order_items (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  change_order_id  UUID NOT NULL REFERENCES public.change_orders(id) ON DELETE CASCADE,
  description      TEXT NOT NULL,
  amount           NUMERIC(12,2) NOT NULL,
  sort_order       INT NOT NULL DEFAULT 0
);

ALTER TABLE public.change_order_items ENABLE ROW LEVEL SECURITY;
```

### 6. Signatures

```sql
CREATE TABLE public.signatures (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  change_order_id  UUID NOT NULL UNIQUE REFERENCES public.change_orders(id) ON DELETE CASCADE,
  signer_name      TEXT NOT NULL,
  signed_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  ip_address       INET
);

ALTER TABLE public.signatures ENABLE ROW LEVEL SECURITY;
```

### 7. Helper Function — Role Check

```sql
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;
```

### 8. Auto-create Profile on Signup (Trigger)

```sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''), NEW.email);

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'contractor');

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

---

## Authentication

| Actor       | Method                                                                 |
| ----------- | ---------------------------------------------------------------------- |
| Contractor  | Email + password via Supabase Auth (`supabase.auth.signUp / signInWithPassword`) |
| Client      | **No account needed** — accesses `/approve/:token` via a unique URL   |

### Frontend Integration Points

- `src/pages/Login.tsx` — replace the `handleLogin` stub with `supabase.auth.signInWithPassword()`
- `src/pages/Signup.tsx` — replace the `handleSignup` stub with `supabase.auth.signUp()`, passing `full_name` in `options.data`
- `src/pages/Dashboard.tsx` — wrap with auth guard; redirect to `/login` if no session
- `src/pages/NewChangeOrder.tsx` — attach `contractor_id` from `supabase.auth.getUser()`

---

## Row-Level Security (RLS)

### profiles

```sql
-- Users can read/update their own profile
CREATE POLICY "Users manage own profile"
  ON public.profiles FOR ALL TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());
```

### user_roles

```sql
-- Users can read their own roles
CREATE POLICY "Users read own roles"
  ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid());
```

### change_orders

```sql
-- Contractors manage their own orders
CREATE POLICY "Contractors manage own orders"
  ON public.change_orders FOR ALL TO authenticated
  USING (contractor_id = auth.uid())
  WITH CHECK (contractor_id = auth.uid());

-- Public read via token (for approval page — use anon key)
CREATE POLICY "Public read by token"
  ON public.change_orders FOR SELECT TO anon
  USING (true);
  -- Filter by token in your query: .eq('token', tokenParam)
```

### change_order_items

```sql
-- Contractors manage items on their own orders
CREATE POLICY "Contractors manage own items"
  ON public.change_order_items FOR ALL TO authenticated
  USING (
    change_order_id IN (
      SELECT id FROM public.change_orders WHERE contractor_id = auth.uid()
    )
  )
  WITH CHECK (
    change_order_id IN (
      SELECT id FROM public.change_orders WHERE contractor_id = auth.uid()
    )
  );

-- Public read for approval page
CREATE POLICY "Public read items by order"
  ON public.change_order_items FOR SELECT TO anon
  USING (true);
```

### signatures

```sql
-- Contractors read signatures on their own orders
CREATE POLICY "Contractors read own signatures"
  ON public.signatures FOR SELECT TO authenticated
  USING (
    change_order_id IN (
      SELECT id FROM public.change_orders WHERE contractor_id = auth.uid()
    )
  );

-- Anyone can INSERT a signature (client signing via public link)
CREATE POLICY "Public can sign"
  ON public.signatures FOR INSERT TO anon
  WITH CHECK (true);
```

---

## Edge Functions

You'll need three Supabase Edge Functions:

### 1. `send-approval-email`

**Trigger:** Called after a change order status is set to `pending`.

**Logic:**
1. Receive `change_order_id` in the request body.
2. Fetch the change order and contractor profile from the database.
3. Build the approval URL: `{APP_URL}/approve/{token}`.
4. Send an email to `client_email` via Resend with the approval link.

```typescript
// Pseudocode
const resend = new Resend(Deno.env.get('RESEND_API_KEY'));
await resend.emails.send({
  from: 'ScopeShield <noreply@yourdomain.com>',
  to: changeOrder.client_email,
  subject: `Change Order for ${changeOrder.project_name}`,
  html: `<p>Please review and approve: <a href="${approvalUrl}">View Change Order</a></p>`,
});
```

### 2. `approve-change-order`

**Trigger:** Called from the `/approve/:token` page when the client clicks "Approve & E-Sign".

**Logic:**
1. Receive `{ token, signer_name }` in the request body.
2. Verify the change order exists and is `pending`.
3. Insert a row into `signatures`.
4. Update the change order: set `status = 'approved'`, `approved_at = now()`.
5. Call the `generate-pdf` function (or inline the logic).
6. Email the PDF to both contractor and client.

### 3. `generate-pdf`

**Trigger:** Called internally after approval.

**Logic:**
1. Receive `change_order_id`.
2. Fetch change order, items, signature, and contractor profile.
3. Generate a PDF using [jsPDF](https://github.com/parallax/jsPDF) or a Deno-compatible library.
4. Upload the PDF to Supabase Storage (`change-order-pdfs` bucket).
5. Return the file URL.
6. Send the PDF as an attachment via Resend to both parties.

---

## API Endpoints

These are the queries/mutations the frontend expects. Replace `mock-data.ts` imports with these Supabase calls:

| Action                    | Method                                                              | Used In              |
| ------------------------- | ------------------------------------------------------------------- | -------------------- |
| List contractor's orders  | `supabase.from('change_orders').select('*, change_order_items(*)').eq('contractor_id', userId)` | `Dashboard.tsx`      |
| Get order by ID           | `supabase.from('change_orders').select('*, change_order_items(*), signatures(*)').eq('id', id).single()` | `OrderDetail.tsx`    |
| Create order + items      | `supabase.from('change_orders').insert(...)` then `supabase.from('change_order_items').insert(items)` | `NewChangeOrder.tsx` |
| Send for approval         | Update status to `pending` + invoke `send-approval-email` function  | `NewChangeOrder.tsx` |
| Get order by token (public) | `supabase.from('change_orders').select('*, change_order_items(*)').eq('token', token).single()` | `Approve.tsx`        |
| Approve (public)          | Invoke `approve-change-order` Edge Function                         | `Approve.tsx`        |
| Decline (public)          | `supabase.from('change_orders').update({ status: 'declined', decline_reason }).eq('token', token)` | `Approve.tsx`        |
| Download PDF              | `supabase.storage.from('change-order-pdfs').download(path)`         | `OrderDetail.tsx`    |

---

## Environment Variables & Secrets

Store these as Supabase Edge Function secrets (never in client code):

| Secret              | Description                                | Where to Get It                        |
| ------------------- | ------------------------------------------ | -------------------------------------- |
| `RESEND_API_KEY`    | API key for sending emails via Resend      | [resend.com/api-keys](https://resend.com/api-keys) |
| `APP_URL`           | Public URL of your deployed app            | Your hosting provider                  |

The following are safe to include in client code (publishable):

| Variable                       | Description                      |
| ------------------------------ | -------------------------------- |
| `VITE_SUPABASE_URL`            | Supabase project URL             |
| `VITE_SUPABASE_ANON_KEY`       | Supabase anonymous/public key    |

---

## Deployment

1. Connect your Supabase project (or enable Lovable Cloud).
2. Run the SQL schema above in the Supabase SQL Editor.
3. Deploy Edge Functions via `supabase functions deploy`.
4. Set secrets: `supabase secrets set RESEND_API_KEY=... APP_URL=...`.
5. Deploy the frontend via Lovable's Publish button or any static host.

---

## License

MIT
