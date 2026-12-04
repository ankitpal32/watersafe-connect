import mongoose from 'mongoose';
import { env } from './environment.js';

let isConnected = false;

export async function connectDatabase(uri = env.mongodbUri, dbName = env.dbName) {
  if (!uri) {
    throw new Error('Cannot connect to MongoDB: URI is empty.');
  }

  mongoose.set('strictQuery', true);

  mongoose.connection.on('connected', () => {
    isConnected = true;
    if (!env.isTest) {
      console.log(`[db] Connected to MongoDB (${dbName})`);
    }
  });

  mongoose.connection.on('disconnected', () => {
    isConnected = false;
    if (!env.isTest) {
      console.warn('[db] MongoDB disconnected');
    }
  });

  mongoose.connection.on('error', (err) => {
    isConnected = false;
    console.error('[db] MongoDB connection error:', err.message);
  });

  await mongoose.connect(uri, {
    dbName,
    serverSelectionTimeoutMS: 5000,
  });
  isConnected = true;
  return mongoose.connection;
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    isConnected = false;
  }
}

export function isDatabaseReady() {
  return mongoose.connection.readyState === 1;
}
