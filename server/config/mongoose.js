/**
 * MongoDB connection via Mongoose.
 *
 * HOW TO ENABLE:
 * 1. npm install mongoose  (in /server)
 * 2. Add MONGODB_URI to .env
 * 3. Call connectDB() in server/index.js before starting the server
 * 4. Replace server/config/db.js imports in controllers with the Mongoose models
 *    in server/models/
 */

const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.warn('[DB] MONGODB_URI not set — running with in-memory store (server/config/db.js)');
    return;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log('[DB] MongoDB connected:', mongoose.connection.host);
  } catch (err) {
    console.error('[DB] Connection failed:', err.message);
    process.exit(1);
  }

  mongoose.connection.on('disconnected', () => console.warn('[DB] MongoDB disconnected'));
  mongoose.connection.on('error', (err) => console.error('[DB] Error:', err));
};

module.exports = connectDB;
