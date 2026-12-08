require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Hub = require('../models/Hub');

async function main() {
  await connectDB();
  for (const hub of [
    { name: 'Ahmedabad Central', city: 'Ahmedabad', pincode: '380001', isOperational: true },
    { name: 'Vadodara East', city: 'Vadodara', pincode: '390001', isOperational: true },
    { name: 'Surat South', city: 'Surat', pincode: '395003', isOperational: false },
  ]) {
    await Hub.updateOne({ name: hub.name }, { $set: hub }, { upsert: true, runValidators: true });
  }
  console.log('[SEED] 3 hubs ready');
  await mongoose.disconnect();
}
main().catch(error => { console.error(error); process.exit(1); });
