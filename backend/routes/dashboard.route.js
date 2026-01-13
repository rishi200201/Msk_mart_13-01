import express from "express";
import { getDashboardStats, getUserActivity } from "../controllers/dashboard.controller.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

// Admin only routes
router.get("/stats", protect, adminOnly, getDashboardStats);
router.get("/users", protect, adminOnly, getUserActivity);

export default router;
