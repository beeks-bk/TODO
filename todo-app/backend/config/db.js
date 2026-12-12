// Connects to MongoDB using the MONGO_URI environment variable.
const mongoose = require('mongoose');

async function connectDB() {
  try {
    if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1); // stop the app (Docker will restart it and try again)
  }
}

module.exports = connectDB;
