import User from "../models/user.model.js";
import { createNotification } from "./notification.controller.js";

// Prize pool for spin wheel
const PRIZES = [
	{ 
		id: 1, 
		name: "10% Discount Voucher", 
		icon: "🎫", 
		discount: 10, 
		probability: 0.30,
		type: "percentage",
		color: "blue" 
	},
	{ 
		id: 2, 
		name: "15% Discount Voucher", 
		icon: "🎟️", 
		discount: 15, 
		probability: 0.25,
		type: "percentage",
		color: "green" 
	},
	{ 
		id: 3, 
		name: "20% Discount Voucher", 
		icon: "🏷️", 
		discount: 20, 
		probability: 0.20,
		type: "percentage",
		color: "orange" 
	},
	{ 
		id: 4, 
		name: "₹100 Off Voucher", 
		icon: "💰", 
		discount: 100, 
		probability: 0.15,
		type: "flat",
		color: "purple" 
	},
	{ 
		id: 5, 
		name: "₹250 Off Voucher", 
		icon: "💎", 
		discount: 250, 
		probability: 0.08,
		type: "flat",
		color: "pink" 
	},
	{ 
		id: 6, 
		name: "₹500 Off Voucher", 
		icon: "🎁", 
		discount: 500, 
		probability: 0.02,
		type: "flat",
		color: "red" 
	},
];

// Constants
const POINTS_PER_500_SPENT = 10; // 10 points for every ₹500 spent
const POINTS_PER_SPIN = 100; // 100 points required for one spin

// Get user loyalty details
export const getLoyaltyDetails = async (req, res) => {
	try {
		const userId = req.user._id;

		const user = await User.findById(userId).select(
			"name email loyaltyPoints totalSpent spinHistory purchaseHistory"
		);

		if (!user) {
			return res.status(404).json({
				success: false,
				message: "User not found",
			});
		}

		// Calculate available spins
		const availableSpins = Math.floor(user.loyaltyPoints / POINTS_PER_SPIN);

		// Get unredeemed prizes
		const unredeemedPrizes = user.spinHistory.filter((spin) => !spin.redeemed);

		res.status(200).json({
			success: true,
			data: {
				loyaltyPoints: user.loyaltyPoints,
				totalSpent: user.totalSpent,
				availableSpins,
				pointsForNextSpin: POINTS_PER_SPIN - (user.loyaltyPoints % POINTS_PER_SPIN),
				spinHistory: user.spinHistory.slice(-10).reverse(), // Last 10 spins
				purchaseHistory: user.purchaseHistory.slice(-10).reverse(), // Last 10 purchases
				unredeemedPrizes,
			},
		});
	} catch (error) {
		console.error("Error in getLoyaltyDetails:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
			error: error.message,
		});
	}
};

// Spin the wheel
export const spinWheel = async (req, res) => {
	try {
		const userId = req.user._id;

		const user = await User.findById(userId);

		if (!user) {
			return res.status(404).json({
				success: false,
				message: "User not found",
			});
		}

		// Check if user has enough points
		if (user.loyaltyPoints < POINTS_PER_SPIN) {
			return res.status(400).json({
				success: false,
				message: `Insufficient points. You need ${POINTS_PER_SPIN} points to spin. You have ${user.loyaltyPoints} points.`,
				pointsNeeded: POINTS_PER_SPIN - user.loyaltyPoints,
			});
		}

		// Select a prize based on probability
		const randomValue = Math.random();
		let cumulativeProbability = 0;
		let selectedPrize = PRIZES[PRIZES.length - 1]; // Default to last prize

		for (const prize of PRIZES) {
			cumulativeProbability += prize.probability;
			if (randomValue <= cumulativeProbability) {
				selectedPrize = prize;
				break;
			}
		}

		// Deduct points
		user.loyaltyPoints -= POINTS_PER_SPIN;

		// Add to spin history
		user.spinHistory.push({
			spinDate: new Date(),
			prizeWon: {
				name: selectedPrize.name,
				icon: selectedPrize.icon,
				discount: selectedPrize.discount,
				discountType: selectedPrize.type,
			},
			pointsUsed: POINTS_PER_SPIN,
			redeemed: false,
		});

		await user.save();

		// Create notification for prize won
		await createNotification({
			userId: user._id,
			type: 'loyalty',
			title: '🎁 Lucky Spin Winner!',
			message: `Congratulations! You won: ${selectedPrize.icon} ${selectedPrize.name}. Check your unredeemed prizes to use it!`,
			priority: 'high',
			metadata: {
				prizeName: selectedPrize.name,
				prizeIcon: selectedPrize.icon,
				discount: selectedPrize.discount,
				discountType: selectedPrize.type,
				pointsUsed: POINTS_PER_SPIN,
				remainingPoints: user.loyaltyPoints
			}
		});

		res.status(200).json({
			success: true,
			message: "Congratulations! You won a prize!",
			data: {
				prize: selectedPrize,
				remainingPoints: user.loyaltyPoints,
				availableSpins: Math.floor(user.loyaltyPoints / POINTS_PER_SPIN),
			},
		});
	} catch (error) {
		console.error("Error in spinWheel:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
			error: error.message,
		});
	}
};

// Get available prizes
export const getPrizes = async (req, res) => {
	try {
		res.status(200).json({
			success: true,
			data: {
				prizes: PRIZES,
				pointsPerSpin: POINTS_PER_SPIN,
				pointsPerRupee: POINTS_PER_500_SPENT / 500,
			},
		});
	} catch (error) {
		console.error("Error in getPrizes:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
			error: error.message,
		});
	}
};

// Redeem a prize (mark as used)
export const redeemPrize = async (req, res) => {
	try {
		const userId = req.user._id;
		const { spinId } = req.body;

		const user = await User.findById(userId);

		if (!user) {
			return res.status(404).json({
				success: false,
				message: "User not found",
			});
		}

		// Find the spin in history
		const spin = user.spinHistory.id(spinId);

		if (!spin) {
			return res.status(404).json({
				success: false,
				message: "Prize not found",
			});
		}

		if (spin.redeemed) {
			return res.status(400).json({
				success: false,
				message: "Prize already redeemed",
			});
		}

		// Mark as redeemed
		spin.redeemed = true;
		spin.redeemedDate = new Date();

		await user.save();

		// Create notification for prize redeemed
		await createNotification({
			userId: user._id,
			type: 'loyalty',
			title: '✅ Prize Redeemed!',
			message: `You've successfully redeemed your ${spin.prizeWon.icon} ${spin.prizeWon.name}. Enjoy your discount!`,
			priority: 'medium',
			metadata: {
				prizeName: spin.prizeWon.name,
				prizeIcon: spin.prizeWon.icon,
				discount: spin.prizeWon.discount,
				discountType: spin.prizeWon.discountType,
				redeemedDate: new Date()
			}
		});

		res.status(200).json({
			success: true,
			message: "Prize redeemed successfully",
			data: {
				prize: spin.prizeWon,
			},
		});
	} catch (error) {
		console.error("Error in redeemPrize:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
			error: error.message,
		});
	}
};

// Get unredeemed prizes
export const getUnredeemedPrizes = async (req, res) => {
	try {
		const userId = req.user._id;

		const user = await User.findById(userId).select("spinHistory");

		if (!user) {
			return res.status(404).json({
				success: false,
				message: "User not found",
			});
		}

		const unredeemedPrizes = user.spinHistory.filter((spin) => !spin.redeemed);

		res.status(200).json({
			success: true,
			data: {
				prizes: unredeemedPrizes,
				count: unredeemedPrizes.length,
			},
		});
	} catch (error) {
		console.error("Error in getUnredeemedPrizes:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
			error: error.message,
		});
	}
};

// Admin: Get loyalty statistics
export const getLoyaltyStats = async (req, res) => {
	try {
		const totalUsers = await User.countDocuments();
		const usersWithPoints = await User.countDocuments({ loyaltyPoints: { $gt: 0 } });
		
		const totalPointsDistributed = await User.aggregate([
			{
				$group: {
					_id: null,
					total: { $sum: "$loyaltyPoints" },
				},
			},
		]);

		const totalSpins = await User.aggregate([
			{
				$project: {
					spinCount: { $size: "$spinHistory" },
				},
			},
			{
				$group: {
					_id: null,
					total: { $sum: "$spinCount" },
				},
			},
		]);

		const topUsers = await User.find()
			.select("name email loyaltyPoints totalSpent")
			.sort({ loyaltyPoints: -1 })
			.limit(10);

		res.status(200).json({
			success: true,
			data: {
				totalUsers,
				usersWithPoints,
				totalPointsDistributed: totalPointsDistributed[0]?.total || 0,
				totalSpins: totalSpins[0]?.total || 0,
				topUsers,
			},
		});
	} catch (error) {
		console.error("Error in getLoyaltyStats:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
			error: error.message,
		});
	}
};

export { POINTS_PER_500_SPENT, POINTS_PER_SPIN };
