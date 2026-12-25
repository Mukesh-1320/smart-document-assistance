import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { csrfProtection } from "./middleware/csrf.middleware";
import authRoutes from "./routes/auth.routes";
import documentRoutes from "./routes/document.routes";
import feedbackRoutes
  from "./routes/feedback.routes";
import { generateSummary } from "./ai/gemini.service";


const app = express();
app.set("trust proxy", 1);

app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "https://smart-document-assistance.vercel.app",
    ],
    credentials: true,
  })
);
app.use(cookieParser());
app.use("/api", csrfProtection);
app.use(express.json());


//Auth Routes
app.use("/api/auth", authRoutes)

//document Routes
app.use("/api/documents", documentRoutes);

//feedback routes
app.use(
  "/api/feedback",
  feedbackRoutes
);

app.get("/", (req, res) => {
  res.send("Smart Document Assistance API Running");
});

app.get("/test-gemini", async (req, res) => {
  try {
    const summary = await generateSummary(
      "Mukesh is a MERN stack developer."
    );

    res.status(200).json({
      success: true,
      summary,
    });
  } catch (error) {
    console.error("Gemini Error:", error);

    res.status(500).json({
      success: false,
      message: "Gemini API Error",
      error:
        error instanceof Error
          ? error.message
          : "Unknown Error",
    });
  }
});
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Backend is running",
  });
});

export default app;