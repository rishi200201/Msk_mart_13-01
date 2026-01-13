import {
	Box,
	Container,
	Grid,
	Image,
	VStack,
	HStack,
	Text,
	Button,
	Badge,
	Heading,
	Divider,
	Flex,
	useToast,
	Spinner,
	Select,
	Progress,
	Tabs,
	TabList,
	TabPanels,
	Tab,
	TabPanel,
	Icon,
} from "@chakra-ui/react";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
	FiShoppingCart,
	FiHeart,
	FiPackage,
	FiTruck,
	FiShield,
	FiStar,
} from "react-icons/fi";
import { api } from "../services/api";
import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";
import RatingStars from "../components/RatingStars";
import ReviewCard from "../components/ReviewCard";
import ReviewForm from "../components/ReviewForm";

const MotionBox = motion(Box);

const ProductDetailPage = () => {
	const { id } = useParams();
	const navigate = useNavigate();
	const toast = useToast();
	const { addToCart } = useCart();
	const { user } = useAuth();

	const [product, setProduct] = useState(null);
	const [reviews, setReviews] = useState([]);
	const [reviewStats, setReviewStats] = useState(null);
	const [loading, setLoading] = useState(true);
	const [loadingReviews, setLoadingReviews] = useState(false);
	const [quantity, setQuantity] = useState(1);
	const [canReview, setCanReview] = useState(false);
	const [userReview, setUserReview] = useState(null);
	const [showReviewForm, setShowReviewForm] = useState(false);
	const [reviewFilters, setReviewFilters] = useState({
		page: 1,
		limit: 10,
		sortBy: "createdAt",
		order: "desc",
		rating: "",
	});

	useEffect(() => {
		fetchProduct();
		fetchReviews();
		if (user) {
			checkReviewEligibility();
			fetchUserReview();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [id, user]);

	useEffect(() => {
		fetchReviews();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [reviewFilters]);

	const fetchProduct = async () => {
		try {
			setLoading(true);
			const response = await api.products.getById(id);
			if (response.data.success) {
				setProduct(response.data.data);
			}
		} catch (error) {
			console.error("Fetch product error:", error);
			toast({
				title: "Error",
				description: "Failed to load product details",
				status: "error",
				duration: 3000,
			});
			navigate("/products");
		} finally {
			setLoading(false);
		}
	};

	const fetchReviews = async () => {
		try {
			setLoadingReviews(true);
			const response = await api.reviews.getProductReviews(id, reviewFilters);
			if (response.data.success) {
				setReviews(response.data.data.reviews);
				setReviewStats(response.data.data.stats);
			}
		} catch (error) {
			console.error("Fetch reviews error:", error);
		} finally {
			setLoadingReviews(false);
		}
	};

	const checkReviewEligibility = async () => {
		try {
			const response = await api.reviews.canUserReview(id);
			if (response.data.success) {
				setCanReview(response.data.data.canReview);
			}
		} catch (error) {
			console.error("Check review eligibility error:", error);
		}
	};

	const fetchUserReview = async () => {
		try {
			const response = await api.reviews.getUserReviewForProduct(id);
			if (response.data.success) {
				setUserReview(response.data.data);
			}
		} catch (error) {
			// User hasn't reviewed yet
			setUserReview(null);
		}
	};

	const handleAddToCart = () => {
		if (!product) return;

		if (product.stock < quantity) {
			toast({
				title: "Insufficient Stock",
				description: `Only ${product.stock} items available`,
				status: "warning",
				duration: 3000,
			});
			return;
		}

		addToCart(product, quantity);
		toast({
			title: "Added to Cart",
			description: `${quantity} ${product.name} added to your cart`,
			status: "success",
			duration: 2000,
		});
	};

	const handleReviewSubmit = (newReview) => {
		setShowReviewForm(false);
		setUserReview(newReview);
		fetchReviews();
		fetchProduct(); // Update product rating
	};

	const handleReviewUpdate = (review) => {
		setUserReview(review);
		setShowReviewForm(true);
	};

	const handleReviewDelete = () => {
		setUserReview(null);
		fetchReviews();
		fetchProduct();
	};

	const getRatingDistribution = () => {
		if (!reviewStats?.ratingDistribution) return [];
		const dist = [0, 0, 0, 0, 0];
		reviewStats.ratingDistribution.forEach((item) => {
			dist[item._id - 1] = item.count;
		});
		return dist.reverse();
	};

	if (loading) {
		return (
			<Box minH="100vh" bg="gray.900" display="flex" alignItems="center" justifyContent="center">
				<VStack spacing={4}>
					<Spinner size="xl" color="purple.500" thickness="4px" />
					<Text color="white">Loading product...</Text>
				</VStack>
			</Box>
		);
	}

	if (!product) {
		return null;
	}

	const ratingDistribution = getRatingDistribution();

	return (
		<Box minH="100vh" bg="gray.900" py={10}>
			<Container maxW="1400px">
				{/* Product Details Section */}
				<Grid
					templateColumns={{ base: "1fr", lg: "1fr 1fr" }}
					gap={10}
					mb={10}
				>
					{/* Product Image */}
					<MotionBox
						initial={{ opacity: 0, x: -20 }}
						animate={{ opacity: 1, x: 0 }}
						transition={{ duration: 0.5 }}
					>
						<Box
							bg="gray.800"
							borderRadius="2xl"
							overflow="hidden"
							border="1px"
							borderColor="gray.700"
							p={8}
						>
							<Image
								src={product.image}
								alt={product.name}
								w="100%"
								h="500px"
								objectFit="contain"
								borderRadius="xl"
							/>
						</Box>
					</MotionBox>

					{/* Product Info */}
					<MotionBox
						initial={{ opacity: 0, x: 20 }}
						animate={{ opacity: 1, x: 0 }}
						transition={{ duration: 0.5 }}
					>
						<VStack align="stretch" spacing={6}>
							<Box>
								<Badge
									colorScheme="purple"
									fontSize="sm"
									px={3}
									py={1}
									borderRadius="md"
									textTransform="capitalize"
									mb={3}
								>
									{product.category}
								</Badge>
								<Heading
									fontSize={{ base: "3xl", md: "4xl" }}
									color="white"
									fontWeight="900"
									mb={3}
								>
									{product.name}
								</Heading>

								{/* Rating */}
								{product.ratings?.count > 0 && (
									<HStack spacing={3} mb={4}>
										<RatingStars
											rating={product.ratings.average}
											count={product.ratings.count}
											size="md"
										/>
									</HStack>
								)}

								<Text color="gray.300" fontSize="lg" lineHeight="1.7">
									{product.description}
								</Text>
							</Box>

							<Divider borderColor="gray.700" />

							{/* Price */}
							<Box>
								<Text color="gray.400" fontSize="sm" mb={1}>
									Price
								</Text>
								<Text
									fontSize="4xl"
									fontWeight="900"
									bgGradient="linear(135deg, green.400, emerald.500)"
									bgClip="text"
								>
									${product.price}
								</Text>
							</Box>

							{/* Stock */}
							<HStack spacing={2}>
								<Icon
									as={FiPackage}
									color={product.stock > 0 ? "green.400" : "red.400"}
								/>
								<Text
									color={product.stock > 0 ? "green.400" : "red.400"}
									fontWeight="600"
								>
									{product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
								</Text>
							</HStack>

							{/* Quantity Selector */}
							{product.stock > 0 && (
								<HStack spacing={4}>
									<Text color="gray.300" fontWeight="600">
										Quantity:
									</Text>
									<Select
										value={quantity}
										onChange={(e) => setQuantity(Number(e.target.value))}
										bg="gray.800"
										borderColor="gray.600"
										color="white"
										w="100px"
										_hover={{ borderColor: "purple.400" }}
									>
										{[...Array(Math.min(product.stock, 10))].map((_, i) => (
											<option key={i + 1} value={i + 1}>
												{i + 1}
											</option>
										))}
									</Select>
								</HStack>
							)}

							{/* Action Buttons */}
							<HStack spacing={4}>
								<Button
									leftIcon={<FiShoppingCart />}
									bgGradient="linear(135deg, blue.400, purple.500)"
									color="white"
									size="lg"
									flex={1}
									onClick={handleAddToCart}
									isDisabled={product.stock === 0}
									_hover={{
										bgGradient: "linear(135deg, blue.500, purple.600)",
										transform: "translateY(-2px)",
										boxShadow: "lg",
									}}
								>
									Add to Cart
								</Button>
								<Button
									leftIcon={<FiHeart />}
									variant="outline"
									colorScheme="purple"
									size="lg"
								>
									Wishlist
								</Button>
							</HStack>

							{/* Features */}
							<VStack align="stretch" spacing={3} pt={4}>
								<HStack spacing={3} color="gray.400">
									<Icon as={FiTruck} boxSize={5} />
									<Text fontSize="sm">Free shipping on orders over $50</Text>
								</HStack>
								<HStack spacing={3} color="gray.400">
									<Icon as={FiShield} boxSize={5} />
									<Text fontSize="sm">1 year warranty included</Text>
								</HStack>
							</VStack>
						</VStack>
					</MotionBox>
				</Grid>

				{/* Tabs Section */}
				<Box
					bg="gray.800"
					borderRadius="2xl"
					border="1px"
					borderColor="gray.700"
					p={6}
				>
					<Tabs colorScheme="purple" variant="enclosed">
						<TabList borderColor="gray.700">
							<Tab
								color="gray.400"
								_selected={{
									color: "white",
									bg: "gray.700",
									borderColor: "purple.500",
									borderBottom: "2px solid",
								}}
								fontWeight="600"
							>
								Reviews ({reviewStats?.totalReviews || 0})
							</Tab>
							<Tab
								color="gray.400"
								_selected={{
									color: "white",
									bg: "gray.700",
									borderColor: "purple.500",
									borderBottom: "2px solid",
								}}
								fontWeight="600"
							>
								Description
							</Tab>
						</TabList>

						<TabPanels>
							{/* Reviews Tab */}
							<TabPanel px={0}>
								<VStack align="stretch" spacing={8}>
									{/* Review Summary */}
									{reviewStats && reviewStats.totalReviews > 0 && (
										<Grid
											templateColumns={{ base: "1fr", md: "250px 1fr" }}
											gap={6}
											bg="gray.800"
											p={6}
											borderRadius="xl"
											border="1px"
											borderColor="gray.700"
										>
											{/* Average Rating */}
											<VStack justify="center" spacing={2}>
												<Text fontSize="4xl" fontWeight="900" color="white">
													{reviewStats.averageRating.toFixed(1)}
												</Text>
												<RatingStars
													rating={reviewStats.averageRating}
													size="md"
													showNumber={false}
												/>
												<Text color="gray.400" fontSize="xs">
													{reviewStats.totalReviews} {reviewStats.totalReviews === 1 ? 'review' : 'reviews'}
												</Text>
											</VStack>

											{/* Rating Distribution */}
											<VStack align="stretch" spacing={2} justify="center">
												{[5, 4, 3, 2, 1].map((star, index) => (
													<HStack key={star} spacing={2}>
														<HStack spacing={1} w="50px">
															<Text color="gray.300" fontSize="xs" fontWeight="600">
																{star}
															</Text>
															<Icon as={FiStar} color="yellow.400" boxSize={3} />
														</HStack>
														<Progress
															value={
																reviewStats.totalReviews > 0
																	? (ratingDistribution[index] / reviewStats.totalReviews) * 100
																	: 0
															}
															flex={1}
															colorScheme="purple"
															borderRadius="full"
															size="sm"
															bg="gray.700"
														/>
														<Text color="gray.400" fontSize="xs" w="40px" textAlign="right">
															{ratingDistribution[index]}
														</Text>
													</HStack>
												))}
											</VStack>
										</Grid>
									)}

									{/* Write Review Section */}
									{user && (
										<Box>
											{userReview ? (
												<Box
													bg="gray.800"
													p={4}
													borderRadius="lg"
													border="1px"
													borderColor="purple.500"
												>
													<HStack justify="space-between" mb={3}>
														<Text color="white" fontSize="md" fontWeight="700">
															Your Review
														</Text>
														<Button
															size="xs"
															colorScheme="blue"
															variant="ghost"
															onClick={() => setShowReviewForm(!showReviewForm)}
														>
															{showReviewForm ? "Cancel" : "Edit"}
														</Button>
													</HStack>
													{showReviewForm ? (
														<ReviewForm
															productId={id}
															existingReview={userReview}
															onSuccess={handleReviewSubmit}
															onCancel={() => setShowReviewForm(false)}
														/>
													) : (
														<ReviewCard
															review={userReview}
															onUpdate={handleReviewUpdate}
															onDelete={handleReviewDelete}
														/>
													)}
												</Box>
											) : canReview ? (
												<Box>
													<Button
														leftIcon={<FiStar />}
														colorScheme="purple"
														size="md"
														onClick={() => setShowReviewForm(!showReviewForm)}
														mb={4}
													>
														{showReviewForm ? "Cancel" : "Write a Review"}
													</Button>
													{showReviewForm && (
														<ReviewForm
															productId={id}
															onSuccess={handleReviewSubmit}
															onCancel={() => setShowReviewForm(false)}
														/>
													)}
												</Box>
											) : (
												<Box
													bg="gray.800"
													p={4}
													borderRadius="lg"
													border="1px"
													borderColor="gray.700"
												>
													<Text color="gray.400" fontSize="sm">
														💡 Purchase this product to leave a review
													</Text>
												</Box>
											)}
										</Box>
									)}

									{!user && (
										<Box
											bg="gray.800"
											p={4}
											borderRadius="lg"
											border="1px"
											borderColor="gray.700"
											textAlign="center"
										>
											<Text color="gray.400" fontSize="sm">
												🔐{" "}
												<Text
													as="span"
													color="purple.400"
													cursor="pointer"
													fontWeight="600"
													onClick={() => navigate("/login")}
													_hover={{ textDecoration: "underline" }}
												>
													Login
												</Text>{" "}
												to write a review
											</Text>
										</Box>
									)}

									<Divider borderColor="gray.700" />

									{/* Review Filters */}
									<HStack spacing={3} flexWrap="wrap">
										<Select
											value={reviewFilters.sortBy}
											onChange={(e) =>
												setReviewFilters({ ...reviewFilters, sortBy: e.target.value })
											}
											bg="gray.800"
											borderColor="gray.700"
											color="white"
											size="sm"
											w={{ base: "full", sm: "180px" }}
											fontSize="sm"
										>
											<option value="createdAt">Most Recent</option>
											<option value="helpful">Most Helpful</option>
											<option value="rating">Highest Rated</option>
										</Select>

										<Select
											value={reviewFilters.rating}
											onChange={(e) =>
												setReviewFilters({ ...reviewFilters, rating: e.target.value, page: 1 })
											}
											bg="gray.800"
											borderColor="gray.700"
											color="white"
											size="sm"
											w={{ base: "full", sm: "150px" }}
											fontSize="sm"
										>
											<option value="">All Ratings</option>
											<option value="5">⭐ 5 Stars</option>
											<option value="4">⭐ 4 Stars</option>
											<option value="3">⭐ 3 Stars</option>
											<option value="2">⭐ 2 Stars</option>
											<option value="1">⭐ 1 Star</option>
										</Select>
									</HStack>

									{/* Reviews List */}
									{loadingReviews ? (
										<Flex justify="center" py={8}>
											<VStack spacing={3}>
												<Spinner size="lg" color="purple.500" thickness="3px" />
												<Text color="gray.400" fontSize="sm">Loading reviews...</Text>
											</VStack>
										</Flex>
									) : (() => {
										const otherReviews = reviews.filter((review) => review._id !== userReview?._id);
										return otherReviews.length > 0 ? (
											<VStack align="stretch" spacing={3}>
												{otherReviews.map((review) => (
													<ReviewCard key={review._id} review={review} />
												))}
											</VStack>
										) : (
											<Box 
												textAlign="center" 
												py={10}
												bg="gray.800"
												borderRadius="lg"
												border="1px"
												borderColor="gray.700"
											>
												<Icon as={FiStar} boxSize={10} color="gray.600" mb={3} />
												<Text color="gray.400" fontSize="md" fontWeight="600" mb={1}>
													{userReview ? "No other reviews yet" : "No reviews yet"}
												</Text>
												<Text color="gray.500" fontSize="sm">
													{!userReview && "Be the first to share your thoughts!"}
												</Text>
											</Box>
										);
									})()}
								</VStack>
							</TabPanel>

							{/* Description Tab */}
							<TabPanel>
								<Text color="gray.300" fontSize="lg" lineHeight="1.8">
									{product.description}
								</Text>
							</TabPanel>
						</TabPanels>
					</Tabs>
				</Box>
			</Container>
		</Box>
	);
};

export default ProductDetailPage;
