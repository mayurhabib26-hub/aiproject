import mongoose from 'mongoose';

let isMongoConnected = false;

export async function connectDatabase(): Promise<boolean> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    isMongoConnected = false;
    return false;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 4000,
    });
    isMongoConnected = true;
    return true;
  } catch (err) {
    console.warn('MongoDB connection unavailable, continuing with local data store:', (err as Error).message);
    isMongoConnected = false;
    return false;
  }
}

export function getMongoStatus(): boolean {
  return isMongoConnected && mongoose.connection.readyState === 1;
}
