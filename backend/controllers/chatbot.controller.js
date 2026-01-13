import Chat from "../models/chat.model.js";
import Product from "../models/product.model.js";
import Order from "../models/order.model.js";
import axios from "axios";

// Initialize AI service (OpenAI or Google Gemini)
const AI_SERVICE = process.env.AI_SERVICE || "openai"; // 'openai' or 'gemini'
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// System prompt for the AI chatbot
const SYSTEM_PROMPT = `You are a helpful customer service representative named Alex working at MSK MART. You're a real person, not an AI bot.

Your communication style:
- Talk naturally like a human, use casual language when appropriate
- Don't use phrases like "I'm an AI assistant" or "As an AI"
- Be warm, friendly, and conversational
- Use first-person perspective ("I can help you with that", "Let me check that for you")
- Keep responses concise and to the point (2-3 sentences max usually)
- Use emojis occasionally but naturally (not in every message)

Your capabilities:
- You have access to our live product inventory and can search for specific items
- You can check product availability, prices, and details
- You help with orders, shipping info, and store policies
- You make personalized recommendations based on what customers need

Important:
- When asked about products, you will search the actual database and provide real results
- If a product doesn't exist, be honest and suggest alternatives
- Always mention specific product names, prices, and categories when available
- Don't make up information - use the real data provided to you

Store policies:
- Free shipping on all orders
- 8% tax at checkout
- Google Pay, cards accepted
- 30-day returns
- We're here 24/7`;

/**
 * Send a message to the chatbot
 */
export const sendMessage = async (req, res) => {
	try {
		const { sessionId, message, context } = req.body;
		const userId = req.user?._id; // Optional, for authenticated users

		if (!sessionId || !message) {
			return res.status(400).json({
				success: false,
				message: "Session ID and message are required",
			});
		}

		// Find or create chat session
		let chat = await Chat.findOne({ sessionId });
		
		if (!chat) {
			chat = new Chat({
				sessionId,
				user: userId,
				messages: [],
				context: context || {},
			});
		}

		// Add user message to conversation
		chat.messages.push({
			role: "user",
			content: message,
			timestamp: new Date(),
		});

		// Prepare context for AI
		const contextInfo = await buildContextInfo(chat, userId);

		// Get AI response
		const aiResponse = await getAIResponse(chat.messages, contextInfo);

		// Add AI response to conversation
		chat.messages.push({
			role: "assistant",
			content: aiResponse,
			timestamp: new Date(),
		});

		// Update context if provided
		if (context) {
			chat.context = { ...chat.context, ...context };
		}

		await chat.save();

		res.status(200).json({
			success: true,
			data: {
				message: aiResponse,
				sessionId: chat.sessionId,
				timestamp: new Date(),
			},
		});
	} catch (error) {
		console.error("Chatbot error:", error);
		res.status(500).json({
			success: false,
			message: "Failed to process message. Please try again.",
			error: error.message,
		});
	}
};

/**
 * Get chat history for a session
 */
export const getChatHistory = async (req, res) => {
	try {
		const { sessionId } = req.params;

		const chat = await Chat.findOne({ sessionId })
			.select("messages context createdAt updatedAt")
			.lean();

		if (!chat) {
			return res.status(200).json({
				success: true,
				data: {
					messages: [],
					context: {},
				},
			});
		}

		res.status(200).json({
			success: true,
			data: chat,
		});
	} catch (error) {
		console.error("Get chat history error:", error);
		res.status(500).json({
			success: false,
			message: "Failed to fetch chat history",
		});
	}
};

/**
 * Clear chat history
 */
export const clearChatHistory = async (req, res) => {
	try {
		const { sessionId } = req.params;

		await Chat.findOneAndUpdate(
			{ sessionId },
			{ 
				messages: [],
				isActive: false,
			}
		);

		res.status(200).json({
			success: true,
			message: "Chat history cleared successfully",
		});
	} catch (error) {
		console.error("Clear chat history error:", error);
		res.status(500).json({
			success: false,
			message: "Failed to clear chat history",
		});
	}
};

/**
 * Rate the chat interaction
 */
export const rateChat = async (req, res) => {
	try {
		const { sessionId } = req.params;
		const { rating, feedback } = req.body;

		if (!rating || rating < 1 || rating > 5) {
			return res.status(400).json({
				success: false,
				message: "Rating must be between 1 and 5",
			});
		}

		const chat = await Chat.findOneAndUpdate(
			{ sessionId },
			{
				"metadata.satisfaction": rating,
				"metadata.resolved": true,
			},
			{ new: true }
		);

		if (!chat) {
			return res.status(404).json({
				success: false,
				message: "Chat session not found",
			});
		}

		res.status(200).json({
			success: true,
			message: "Thank you for your feedback!",
		});
	} catch (error) {
		console.error("Rate chat error:", error);
		res.status(500).json({
			success: false,
			message: "Failed to submit rating",
		});
	}
};

/**
 * Build context information for AI
 */
async function buildContextInfo(chat, userId) {
	const contextParts = [];

	// Add product context
	if (chat.context?.productViewed?.length > 0) {
		const products = await Product.find({
			_id: { $in: chat.context.productViewed.slice(-3) }, // Last 3 products
		}).select("name category price stock");

		if (products.length > 0) {
			contextParts.push(
				`Customer recently viewed: ${products.map(p => `${p.name} (${p.category}, ₹${p.price}, ${p.stock > 0 ? 'In Stock' : 'Out of Stock'})`).join(", ")}`
			);
		}
	}

	// Add cart context
	if (chat.context?.cartItems?.length > 0) {
		const cartProducts = await Product.find({
			_id: { $in: chat.context.cartItems },
		}).select("name price");
		
		if (cartProducts.length > 0) {
			contextParts.push(
				`Items in cart: ${cartProducts.map(p => `${p.name} (₹${p.price})`).join(", ")}`
			);
		}
	}

	// Add order context
	if (userId) {
		const recentOrder = await Order.findOne({ user: userId })
			.sort({ createdAt: -1 })
			.populate("items.product", "name")
			.select("status totalAmount items createdAt orderDate");

		if (recentOrder) {
			const itemsList = recentOrder.items.map(item => item.product?.name).filter(Boolean).join(", ");
			contextParts.push(
				`Customer's last order: ${recentOrder.status} - ₹${recentOrder.totalAmount} - Items: ${itemsList} - Ordered: ${recentOrder.createdAt.toLocaleDateString()}`
			);
		}
	}

	// Get available product categories
	const categories = await Product.distinct("category", { isActive: true });
	contextParts.push(`Available categories: ${categories.join(", ")}`);

	return contextParts.join("\n");
}

/**
 * Get AI response from selected service
 */
async function getAIResponse(messages, contextInfo) {
	// Get the last user message
	const lastUserMessage = messages[messages.length - 1]?.content || "";
	
	// Try to extract product search intent and search database
	const productContext = await searchProductsForQuery(lastUserMessage);
	
	// Combine all context
	const fullContext = contextInfo + (productContext ? `\n\n${productContext}` : "");
	
	// Limit conversation history to last 10 messages for context
	const recentMessages = messages.slice(-10);

	if (AI_SERVICE === "openai" && OPENAI_API_KEY) {
		return await getOpenAIResponse(recentMessages, fullContext);
	} else if (AI_SERVICE === "gemini" && GEMINI_API_KEY) {
		return await getGeminiResponse(recentMessages, fullContext);
	} else {
		// Fallback to rule-based responses with product search
		return getRuleBasedResponse(lastUserMessage, productContext);
	}
}

/**
 * Smart product search based on user query
 */
async function searchProductsForQuery(query) {
	const lowerQuery = query.toLowerCase();
	
	// Extract search intent
	const searchTerms = [];
	const categories = ["electronics", "clothing", "books", "home", "sports", "beauty", "toys", "food"];
	
	// Check for category mentions
	const mentionedCategory = categories.find(cat => lowerQuery.includes(cat));
	
	// Check for specific product searches
	const searchKeywords = lowerQuery.match(/(?:show|find|search|looking for|need|want|buy|recommend|suggest)\s+(?:me\s+)?(?:some\s+)?(.+?)(?:\?|$|please|for)/i);
	
	let products = [];
	let searchType = "";
	
	// Category search
	if (mentionedCategory) {
		products = await Product.find({ 
			category: mentionedCategory,
			isActive: true 
		})
		.sort({ "ratings.average": -1, stock: -1 })
		.limit(5)
		.select("name price category stock ratings description");
		searchType = `category: ${mentionedCategory}`;
	}
	// Keyword search
	else if (searchKeywords || lowerQuery.includes("product") || lowerQuery.includes("item")) {
		const searchTerm = searchKeywords ? searchKeywords[1].trim() : "";
		
		products = await Product.find({
			$or: [
				{ name: { $regex: searchTerm, $options: "i" } },
				{ description: { $regex: searchTerm, $options: "i" } },
				{ category: { $regex: searchTerm, $options: "i" } }
			],
			isActive: true
		})
		.sort({ "ratings.average": -1, stock: -1 })
		.limit(5)
		.select("name price category stock ratings description");
		searchType = `search: ${searchTerm}`;
	}
	// General product request
	else if (lowerQuery.match(/products?|items?|what.*have|what.*sell/i)) {
		products = await Product.find({ isActive: true })
		.sort({ "ratings.average": -1, stock: -1 })
		.limit(5)
		.select("name price category stock ratings description");
		searchType = "top products";
	}
	
	if (products.length === 0) {
		return null;
	}
	
	// Format product information naturally
	const productInfo = products.map(p => {
		const rating = p.ratings?.average > 0 ? `⭐${p.ratings.average.toFixed(1)}` : "🆕 New arrival";
		const availability = p.stock > 0 ? `✅ ${p.stock} available` : "❌ Out of stock";
		const categoryFormatted = p.category.charAt(0).toUpperCase() + p.category.slice(1);
		
		return `📦 **${p.name}**\n   Price: ₹${p.price} | Category: ${categoryFormatted}\n   ${rating} | ${availability}`;
	}).join("\n\n");
	
	return `REAL-TIME PRODUCT SEARCH RESULTS (${searchType}):\n${productInfo}\n\nNote: These are actual products from our live inventory. Present them in a natural, conversational way.`;
}

/**
 * Get response from OpenAI
 */
async function getOpenAIResponse(messages, contextInfo) {
	try {
		const response = await axios.post(
			"https://api.openai.com/v1/chat/completions",
			{
				model: "gpt-3.5-turbo",
				messages: [
					{ role: "system", content: SYSTEM_PROMPT },
					{ role: "system", content: `Current Context:\n${contextInfo}` },
					...messages.map(m => ({ role: m.role, content: m.content })),
				],
				temperature: 0.8,
				max_tokens: 300,
				presence_penalty: 0.6,
				frequency_penalty: 0.3,
			},
			{
				headers: {
					"Authorization": `Bearer ${OPENAI_API_KEY}`,
					"Content-Type": "application/json",
				},
			}
		);

		return response.data.choices[0].message.content;
	} catch (error) {
		console.error("OpenAI API error:", error.response?.data || error.message);
		// Fallback to rule-based
		return getRuleBasedResponse(messages[messages.length - 1].content, null);
	}
}

/**
 * Get response from Google Gemini
 */
async function getGeminiResponse(messages, contextInfo) {
	try {
		const conversationHistory = messages
			.map(m => `${m.role === "user" ? "Customer" : "Alex"}(You): ${m.content}`)
			.join("\n");

		const prompt = `${SYSTEM_PROMPT}\n\nCurrent Context:\n${contextInfo}\n\nConversation:\n${conversationHistory}\n\nAlex (You):`;

		const response = await axios.post(
			`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`,
			{
				contents: [
					{
						parts: [
							{
								text: prompt,
							},
						],
					},
				],
				generationConfig: {
					temperature: 0.8,
					maxOutputTokens: 300,
				},
			},
			{
				headers: {
					"Content-Type": "application/json",
				},
			}
		);

		return response.data.candidates[0].content.parts[0].text;
	} catch (error) {
		console.error("Gemini API error:", error.response?.data || error.message);
		// Fallback to rule-based
		return getRuleBasedResponse(messages[messages.length - 1].content, null);
	}
}

/**
 * Rule-based fallback response (when no AI service configured)
 */
async function getRuleBasedResponse(message, productContext) {
	const lowerMessage = message.toLowerCase();

	// If we have product search results, use them
	if (productContext) {
		// Extract product information from context (now formatted with 📦)
		const productLines = productContext.split("\n\n").filter(line => line.includes("📦"));
		
		if (productLines.length > 0) {
			// Clean up the formatting for display
			const productList = productLines.join("\n\n");
			
			if (lowerMessage.includes("cheap") || lowerMessage.includes("budget") || lowerMessage.includes("affordable")) {
				return `I found some great affordable options for you:\n\n${productList}\n\nThese prices are quite competitive! Want details about any of them?`;
			}
			
			if (lowerMessage.includes("best") || lowerMessage.includes("top") || lowerMessage.includes("recommend")) {
				return `Here are our top picks based on customer ratings:\n\n${productList}\n\nThese are really popular! Need help choosing one?`;
			}
			
			if (lowerMessage.includes("available") || lowerMessage.includes("stock") || lowerMessage.includes("have")) {
				return `Yep, here's what we have available right now:\n\n${productList}\n\nI can check specific quantities if you need!`;
			}
			
			return `I found these products for you:\n\n${productList}\n\nInterested in any of these? Let me know!`;
		}
	}

	// Greeting
	if (lowerMessage.match(/^(hi|hello|hey|good morning|good afternoon|good evening|sup|yo)/)) {
		const greetings = [
			"Hey there! 👋 How can I help you today?",
			"Hi! Welcome to MSK MART. What are you looking for?",
			"Hello! Great to see you. How can I assist?",
			"Hey! What brings you here today? Looking for something specific?"
		];
		return greetings[Math.floor(Math.random() * greetings.length)];
	}

	// Product search (no results found)
	if (lowerMessage.match(/product|find|looking for|search|show me|need|want|buy/)) {
		// Try to search again
		const products = await Product.find({ isActive: true })
			.sort({ "ratings.average": -1, stock: -1 })
			.limit(5)
			.select("name price category stock ratings");
		
		if (products.length > 0) {
			const list = products.map(p => {
				const rating = p.ratings?.average > 0 ? `⭐${p.ratings.average.toFixed(1)}` : "🆕 New";
				const availability = p.stock > 0 ? `✅ ${p.stock} available` : "❌ Out of stock";
				const categoryFormatted = p.category.charAt(0).toUpperCase() + p.category.slice(1);
				
				return `📦 **${p.name}**\n   Price: ₹${p.price} | Category: ${categoryFormatted}\n   ${rating} | ${availability}`;
			}).join("\n\n");
			
			return `Let me show you what we have:\n\n${list}\n\nInterested in any of these? Or looking for something specific?`;
		}
		
		return "Hmm, I'm not finding exact matches right now. Could you be more specific? Try telling me the category like electronics, clothing, books, etc.";
	}

	// Categories
	if (lowerMessage.includes("categor")) {
		const categories = await Product.distinct("category", { isActive: true });
		return `We have these categories:\n${categories.map(c => `• ${c.charAt(0).toUpperCase() + c.slice(1)}`).join("\n")}\n\nWhich one interests you?`;
	}

	// Order tracking
	if (lowerMessage.match(/order|track|delivery|shipment|where.*order/)) {
		return "I can help you with that! If you're logged in, you can check your order status in your dashboard. Want me to guide you there? Or if you have a specific order number, share it with me.";
	}

	// Shipping
	if (lowerMessage.match(/ship|deliver|how long|when.*arrive|shipping/)) {
		return "Good news - we offer FREE shipping on all orders! 📦 Usually takes 3-7 business days. You'll get tracking info once it ships. Need anything else?";
	}

	// Returns
	if (lowerMessage.match(/return|refund|exchange|send back/)) {
		return "Our return policy is pretty straightforward - you have 30 days to return items if they're unused and in original packaging. Refunds take about 5-7 business days to process. Have something you want to return?";
	}

	// Payment
	if (lowerMessage.match(/pay|payment|credit card|debit|google pay|upi/)) {
		return "We accept Google Pay, PhonePe, Paytm, and all major credit/debit cards. Everything's secure and encrypted. An 8% tax gets added at checkout. Any questions about the payment process?";
	}

	// Price questions
	if (lowerMessage.match(/price|cost|how much|expensive|cheap/)) {
		return "I can help you with pricing! What product are you interested in? Or if you're on a budget, let me know your price range and I'll find something that fits.";
	}

	// Stock/availability
	if (lowerMessage.match(/stock|available|in store|do you have/)) {
		return "Let me check our inventory for you! What product are you asking about? Or I can show you what's currently in stock if you give me a category.";
	}

	// Thank you
	if (lowerMessage.match(/thank|thanks|appreciate/)) {
		return "You're welcome! Happy to help. Anything else you need? 😊";
	}

	// Bye
	if (lowerMessage.match(/bye|goodbye|see you|take care/)) {
		return "Take care! Feel free to come back anytime you need help. Happy shopping! 👋";
	}

	// Default response - more natural
	const defaults = [
		"I'm here to help! You can ask me about products, orders, shipping, or anything else. What do you need?",
		"Not sure I caught that. Are you looking for products, need help with an order, or have a general question?",
		"Let me help you out! Try asking about our products, checking order status, or any store policies.",
		"I'm here for you! What would you like to know? Products? Orders? Shipping info?"
	];
	
	return defaults[Math.floor(Math.random() * defaults.length)];
}

/**
 * Get chatbot analytics (Admin only)
 */
export const getChatAnalytics = async (req, res) => {
	try {
		const totalChats = await Chat.countDocuments();
		const activeChats = await Chat.countDocuments({ isActive: true });
		
		const averageSatisfaction = await Chat.aggregate([
			{ $match: { "metadata.satisfaction": { $exists: true } } },
			{ $group: { _id: null, avgRating: { $avg: "$metadata.satisfaction" } } },
		]);

		const resolvedChats = await Chat.countDocuments({ "metadata.resolved": true });
		
		const popularQueries = await Chat.aggregate([
			{ $unwind: "$messages" },
			{ $match: { "messages.role": "user" } },
			{ $limit: 100 },
			{ $sample: { size: 10 } },
			{ $project: { content: "$messages.content" } },
		]);

		res.status(200).json({
			success: true,
			data: {
				totalChats,
				activeChats,
				averageSatisfaction: averageSatisfaction[0]?.avgRating || 0,
				resolvedChats,
				resolutionRate: totalChats > 0 ? (resolvedChats / totalChats) * 100 : 0,
				popularQueries: popularQueries.map(q => q.content),
			},
		});
	} catch (error) {
		console.error("Chat analytics error:", error);
		res.status(500).json({
			success: false,
			message: "Failed to fetch analytics",
		});
	}
};
