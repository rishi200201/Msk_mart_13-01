import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";
import path from "path";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import { connectDB } from "./config/connectDatabase.js";
import { testEmailConnection } from "./utils/emailService.js";

import productRoutes from "./routes/product.route.js";
import authRoutes from "./routes/auth.route.js";
import orderRoutes from "./routes/order.route.js";
import whatsappRoutes from "./routes/whatsapp.route.js";
import dashboardRoutes from "./routes/dashboard.route.js";
import reviewRoutes from "./routes/review.route.js";
import chatbotRoutes from "./routes/chatbot.route.js";
import loyaltyRoutes from "./routes/loyalty.route.js";
import wishlistRoutes from "./routes/wishlist.route.js";
import notificationRoutes from "./routes/notification.route.js";

dotenv.config({ path: "./config/.env" });

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
	cors: {
		origin: process.env.CLIENT_URL || "http://localhost:5173",
		credentials: true,
		methods: ["GET", "POST"],
	},
});
const PORT = process.env.PORT || 5000;

const __dirname = path.resolve();

// Security middleware - Helmet
app.use(helmet({
	contentSecurityPolicy: process.env.NODE_ENV === "production" ? undefined : false,
	crossOriginEmbedderPolicy: false,
}));

// Rate limiting
const limiter = rateLimit({
	windowMs: 15 * 60 * 1000, // 15 minutes
	max: 100, // Limit each IP to 100 requests per windowMs
	message: "Too many requests from this IP, please try again later.",
	standardHeaders: true,
	legacyHeaders: false,
});

// Apply rate limiting to all API routes
app.use("/api", limiter);

// CORS configuration
const corsOptions = {
	origin: process.env.CLIENT_URL || "http://localhost:5173",
	credentials: true,
	optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
app.use(express.json({ limit: "10mb" })); // allows us to accept JSON data in the req.body
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser()); // allows us to parse cookies

// Serve uploaded files
app.use("/uploads", express.static(path.join(__dirname, "backend/uploads")));

// API Routes
app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/whatsapp", whatsappRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/chatbot", chatbotRoutes);
app.use("/api/loyalty", loyaltyRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/notifications", notificationRoutes);

// Health check endpoint
app.get("/api/health", (req, res) => {
	res.status(200).json({ 
		success: true, 
		message: "Server is running",
		timestamp: new Date().toISOString()
	});
});

// Serve static assets in production
if (process.env.NODE_ENV === "production") {
	app.use(express.static(path.join(__dirname, "/frontend/dist")));
	app.get("*", (req, res) => {
		res.sendFile(path.resolve(__dirname, "frontend", "dist", "index.html"));
	});
}

// Global error handler
app.use((err, req, res, next) => {
	console.error("Global error handler:", err);
	res.status(err.status || 500).json({
		success: false,
		message: err.message || "Internal server error",
		...(process.env.NODE_ENV === "development" && { stack: err.stack })
	});
});

// Socket.io connection handling
io.on("connection", (socket) => {
	console.log(`🔌 User connected: ${socket.id}`);

	// Join user to their personal room for targeted notifications
	socket.on("join-user-room", (userId) => {
		if (userId) {
			socket.join(`user-${userId}`);
			console.log(`👤 User ${userId} joined their room`);
		}
	});

	// Join admin room for admin notifications
	socket.on("join-admin-room", () => {
		socket.join("admin-room");
		console.log("👑 Admin joined admin room");
	});

	// Handle disconnect
	socket.on("disconnect", () => {
		console.log(`🔌 User disconnected: ${socket.id}`);
	});
});

// Make io available to other modules
app.set('io', io);

httpServer.listen(PORT, () => {
	connectDB();
	testEmailConnection(); // Test email configuration on startup
	console.log("Server started at http://localhost:" + PORT);
	console.log("Environment:", process.env.NODE_ENV);
	console.log("Client URL:", process.env.CLIENT_URL);
});
