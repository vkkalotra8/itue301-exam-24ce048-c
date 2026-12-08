# SwiftParcel Courier Booking & Tracking System

React/Vite frontend, Express API, and MongoDB/Mongoose database for Set A of ITUE301. Customers register, book parcels, filter and cancel bookings. Agents see active deliveries and advance each status by one step. The hub list is cached for 60 seconds; booking triggers a deferred simulated notification.

## Run locally

Install Node.js 20+ and MongoDB. In separate PowerShell terminals:

```powershell
cd backend
Copy-Item .env.example .env
# Edit .env and replace JWT_SECRET with a long random value.
npm install
npm run seed
npm start
```

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`; API health is `http://localhost:5000/api/v1/health`. See [Setup guide](docs/01-SETUP-AND-TESTING.md) for MongoDB and Postman steps.

## API endpoints

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Public | Create customer |
| POST | `/api/v1/auth/login` | Public | Issue 1-hour JWT |
| GET | `/api/v1/hubs` | Public | List cached hubs |
| PATCH | `/api/v1/hubs/:id` | Agent | Toggle operational state |
| POST | `/api/v1/parcels` | Customer | Book parcel |
| GET | `/api/v1/parcels/my` | Customer | List own parcels |
| GET | `/api/v1/parcels/agent` | Agent | List active parcels for agent UI |
| PATCH | `/api/v1/parcels/:id/cancel` | Owner | Cancel a booked parcel |
| PATCH | `/api/v1/parcels/:id/status` | Agent | Advance status one step |
| GET | `/api/v1/health` | Public | Service check |

The API reaches **Richardson Maturity Model Level 2**: it uses distinct resources and standard HTTP methods/status codes. It does not provide hypermedia links to drive the next action, so it does not reach Level 3.

## Measured evidence

The values below are from actual local runs on 8 Dec 2026. Browser DevTools and Postman screenshots still need to be captured during the examination demo.

### Lazy loading: main JS bundle

| Build | Main JS file | Size (kB) | Measurement |
|---|---|---:|---|
| Before `React.lazy` (temporary eager import) | `index-DiSi4p7C.js` | 210.29 | Vite 6.4.6 build |
| After `React.lazy` | `index-DWmVf7bf.js` | 208.75 | Vite 6.4.6 build |

The lazy build also emitted `AgentPanel-BkIYAGfH.js` (2.90 kB). The main bundle was 1.54 kB smaller; Vite's code splitting adds a separately fetched chunk. Capture both build outputs and DevTools Network under Slow 3G. The Network screenshot must show that the AgentPanel chunk loads when `/agent` opens; this browser evidence is still pending.

### Hub cache response times

| Request | MISS (ms) | HIT (ms) |
|---|---:|---:|
| 1 | 10.0 | 13.4 |
| 2 | 14.3 | 13.6 |
| 3 | 14.3 | 2.3 |
| Average | 12.9 | 9.8 |

These timings came from `backend/tests/integration.js` using Node `fetch` over localhost, including network/client overhead; they are **not Postman measurements**. Each MISS followed an agent hub toggle; each HIT was an immediate repeat. The HIT average was 3.1 ms lower in this small run, but client overhead made the first two HITs slower than their MISS pairs. Repeat the measurements in Postman and capture `X-Cache: MISS` and `X-Cache: HIT` screenshots for the required report.

### Notification ordering

The local integration run logged `[POST] [/api/v1/parcels] [201] [14.8 ms]` before `[NOTIFY] done 2026-12-08T08:07:15.737Z`; the notification started at `08:07:13.734Z`. The test observed a 297.6 ms end-to-end booking request, below the two-second notification delay. Capture the actual console log screenshot for the report.

### Scaling analysis

With three backend instances, each `node-cache` holds a different hub snapshot; invalidating one instance leaves the other two stale. Replace it with shared Redis and invalidate the same key after a successful write. An in-process EventEmitter reaches only the instance that handled the booking; process crashes can lose the event. Replace it with a durable queue such as RabbitMQ or Redis Streams and separate notification workers. This keeps API instances stateless and allows requests to land on any instance.

## Submission

Create a public repository named `itue301-exam-[roll-number]-[batch]`. Use genuine commits only. Submit its URL and final commit SHA plus `[RollNo]_SetA_Report.pdf` through the faculty form. The report requires real screenshots listed in [Requirements and submission guide](docs/02-REQUIREMENTS-AND-SUBMISSION.md). No repository or screenshots are claimed here.
