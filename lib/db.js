import mongoose from "mongoose";

let cached = global._mongoose || (global._mongoose = { promise: null });

export async function connectDB() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set");
  if (!cached.promise) {
    cached.promise = mongoose.connect(process.env.MONGODB_URI).catch((e) => {
      cached.promise = null;
      throw e;
    });
  }
  return cached.promise;
}
