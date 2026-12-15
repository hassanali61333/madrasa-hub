import mongoose from "mongoose";
import dns from "node:dns";
// Local computer par MongoDB Atlas ka DNS masla theek karta hai
if (!process.env.VERCEL) dns.setServers(["1.1.1.3", "1.0.0.3"]);
let cached;

if (global._hassan) {
  cached = global._hassan; // pehle se hai to wahi lo
} else {
  cached = { promise: null }; // warna naya banao
  global._hassan = cached;
}

export async function connectDB() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not set");
  }

  if (cached.promise) {
    return cached.promise; // purana connection
  } else {
    cached.promise = mongoose.connect(process.env.MONGODB_URI).catch((e) => {
      cached.promise = null;
      throw e;
    });
    return cached.promise; // naya connection
  }
}
