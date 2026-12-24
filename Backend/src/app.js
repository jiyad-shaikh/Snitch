import express from "express";
import morgan from "morgan";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import authRouter from "./routes/auth.routes.js";
import productRouter from './routes/product.routes.js';
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();
app.use(passport.initialize());

// Middleware
app.use(morgan("dev"));
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true,
}));

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: "/api/auth/google/callback"
}
, (accessToken, refreshToken, profile, done) => {
  return done(null, profile);
}));

// Test route
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Express server is running",
  });
});

// Routes
app.use("/api/auth", authRouter);
app.use("/api/product", productRouter);

export default app; 