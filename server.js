import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import itemRoutes from "./routes/itemRoutes.js";
import dns from "dns";

dns.setServers(["1.1.1.1", "8.8.8.8"]);

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Item Manager API is running..." });
});

app.use("/api/items", itemRoutes);

const PORT = process.env.PORT || 5000;

const getMongoUri = async () => {
  const envUri = process.env.MONGO_URI;
  if (envUri && !envUri.includes("<username>") && !envUri.includes("cluster0")) {
    return envUri;
  }

  const mongoServer = await MongoMemoryServer.create();
  console.log("Using in-memory MongoDB for local development");
  return mongoServer.getUri();
};

const startServer = async () => {
  try {
    const mongoUri = await getMongoUri();
    await mongoose.connect(mongoUri);
    console.log("MongoDB connected");
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Database connection error:", error.message);
    process.exit(1);
  }
};

startServer();