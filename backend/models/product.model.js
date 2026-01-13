import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			required: [true, "Product name is required"],
			trim: true,
		},
		description: {
			type: String,
			required: [true, "Product description is required"],
			trim: true,
		},
		price: {
			type: Number,
			required: [true, "Product price is required"],
			min: [0, "Price cannot be negative"],
		},
		image: {
			type: String,
			required: [true, "Product image is required"],
		},
		category: {
			type: String,
			required: [true, "Product category is required"],
			enum: ["electronics", "clothing", "books", "home", "sports", "beauty", "toys", "food", "other"],
			default: "other",
		},
		stock: {
			type: Number,
			required: true,
			min: [0, "Stock cannot be negative"],
			default: 0,
		},
		isActive: {
			type: Boolean,
			default: true,
		},
		ratings: {
			average: {
				type: Number,
				default: 0,
				min: 0,
				max: 5,
			},
			count: {
				type: Number,
				default: 0,
			},
		},
	},
	{
		timestamps: true, // createdAt, updatedAt
	}
);

const Product = mongoose.model("Product", productSchema);

export default Product;
