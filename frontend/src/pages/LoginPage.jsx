import {
	Box,
	Button,
	Container,
	FormControl,
	FormLabel,
	Input,
	VStack,
	Heading,
	Text,
	useToast,
	Link as ChakraLink,
	
	InputGroup,
	InputLeftElement,
	InputRightElement,
	Icon,
	Flex,
	Divider,
	Alert,
	AlertIcon,
	IconButton,
} from "@chakra-ui/react";
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../hooks/useAuth";
import { FiMail, FiLock, FiLogIn, FiEye, FiEyeOff } from "react-icons/fi";

const MotionBox = motion(Box);

const LoginPage = () => {
	const [formData, setFormData] = useState({
		email: "",
		password: "",
	});
	const [isLoading, setIsLoading] = useState(false);
	const [showPassword, setShowPassword] = useState(false);
	const [errors, setErrors] = useState({});
	
	const { login } = useAuth();
	const toast = useToast();
	const navigate = useNavigate();
	const location = useLocation();

	const bgColor = "gray.900";
	const cardBg = "gray.800";
	const borderColor = "gray.600";
	const textColor = "gray.300";
	const headingColor = "white";

	const from = location.state?.from?.pathname || "/";

	const handleInputChange = (e) => {
		const { name, value } = e.target;
		setFormData(prev => ({
			...prev,
			[name]: value,
		}));
		// Clear error for this field when user starts typing
		if (errors[name]) {
			setErrors(prev => ({
				...prev,
				[name]: "",
			}));
		}
	};

	const validateForm = () => {
		const newErrors = {};

		if (!formData.email) {
			newErrors.email = "Email is required";
		} else if (!/\S+@\S+\.\S+/.test(formData.email)) {
			newErrors.email = "Please enter a valid email";
		}

		if (!formData.password) {
			newErrors.password = "Password is required";
		}

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	const handleSubmit = async (e) => {
		e.preventDefault();

		if (!validateForm()) {
			return;
		}

		setIsLoading(true);

		const { success, message } = await login(formData.email, formData.password);

		if (success) {
			toast({
				title: "Login Successful! 🎉",
				description: message || "Welcome back!",
				status: "success",
				duration: 3000,
				isClosable: true,
			});
			navigate(from, { replace: true });
		} else {
			toast({
				title: "Login Failed",
				description: message || "Invalid email or password",
				status: "error",
				duration: 5000,
				isClosable: true,
			});
		}

		setIsLoading(false);
	};

	return (
		<Box minH="100vh" bg={bgColor} py={{ base: 8, md: 16 }}>
			<Container maxW="md">
				<MotionBox
					initial={{ opacity: 0, y: 30 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.6 }}
				>
					<VStack spacing={8} mb={8}>
						<VStack spacing={4} textAlign="center">
							<Box
								p={6}
								borderRadius="full"
								bgGradient="linear(135deg, blue.400, purple.500)"
								color="white"
							>
								<Icon as={FiLogIn} boxSize={10} />
							</Box>
							
							<Heading
								fontSize={{ base: "3xl", md: "4xl" }}
								fontWeight="900"
								color={headingColor}
								lineHeight="1.1"
							>
								Welcome Back
							</Heading>
							
							<Text
								fontSize="lg"
								color={textColor}
								maxW="md"
								lineHeight="1.6"
							>
								Sign in to your account to continue shopping
							</Text>
						</VStack>
					</VStack>

					<Box
						bg={cardBg}
						borderRadius="3xl"
						border="1px"
						borderColor={borderColor}
						p={{ base: 8, md: 12 }}
						boxShadow="xl"
						position="relative"
						overflow="hidden"
					>
						<Box
							position="absolute"
							top={0}
							left={0}
							right={0}
							h="6px"
							bgGradient="linear(135deg, blue.400, purple.500)"
						/>

						{location.state?.from && (
							<Alert status="info" borderRadius="xl" mb={6}>
								<AlertIcon />
								Please log in to access that page.
							</Alert>
						)}

						<form onSubmit={handleSubmit}>
							<VStack spacing={6}>
								<FormControl isRequired isInvalid={!!errors.email}>
									<FormLabel color={headingColor} fontSize="lg" fontWeight="600">
										Email Address
									</FormLabel>
									<InputGroup size="lg">
										<InputLeftElement>
											<Icon as={FiMail} color={textColor} />
										</InputLeftElement>
										<Input
											type="email"
											name="email"
											value={formData.email}
											onChange={handleInputChange}
											placeholder="Enter your email"
											borderRadius="xl"
											border="2px"
											borderColor={errors.email ? "red.500" : borderColor}
											focusBorderColor={errors.email ? "red.500" : "purple.400"}
											_hover={{ borderColor: errors.email ? "red.500" : "purple.300" }}
											pl={12}
											fontSize="lg"
											bg={("gray.50", "gray.700")}
										/>
									</InputGroup>
									{errors.email && (
										<Text color="red.500" fontSize="sm" mt={2}>
											{errors.email}
										</Text>
									)}
								</FormControl>

								<FormControl isRequired isInvalid={!!errors.password}>
									<FormLabel color={headingColor} fontSize="lg" fontWeight="600">
										Password
									</FormLabel>
									<InputGroup size="lg">
										<InputLeftElement>
											<Icon as={FiLock} color={textColor} />
										</InputLeftElement>
										<Input
											type={showPassword ? "text" : "password"}
											name="password"
											value={formData.password}
											onChange={handleInputChange}
											placeholder="Enter your password"
											borderRadius="xl"
											border="2px"
											borderColor={errors.password ? "red.500" : borderColor}
											focusBorderColor={errors.password ? "red.500" : "purple.400"}
											_hover={{ borderColor: errors.password ? "red.500" : "purple.300" }}
											pl={12}
											pr={12}
											fontSize="lg"
											bg={("gray.50", "gray.700")}
										/>
										<InputRightElement>
											<IconButton
												icon={<Icon as={showPassword ? FiEyeOff : FiEye} />}
												onClick={() => setShowPassword(!showPassword)}
												variant="ghost"
												size="sm"
												aria-label={showPassword ? "Hide password" : "Show password"}
												color={textColor}
											/>
										</InputRightElement>
									</InputGroup>
									{errors.password && (
										<Text color="red.500" fontSize="sm" mt={2}>
											{errors.password}
										</Text>
									)}
									
									{/* Forgot Password Link */}
									<Flex justify="flex-end" mt={2}>
										<Link to="/forgot-password">
											<ChakraLink
												color="purple.400"
												fontSize="sm"
												_hover={{ color: "purple.300", textDecoration: "underline" }}
											>
												Forgot Password?
											</ChakraLink>
										</Link>
									</Flex>
								</FormControl>

								<Button
									type="submit"
									isLoading={isLoading}
									loadingText="Signing in..."
									bgGradient="linear(135deg, blue.400, purple.500)"
									color="white"
									size="lg"
									borderRadius="xl"
									px={12}
									py={8}
									fontSize="lg"
									fontWeight="700"
									w="full"
									_hover={{
										bgGradient: "linear(135deg, blue.500, purple.600)",
										transform: "translateY(-2px)",
										shadow: "2xl"
									}}
									_active={{ transform: "translateY(0)" }}
									transition="all 0.2s"
									leftIcon={<FiLogIn />}
								>
									Sign In
								</Button>

								<Flex align="center" w="full" my={4}>
									<Divider />
									<Text px={4} color={textColor} fontSize="sm">
										OR
									</Text>
									<Divider />
								</Flex>

								<Text color={textColor} fontSize="lg">
									Don&apos;t have an account?{" "}
									<ChakraLink 
										as={Link} 
										to="/signup" 
										color="purple.500" 
										fontWeight="600"
										_hover={{ color: "purple.600" }}
									>
										Sign up here
									</ChakraLink>
								</Text>
							</VStack>
						</form>
					</Box>
				</MotionBox>
			</Container>
		</Box>
	);
};

export default LoginPage;
