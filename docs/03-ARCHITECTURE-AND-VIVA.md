# Architecture and viva preparation

## Overview

SwiftParcel lets customers register, book and track deliveries. Agents move active parcels through the delivery flow. React renders the UI, Express applies authentication and business rules, and MongoDB persists records.

```text
Browser / React Router
  ↓ fetch with JWT
Express logger → JSON parser → routes → auth/role/validation → Mongoose → MongoDB
                             ↓ booking event                 ↑
                    deferred notification listener       hub cache
```

## Request flow

Login checks a bcrypt hash and returns a one-hour signed JWT. The browser stores it in session storage and sends it as a Bearer token. `authGuard` verifies the signature and attaches `req.user`; `authorize` checks the role. Booking validates inputs before database access, checks the hub, calculates charge on the server, saves the parcel, sends 201, and emits a notification event. The listener defers a simulated two-second notification. Errors end as structured JSON without stack traces.

## Frontend structure

`main.jsx` defines routes and lazy imports AgentPanel. `AuthContext` holds `{ customer, token, role }`, `login`, and `logout`. `ProtectedRoute` redirects unauthenticated users and wrong-role agents. Pages handle API calls and UI state. `ParcelCard` is presentational: it receives values and calls `onCancel(trackingId)` without doing network work. `services/api.js` centralizes fetch, Bearer headers and error parsing. `styles.css` provides responsive styling.

## Backend and data

`server.js` composes middleware and routes. `config/db.js` connects Mongoose. Each schema has timestamps. Collection names are explicitly `Customer`, `Hub`, and `Parcel`.

| Collection | Key fields | Constraints |
|---|---|---|
| Customer | name, email, password, phone, role | unique lowercase email; hidden bcrypt hash; role enum |
| Hub | name, city, pincode, isOperational | six-digit pincode; Boolean operation state |
| Parcel | trackingId, customerId, originHubId, destinationCity, weightKg, serviceType, charge, status | unique tracking ID; references; 0.1–30 kg; enum values; compound customer/date index |

## API summary

| Endpoint | What it does |
|---|---|
| POST `/auth/register`, `/auth/login` | Customer creation and JWT login |
| GET `/hubs`, PATCH `/hubs/:id` | Cached list and agent toggle |
| POST `/parcels`, GET `/parcels/my` | Booking and customer history |
| GET `/parcels/agent` | Active agent queue |
| PATCH `/parcels/:id/cancel`, `/parcels/:id/status` | Owner cancellation and agent advancement |

All paths use `/api/v1` prefix. The API is Richardson Level 2 because it uses resource URLs and HTTP methods/status codes, without hypermedia controls.

## Key decisions to explain

- Charge is calculated twice: a live estimate on the client for usability, and authoritative calculation on the server to prevent price tampering.
- Registration forces `customer`; an agent is promoted directly in MongoDB and then logs in again for an agent JWT.
- Cancel checks `customerId` against the token ID and permits only booked parcels.
- Status advancement compares positions in a fixed flow array. A skipped or backward move gets 400.
- `node-cache` stores `hubs:all` for 60 seconds; an agent toggle deletes that key.
- `EventEmitter` listeners normally run synchronously, so this listener schedules work with `setImmediate` and catches errors.
- `React.lazy` places AgentPanel in a separate JS chunk loaded on route entry.

## Short viva answers

**Why Mongoose?** It provides schema validation, references, indexes and a straightforward MongoDB API.

**Why store a password hash?** bcrypt is one-way and salted; a database leak does not reveal plaintext passwords.

**What does JWT contain?** Customer ID and role, signed with a secret, expiring after one hour. It contains no password.

**Why check authorization on the backend?** Browser route protection only improves navigation; clients can call the API directly.

**Why is `.populate()` used?** It replaces the hub ID in the response with selected hub name and city for display.

**Why a compound index?** It helps the query for one customer's parcels sorted newest first.

**Why cache hubs?** Repeated public reads avoid a database query until TTL or an agent change invalidates the key.

**What happens with three API instances?** Their in-memory caches diverge and local events are not durable or shared. A shared Redis cache and durable queue solve that while keeping API nodes stateless.

**What if an agent skips to delivered?** The server returns 400 because the requested index is not the current index plus one.

**How do you handle duplicate email?** MongoDB's unique index raises code 11000; the error handler maps it to HTTP 409 with safe JSON.

## Demonstration order

1. State the spreadsheet/phone booking problem and architecture.
2. Register and sign in as a customer; show role cannot be self-selected.
3. Book 2 kg express, show ₹135 estimate and returned tracking ID.
4. Show My Parcels, filter, and cancel a booked parcel.
5. Show API endpoints, MongoDB document, invalid input and ownership checks.
6. Sign in as agent, advance a separate parcel, toggle a hub and show cache headers.
7. Show lazy chunk, notification log ordering, repository SHA and report evidence.
