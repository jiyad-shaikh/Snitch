import express from "express";
import morgan from "morgan";

import authRouter from "./routes/auth.routes.js";

const app = express();

// Middleware
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Test route
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Express server is running",
  });
});

// Routes
app.use("/api/auth", authRouter);

export default app;