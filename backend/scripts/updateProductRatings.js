import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import Review from "../models/review.model.js";
import Product from "../models/product.model.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from backend directory
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const updateAllProductRatings = async () => {
	try {
		// Connect to MongoDB
		const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/product-store";
		await mongoose.connect(mongoUri);
		console.log("✅ MongoDB Connected");
		console.log("📦 Database:", mongoose.connection.name);

		// Get all products
		const products = await Product.find({});
		console.log(`Found ${products.length} products`);

		// Update ratings for each product
		for (const product of products) {
			console.log(`\nUpdating ratings for: ${product.name}`);
			await Review.updateProductRating(product._id);
			
			// Fetch updated product to show new ratings
			const updatedProduct = await Product.findById(product._id);
			console.log(`  - Average: ${updatedProduct.ratings.average}`);
			console.log(`  - Count: ${updatedProduct.ratings.count}`);
		}

		console.log("\n✅ All product ratings updated successfully!");
		process.exit(0);
	} catch (error) {
		console.error("❌ Error updating product ratings:", error);
		process.exit(1);
	}
};

updateAllProductRatings();
