# GHL Signal — Email & SMS Analytics Dashboard

A production-ready Next.js 14 dashboard for **GoHighLevel (LeadConnector)** email & SMS
analytics. Pulls conversations, classifies messages by channel, and renders delivery,
engagement, and reach metrics. Deploys to Vercel in one click.

It ships with **realistic demo data** so it renders immediately — add your GHL
credentials to switch to live data with no code changes.

## What it shows

- **KPIs** — emails/SMS sent, delivery rate, open rate, SMS reply rate
- **Send volume** — daily email vs SMS area chart
- **Email funnel** — Sent → Delivered → Opened → Clicked → Replied
- **Engagement over time** — opens & clicks trend
- **Rate gauges** — delivery, click, SMS delivery, fail rate
- **Contact reach** — total contacts, email/phone coverage, DND/opt-outs
- **Channel breakdown** — full metric table

## Local setup

```bash
npm install
cp .env.example .env.local   # add your credentials (optional — demo works without)
npm run dev                  # http://localhost:3000
```

## GHL credentials

1. In GoHighLevel: **Settings → Private Integrations** → create a token.
2. Grant scopes: `conversations.readonly`, `conversations/message.readonly`, `contacts.readonly`.
3. Copy the token → `GHL_API_KEY`.
4. Copy your Location (Sub-Account) ID → `GHL_LOCATION_ID`.

Without these vars the app serves demo data. With them, it calls the GHL API v2
(`services.leadconnectorhq.com`) live.

## Deploy to Vercel

```bash
npm i -g vercel
vercel            # follow prompts
vercel --prod
```

Then in **Vercel → Project → Settings → Environment Variables**, add:

| Key | Value |
|-----|-------|
| `GHL_API_KEY` | your private integration token |
| `GHL_LOCATION_ID` | your location id |

Redeploy. Or just push to GitHub and import the repo in the Vercel dashboard.

## Architecture

```
app/
  api/stats/route.js      → aggregated email+sms metrics (days param)
  api/contacts/route.js   → contact reach stats
  components/             → StatCard, Charts (recharts)
  page.js                 → dashboard UI
lib/
  ghl.js                  → GHL API v2 client: pagination, 429 backoff, aggregation
  mock.js                 → deterministic demo data fallback
```

## Notes & limits

- GHL has no single "campaign analytics" endpoint, so metrics are derived by scanning
  conversations and their messages, then tallying by `messageType`, `status`, and
  `direction`. Status mapping (sent/delivered/opened/clicked/failed/bounced) lives in
  `lib/ghl.js` — adjust `tallyMessage` if your account uses different status strings.
- Message scanning is capped (200 conversations / API call budget) to stay within rate
  limits on serverless. For large accounts, move aggregation to a cron job + cache
  (e.g. Vercel Cron + KV / Postgres) rather than computing per request.
- API routes are `force-dynamic` (no caching) so refresh always hits GHL.
