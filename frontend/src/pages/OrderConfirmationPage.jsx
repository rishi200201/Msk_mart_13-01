import {
	Box,
	Container,
	Heading,
	Text,
	VStack,
	HStack,
	Button,
	Card,
	CardBody,
	Divider,
	useToast,
	Flex,
	Image,
	Alert,
	AlertIcon,
	AlertTitle,
	AlertDescription,
	FormControl,
	Input,
	Icon,
	Code,
	Modal,
	ModalOverlay,
	ModalContent,
	ModalHeader,
	ModalBody,
	ModalCloseButton,
	useDisclosure,
	Badge,
} from "@chakra-ui/react";
import { motion } from "framer-motion";
import { FiCheck, FiUpload, FiImage, FiHome, FiPackage, FiMessageCircle, FiStar, FiGift } from "react-icons/fi";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { api } from "../services/api";
import ReviewForm from "../components/ReviewForm";

const MotionBox = motion(Box);

const OrderConfirmationPage = () => {
	const location = useLocation();
	const navigate = useNavigate();
	const toast = useToast();
	const orderData = location.state?.orderData;
	const { isOpen, onOpen, onClose } = useDisclosure();

	const [paymentReceipt, setPaymentReceipt] = useState(null);
	const [receiptPreview, setReceiptPreview] = useState(null);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [showReviewPrompt, setShowReviewPrompt] = useState(false);
	const [selectedProductForReview, setSelectedProductForReview] = useState(null);
	const [reviewedProducts, setReviewedProducts] = useState(new Set());
	const [pointsEarned, setPointsEarned] = useState(0);
	const [pointsClaimed, setPointsClaimed] = useState(false);
	const [isClaimingPoints, setIsClaimingPoints] = useState(false);

	const WHATSAPP_NUMBER = "919360681036"; // WhatsApp number without spaces or special characters
	
	// Calculate loyalty points: 10 points for every ₹500
	const calculatePoints = (amount) => {
		return Math.floor((amount / 500) * 10);
	};

	const bgColor = "gray.900";
	const cardBg = "gray.800";
	const borderColor = "gray.600";
	const textColor = "gray.300";
	const headingColor = "white";
	const noteBg = ("gray.50", "gray.700");

	useEffect(() => {
		if (!orderData) {
			toast({
				title: "No Order Data",
				description: "Redirecting to home page...",
				status: "warning",
				duration: 3000,
				isClosable: true,
			});
			navigate("/");
		}
	}, [orderData, navigate, toast]);

	const handleReceiptUpload = (event) => {
		const file = event.target.files[0];
		if (file) {
			// Validate file type
			const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
			if (!validTypes.includes(file.type)) {
				toast({
					title: "Invalid File Type",
					description: "Please upload an image file (JPG, PNG, or GIF)",
					status: "error",
					duration: 3000,
					isClosable: true,
				});
				return;
			}

			// Validate file size (max 5MB)
			if (file.size > 5 * 1024 * 1024) {
				toast({
					title: "File Too Large",
					description: "Please upload an image smaller than 5MB",
					status: "error",
					duration: 3000,
					isClosable: true,
				});
				return;
			}

			setPaymentReceipt(file);
			
			// Create preview
			const reader = new FileReader();
			reader.onloadend = () => {
				setReceiptPreview(reader.result);
			};
			reader.readAsDataURL(file);

			toast({
				title: "Receipt Uploaded",
				description: "Payment receipt has been attached successfully",
				status: "success",
				duration: 3000,
				isClosable: true,
			});
		}
	};

	const sendReceiptToWhatsApp = async () => {
		if (!paymentReceipt || !receiptPreview) return;

		try {
			// Create FormData to send to backend
			const formData = new FormData();
			formData.append('receipt', paymentReceipt);
			formData.append('orderId', orderData?.orderId || 'N/A');
			formData.append('customerName', orderData?.shippingAddress?.name || orderData?.address?.name || 'N/A');
			formData.append('totalPrice', orderData?.total?.toFixed(2) || '0');
			formData.append('itemCount', orderData?.items?.length || '0');
			formData.append('whatsappNumber', WHATSAPP_NUMBER);

			toast({
				title: "Sending to WhatsApp... 📤",
				description: "Please wait while we process your receipt",
				status: "info",
				duration: 3000,
				isClosable: true,
			});

			// Send to backend API
			const response = await api.whatsapp.sendReceipt(formData);

			if (response.data.success) {
				// Backend processed successfully, now open WhatsApp with the message
				const message = response.data.data.messageText;
				const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
				
				// Open WhatsApp in new tab
				window.open(whatsappUrl, '_blank');
				
				toast({
					title: "Receipt Sent! ✅",
					description: "Receipt has been sent to WhatsApp. Please check your WhatsApp.",
					status: "success",
					duration: 6000,
					isClosable: true,
				});
			}

		} catch (error) {
			console.error('Error sending to WhatsApp:', error);
			toast({
				title: "Error",
				description: error.response?.data?.message || "Failed to send receipt. Please try again.",
				status: "error",
				duration: 5000,
				isClosable: true,
			});
			throw error;
		}
	};

	const handleComplete = async () => {
		if (!paymentReceipt) {
			toast({
				title: "Receipt Required",
				description: "Please upload your payment receipt before completing the order",
				status: "warning",
				duration: 3000,
				isClosable: true,
			});
			return;
		}

		try {
			setIsSubmitting(true);
			
			// Send receipt to WhatsApp
			await sendReceiptToWhatsApp();
			
			// Show success message
			toast({
				title: "Receipt Sent! 📤",
				description: "Payment receipt has been sent to WhatsApp successfully!",
				status: "success",
				duration: 6000,
				isClosable: true,
			});

			// Show review prompt after a short delay
			setTimeout(() => {
				setShowReviewPrompt(true);
			}, 1500);
		} catch (error) {
			console.error("Error completing order:", error);
			toast({
				title: "Error",
				description: "Failed to send receipt. Please try again.",
				status: "error",
				duration: 5000,
				isClosable: true,
			});
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleClaimPoints = async () => {
		try {
			setIsClaimingPoints(true);
			
			// Use orderId instead of _id since confirmationData uses orderId field
			const response = await api.orders.claimPoints(orderData?.orderId);
			
			if (response.data.success) {
				const earnedPoints = response.data.data.pointsEarned;
				const newTotalPoints = response.data.data.newTotalPoints;
				
				setPointsEarned(earnedPoints);
				setPointsClaimed(true);
				
				// Dispatch custom event to update navbar points
				window.dispatchEvent(new CustomEvent('loyaltyPointsUpdated', { 
					detail: { points: newTotalPoints } 
				}));
				
				// Show success message with confetti effect
				toast({
					title: "🎉 Points Claimed Successfully!",
					description: `You earned ${earnedPoints} loyalty points! Total: ${newTotalPoints} points`,
					status: "success",
					duration: 8000,
					isClosable: true,
					position: "top",
				});
			}
		} catch (error) {
			console.error("Error claiming points:", error);
			
			if (error.response?.data?.alreadyClaimed) {
				toast({
					title: "Already Claimed",
					description: "You have already claimed points for this order.",
					status: "info",
					duration: 5000,
					isClosable: true,
				});
				setPointsClaimed(true);
			} else {
				toast({
					title: "Error",
					description: error.response?.data?.message || "Failed to claim points. Please try again.",
					status: "error",
					duration: 5000,
					isClosable: true,
				});
			}
		} finally {
			setIsClaimingPoints(false);
		}
	};

	const handleReviewProduct = (product) => {
		setSelectedProductForReview(product);
		onOpen();
	};

	const handleReviewSubmit = () => {
		setReviewedProducts(prev => new Set([...prev, selectedProductForReview._id]));
		onClose();
		setSelectedProductForReview(null);
		toast({
			title: "Review Submitted! ⭐",
			description: "Thank you for your feedback!",
			status: "success",
			duration: 3000,
		});
	};

	const handleSkipReviews = () => {
		navigate("/");
	};

	if (!orderData) {
		return null;
	}

	return (
		<Box minH="100vh" bg={bgColor} py={8}>
			<Container maxW="container.lg">
				<MotionBox
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.5 }}
				>
					{/* Header */}
					<VStack spacing={4} align="center" mb={6}>
						<Box
							p={5}
							borderRadius="full"
							bgGradient="linear(135deg, green.400, teal.400)"
							color="white"
							shadow="xl"
						>
							<FiCheck size={40} strokeWidth={3} />
						</Box>
						
						<VStack spacing={2}>
							<Heading
								fontSize="3xl"
								color={headingColor}
								fontWeight="900"
								textAlign="center"
								letterSpacing="tight"
							>
								Payment Successful! 🎉
							</Heading>
							<Text fontSize="md" color={textColor} textAlign="center" fontWeight="600">
								Order #{orderData?.orderId?.slice(-8).toUpperCase() || "N/A"}
							</Text>
						</VStack>
					</VStack>

					<VStack spacing={5} align="stretch">
						{/* Main Content Grid */}
						<Flex gap={5} direction={{ base: "column", lg: "row" }}>
							{/* Left Column - Order Summary */}
							<VStack spacing={5} flex="1">
								{/* Order Details Card */}
								<Card
									bg={cardBg}
									borderRadius="xl"
									border="2px"
									borderColor="green.400"
									shadow="lg"
									w="full"
								>
									<Box h="4px" bgGradient="linear(to-r, green.400, teal.400)" />
									<CardBody p={6}>
										<VStack spacing={4}>
											<Text fontSize="xs" color={textColor} fontWeight="700" letterSpacing="wide">
												TOTAL AMOUNT
											</Text>
											<Text fontSize="3xl" fontWeight="900" color="green.500" letterSpacing="tight">
												₹{orderData?.total?.toFixed(2)}
											</Text>
											<Divider />
											<Code fontSize="sm" colorScheme="purple" p={2} fontWeight="bold" borderRadius="md">
												#{orderData?.orderId?.slice(-12)}
											</Code>
										</VStack>
									</CardBody>
								</Card>

								{/* Loyalty Points Card */}
								<Card
									bg={cardBg}
									borderRadius="xl"
									border="2px"
									borderColor={pointsEarned > 0 ? "yellow.400" : "purple.400"}
									shadow="lg"
									w="full"
								>
									<Box h="4px" bgGradient={pointsEarned > 0 ? "linear(to-r, yellow.400, orange.400)" : "linear(to-r, purple.400, pink.400)"} />
									<CardBody p={6}>
										<VStack spacing={4}>
											<Text fontSize="xs" color={textColor} fontWeight="700" letterSpacing="wide">
												{pointsEarned > 0 ? "🎉 LOYALTY POINTS EARNED" : "💰 EARN LOYALTY POINTS"}
											</Text>
											
											{pointsEarned > 0 || pointsClaimed ? (
												<>
													<HStack spacing={2} align="center">
														<Text fontSize="4xl" fontWeight="900" color="yellow.400">
															{pointsEarned}
														</Text>
														<Text fontSize="lg" color={textColor} fontWeight="600">
															Points!
														</Text>
													</HStack>
													<Alert status="success" borderRadius="lg" p={3} bg="green.900" border="1px" borderColor="green.400">
														<AlertIcon />
														<Box>
															<AlertDescription fontSize="xs" fontWeight="600" color="green.200">
																Collect 100 points to spin the Lucky Draw wheel and win prizes!
															</AlertDescription>
														</Box>
													</Alert>
												</>
											) : (
												<>
													<HStack spacing={2} align="center">
														<Text fontSize="4xl" fontWeight="900" color="purple.400">
															{calculatePoints(orderData?.total || 0)}
														</Text>
														<Text fontSize="lg" color={textColor} fontWeight="600">
															Points Available
														</Text>
													</HStack>
													
													<Button
														w="full"
														size="lg"
														bgGradient="linear(to-r, purple.500, pink.500)"
														color="white"
														_hover={{
															bgGradient: "linear(to-r, purple.600, pink.600)",
															transform: "translateY(-2px)",
															shadow: "xl"
														}}
														_active={{
															bgGradient: "linear(to-r, purple.700, pink.700)"
														}}
														onClick={handleClaimPoints}
														isLoading={isClaimingPoints}
														loadingText="Claiming Points..."
														isDisabled={calculatePoints(orderData?.total || 0) === 0}
														leftIcon={<Icon as={FiGift} boxSize={5} />}
														fontWeight="800"
														fontSize="md"
														py={6}
														shadow="lg"
														borderRadius="xl"
													>
														Claim {calculatePoints(orderData?.total || 0)} Points Now!
													</Button>
													
													<Alert status="info" borderRadius="lg" p={3} bg="purple.900" border="1px" borderColor="purple.400">
														<AlertIcon />
														<Box>
															<AlertDescription fontSize="xs" fontWeight="600" color="purple.300">
																Click to instantly add points to your account
															</AlertDescription>
														</Box>
													</Alert>
													
													<Text fontSize="xs" color={textColor} fontWeight="600" textAlign="center">
														10 points = every ₹500 spent | 100 points = 1 Lucky Draw spin
													</Text>
												</>
											)}
										</VStack>
									</CardBody>
								</Card>

								{/* Order Items Card */}
								<Card 
									bg={cardBg} 
									borderRadius="xl" 
									border="1px" 
									borderColor={borderColor}
									shadow="lg"
									w="full"
								>
									<CardBody p={6}>
										<VStack spacing={4} align="stretch">
											<Flex align="center" gap={2}>
												<Icon as={FiPackage} color="purple.500" boxSize={5} />
												<Heading size="sm" color={headingColor} fontWeight="800">
													Items ({orderData?.items?.length})
												</Heading>
											</Flex>
											<VStack spacing={3} align="stretch" maxH="200px" overflowY="auto" pr={1}>
												{orderData?.items?.map((item) => (
													<Flex
														key={item._id}
														justify="space-between"
														align="center"
														p={3}
														bg={noteBg}
														borderRadius="md"
														border="1px"
														borderColor={borderColor}
													>
														<HStack spacing={3} flex="1">
															<Image
																src={item.image}
																alt={item.name}
																boxSize="50px"
																borderRadius="md"
																objectFit="cover"
															/>
															<VStack align="start" spacing={0} flex="1">
																<Text fontSize="sm" fontWeight="700" color={headingColor} noOfLines={1}>
																	{item.name}
																</Text>
																<Text fontSize="xs" color={textColor} fontWeight="600">
																	Qty: {item.quantity} × ₹{item.price.toFixed(2)}
																</Text>
															</VStack>
														</HStack>
														<Text fontSize="md" fontWeight="800" color="green.500">
															₹{(item.price * item.quantity).toFixed(2)}
														</Text>
													</Flex>
												))}
											</VStack>
										</VStack>
									</CardBody>
								</Card>

								{/* Shipping Address Card */}
								<Card 
									bg={cardBg} 
									borderRadius="xl" 
									border="1px" 
									borderColor={borderColor}
									shadow="lg"
									w="full"
								>
									<CardBody p={6}>
										<VStack spacing={3} align="start">
											<Flex align="center" gap={2}>
												<Text fontSize="xl">📍</Text>
												<Heading size="sm" color={headingColor} fontWeight="800">
													Shipping Address
												</Heading>
											</Flex>
											<VStack spacing={1} align="start" pl={1} fontSize="sm">
												<Text color={textColor} fontWeight="600">
													{orderData?.address?.street}
												</Text>
												<Text color={textColor} fontWeight="600">
													{orderData?.address?.city}, {orderData?.address?.state} {orderData?.address?.zipCode}
												</Text>
												<Divider my={1} />
												<HStack spacing={4}>
													<Text color={textColor} fontWeight="600">
														📧 {orderData?.email}
													</Text>
													<Text color={textColor} fontWeight="600">
														📱 {orderData?.phone}
													</Text>
												</HStack>
											</VStack>
										</VStack>
									</CardBody>
								</Card>
							</VStack>

							{/* Right Column - Receipt Upload */}
							<Card
								bg={cardBg}
								borderRadius="xl"
								border="2px"
								borderColor="purple.400"
								shadow="lg"
								flex="1"
								maxH="fit-content"
							>
								<Box h="4px" bgGradient="linear(to-r, purple.400, pink.400)" />
								<CardBody p={6}>
									<VStack spacing={4} align="stretch">
										<Flex align="center" gap={2}>
											<Icon as={FiUpload} color="purple.500" boxSize={5} />
											<Heading size="sm" color={headingColor} fontWeight="800">
												Upload Payment Receipt
											</Heading>
										</Flex>
										<Text fontSize="sm" color={textColor} fontWeight="600">
											Upload your UPI payment screenshot
										</Text>
										
										<FormControl>
											<Input
												type="file"
												accept="image/*"
												onChange={handleReceiptUpload}
												display="none"
												id="receipt-upload"
											/>
											<Button
												as="label"
												htmlFor="receipt-upload"
												w="full"
												colorScheme={paymentReceipt ? "green" : "purple"}
												variant={paymentReceipt ? "solid" : "outline"}
												leftIcon={paymentReceipt ? <FiCheck /> : <FiImage />}
												cursor="pointer"
												size="md"
												fontWeight="700"
												_hover={{
													transform: "translateY(-2px)",
													shadow: "lg"
												}}
												transition="all 0.2s"
											>
												{paymentReceipt ? "Receipt Uploaded ✓" : "Choose Image"}
											</Button>
										</FormControl>

										{receiptPreview && (
											<Box
												w="full"
												borderRadius="lg"
												overflow="hidden"
												border="3px"
												borderColor="green.400"
												shadow="lg"
											>
												<Image
													src={receiptPreview}
													alt="Payment Receipt"
													w="full"
													maxH="280px"
													objectFit="contain"
													bg="gray.50"
												/>
											</Box>
										)}

										{paymentReceipt && (
											<Alert status="success" borderRadius="lg" p={3}>
												<AlertIcon />
												<AlertDescription fontSize="sm" fontWeight="700">
													{paymentReceipt.name}
												</AlertDescription>
											</Alert>
										)}

										{!paymentReceipt && (
											<Alert status="info" borderRadius="lg" p={3}>
												<AlertIcon />
												<Box>
													<AlertTitle fontSize="sm" fontWeight="700">Required</AlertTitle>
													<AlertDescription fontSize="xs" fontWeight="600">
														Upload receipt to complete order
													</AlertDescription>
												</Box>
											</Alert>
										)}
									</VStack>
								</CardBody>
							</Card>
						</Flex>

						{/* Action Buttons */}
						<HStack spacing={4} pt={4}>
							<Link to="/" style={{ flex: 1 }}>
								<Button
									variant="outline"
									colorScheme="purple"
									leftIcon={<FiHome />}
									size="lg"
									w="full"
									fontWeight="700"
									h="56px"
									borderWidth="2px"
									_hover={{
										transform: "translateY(-2px)",
										shadow: "lg",
										borderColor: "purple.500",
										bg: "purple.50"
									}}
									transition="all 0.2s"
								>
									Back to Home
								</Button>
							</Link>
							{pointsEarned > 0 && (
								<Link to="/lucky-draw" style={{ flex: 1 }}>
									<Button
										variant="outline"
										leftIcon={<FiGift />}
										size="lg"
										w="full"
										fontWeight="700"
										h="56px"
										borderWidth="2px"
										borderColor="yellow.400"
										color="yellow.400"
										_hover={{
											transform: "translateY(-2px)",
											shadow: "lg",
											borderColor: "yellow.500",
											bg: "yellow.50",
											color: "yellow.600"
										}}
										transition="all 0.2s"
									>
										View My Points 🎁
									</Button>
								</Link>
							)}
							<Button
								colorScheme="green"
								leftIcon={<FiMessageCircle />}
								size="lg"
								flex={2}
								h="56px"
								onClick={handleComplete}
								isLoading={isSubmitting}
								loadingText="Sending..."
								fontWeight="800"
								bgGradient="linear(to-r, green.400, teal.400)"
								_hover={{
									transform: "translateY(-2px)",
									shadow: "lg",
									bgGradient: "linear(to-r, green.500, teal.500)"
								}}
								transition="all 0.2s"
							>
								Complete & Send to WhatsApp
							</Button>
						</HStack>
					</VStack>

					{/* Review Prompt Section - Shows after payment confirmation */}
					{showReviewPrompt && (
						<MotionBox
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.5 }}
							mt={8}
						>
							<Card
								bg={cardBg}
								borderRadius="xl"
								border="2px"
								borderColor="yellow.400"
								shadow="2xl"
							>
								<Box h="4px" bgGradient="linear(to-r, yellow.400, orange.400)" />
								<CardBody p={8}>
									<VStack spacing={6} align="stretch">
										{/* Header */}
										<VStack spacing={3}>
											<Box
												p={4}
												borderRadius="full"
												bgGradient="linear(135deg, yellow.400, orange.400)"
												color="white"
												shadow="lg"
											>
												<FiStar size={32} />
											</Box>
											<Heading size="lg" color={headingColor} textAlign="center">
												Rate Your Purchase! ⭐
											</Heading>
											<Text fontSize="md" color={textColor} textAlign="center">
												Help others by sharing your experience with these products
											</Text>
										</VStack>

										<Divider />

										{/* Products to Review */}
										<VStack spacing={4} align="stretch">
											{orderData?.items?.map((item) => (
												<Flex
													key={item._id}
													justify="space-between"
													align="center"
													p={4}
													bg={noteBg}
													borderRadius="lg"
													border="1px"
													borderColor={borderColor}
													_hover={{ borderColor: "yellow.400", transform: "translateX(4px)" }}
													transition="all 0.2s"
												>
													<HStack spacing={4} flex={1}>
														<Image
															src={item.image}
															alt={item.name}
															boxSize="60px"
															borderRadius="lg"
															objectFit="cover"
														/>
														<VStack align="start" spacing={1} flex={1}>
															<Text fontSize="md" fontWeight="700" color={headingColor}>
																{item.name}
															</Text>
															<Text fontSize="sm" color={textColor}>
																₹{item.price.toFixed(2)}
															</Text>
														</VStack>
													</HStack>
													{reviewedProducts.has(item._id) ? (
														<Badge
															colorScheme="green"
															fontSize="sm"
															px={4}
															py={2}
															borderRadius="lg"
														>
															<HStack spacing={1}>
																<FiCheck />
																<Text>Reviewed</Text>
															</HStack>
														</Badge>
													) : (
														<Button
															leftIcon={<FiStar />}
															colorScheme="yellow"
															size="md"
															onClick={() => handleReviewProduct(item)}
															fontWeight="700"
															_hover={{
																transform: "translateY(-2px)",
																shadow: "lg"
															}}
														>
															Rate Now
														</Button>
													)}
												</Flex>
											))}
										</VStack>

										{/* Action Buttons */}
										<HStack spacing={4} pt={4}>
											<Button
												variant="ghost"
												colorScheme="gray"
												size="lg"
												flex={1}
												onClick={handleSkipReviews}
												fontWeight="600"
											>
												Skip for Now
											</Button>
											<Button
												colorScheme="green"
												size="lg"
												flex={1}
												onClick={handleSkipReviews}
												fontWeight="700"
												leftIcon={<FiHome />}
												isDisabled={orderData?.items?.length !== reviewedProducts.size}
											>
												{reviewedProducts.size === orderData?.items?.length
													? "All Done! Go Home"
													: `${reviewedProducts.size}/${orderData?.items?.length} Reviewed`}
											</Button>
										</HStack>
									</VStack>
								</CardBody>
							</Card>
						</MotionBox>
					)}

					{/* Review Modal */}
					<Modal isOpen={isOpen} onClose={onClose} size="xl" isCentered>
						<ModalOverlay bg="blackAlpha.800" backdropFilter="blur(10px)" />
						<ModalContent bg="gray.800" borderRadius="2xl" mx={4}>
							<ModalHeader
								bgGradient="linear(135deg, yellow.400, orange.400)"
								color="white"
								borderRadius="2xl 2xl 0 0"
							>
								<HStack spacing={3}>
									<Icon as={FiStar} boxSize={6} />
									<Text>Rate: {selectedProductForReview?.name}</Text>
								</HStack>
							</ModalHeader>
							<ModalCloseButton color="white" />
							<ModalBody py={6}>
								{selectedProductForReview && (
									<ReviewForm
										productId={selectedProductForReview._id}
										onSuccess={handleReviewSubmit}
										onCancel={onClose}
									/>
								)}
							</ModalBody>
						</ModalContent>
					</Modal>
				</MotionBox>
			</Container>
		</Box>
	);
};

export default OrderConfirmationPage;
