import mongoose from "mongoose";

let isConnected = false; // global variable to prevent reconnection

async function dbConnect() {
  if (isConnected) {
    return;
  }

  try {
    const db = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    isConnected = db.connections[0].readyState === 1;
    console.log("✅ MongoDB Connected");
  } catch (error) {
    console.error("❌ MongoDB connection error:", error);
    throw error; // Optionally re-throw if you want the app to fail
  }
}

export default dbConnect;