
import jwt from "jsonwebtoken";
import { Config } from "../config/config.js";
import userModel from "../models/user.model.js";

export const authenticateUser = async (req, res, next) => {
    const token = req.cookies.token

    if(!token){
        return res.status(401).json({message: "Please Login FIrst"})
    }

    try {
        const decoded = jwt.verify(token, Config.JWT_SECRET)

        const user = await userModel.findById(decoded.id)

        if (!user) {
            return res.status(401).json({ message: "User Not Found"})
        }

        req.user = user
        next()
    }
    catch(err) {
        console.log(err)

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });

    }
}

export const authenticateSeller = async (req, res, next) => {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Please login first"
        });
    }

    try {
        const decoded = jwt.verify(token, Config.JWT_SECRET);

        const user = await userModel.findById(decoded.id);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found"
            });
        }

        if (user.role !== "seller") {
            return res.status(403).json({
                success: false,
                message: "Only sellers can perform this action"
            });
        }

        req.user = user;

        next();

    } catch (error) {
        console.error("Authentication error:", error.message);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};
