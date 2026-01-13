import {
	Box,
	VStack,
	FormControl,
	FormLabel,
	Input,
	Textarea,
	Button,
	useToast,
	FormErrorMessage,
	Text,
	HStack,
} from "@chakra-ui/react";
import { useState } from "react";
import { motion } from "framer-motion";
import RatingStars from "./RatingStars";
import { api } from "../services/api";

const MotionBox = motion(Box);

const ReviewForm = ({ productId, existingReview, onSuccess, onCancel }) => {
	const [formData, setFormData] = useState({
		rating: existingReview?.rating || 0,
		title: existingReview?.title || "",
		comment: existingReview?.comment || "",
		images: existingReview?.images || [],
	});
	const [hoverRating, setHoverRating] = useState(null);
	const [errors, setErrors] = useState({});
	const [loading, setLoading] = useState(false);
	const toast = useToast();

	const validate = () => {
		const newErrors = {};

		if (formData.rating === 0) {
			newErrors.rating = "Please select a rating";
		}

		if (!formData.title.trim()) {
			newErrors.title = "Title is required";
		} else if (formData.title.trim().length < 5) {
			newErrors.title = "Title must be at least 5 characters";
		} else if (formData.title.trim().length > 100) {
			newErrors.title = "Title must not exceed 100 characters";
		}

		if (!formData.comment.trim()) {
			newErrors.comment = "Comment is required";
		} else if (formData.comment.trim().length < 10) {
			newErrors.comment = "Comment must be at least 10 characters";
		} else if (formData.comment.trim().length > 1000) {
			newErrors.comment = "Comment must not exceed 1000 characters";
		}

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	const handleSubmit = async (e) => {
		e.preventDefault();

		if (!validate()) {
			return;
		}

		setLoading(true);
		try {
			let response;
			if (existingReview) {
				// Update existing review
				response = await api.reviews.update(existingReview._id, formData);
			} else {
				// Create new review
				response = await api.reviews.create({
					productId,
					...formData,
				});
			}

			if (response.data.success) {
				toast({
					title: "Success",
					description: response.data.message,
					status: "success",
					duration: 3000,
				});
				if (onSuccess) onSuccess(response.data.data);
			}
		} catch (error) {
			console.error("Review submit error:", error);
			
			// Handle validation errors from backend
			if (error.response?.data?.errors) {
				const backendErrors = {};
				error.response.data.errors.forEach((err) => {
					backendErrors[err.field] = err.message;
				});
				setErrors(backendErrors);
			}

			toast({
				title: "Error",
				description: error.response?.data?.message || "Failed to submit review",
				status: "error",
				duration: 3000,
			});
		} finally {
			setLoading(false);
		}
	};

	const handleRatingChange = (rating) => {
		setFormData({ ...formData, rating });
		setErrors({ ...errors, rating: "" });
	};

	return (
		<MotionBox
			bg="gray.800"
			borderRadius="xl"
			border="1px"
			borderColor="gray.700"
			p={6}
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.3 }}
		>
			<form onSubmit={handleSubmit}>
				<VStack spacing={5} align="stretch">
					<Box>
						<Text color="white" fontSize="2xl" fontWeight="900" mb={2}>
							{existingReview ? "Edit Your Review" : "Write a Review"}
						</Text>
						<Text color="gray.400" fontSize="sm">
							Share your experience with this product
						</Text>
					</Box>

					{/* Rating */}
					<FormControl isInvalid={errors.rating}>
						<FormLabel color="gray.300" fontWeight="600">
							Rating *
						</FormLabel>
						<HStack spacing={4}>
							<RatingStars
								rating={formData.rating}
								size="lg"
								showNumber={false}
								interactive
								hoverRating={hoverRating}
								onRatingChange={handleRatingChange}
								onHoverChange={setHoverRating}
							/>
							<Text color="white" fontSize="lg" fontWeight="600">
								{hoverRating || formData.rating || 0} / 5
							</Text>
						</HStack>
						<FormErrorMessage>{errors.rating}</FormErrorMessage>
					</FormControl>

					{/* Title */}
					<FormControl isInvalid={errors.title}>
						<FormLabel color="gray.300" fontWeight="600">
							Title *
						</FormLabel>
						<Input
							placeholder="Sum up your review in one line"
							value={formData.title}
							onChange={(e) => {
								setFormData({ ...formData, title: e.target.value });
								setErrors({ ...errors, title: "" });
							}}
							bg="gray.900"
							border="1px"
							borderColor="gray.600"
							color="white"
							_placeholder={{ color: "gray.500" }}
							_hover={{ borderColor: "purple.400" }}
							_focus={{
								borderColor: "purple.500",
								boxShadow: "0 0 0 1px var(--chakra-colors-purple-500)",
							}}
						/>
						<FormErrorMessage>{errors.title}</FormErrorMessage>
					</FormControl>

					{/* Comment */}
					<FormControl isInvalid={errors.comment}>
						<FormLabel color="gray.300" fontWeight="600">
							Review *
						</FormLabel>
						<Textarea
							placeholder="Tell us more about your experience with this product..."
							value={formData.comment}
							onChange={(e) => {
								setFormData({ ...formData, comment: e.target.value });
								setErrors({ ...errors, comment: "" });
							}}
							bg="gray.900"
							border="1px"
							borderColor="gray.600"
							color="white"
							rows={6}
							resize="vertical"
							_placeholder={{ color: "gray.500" }}
							_hover={{ borderColor: "purple.400" }}
							_focus={{
								borderColor: "purple.500",
								boxShadow: "0 0 0 1px var(--chakra-colors-purple-500)",
							}}
						/>
						<Text color="gray.500" fontSize="xs" mt={1}>
							{formData.comment.length} / 1000 characters
						</Text>
						<FormErrorMessage>{errors.comment}</FormErrorMessage>
					</FormControl>

					{/* Action Buttons */}
					<HStack spacing={3} justify="flex-end">
						{onCancel && (
							<Button
								variant="ghost"
								colorScheme="gray"
								onClick={onCancel}
								isDisabled={loading}
							>
								Cancel
							</Button>
						)}
						<Button
							type="submit"
							bgGradient="linear(135deg, blue.400, purple.500)"
							color="white"
							isLoading={loading}
							loadingText={existingReview ? "Updating..." : "Submitting..."}
							_hover={{
								bgGradient: "linear(135deg, blue.500, purple.600)",
								transform: "translateY(-2px)",
								boxShadow: "lg",
							}}
							_active={{
								transform: "translateY(0)",
							}}
							px={8}
						>
							{existingReview ? "Update Review" : "Submit Review"}
						</Button>
					</HStack>
				</VStack>
			</form>
		</MotionBox>
	);
};

export default ReviewForm;
