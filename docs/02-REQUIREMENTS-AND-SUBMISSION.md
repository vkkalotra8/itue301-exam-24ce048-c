# Requirements mapping and submission workflow

| Paper requirement | Implementation | Demonstrate |
|---|---|---|
| Login, booking, My Parcels, agent pages; router and NavBar | `frontend/src/main.jsx`, `pages/*`, `components/NavBar.jsx` | Navigate with links without page reload |
| Protected book and My Parcels; agent role gate | `components/ProtectedRoute.jsx`, `context/AuthContext.jsx` | Open routes signed out and with wrong role |
| Reusable ParcelCard with six props, badge, express tag, cancel callback | `components/ParcelCard.jsx` | Show booked and later statuses; cancel a booked parcel |
| Controlled booking form and derived charge | `pages/BookParcelPage.jsx` | Enter 2 kg express to show ₹135 |
| API backed list, loading/error, local filter, 401 handling | `pages/MyParcelsPage.jsx`, `services/api.js` | Filter without a second network request |
| Cancel updates array without refetch; booking displays tracking ID | `pages/MyParcelsPage.jsx`, `pages/BookParcelPage.jsx` | Book, cancel, inspect Network tab |
| AgentPanel lazy chunk and Suspense fallback | `frontend/src/main.jsx`, `pages/AgentPanel.jsx` | Final Vite build and Slow 3G Network capture |
| Eight required JWT/bcrypt REST endpoints | `backend/routes/auth.js`, `hubs.js`, `parcels.js` | Postman cases in setup guide |
| Global logger, authGuard, authorize, validateParcel, 404/error handler | `backend/middleware/*`, `server.js` | Logs and structured 400/401/403/404 responses |
| Customer, Hub, Parcel schema validation, timestamps and index | `backend/models/*` | Inspect Compass collections and indexes |
| Three seeded hubs, one inactive | `backend/scripts/seedHubs.js` | GET hubs and Compass |
| Server charge, origin hub validation, tracking ID, ownership and status flow | `backend/routes/parcels.js` | Book with forged charge; test skip and nonowner |
| Newest first and populated origin hub | `backend/routes/parcels.js` | GET my parcels |
| Mongoose error mapping | `backend/middleware/errorHandler.js` | Duplicate email returns 409 |
| Cache TTL, HIT/MISS, invalidation | `backend/services/hubCache.js`, `routes/hubs.js` | Headers before/after agent toggle |
| Deferred EventEmitter notification | `backend/events/parcelEvents.js`, `listeners/notificationListener.js` | 201 log before notification done |
| Scaling analysis | `README.md` | Explain shared cache and durable queue |

## Genuine development and verification workflow

1. Review the paper and schemas; make an initial commit once the project structure is real.
2. Implement backend schemas and endpoints; commit after they run.
3. Implement frontend routes and UI; commit after a successful build.
4. Integrate and test with seeded MongoDB; commit fixes as they happen.
5. Collect actual bundle, cache, notification, and browser evidence; commit README measurements.
6. Document setup and viva notes; commit final documentation.

These are suggested future milestones, not claims that those commits already exist. Do not backdate, squash into misleading stages, or commit secrets.

## Report screenshot checklist

Create `[RollNo]_SetA_Report.pdf` with actual screenshots of:

1. My Parcels page with ParcelCards, badges and filter.
2. Postman `POST /api/v1/parcels` showing 201.
3. Postman duplicate-key 409 or validation 400.
4. Vite build output showing AgentPanel separate chunk and Slow 3G Network tab showing chunk request only on `/agent`.
5. Postman GET hubs headers showing MISS, then HIT.
6. Console showing POST 201 request log before `[NOTIFY] done`.
7. MongoDB Compass/Atlas showing a saved Parcel document.

Include the required measurement tables and interpretation in README. Submit the public repo URL with final SHA and report PDF to the faculty form before the deadline. The repo must be named `itue301-exam-[roll-number]-[batch]`. Roll number, batch, account access and real screenshots are needed to finish the external submission.
