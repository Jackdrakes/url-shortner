# QWEN.md — Smart Redirect (Affiliate-Focused URL Shortener)

## Project Overview

This project is a **smart URL redirection service** focused on **affiliate marketers and sellers**.

Instead of sending all users to one static URL, each short link:
- Detects user context (geo, device, time)
- Applies routing rules
- Redirects to the best destination
- Tracks clicks (and later conversions)

The goal is to **increase conversion rate**, not just shorten links.

---

## Core Value Proposition

> One link that automatically routes each visitor to the highest-converting offer.

This is NOT a generic Bitly clone.
This is a **decision engine behind a short link**.

---

## MVP Scope (Week 1)

### MUST HAVE
- Short link creation
- Multiple destinations per link
- Rule-based routing (geo + device)
- Fast redirects (<50ms)
- Click tracking
- Stripe subscription billing

### MUST NOT HAVE (Yet)
- ML optimization
- Public analytics dashboards
- Teams / roles
- Custom domains (optional later)
- Ads / splash pages

---

## High-Level Architecture

```

Client (Browser) → Frontend (Next.js)
↓
Backend (Express + TypeScript)
↓
Database (PostgreSQL)
↓
Destination URL

```

### Components
- **Frontend**: Next.js application for user interface
- **API Server**: Express with TypeScript and Zod validation
- **Database**: Stores links, rules, clicks
- **Billing**: Stripe
- **Auth**: Email authentication (no magic links)

---

## Tech Stack (Suggested)

- Frontend: Next.js
- Backend API: Node.js (Express) with TypeScript
- Validation: Zod
- Database: PostgreSQL
- ORM: Prisma / Drizzle
- Auth: Email authentication (no magic links)
- Payments: Stripe
- Hosting: Separate deployments for frontend/backend

---

## Data Model (Minimal)

### User
```

id
email
stripe_customer_id
plan
created_at

```

### Link
```

id
slug
user_id
status (active / paused)
created_at

```

### Destination
```

id
link_id
url
priority
conditions (JSON)

```

### Click
```

id
link_id
country
device
referrer
timestamp

````

---

## Routing Logic

Each click follows this flow:

1. Resolve short slug
2. Fetch active destinations
3. Detect request context:
   - Country (IP)
   - Device (UA)
4. Apply rules in order:
   - Exact geo match
   - Device match
   - Fallback
5. Redirect (302)

Rules are **deterministic**, not random (for MVP).

---

## Example Rule Conditions (JSON)

```json
{
  "country": ["US", "CA"],
  "device": "mobile"
}
````

Fallback destination has empty conditions.

---

## API Endpoints

### Auth

```
POST /auth/login
POST /auth/verify
```

### Links

```
POST   /links
GET    /links
GET    /links/:id
DELETE /links/:id
```

### Destinations

```
POST   /links/:id/destinations
PUT    /destinations/:id
DELETE /destinations/:id
```

### Redirect

```
GET /r/:slug
```

This endpoint must be:

* Stateless
* Cached aggressively
* Extremely fast

---

## Billing Logic

* Plans based on monthly click limits
* Enforce limits at redirect layer
* Stripe webhooks update user plan

Example plans:

* Starter: 10k clicks
* Pro: 100k clicks
* Unlimited

---

## Performance Requirements

* Redirect response < 50ms
* No DB writes in critical redirect path (async logging)
* Cache link + destination rules in memory / KV

---

## Security & Abuse Prevention

* Rate limit link creation
* Block obvious spam domains
* Kill switch per link
* IP-based abuse detection (later)

---

## Launch Checklist

* [ ] Stripe live mode
* [ ] Logging enabled
* [ ] Founding pricing set
* [ ] Manual onboarding ready
* [ ] Support email configured