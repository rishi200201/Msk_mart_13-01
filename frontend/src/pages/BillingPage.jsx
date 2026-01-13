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
	CardHeader,
	Divider,
	
	useToast,
	Flex,
	Image,
	Alert,
	AlertIcon,
	AlertTitle,
	AlertDescription,
	Input,
	FormControl,
	FormLabel,
	Textarea,
	Grid,
	GridItem,
	Spinner,
	Icon,
	Modal,
	ModalOverlay,
	ModalContent,
	ModalHeader,
	ModalBody,
	ModalFooter,
	ModalCloseButton,
	Code,
} from "@chakra-ui/react";
import { motion } from "framer-motion";
import { FiCreditCard, FiShield, FiCheck, FiArrowLeft, FiMapPin, FiMail, FiCopy } from "react-icons/fi";
import { SiGooglepay, SiPhonepe, SiPaytm } from "react-icons/si";
import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { api } from "../services/api";
import PrizeSelector from "../components/PrizeSelector";

const MotionBox = motion(Box);
const MotionCard = motion(Card);

const BillingPage = () => {
	const { cartItems, cartTotal, cartCount, clearCart } = useCart();
	const { user, isAuthenticated } = useAuth();
	const navigate = useNavigate();
	const location = useLocation();
	const toast = useToast();
	const [isProcessing, setIsProcessing] = useState(false);
	const [showUpiModal, setShowUpiModal] = useState(false);
	
	// Get delivery info from navigation state
	const deliveryInfo = location.state?.deliveryInfo || {
		deliveryType: "self",
		pickupTimeSlot: null,
		deliveryDistance: 0,
		deliveryCharge: 0,
	};
	
	// Form states
	const [billingInfo, setBillingInfo] = useState({
		email: user?.email || "",
		phone: user?.phone || "",
		fullName: user?.name || "",
		address: {
			street: user?.address?.street || "",
			city: user?.address?.city || "",
			state: user?.address?.state || "",
			zipCode: user?.address?.zipCode || "",
			country: user?.address?.country || "India",
		},
		notes: "",
	});

	const [formErrors, setFormErrors] = useState({});
	
	// Prize/discount states
	const [selectedPrize, setSelectedPrize] = useState(null);
	const [prizeDiscount, setPrizeDiscount] = useState(0);

	const bgColor = "gray.900";
	const cardBg = "gray.800";
	const borderColor = "gray.600";
	const textColor = "gray.300";
	const headingColor = "white";
	const buttonHoverBg = "gray.700";
	const modalAmountBg = "purple.900";
	const modalUpiIdBg = "gray.700";

	// UPI ID for Google Pay
	const UPI_ID = "rishi20020107-1@okhdfcbank";

	const taxAmount = cartTotal * 0.08;
	const shippingAmount = deliveryInfo.deliveryCharge; // Use delivery charge
	const subtotalAfterDiscount = Math.max(0, cartTotal - prizeDiscount);
	const totalAmount = subtotalAfterDiscount + taxAmount + shippingAmount;

	useEffect(() => {
		if (!isAuthenticated) {
			toast({
				title: "Authentication Required",
				description: "Please login to continue with checkout",
				status: "warning",
				duration: 3000,
				isClosable: true,
			});
			navigate("/login");
			return;
		}

		if (cartItems.length === 0) {
			toast({
				title: "Cart is Empty",
				description: "Please add items to your cart before checkout",
				status: "info",
				duration: 3000,
				isClosable: true,
			});
			navigate("/cart");
			return;
		}
		
		// Check if delivery info is missing
		if (!location.state?.deliveryInfo) {
			toast({
				title: "Delivery Info Missing",
				description: "Please select delivery options from cart page",
				status: "warning",
				duration: 3000,
				isClosable: true,
			});
			navigate("/cart");
			return;
		}

		// Load user data if available
		if (user) {
			setBillingInfo(prev => ({
				...prev,
				email: user.email || prev.email,
				phone: user.phone || prev.phone,
				fullName: user.name || prev.fullName,
			}));
		}
	}, [isAuthenticated, navigate, cartItems.length, user, toast, location.state]);



	const handleInputChange = (field, value) => {
		if (field.includes('.')) {
			const [parent, child] = field.split('.');
			setBillingInfo(prev => ({
				...prev,
				[parent]: {
					...prev[parent],
					[child]: value
				}
			}));
		} else {
			setBillingInfo(prev => ({
				...prev,
				[field]: value
			}));
		}
		// Clear error for this field
		if (formErrors[field]) {
			setFormErrors(prev => ({ ...prev, [field]: undefined }));
		}
	};

	const validateForm = () => {
		const errors = {};

		// Validate email
		if (!billingInfo.email) {
			errors.email = "Email is required";
		} else if (!/\S+@\S+\.\S+/.test(billingInfo.email)) {
			errors.email = "Email is invalid";
		}

		// Validate phone
		if (!billingInfo.phone) {
			errors.phone = "Phone number is required";
		} else if (!/^[\d\s\-+()]+$/.test(billingInfo.phone)) {
			errors.phone = "Phone number is invalid";
		}

		// Validate full name
		if (!billingInfo.fullName || billingInfo.fullName.trim().length < 2) {
			errors.fullName = "Full name is required";
		}

		// Validate address
		if (!billingInfo.address.street || billingInfo.address.street.trim().length < 5) {
			errors['address.street'] = "Street address is required";
		}
		if (!billingInfo.address.city || billingInfo.address.city.trim().length < 2) {
			errors['address.city'] = "City is required";
		}
		if (!billingInfo.address.state || billingInfo.address.state.trim().length < 2) {
			errors['address.state'] = "State is required";
		}
		if (!billingInfo.address.zipCode || billingInfo.address.zipCode.trim().length < 3) {
			errors['address.zipCode'] = "ZIP code is required";
		}
		if (!billingInfo.address.country || billingInfo.address.country.trim().length < 2) {
			errors['address.country'] = "Country is required";
		}

		setFormErrors(errors);
		return Object.keys(errors).length === 0;
	};

	const handleUpiPayment = async () => {
		// Validate form
		if (!validateForm()) {
			toast({
				title: "Validation Error",
				description: "Please fill in all required fields correctly",
				status: "error",
				duration: 4000,
				isClosable: true,
			});
			return;
		}

		// Show UPI modal
		setShowUpiModal(true);
	};

	const handlePaymentConfirmation = async () => {
		setIsProcessing(true);

		try {
			// Create order data with PENDING status
			const orderData = {
				items: cartItems.map(item => ({
					product: item._id,
					quantity: item.quantity,
					price: item.price,
				})),
				shippingAddress: billingInfo.address,
				contactInfo: {
					email: billingInfo.email,
					phone: billingInfo.phone,
				},
				orderNotes: billingInfo.notes,
				deliveryType: deliveryInfo.deliveryType,
				pickupTimeSlot: deliveryInfo.pickupTimeSlot,
				deliveryDistance: deliveryInfo.deliveryDistance,
				deliveryCharge: deliveryInfo.deliveryCharge,
				paymentMethod: 'google_pay',
				paymentData: {
					upiId: UPI_ID,
					amount: totalAmount.toFixed(2),
					timestamp: new Date().toISOString(),
					transactionId: `TXN${Date.now()}`,
				},
				paymentStatus: 'pending', // Keep as pending until receipt uploaded
				status: 'pending',
			};

			// Send order to backend
			const response = await api.orders.create(orderData);
			
			if (response.data.success) {
				const order = response.data.data;
				
				// If a prize was used, redeem it
				if (selectedPrize && selectedPrize._id) {
					try {
						await api.loyalty.redeemPrize(selectedPrize._id);
						toast({
							title: "Prize Redeemed! 🎁",
							description: `Your ${selectedPrize.prizeWon.name} has been applied`,
							status: "success",
							duration: 3000,
							isClosable: true,
						});
					} catch (prizeError) {
						console.error("Failed to redeem prize:", prizeError);
						// Don't fail the order if prize redemption fails
					}
				}
				
				// Prepare order data for confirmation page
				const confirmationData = {
					orderId: order._id,
					items: cartItems,
					total: totalAmount,
					prizeDiscount: prizeDiscount,
					address: billingInfo.address,
					email: billingInfo.email,
					phone: billingInfo.phone,
					deliveryInfo: deliveryInfo,
				};

				// Clear cart
				clearCart();

				// Navigate to order confirmation page with data
				navigate('/order-confirmation', { state: { orderData: confirmationData } });

			} else {
				throw new Error(response.data.message || 'Failed to create order');
			}

		} catch (error) {
			console.error('Order creation failed:', error);
			
			const errorMessage = error.response?.data?.message || error.message || "Failed to create order. Please try again.";
			
			toast({
				title: "Order Failed",
				description: errorMessage,
				status: "error",
				duration: 5000,
				isClosable: true,
			});
		} finally {
			setIsProcessing(false);
		}
	};

	const copyToClipboard = (text) => {
		navigator.clipboard.writeText(text);
		toast({
			title: "Copied!",
			description: "UPI ID copied to clipboard",
			status: "success",
			duration: 2000,
			isClosable: true,
		});
	};

	if (!isAuthenticated) {
		return null;
	}

	return (
		<Box minH="100vh" bg={bgColor} py={8}>
			<Container maxW="container.xl">
				<MotionBox
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.6 }}
				>
					{/* Header */}
					<VStack spacing={6} align="start" mb={8}>
						<Flex align="center" gap={3}>
							<Link to="/cart">
								<Button
									leftIcon={<FiArrowLeft />}
									variant="ghost"
									color={textColor}
									_hover={{ bg: buttonHoverBg }}
								>
									Back to Cart
								</Button>
							</Link>
						</Flex>
						
						<Flex align="center" gap={3}>
							<FiCreditCard size={32} color="purple.500" />
							<Heading
								fontSize={{ base: "2xl", md: "3xl" }}
								color={headingColor}
								fontWeight="800"
							>
								Checkout
							</Heading>
						</Flex>
						
						<Text fontSize="lg" color={textColor}>
							Review your order and complete your purchase
						</Text>
					</VStack>

					<Grid templateColumns={{ base: "1fr", lg: "1fr 400px" }} gap={8}>
						{/* Billing Information */}
						<GridItem>
							<VStack spacing={6} align="stretch">
								{/* Contact Information */}
								<MotionCard
									bg={cardBg}
									borderRadius="xl"
									border="1px"
									borderColor={borderColor}
									initial={{ opacity: 0, x: -20 }}
									animate={{ opacity: 1, x: 0 }}
									transition={{ duration: 0.5 }}
								>
									<CardHeader>
										<Flex align="center" gap={3}>
											<Icon as={FiMail} color="purple.500" />
											<Heading size="md" color={headingColor}>
												Contact Information
											</Heading>
										</Flex>
									</CardHeader>
									<CardBody pt={0}>
										<VStack spacing={4}>
											<FormControl isInvalid={formErrors.fullName}>
												<FormLabel color={textColor}>Full Name *</FormLabel>
												<Input
													value={billingInfo.fullName}
													onChange={(e) => handleInputChange('fullName', e.target.value)}
													placeholder="John Doe"
													borderRadius="lg"
													focusBorderColor="purple.400"
												/>
												{formErrors.fullName && (
													<Text fontSize="xs" color="red.500" mt={1}>
														{formErrors.fullName}
													</Text>
												)}
											</FormControl>
											<Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={4} w="full">
												<FormControl isInvalid={formErrors.email}>
													<FormLabel color={textColor}>Email *</FormLabel>
													<Input
														type="email"
														value={billingInfo.email}
														onChange={(e) => handleInputChange('email', e.target.value)}
														placeholder="john@example.com"
														borderRadius="lg"
														focusBorderColor="purple.400"
													/>
													{formErrors.email && (
														<Text fontSize="xs" color="red.500" mt={1}>
															{formErrors.email}
														</Text>
													)}
												</FormControl>
												<FormControl isInvalid={formErrors.phone}>
													<FormLabel color={textColor}>Phone *</FormLabel>
													<Input
														value={billingInfo.phone}
														onChange={(e) => handleInputChange('phone', e.target.value)}
														placeholder="+91 98765 43210"
														borderRadius="lg"
														focusBorderColor="purple.400"
													/>
													{formErrors.phone && (
														<Text fontSize="xs" color="red.500" mt={1}>
															{formErrors.phone}
														</Text>
													)}
												</FormControl>
											</Grid>
										</VStack>
									</CardBody>
								</MotionCard>

								{/* Shipping Address */}
								<MotionCard
									bg={cardBg}
									borderRadius="xl"
									border="1px"
									borderColor={borderColor}
									initial={{ opacity: 0, x: -20 }}
									animate={{ opacity: 1, x: 0 }}
									transition={{ duration: 0.5, delay: 0.1 }}
								>
									<CardHeader>
										<Flex align="center" gap={3}>
											<Icon as={FiMapPin} color="purple.500" />
											<Heading size="md" color={headingColor}>
												Shipping Address
											</Heading>
										</Flex>
									</CardHeader>
									<CardBody pt={0}>
										<VStack spacing={4}>
											<FormControl isInvalid={formErrors['address.street']}>
												<FormLabel color={textColor}>Street Address *</FormLabel>
												<Input
													value={billingInfo.address.street}
													onChange={(e) => handleInputChange('address.street', e.target.value)}
													placeholder="123 Main Street"
													borderRadius="lg"
													focusBorderColor="purple.400"
												/>
												{formErrors['address.street'] && (
													<Text fontSize="xs" color="red.500" mt={1}>
														{formErrors['address.street']}
													</Text>
												)}
											</FormControl>
											<Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={4} w="full">
												<FormControl isInvalid={formErrors['address.city']}>
													<FormLabel color={textColor}>City *</FormLabel>
													<Input
														value={billingInfo.address.city}
														onChange={(e) => handleInputChange('address.city', e.target.value)}
														placeholder="Mumbai"
														borderRadius="lg"
														focusBorderColor="purple.400"
													/>
													{formErrors['address.city'] && (
														<Text fontSize="xs" color="red.500" mt={1}>
															{formErrors['address.city']}
														</Text>
													)}
												</FormControl>
												<FormControl isInvalid={formErrors['address.state']}>
													<FormLabel color={textColor}>State *</FormLabel>
													<Input
														value={billingInfo.address.state}
														onChange={(e) => handleInputChange('address.state', e.target.value)}
														placeholder="Maharashtra"
														borderRadius="lg"
														focusBorderColor="purple.400"
													/>
													{formErrors['address.state'] && (
														<Text fontSize="xs" color="red.500" mt={1}>
															{formErrors['address.state']}
														</Text>
													)}
												</FormControl>
											</Grid>
											<Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={4} w="full">
												<FormControl isInvalid={formErrors['address.zipCode']}>
													<FormLabel color={textColor}>ZIP Code *</FormLabel>
													<Input
														value={billingInfo.address.zipCode}
														onChange={(e) => handleInputChange('address.zipCode', e.target.value)}
														placeholder="400001"
														borderRadius="lg"
														focusBorderColor="purple.400"
													/>
													{formErrors['address.zipCode'] && (
														<Text fontSize="xs" color="red.500" mt={1}>
															{formErrors['address.zipCode']}
														</Text>
													)}
												</FormControl>
												<FormControl isInvalid={formErrors['address.country']}>
													<FormLabel color={textColor}>Country *</FormLabel>
													<Input
														value={billingInfo.address.country}
														onChange={(e) => handleInputChange('address.country', e.target.value)}
														placeholder="India"
														borderRadius="lg"
														focusBorderColor="purple.400"
													/>
													{formErrors['address.country'] && (
														<Text fontSize="xs" color="red.500" mt={1}>
															{formErrors['address.country']}
														</Text>
													)}
												</FormControl>
											</Grid>
										</VStack>
									</CardBody>
								</MotionCard>

								{/* Order Notes */}
								<MotionCard
									bg={cardBg}
									borderRadius="xl"
									border="1px"
									borderColor={borderColor}
									initial={{ opacity: 0, x: -20 }}
									animate={{ opacity: 1, x: 0 }}
									transition={{ duration: 0.5, delay: 0.2 }}
								>
									<CardHeader>
										<Heading size="md" color={headingColor}>
											Order Notes (Optional)
										</Heading>
									</CardHeader>
									<CardBody pt={0}>
										<FormControl>
											<Textarea
												value={billingInfo.notes}
												onChange={(e) => handleInputChange('notes', e.target.value)}
												placeholder="Any special instructions for your order..."
												borderRadius="lg"
												focusBorderColor="purple.400"
												rows={3}
											/>
										</FormControl>
									</CardBody>
								</MotionCard>
							</VStack>
						</GridItem>

						{/* Order Summary & Payment */}
						<GridItem>
							<VStack spacing={6} align="stretch">
								{/* Order Summary */}
								<MotionCard
									bg={cardBg}
									borderRadius="xl"
									border="1px"
									borderColor={borderColor}
									position="sticky"
									top="4"
									initial={{ opacity: 0, x: 20 }}
									animate={{ opacity: 1, x: 0 }}
									transition={{ duration: 0.6 }}
								>
									<CardHeader>
										<Heading size="md" color={headingColor}>
											Order Summary
										</Heading>
									</CardHeader>
									<CardBody pt={0}>
										<VStack spacing={4} align="stretch">
											{/* Order Items */}
											<VStack spacing={3} align="stretch" maxH="200px" overflowY="auto">
												{cartItems.map((item) => (
													<Flex key={item._id} justify="space-between" align="center">
														<HStack spacing={3} flex="1">
															<Image
																src={item.image}
																alt={item.name}
																boxSize="40px"
																borderRadius="md"
																objectFit="cover"
															/>
															<VStack align="start" spacing={0} flex="1">
																<Text fontSize="sm" fontWeight="600" color={headingColor} noOfLines={1}>
																	{item.name}
																</Text>
																<Text fontSize="xs" color={textColor}>
																	Qty: {item.quantity}
																</Text>
															</VStack>
														</HStack>
														<Text fontSize="sm" fontWeight="600">
															${(item.price * item.quantity).toFixed(2)}
														</Text>
													</Flex>
												))}
											</VStack>

											<Divider />

											{/* Prize Selector */}
											<PrizeSelector
												subtotal={cartTotal}
												onPrizeSelect={(prize, discount) => {
													setSelectedPrize(prize);
													setPrizeDiscount(discount);
												}}
												currentPrizeId={selectedPrize?._id}
											/>

											<Divider />

											{/* Price Breakdown */}
											<VStack spacing={2} align="stretch">
												<HStack justify="space-between">
													<Text color={textColor}>Subtotal ({cartCount} items)</Text>
													<Text fontWeight="600">₹{cartTotal.toFixed(2)}</Text>
												</HStack>
												{prizeDiscount > 0 && (
													<HStack justify="space-between">
														<Text color="green.400" fontWeight="600">Prize Discount 🎁</Text>
														<Text fontWeight="600" color="green.400">-₹{prizeDiscount.toFixed(2)}</Text>
													</HStack>
												)}
												<HStack justify="space-between">
													<Text color={textColor}>
														{deliveryInfo.deliveryType === "self" ? "Pickup" : "Home Delivery"}
													</Text>
													<Text fontWeight="600" color={deliveryInfo.deliveryCharge > 0 ? "orange.500" : "green.500"}>
														{deliveryInfo.deliveryCharge > 0 ? `₹${deliveryInfo.deliveryCharge.toFixed(2)}` : "FREE"}
													</Text>
												</HStack>
												{deliveryInfo.deliveryType === "self" && deliveryInfo.pickupTimeSlot && (
													<HStack justify="space-between">
														<Text color={textColor} fontSize="xs">Pickup Time:</Text>
														<Text fontWeight="600" fontSize="xs">{deliveryInfo.pickupTimeSlot}</Text>
													</HStack>
												)}
												{deliveryInfo.deliveryType === "home" && deliveryInfo.deliveryDistance > 0 && (
													<HStack justify="space-between">
														<Text color={textColor} fontSize="xs">Distance:</Text>
														<Text fontWeight="600" fontSize="xs">{deliveryInfo.deliveryDistance} km</Text>
													</HStack>
												)}
												<HStack justify="space-between">
													<Text color={textColor}>Tax (8%)</Text>
													<Text fontWeight="600">₹{taxAmount.toFixed(2)}</Text>
												</HStack>
											</VStack>

											<Divider />

											<HStack justify="space-between" fontSize="lg">
												<Text fontWeight="bold" color={headingColor}>Total</Text>
												<Text fontWeight="bold" color="green.500" fontSize="xl">
													₹{totalAmount.toFixed(2)}
												</Text>
											</HStack>

											{/* Google Pay UPI Button */}
											<VStack spacing={3}>
												<Button
													onClick={handleUpiPayment}
													isLoading={isProcessing}
													loadingText="Processing..."
													bgGradient="linear(135deg, #4285f4, #34a853)"
													color="white"
													size="lg"
													borderRadius="xl"
													w="full"
													leftIcon={<SiGooglepay size={24} />}
													_hover={{
														bgGradient: "linear(135deg, #3367d6, #2d8a3e)",
														transform: "translateY(-2px)",
														shadow: "xl"
													}}
													_active={{
														transform: "translateY(0)"
													}}
													transition="all 0.2s"
													fontWeight="600"
													py={6}
													isDisabled={isProcessing || cartItems.length === 0}
												>
													{isProcessing ? (
														<HStack>
															<Spinner size="sm" />
															<Text>Processing Payment...</Text>
														</HStack>
													) : (
														"Pay with Google Pay (UPI)"
													)}
												</Button>

												<Text fontSize="xs" color={textColor} textAlign="center">
													UPI payments via Google Pay, PhonePe, Paytm & more
												</Text>
											</VStack>

											<Alert borderRadius="lg" bg="green.50" border="1px" borderColor="green.200">
												<AlertIcon color="green.500" />
												<Box>
													<AlertTitle fontSize="sm" color="green.700">
														<HStack>
															<FiShield />
															<Text>Secure Payment</Text>
														</HStack>
													</AlertTitle>
													<AlertDescription fontSize="xs" color="green.600">
														Your payment is 100% secure with UPI encryption
													</AlertDescription>
												</Box>
											</Alert>
										</VStack>
									</CardBody>
								</MotionCard>
							</VStack>
						</GridItem>
					</Grid>

					{/* UPI Payment Modal */}
					<Modal
						isOpen={showUpiModal}
						onClose={() => !isProcessing && setShowUpiModal(false)}
						size="lg"
						isCentered
					>
						<ModalOverlay backdropFilter="blur(4px)" />
						<ModalContent mx={4} bg={cardBg} borderRadius="2xl">
							<ModalHeader>
								<VStack spacing={2} align="start">
									<Flex align="center" gap={3}>
										<Icon as={SiGooglepay} color="blue.500" boxSize={8} />
										<Heading size="md" color={headingColor}>
											Pay with UPI
										</Heading>
									</Flex>
									<Text fontSize="sm" fontWeight="normal" color={textColor}>
										Scan QR code or use UPI ID to complete payment
									</Text>
								</VStack>
							</ModalHeader>
							<ModalCloseButton isDisabled={isProcessing} />
							<ModalBody pb={6}>
								<VStack spacing={6}>
									{/* Payment Amount */}
									<Box
										w="full"
										p={4}
										bg={modalAmountBg}
										borderRadius="xl"
										border="2px"
										borderColor="purple.400"
									>
										<VStack spacing={1}>
											<Text fontSize="sm" color={textColor}>
												Total Amount
											</Text>
											<Text fontSize="3xl" fontWeight="bold" color="purple.500">
												₹{totalAmount.toFixed(2)}
											</Text>
										</VStack>
									</Box>

									{/* UPI ID Section */}
									<Box w="full">
										<VStack spacing={3}>
											<Text fontSize="sm" fontWeight="600" color={headingColor}>
												UPI ID for Payment
											</Text>
											<HStack
												w="full"
												p={4}
												bg={modalUpiIdBg}
												borderRadius="xl"
												justify="space-between"
											>
												<VStack align="start" spacing={0} flex="1">
													<Text fontSize="xs" color={textColor}>
														UPI ID
													</Text>
													<Code
														fontSize="sm"
														fontWeight="600"
														colorScheme="purple"
														p={2}
														borderRadius="md"
													>
														{UPI_ID}
													</Code>
												</VStack>
												<Button
													size="sm"
													leftIcon={<FiCopy />}
													onClick={() => copyToClipboard(UPI_ID)}
													colorScheme="purple"
													variant="ghost"
												>
													Copy
												</Button>
											</HStack>
										</VStack>
									</Box>

									{/* Instructions */}
									<Alert status="info" borderRadius="lg">
										<AlertIcon />
										<Box>
											<AlertTitle fontSize="sm">Payment Instructions</AlertTitle>
											<AlertDescription fontSize="xs">
												<VStack align="start" spacing={1} mt={2}>
													<Text>1. Open your UPI app (Google Pay, PhonePe, Paytm)</Text>
													<Text>2. Send ₹{totalAmount.toFixed(2)} to the UPI ID above</Text>
													<Text>3. Click &quot;I&apos;ve Paid&quot; button below after payment</Text>
												</VStack>
											</AlertDescription>
										</Box>
									</Alert>

									{/* Payment Apps */}
									<HStack spacing={4} w="full" justify="center">
										<VStack>
											<Icon as={SiGooglepay} boxSize={8} color="blue.500" />
											<Text fontSize="xs" color={textColor}>Google Pay</Text>
										</VStack>
										<VStack>
											<Icon as={SiPhonepe} boxSize={8} color="purple.500" />
											<Text fontSize="xs" color={textColor}>PhonePe</Text>
										</VStack>
										<VStack>
											<Icon as={SiPaytm} boxSize={8} color="blue.600" />
											<Text fontSize="xs" color={textColor}>Paytm</Text>
										</VStack>
									</HStack>
								</VStack>
							</ModalBody>
							<ModalFooter>
								<HStack spacing={3} w="full">
									<Button
										variant="ghost"
										onClick={() => setShowUpiModal(false)}
										isDisabled={isProcessing}
										flex="1"
									>
										Cancel
									</Button>
									<Button
										colorScheme="green"
										onClick={handlePaymentConfirmation}
										isLoading={isProcessing}
										loadingText="Creating Order..."
										leftIcon={<FiCheck />}
										flex="2"
									>
										I&apos;ve Paid - Next Step
									</Button>
								</HStack>
							</ModalFooter>
						</ModalContent>
					</Modal>
				</MotionBox>
			</Container>
		</Box>
	);
};

export default BillingPage;
