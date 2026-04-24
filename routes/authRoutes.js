//auth routes 
import express from "express";
import { loginUser, registerUser, forgotPassword, resetPassword, changePassword, uploadProfileImage } from "../controllers/authController.js";
import { loginLimiter, authMiddleware } from "../utils/authMiddleware.js";

const router = express.Router();

// Register route
router.post("/register", registerUser); 

// Login route 
router.post("/login", [loginLimiter], loginUser);

// Forgot Password route
router.post("/forgot-password", forgotPassword);

// Reset Password route
router.post("/reset-password", resetPassword);

// Change Password route (Protected)
router.post("/change-password", authMiddleware, changePassword);

// Upload Profile Image route (Protected)
router.post("/upload-profile-image", authMiddleware, uploadProfileImage);

export default router;
