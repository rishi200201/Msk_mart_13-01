import express from "express";
import {
	getLoyaltyDetails,
	spinWheel,
	getPrizes,
	redeemPrize,
	getUnredeemedPrizes,
	getLoyaltyStats,
} from "../controllers/loyalty.controller.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

// User routes (protected)
router.get("/details", protect, getLoyaltyDetails);
router.post("/spin", protect, spinWheel);
router.get("/prizes", getPrizes); // Public route
router.post("/redeem", protect, redeemPrize);
router.get("/unredeemed", protect, getUnredeemedPrizes);

// Admin routes
router.get("/stats", protect, adminOnly, getLoyaltyStats);

export default router;
