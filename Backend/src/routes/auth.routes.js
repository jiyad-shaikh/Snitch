import {Router} from "express";
import {registerValidator} from "../validators/auth.validator.js";
import {registerUser} from "../controllers/auth.controller.js";

const authrouter = Router();

authrouter.post("/register", registerValidator, registerUser);

export default authrouter;