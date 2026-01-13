import express from "express";
import {
	sendMessage,
	getChatHistory,
	clearChatHistory,
	rateChat,
	getChatAnalytics,
} from "../controllers/chatbot.controller.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = express.Router();

// Public/Authenticated routes
router.post("/message", sendMessage); // Can be used by both authenticated and anonymous users
router.get("/history/:sessionId", getChatHistory);
router.delete("/history/:sessionId", clearChatHistory);
router.post("/rate/:sessionId", rateChat);

// Admin routes
router.get("/analytics", authenticate, authorize("admin"), getChatAnalytics);

export default router;
