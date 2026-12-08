# Project-specific GitHub Copilot Agent prompt for deployment

Use this prompt after local browser verification and the final UI polish:

> Inspect the existing SwiftParcel project before editing. Preserve all working customer and agent flows, the current UI, the eight required endpoints, validation, JWT authorization, hub cache behavior, and event listener. The repository has `frontend/` (Vite/React) and `backend/` (Express/Mongoose).
>
> Prepare and verify deployment with Vercel for `frontend/`, Render Web Service for `backend/`, and MongoDB Atlas. Use `frontend` as the Vercel root, `npm install` and `npm run build`, with `dist` as output; check `frontend/vercel.json` SPA rewrites. Set `VITE_API_URL` to the Render URL plus `/api/v1` and rebuild. Use `backend` as the Render root, `npm install`, and `npm start`; the API uses `process.env.PORT`. Set `MONGO_URI`, a long random `JWT_SECRET`, and `CLIENT_ORIGIN` matching the Vercel HTTPS origin. Do not print or commit secrets.
>
> Verify MongoDB Atlas network/database access, run `npm run seed` once against the intended database, and confirm `/api/v1/health` responds. Test public hub listing, account registration/login, parcel booking, My Parcels, agent status updates, cache headers, and production frontend-to-backend CORS. Confirm refresh of client routes works. Supply exact Vercel, Render, and Atlas dashboard steps and identify each manual action or blocker. Report test evidence, URLs, and failures accurately; do not claim success until the live application is checked.

The current local build and API integration checks passed. Browser screenshots, Atlas credentials, and live deployment remain to be supplied/verified by the account owner.
