import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../../config/db.js';

let mongod;

export async function connect() {
  mongod = await MongoMemoryServer.create();
  await connectDatabase({ uri: mongod.getUri(), dbName: 'blackvault-test' });
}

export async function clearDatabase() {
  const { collections } = mongoose.connection;
  await Promise.all(Object.values(collections).map((collection) => collection.deleteMany({})));
}

export async function closeDatabase() {
  await disconnectDatabase();
  if (mongod) await mongod.stop();
}

export default { connect, clearDatabase, closeDatabase };
