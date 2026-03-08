

# Plan: Generate Comprehensive README.md

Replace the current boilerplate README with a detailed document covering:

1. **Project overview** — what ScopeShield does, the problem it solves
2. **Tech stack** — React, Vite, TypeScript, Tailwind, shadcn/ui, Framer Motion
3. **Frontend routes** — all pages and their purpose
4. **Data model** — the `ChangeOrder` and `LineItem` interfaces already defined in `mock-data.ts`
5. **Backend integration guide** with:
   - **Database schema** (SQL) for: `profiles`, `change_orders`, `change_order_items`, `signatures`, `user_roles`
   - **Authentication** requirements (email/password for contractors, token-based public access for clients)
   - **Row-Level Security** policies (contractors see own data, public approval via token)
   - **Edge Functions** needed: send approval email, generate PDF on signature, email PDF to both parties
   - **API endpoints** the frontend expects (CRUD for change orders, approve/decline, PDF download)
6. **Environment variables / secrets** needed (Supabase URL/key, Resend API key)
7. **Getting started** instructions (clone, install, dev server)

This is a single-file write to `README.md` — no other files changed.

