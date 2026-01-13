import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
	role: {
		type: String,
		enum: ["user", "assistant", "system"],
		required: true,
	},
	content: {
		type: String,
		required: true,
	},
	timestamp: {
		type: Date,
		default: Date.now,
	},
});

const chatSchema = new mongoose.Schema(
	{
		user: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			// Not required to support anonymous users
		},
		sessionId: {
			type: String,
			required: true,
			index: true,
		},
		messages: [messageSchema],
		context: {
			productViewed: [
				{
					type: mongoose.Schema.Types.ObjectId,
					ref: "Product",
				},
			],
			cartItems: [
				{
					type: mongoose.Schema.Types.ObjectId,
					ref: "Product",
				},
			],
			lastOrderId: {
				type: mongoose.Schema.Types.ObjectId,
				ref: "Order",
			},
		},
		isActive: {
			type: Boolean,
			default: true,
		},
		metadata: {
			userAgent: String,
			ipAddress: String,
			satisfaction: {
				type: Number,
				min: 1,
				max: 5,
			},
			resolved: Boolean,
		},
	},
	{
		timestamps: true,
	}
);

// Index for efficient queries
chatSchema.index({ sessionId: 1, createdAt: -1 });
chatSchema.index({ user: 1, createdAt: -1 });

// Auto-expire sessions after 7 days
chatSchema.index({ createdAt: 1 }, { expireAfterSeconds: 7 * 24 * 60 * 60 });

const Chat = mongoose.model("Chat", chatSchema);

export default Chat;
