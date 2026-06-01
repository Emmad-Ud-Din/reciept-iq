# ReceiptIQ

AI-powered personal expense tracker. Upload receipt photos and let Claude automatically extract merchant, amount, date, and category. Query your spending history in plain English through a natural-language chat interface.

## Features

- **Receipt parsing** — drag-and-drop or file-pick any JPEG/PNG/WebP receipt; Claude vision extracts all fields automatically
- **Review & correct** — extracted data is shown in an editable form before saving
- **Receipt image storage** — images uploaded to Vercel Blob; URL stored with each transaction
- **Transaction management** — paginated, sortable table with category badges and soft-delete
- **Spend chart** — Recharts bar chart showing spend by category for the current month
- **AI chat** — streaming natural-language interface powered by Claude; answers questions about your transaction history
- **Google OAuth** — sign in with Google, no password required

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 App Router, React 18, TypeScript, Tailwind CSS |
| AI | Anthropic Claude API (vision extraction + NL chat) |
| Database | MongoDB Atlas + Mongoose |
| Auth | NextAuth.js (Google OAuth) |
| Storage | Vercel Blob |
| Deploy | Vercel |

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB Atlas cluster
- Anthropic API key ([console.anthropic.com](https://console.anthropic.com))
- Google OAuth credentials ([console.cloud.google.com](https://console.cloud.google.com))
- Vercel project with Blob storage enabled (for image hosting)

### Setup

1. Clone the repository and install dependencies:

```bash
npm install
```

2. Copy the environment template and fill in your values:

```bash
cp .env.example .env.local
```

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `ANTHROPIC_API_KEY` | Claude API key |
| `NEXTAUTH_SECRET` | Random 32-character secret for JWT signing |
| `NEXTAUTH_URL` | Base URL (e.g. `http://localhost:3000`) |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob read/write token |

3. Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## API Reference

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/receipts` | POST (multipart) | Yes | Validate + upload to blob + AI extract (rate limited: 20 req/min) |
| `/api/receipts` | POST (JSON) | Yes | Save reviewed transaction to database |
| `/api/transactions` | GET | Yes | List transactions with pagination, filtering, sorting |
| `/api/transactions/:id` | DELETE | Yes | Soft-delete a transaction |
| `/api/chat` | POST | Yes | Streaming NL query against recent 60 transactions |

## Project Structure

```
app/
  (auth)/api/auth/[...nextauth]/   NextAuth OAuth handler
  (protected)/
    dashboard/                     Main dashboard (summary cards + table + chart)
    dashboard/upload/              Receipt upload & review flow
    dashboard/chat/                AI chat interface
  api/receipts/                    Receipt upload + save endpoints
  api/transactions/                Transaction list + delete endpoints
  api/chat/                        Streaming chat endpoint
  page.tsx                         Landing page

components/
  UploadZone.tsx                   Multi-step upload UI
  TransactionTable.tsx             Sortable, paginated transaction table
  SpendChart.tsx                   Recharts bar chart
  ChatInterface.tsx                Streaming SSE chat UI
  Sidebar.tsx                      Navigation sidebar

lib/
  claude.ts                        Anthropic SDK wrapper
  auth.ts                          NextAuth config
  mongodb.ts                       Cached MongoDB connection
  rateLimit.ts                     In-memory rate limiter

models/Transaction.ts              Mongoose schema + TypeScript types
schemas/transaction.ts             Zod validation schemas
```

## Deployment

Deploy to Vercel with one click or via CLI:

```bash
npx vercel
```

Set all environment variables in the Vercel project settings. Enable Blob storage in the Vercel dashboard and copy the `BLOB_READ_WRITE_TOKEN` to your environment variables.
