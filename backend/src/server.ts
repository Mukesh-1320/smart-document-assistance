import dotenv from "dotenv";

dotenv.config();

import app from "./app";
import { connectDB } from "./config/db";

// Use Render's PORT in production, 5000 locally
const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
  try {
    // Connect MongoDB Atlas
    await connectDB();

    // Start Express server
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();