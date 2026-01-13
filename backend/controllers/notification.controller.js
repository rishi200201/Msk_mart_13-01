import Notification from "../models/notification.model.js";
import mongoose from "mongoose";

// Get user's notifications with pagination
export const getNotifications = async (req, res) => {
	try {
		const userId = req.user._id;
		const { 
			page = 1, 
			limit = 20, 
			type, 
			isRead, 
			priority 
		} = req.query;

		const skip = (page - 1) * limit;
		
		// Build filter object
		const filter = { recipient: userId };
		
		if (type) filter.type = type;
		if (isRead !== undefined) filter.isRead = isRead === 'true';
		if (priority) filter.priority = priority;

		// Get notifications with pagination
		const notifications = await Notification.find(filter)
			.sort({ createdAt: -1 })
			.skip(skip)
			.limit(parseInt(limit))
			.populate('metadata.orderId', 'status totalAmount')
			.populate('metadata.productId', 'name price image')
			.lean();

		// Get total count for pagination
		const total = await Notification.countDocuments(filter);
		
		// Get unread count
		const unreadCount = await Notification.getUnreadCount(userId);

		res.status(200).json({
			success: true,
			data: {
				notifications,
				unreadCount,
				pagination: {
					page: parseInt(page),
					limit: parseInt(limit),
					total,
					pages: Math.ceil(total / limit),
				},
			},
		});
	} catch (error) {
		console.error("Error in getNotifications:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};

// Mark notification as read
export const markAsRead = async (req, res) => {
	try {
		const userId = req.user._id;
		const { notificationId } = req.params;

		if (!mongoose.Types.ObjectId.isValid(notificationId)) {
			return res.status(400).json({
				success: false,
				message: "Invalid notification ID",
			});
		}

		const notification = await Notification.findOne({
			_id: notificationId,
			recipient: userId,
		});

		if (!notification) {
			return res.status(404).json({
				success: false,
				message: "Notification not found",
			});
		}

		await notification.markAsRead();

		res.status(200).json({
			success: true,
			message: "Notification marked as read",
		});
	} catch (error) {
		console.error("Error in markAsRead:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};

// Mark all notifications as read
export const markAllAsRead = async (req, res) => {
	try {
		const userId = req.user._id;

		const result = await Notification.markAllAsRead(userId);

		res.status(200).json({
			success: true,
			message: `Marked ${result.modifiedCount} notifications as read`,
			data: {
				updatedCount: result.modifiedCount,
			},
		});
	} catch (error) {
		console.error("Error in markAllAsRead:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};

// Delete a notification
export const deleteNotification = async (req, res) => {
	try {
		const userId = req.user._id;
		const { notificationId } = req.params;

		if (!mongoose.Types.ObjectId.isValid(notificationId)) {
			return res.status(400).json({
				success: false,
				message: "Invalid notification ID",
			});
		}

		const result = await Notification.deleteOne({
			_id: notificationId,
			recipient: userId,
		});

		if (result.deletedCount === 0) {
			return res.status(404).json({
				success: false,
				message: "Notification not found",
			});
		}

		res.status(200).json({
			success: true,
			message: "Notification deleted successfully",
		});
	} catch (error) {
		console.error("Error in deleteNotification:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};

// Delete all read notifications
export const deleteAllRead = async (req, res) => {
	try {
		const userId = req.user._id;

		const result = await Notification.deleteMany({
			recipient: userId,
			isRead: true,
		});

		res.status(200).json({
			success: true,
			message: `Deleted ${result.deletedCount} read notifications`,
			data: {
				deletedCount: result.deletedCount,
			},
		});
	} catch (error) {
		console.error("Error in deleteAllRead:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};

// Get unread count (for navbar indicator)
export const getUnreadCount = async (req, res) => {
	try {
		const userId = req.user._id;
		const unreadCount = await Notification.getUnreadCount(userId);

		res.status(200).json({
			success: true,
			data: {
				unreadCount,
			},
		});
	} catch (error) {
		console.error("Error in getUnreadCount:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};

// Admin: Send notification to specific user
export const sendNotification = async (req, res) => {
	try {
		const {
			recipientId,
			type,
			title,
			message,
			priority = "medium",
			actionUrl,
			actionText,
			expiresIn, // days
		} = req.body;

		// Validate required fields
		if (!recipientId || !type || !title || !message) {
			return res.status(400).json({
				success: false,
				message: "Recipient ID, type, title, and message are required",
			});
		}

		if (!mongoose.Types.ObjectId.isValid(recipientId)) {
			return res.status(400).json({
				success: false,
				message: "Invalid recipient ID",
			});
		}

		// Calculate expiration date
		let expiresAt;
		if (expiresIn) {
			expiresAt = new Date();
			expiresAt.setDate(expiresAt.getDate() + parseInt(expiresIn));
		}

		// Create notification data
		const notificationData = {
			recipient: recipientId,
			type,
			title,
			message,
			priority,
			actionUrl,
			actionText,
			expiresAt,
			metadata: {
				adminId: req.user._id,
			},
		};

		// Create and emit notification
		const io = req.app.get('io');
		const notification = await Notification.createAndEmit(notificationData, io);

		res.status(201).json({
			success: true,
			message: "Notification sent successfully",
			data: notification,
		});
	} catch (error) {
		console.error("Error in sendNotification:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};

// Admin: Broadcast notification to all users
export const broadcastNotification = async (req, res) => {
	try {
		const {
			type,
			title,
			message,
			priority = "medium",
			actionUrl,
			actionText,
			userRole = "user", // "user", "admin", or "all"
			expiresIn, // days
		} = req.body;

		// Validate required fields
		if (!type || !title || !message) {
			return res.status(400).json({
				success: false,
				message: "Type, title, and message are required",
			});
		}

		// Calculate expiration date
		let expiresAt;
		if (expiresIn) {
			expiresAt = new Date();
			expiresAt.setDate(expiresAt.getDate() + parseInt(expiresIn));
		}

		// Get target users based on role
		let userFilter = {};
		if (userRole !== "all") {
			userFilter.role = userRole;
		}

		// Import User model dynamically to avoid circular dependency
		const User = (await import("../models/user.model.js")).default;
		const users = await User.find(userFilter).select("_id");

		if (users.length === 0) {
			return res.status(404).json({
				success: false,
				message: "No users found for the specified role",
			});
		}

		// Create notifications for all users
		const notifications = users.map(user => ({
			recipient: user._id,
			type,
			title,
			message,
			priority,
			actionUrl,
			actionText,
			expiresAt,
			metadata: {
				adminId: req.user._id,
			},
		}));

		const createdNotifications = await Notification.insertMany(notifications);

		// Emit to all target users via Socket.io
		const io = req.app.get('io');
		if (io) {
			users.forEach(user => {
				io.to(`user-${user._id}`).emit('new-notification', {
					type,
					title,
					message,
					priority,
					actionUrl,
					actionText,
					createdAt: new Date(),
				});
			});
		}

		res.status(201).json({
			success: true,
			message: `Broadcast notification sent to ${createdNotifications.length} users`,
			data: {
				notificationCount: createdNotifications.length,
				targetRole: userRole,
			},
		});
	} catch (error) {
		console.error("Error in broadcastNotification:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
};

// Utility function to create notifications (used by other controllers)
export const createNotification = async (notificationData, io) => {
	try {
		return await Notification.createAndEmit(notificationData, io);
	} catch (error) {
		console.error("Error creating notification:", error);
		throw error;
	}
};