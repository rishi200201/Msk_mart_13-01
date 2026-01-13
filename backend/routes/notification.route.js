import express from "express";
import {
	getNotifications,
	markAsRead,
	markAllAsRead,
	deleteNotification,
	deleteAllRead,
	getUnreadCount,
	sendNotification,
	broadcastNotification,
} from "../controllers/notification.controller.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = express.Router();

// All notification routes require authentication
router.use(authenticate);

// User routes - Get notifications
router.get("/", getNotifications);

// User routes - Get unread count
router.get("/unread-count", getUnreadCount);

// User routes - Mark as read
router.put("/:notificationId/read", markAsRead);

// User routes - Mark all as read
router.put("/mark-all-read", markAllAsRead);

// User routes - Delete notification
router.delete("/:notificationId", deleteNotification);

// User routes - Delete all read notifications
router.delete("/read/clear", deleteAllRead);

// Admin routes - Send notification to specific user
router.post("/send", authorize("admin"), sendNotification);

// Admin routes - Broadcast notification to all users
router.post("/broadcast", authorize("admin"), broadcastNotification);

export default router;