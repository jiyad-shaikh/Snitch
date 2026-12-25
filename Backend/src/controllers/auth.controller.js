import userModel from "../models/user.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { Config } from "../config/config.js";

async function sendTokenResponse(user, res) {
  const token = jwt.sign(
    { id: user._id },
    Config.JWT_SECRET,
    { expiresIn: "1h" }
  );

  res.cookie("token", token)

  res.status(201).json({
    message: "User registered successfully",
    token,
    user: {
      id: user._id,
      fullname: user.fullname,
      email: user.email,
      contact: user.contact,
      role: user.role
    }
  });
}

export const registerUser = async (req, res) => {
  const { email, password, fullname, contact, isSeller } = req.body;

  try {
    // Check if user already exists
    const existingUser = await userModel.findOne({ 
       $or: [{ email }, { contact }]    
    });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Create a new user
    const newUser = await new userModel({
      fullname,
      email,
      password,
      contact,
      role: isSeller ? "seller" : "buyer"
    });

    // Save the user to the database
    await newUser.save();

    // Send token response
    await sendTokenResponse(newUser, res);
    
  } catch (error) {
    console.error("Error registering user:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};


export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    // 1. Find user by email
    const user = await userModel
      .findOne({ email: email.trim().toLowerCase() })
      .select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Invalid credentials"
      });
    }

    // 2. Compare passwords
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid credentials"
      });
    }

    // 3. Generate token
    await sendTokenResponse(user, res, "User logged in successfully")

  } catch (error) {
    console.error("Error logging in user:", error);

    res.status(500).json({
      message: "Internal server error"
    });
  }
};

export const googleAuthCallback = async (req, res) => {
  try {
    const {id, displayName, emails, photos} = req.user
    const email = emails[0].value;
    const profilePic = photos[0].value;

    let user = await userModel.findOne({
      email
    })

    if (!user){
      user = await userModel.create({
        email,
        googleId: id,
        fullname: displayName,
      })
    }

    const token = jwt.sign({
      id: user._id,
    }, Config.JWT_SECRET, {
      expiresIn: "7d"
    })

    res.cookie("token", token)

    res.redirect("http://localhost:5173/")
  }
  catch (error) {
    console.error("Error in Google auth callback:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getMe = async (req, res) => {
    const user = req.user;

    res.status(200).json({
      message: "User Fetched Successfully",
      success:true,
      user: {
        id: user._id,
        email: user.email,
        contact: user.contact,
        fullname: user.fullname,
        role: user.role
      }
    })
}