import mongoose from "mongoose";

export async function connectDB(): Promise<void> {
  try {
    const uri = process.env.MONGO_URI;

    console.log("URI:", uri);

    if (!uri) throw new Error("MONGO_URI is not set");

    await mongoose.connect(uri);

    console.log("MongoDB connected");
  } catch (err: any) {
    console.error(err);

    if (err.reason?.servers) {
      for (const [host, server] of err.reason.servers) {
        console.log("Host:", host);
        console.log("Server Error:", server.error);
      }
    }

    throw err;
  }
}