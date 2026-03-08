

# Scope Creep Preventer — Change Order Tool

## Overview
A web app that lets contractors quickly create, send, and get approval on change orders during a project. Prevents payment disputes by creating a signed digital paper trail.

## Pages & Features

### 1. Landing Page
- Hero section explaining the value prop: "Never lose money on scope creep again"
- Pricing info ($19/mo)
- CTA to sign up / log in

### 2. Auth (Supabase)
- Email/password signup & login for contractors
- No homeowner account needed — they approve via a unique link

### 3. Contractor Dashboard
- List of all change orders with status (Draft, Pending, Approved, Declined)
- Filter/search by project name or status
- "New Change Order" button

### 4. Create Change Order Form
- **Project Name** (text input)
- **Client Name & Email** (for sending the approval link)
- **Line Items** — each with description + amount (add/remove rows)
- **Auto-calculated total**
- **Optional notes** field
- Preview before sending
- "Send for Approval" button → generates unique link & emails client

### 5. Client Approval Page (public, no login)
- Displays change order details: project, line items, total
- Contractor's name/company
- "Approve & E-Sign" button with a simple typed signature input + date
- "Decline" button with optional reason
- Confirmation screen after action

### 6. PDF Generation & Email
- On approval, generate a PDF with: change order details, signature, date, both parties' info
- Email PDF to both contractor and client (via Supabase Edge Function + a mail service like Resend)

### 7. Change Order Detail View (Contractor)
- View full details of any change order
- See approval status, signature, and timestamp
- Download PDF anytime

## Backend (Supabase / Lovable Cloud)
- **Tables**: profiles, projects (optional grouping), change_orders, change_order_items, signatures
- **RLS**: Contractors see only their own data; public approval page accessed via unique token
- **Edge Functions**: Send email with approval link, generate & email PDF on signature

## Design
- Clean, professional, minimal — trust-oriented UI
- Mobile-friendly (contractors use phones on job sites)
- Green/blue palette conveying reliability

