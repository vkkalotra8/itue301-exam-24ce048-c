require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');
require('./listeners/notificationListener');

const app = express();
app.use(requestLogger);
app.use(cors({ origin: (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map(value => value.trim()) }));
app.use(express.json());
app.get('/api/v1/health', (req, res) => res.json({ success: true, status: 'ok' }));
app.use('/api/v1/auth', require('./routes/auth'));
app.use('/api/v1/hubs', require('./routes/hubs'));
app.use('/api/v1/parcels', require('./routes/parcels'));
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found.' }));
app.use(errorHandler);

if (require.main === module) {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 24) {
    console.error('Set JWT_SECRET to a random value of at least 24 characters.');
    process.exit(1);
  }
  connectDB().then(() => app.listen(process.env.PORT || 5000, () => console.log(`[API] listening on ${process.env.PORT || 5000}`))).catch(error => { console.error('[DB] connection failed:', error.message); process.exit(1); });
}

module.exports = app;
