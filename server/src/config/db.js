import mongoose from 'mongoose';

/**
 * Connect to MongoDB using MONGO_URI from environment variables.
 */
export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI environment variable is not configured.');
  }

  const conn = await mongoose.connect(uri);
  return conn;
}
