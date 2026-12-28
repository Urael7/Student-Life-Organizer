import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server-core';

/** Gives the run its own database, on TEST_MONGODB_URI or a temporary server. */
export default async function setup() {
  const external = process.env.TEST_MONGODB_URI;
  const server = external ? null : await MongoMemoryServer.create();
  const uri = new URL(external ?? server!.getUri());
  uri.pathname = `/slo_test_${randomBytes(6).toString('hex')}`;
  process.env.MONGODB_URI = uri.toString();

  return async () => {
    const connection = await mongoose.createConnection(uri.toString()).asPromise();
    await connection.dropDatabase();
    await connection.close();
    await server?.stop();
  };
}
