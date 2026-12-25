import {Router} from "express";
import {registerValidator, loginValidator} from "../validators/auth.validator.js";
import {registerUser, loginUser, googleAuthCallback, getMe} from "../controllers/auth.controller.js";
import { authenticateUser } from "../middlewares/auth.middleware.js";
import passport from "passport";

const authrouter = Router();

authrouter.post("/register", registerValidator, registerUser);

authrouter.post("/login", loginValidator, loginUser)

authrouter.get("/google", passport.authenticate("google", { scope: ["profile", "email"] }));

authrouter.get("/google/callback", passport.authenticate("google", {session: false}), googleAuthCallback);

authrouter.get('/me', authenticateUser, getMe)

export default authrouter;