const mongoose = require('mongoose');

async function connectDB() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required');
  await mongoose.connect(process.env.MONGO_URI);
  console.log(`[DB] connected to ${mongoose.connection.name}`);
}

module.exports = connectDB;
