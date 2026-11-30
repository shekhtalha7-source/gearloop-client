import { MongoClient, type Db } from "mongodb";

const uri = process.env.MONGODB_URL;

if (!uri) {
  throw new Error("MONGODB_URL is missing in environment variables");
}

declare global {
  var _mongoClient: MongoClient | undefined;
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

// Reuse MongoDB client across hot reloads
const client = globalThis._mongoClient ?? new MongoClient(uri);

globalThis._mongoClient = client;
globalThis._mongoClientPromise ??= client.connect();

export { client };

// Must be the SAME database the Express server uses (DB_NAME in its .env)
export const db: Db = client.db(process.env.DB_NAME || "gearloopdb");

// Connect to MongoDB when needed
export async function connectToDatabase() {
  globalThis._mongoClientPromise ??= client.connect();

  await globalThis._mongoClientPromise;

  return db;
}