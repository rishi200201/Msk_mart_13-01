import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
	{
		recipient: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
			index: true,
		},
		type: {
			type: String,
			required: true,
			enum: [
				"order_placed",
				"order_confirmed", 
				"order_shipped",
				"order_delivered",
				"order_cancelled",
				"payment_success",
				"payment_failed",
				"stock_alert",
				"wishlist_back_in_stock",
				"loyalty_points_earned",
				"spin_available",
				"review_request",
				"admin_message",
				"system_update"
			],
		},
		title: {
			type: String,
			required: true,
			trim: true,
			maxlength: 100,
		},
		message: {
			type: String,
			required: true,
			trim: true,
			maxlength: 500,
		},
		data: {
			type: mongoose.Schema.Types.Mixed,
			default: {},
		},
		icon: {
			type: String,
			default: "info",
			enum: ["success", "info", "warning", "error", "order", "payment", "stock", "loyalty"],
		},
		priority: {
			type: String,
			enum: ["low", "medium", "high", "urgent"],
			default: "medium",
		},
		isRead: {
			type: Boolean,
			default: false,
			index: true,
		},
		readAt: {
			type: Date,
		},
		actionUrl: {
			type: String,
		},
		actionText: {
			type: String,
		},
		expiresAt: {
			type: Date,
			index: { expireAfterSeconds: 0 }, // Auto-delete expired notifications
		},
		metadata: {
			orderId: {
				type: mongoose.Schema.Types.ObjectId,
				ref: "Order",
			},
			productId: {
				type: mongoose.Schema.Types.ObjectId,
				ref: "Product",
			},
			userId: {
				type: mongoose.Schema.Types.ObjectId,
				ref: "User",
			},
			adminId: {
				type: mongoose.Schema.Types.ObjectId,
				ref: "User",
			},
		},
	},
	{
		timestamps: true,
	}
);

// Indexes for better query performance
notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ recipient: 1, type: 1, createdAt: -1 });
notificationSchema.index({ createdAt: -1 });

// Virtual for time ago
notificationSchema.virtual('timeAgo').get(function() {
	const now = new Date();
	const diff = now - this.createdAt;
	const minutes = Math.floor(diff / 60000);
	const hours = Math.floor(diff / 3600000);
	const days = Math.floor(diff / 86400000);
	
	if (days > 0) {
		return `${days}d ago`;
	} else if (hours > 0) {
		return `${hours}h ago`;
	} else if (minutes > 0) {
		return `${minutes}m ago`;
	} else {
		return 'Just now';
	}
});

// Method to mark notification as read
notificationSchema.methods.markAsRead = function() {
	this.isRead = true;
	this.readAt = new Date();
	return this.save();
};

// Static method to create and emit notification
notificationSchema.statics.createAndEmit = async function(notificationData, io) {
	try {
		const notification = new this(notificationData);
		await notification.save();
		
		// Populate recipient data for real-time emission
		await notification.populate('recipient', 'name email role');
		
		// Emit to specific user room
		if (io) {
			io.to(`user-${notification.recipient._id}`).emit('new-notification', {
				id: notification._id,
				type: notification.type,
				title: notification.title,
				message: notification.message,
				icon: notification.icon,
				priority: notification.priority,
				actionUrl: notification.actionUrl,
				actionText: notification.actionText,
				createdAt: notification.createdAt,
				data: notification.data,
			});
		}
		
		return notification;
	} catch (error) {
		console.error('Error creating notification:', error);
		throw error;
	}
};

// Static method to get unread count for user
notificationSchema.statics.getUnreadCount = function(userId) {
	return this.countDocuments({ 
		recipient: userId, 
		isRead: false 
	});
};

// Static method to mark all as read for user
notificationSchema.statics.markAllAsRead = function(userId) {
	return this.updateMany(
		{ recipient: userId, isRead: false },
		{ 
			isRead: true, 
			readAt: new Date() 
		}
	);
};

const Notification = mongoose.model("Notification", notificationSchema);

export default Notification;