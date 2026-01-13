import express from "express";
import { 
	signup, 
	login, 
	logout, 
	getMe, 
	updateProfile, 
	forgotPassword, 
	verifyResetOTP, 
	resetPassword 
} from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/auth.js";
import { validateSignup, validateLogin, validateProfileUpdate } from "../middleware/validation.js";

const router = express.Router();

// Public routes
router.post("/signup", validateSignup, signup);
router.post("/login", validateLogin, login);
router.post("/logout", logout);

// Password reset routes (public)
router.post("/forgot-password", forgotPassword);
router.post("/verify-otp", verifyResetOTP);
router.post("/reset-password", resetPassword);

// Protected routes
router.get("/me", authenticate, getMe);
router.put("/profile", authenticate, validateProfileUpdate, updateProfile);

export default router;
