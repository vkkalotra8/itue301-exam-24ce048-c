require('dotenv').config();
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const Customer = require('../models/Customer');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');

const base = `http://localhost:${process.env.PORT || 5000}/api/v1`;
const suffix = Date.now();
const email = `swift-test-${suffix}@example.com`;
const otherEmail = `swift-other-${suffix}@example.com`;
const agentEmail = `swift-agent-${suffix}@example.com`;
let customerId, otherId, agentId, parcelId, cancelledParcelId;

async function request(path, method = 'GET', body, token) {
  const start = performance.now();
  const response = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const data = await response.json();
  return { status: response.status, data, cache: response.headers.get('x-cache'), ms: +(performance.now() - start).toFixed(1) };
}

async function main() {
  await mongoose.connect(process.env.MONGO_URI);
  try {
    const hub = await Hub.findOne({ isOperational: true });
    assert.ok(hub, 'seed an operational hub first');
    let result = await request('/auth/register', 'POST', { name: 'Test Customer', email, password: 'strongpass123', role: 'agent' });
    assert.equal(result.status, 201); assert.equal(result.data.customer.role, 'customer'); customerId = result.data.customer.id;
    const customerToken = result.data.token;
    result = await request('/auth/register', 'POST', { name: 'Other Customer', email: otherEmail, password: 'strongpass123' });
    assert.equal(result.status, 201); otherId = result.data.customer.id; const otherToken = result.data.token;
    result = await request('/auth/register', 'POST', { name: 'Test Agent', email: agentEmail, password: 'strongpass123' });
    assert.equal(result.status, 201); agentId = result.data.customer.id;
    await Customer.updateOne({ _id: agentId }, { role: 'agent' });
    result = await request('/auth/login', 'POST', { email: agentEmail, password: 'strongpass123' });
    assert.equal(result.status, 200); assert.equal(result.data.customer.role, 'agent'); const agentToken = result.data.token;
    assert.equal((await request('/auth/register', 'POST', { name: 'Duplicate', email, password: 'strongpass123' })).status, 409);
    assert.equal((await request('/parcels/my')).status, 401);
    assert.equal((await request(`/hubs/${hub.id}`, 'PATCH', {}, customerToken)).status, 403);
    assert.equal((await request('/parcels', 'POST', { originHubId: hub.id, destinationCity: '', weightKg: 2, serviceType: 'express' }, customerToken)).status, 400);
    const bookingStart = performance.now();
    result = await request('/parcels', 'POST', { originHubId: hub.id, destinationCity: 'Mumbai', weightKg: 2, serviceType: 'express', charge: 1 }, customerToken);
    assert.equal(result.status, 201); assert.equal(result.data.parcel.charge, 135); parcelId = result.data.parcel._id;
    assert.ok(performance.now() - bookingStart < 1900, 'booking waited for two-second notification');
    result = await request('/parcels/my', 'GET', undefined, customerToken);
    assert.equal(result.status, 200); assert.equal(result.data.parcels[0].originHubId.city, hub.city);
    result = await request('/parcels', 'POST', { originHubId: hub.id, destinationCity: 'Pune', weightKg: 1, serviceType: 'standard' }, customerToken);
    assert.equal(result.status, 201); cancelledParcelId = result.data.parcel._id;
    result = await request(`/parcels/${cancelledParcelId}/cancel`, 'PATCH', {}, customerToken);
    assert.equal(result.status, 200); assert.equal(result.data.parcel.status, 'cancelled');
    assert.equal(result.data.parcel.originHubId.city, hub.city);
    assert.equal((await request(`/parcels/${parcelId}/cancel`, 'PATCH', {}, otherToken)).status, 403);
    assert.equal((await request(`/parcels/${parcelId}/status`, 'PATCH', { status: 'delivered' }, agentToken)).status, 400);
    for (const status of ['in-transit', 'out-for-delivery', 'delivered']) {
      result = await request(`/parcels/${parcelId}/status`, 'PATCH', { status }, agentToken);
      assert.equal(result.status, 200); assert.equal(result.data.parcel.status, status);
    }
    assert.equal((await request(`/parcels/${parcelId}/cancel`, 'PATCH', {}, customerToken)).status, 400);
    const misses = [], hits = [];
    for (let i = 0; i < 3; i++) {
      assert.equal((await request(`/hubs/${hub.id}`, 'PATCH', {}, agentToken)).status, 200);
      result = await request('/hubs'); assert.equal(result.cache, 'MISS'); misses.push(result.ms);
      result = await request('/hubs'); assert.equal(result.cache, 'HIT'); hits.push(result.ms);
    }
    // Three toggles leave the hub changed; restore its original state.
    assert.equal((await request(`/hubs/${hub.id}`, 'PATCH', {}, agentToken)).status, 200);
    const avg = values => +(values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(1);
    console.log(JSON.stringify({ passed: true, cacheMs: { misses, hits, missAverage: avg(misses), hitAverage: avg(hits) }, bookingMs: +(performance.now() - bookingStart).toFixed(1) }, null, 2));
  } finally {
    if (parcelId) await Parcel.deleteOne({ _id: parcelId });
    if (cancelledParcelId) await Parcel.deleteOne({ _id: cancelledParcelId });
    await Customer.deleteMany({ _id: { $in: [customerId, otherId, agentId].filter(Boolean) } });
    await mongoose.disconnect();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
