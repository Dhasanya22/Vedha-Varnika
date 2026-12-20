import mongoose from "mongoose";

let dbConnected = false;

export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

export function isPlaceholderMongoUri(uri) {
  if (!uri || typeof uri !== "string") return true;
  return (
    uri.includes("<username>") ||
    uri.includes("<db_username>") ||
    uri.includes("<password>") ||
    uri.includes("<db_password>") ||
    uri.includes("<cluster-url>")
  );
}

export async function connectDatabase(mongoUri) {
  if (isPlaceholderMongoUri(mongoUri)) {
    dbConnected = false;
    console.warn("[Vedha Varnika] MONGODB_URI is not configured in .env. Protected database endpoints will return HTTP 503 until MongoDB Atlas credentials are added.");
    return false;
  }

  try {
    mongoose.connection.on("connected", () => {
      dbConnected = true;
    });
    mongoose.connection.on("disconnected", () => {
      dbConnected = false;
    });
    mongoose.connection.on("error", (err) => {
      dbConnected = false;
      console.error("[Vedha Varnika] MongoDB connection error:", err.message);
    });

    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 8000,
    });
    dbConnected = true;
    console.log("[Vedha Varnika] Connected to MongoDB.");
    return true;
  } catch (err) {
    dbConnected = false;
    console.error("[Vedha Varnika] Failed to connect to MongoDB:", err.message);
    return false;
  }
}
