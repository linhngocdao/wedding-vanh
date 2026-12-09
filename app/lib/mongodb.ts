import { MongoClient } from 'mongodb';

const globalMongo = globalThis as typeof globalThis & { weddingMongoClient?: MongoClient };
let client: MongoClient | undefined;

export function weddingDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is required');

  client ??= globalMongo.weddingMongoClient ?? new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  if (process.env.NODE_ENV === 'development') globalMongo.weddingMongoClient = client;
  return client.db(process.env.MONGODB_DB || 'wedding_vanh');
}
