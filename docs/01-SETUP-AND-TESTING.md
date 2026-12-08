# Setup, configuration, and testing

## Required software

Node.js 20+, npm, MongoDB Server (or MongoDB Atlas), and a browser. Postman or Thunder Client is useful for API screenshots. MongoDB Compass is useful for inspecting saved documents.

## PowerShell setup

From the project root, open two terminals:

```powershell
cd backend
Copy-Item .env.example .env
# Set MONGO_URI, JWT_SECRET (at least 24 random characters), PORT, CLIENT_ORIGIN.
npm install
npm run seed
npm start
```

```powershell
cd frontend
Copy-Item .env.example .env
# Set VITE_API_URL to http://localhost:5000/api/v1.
npm install
npm run dev
```

MongoDB local URI: `mongodb://127.0.0.1:27017/swiftparcel`. Atlas URI also works as `MONGO_URI`. Never commit a real `.env`. Frontend: `http://localhost:5173`; API health: `http://localhost:5000/api/v1/health`.

## Agent account

Register an ordinary customer, then change only that account's role in MongoDB Compass or mongosh. The public register endpoint always assigns `customer`. In mongosh:

```javascript
use swiftparcel
db.Customer.updateOne({ email: 'agent@example.com' }, { $set: { role: 'agent' } })
```

Log out and back in to receive a new JWT with `role: agent`. The password remains hashed.

## Postman workflow

Set `base = http://localhost:5000/api/v1` and use JSON bodies. Copy the `token` from login into the `Authorization: Bearer <token>` header.

1. `POST {{base}}/auth/register` with `{ "name":"Test Customer", "email":"test@example.com", "password":"strongpass123", "phone":"9876543210", "role":"agent" }`. Expect 201 and returned role `customer`.
2. Repeat registration. Expect 409 for duplicate email.
3. `POST {{base}}/auth/login` with email and password. Expect 200 and JWT.
4. `GET {{base}}/hubs`. Expect 200 and `X-Cache: MISS`, then repeat immediately for `HIT`. Copy an operational hub `_id`.
5. `POST {{base}}/parcels` with `{ "originHubId":"<hub-id>", "destinationCity":"Mumbai", "weightKg":2, "serviceType":"express", "charge":1 }`. Expect 201, tracking ID, and server charge ₹135.
6. `GET {{base}}/parcels/my`. Expect only that customer's parcels, newest first, with populated hub name/city.
7. `PATCH {{base}}/parcels/<parcel-id>/cancel`. Expect 200 for a booked own parcel; repeat for 400.
8. With agent token, `PATCH {{base}}/parcels/<parcel-id>/status` and body `{ "status":"in-transit" }`. Continue to `out-for-delivery`, then `delivered`. Skips and backward changes yield 400.
9. With agent token, `PATCH {{base}}/hubs/<hub-id>` toggles operations. The next GET hubs should be a MISS.
10. Try a missing token (401), customer token on an agent route (403), another owner's cancellation (403), malformed ID (400), and unknown route (404).

## Troubleshooting

`MONGO_URI` connection error: start the MongoDB service and verify the URI. CORS error: add the exact frontend origin to `CLIENT_ORIGIN` (comma separate multiple origins). 401: log in again after one hour or after changing the agent role. Empty hub dropdown: run `npm run seed` and confirm at least one hub is operational. Frontend network error: check the backend and `VITE_API_URL`, then restart Vite after `.env` changes. To verify production frontend output, run `npm run build` inside `frontend`.
