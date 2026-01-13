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
	Grid,
	Select,
	IconButton,
	Progress,
	List,
	ListItem,
	ListIcon,
} from "@chakra-ui/react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../hooks/useAuth";
import { FiMail, FiLock, FiUser, FiUserPlus, FiShield, FiEye, FiEyeOff, FiCheck, FiX } from "react-icons/fi";

const MotionBox = motion(Box);

const SignupPage = () => {
	const [formData, setFormData] = useState({
		name: "",
		email: "",
		password: "",
		confirmPassword: "",
		role: "user",
		adminCode: "",
	});
	const [isLoading, setIsLoading] = useState(false);
	const [showAdminCode, setShowAdminCode] = useState(false);
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);
	const [errors, setErrors] = useState({});
	const [passwordStrength, setPasswordStrength] = useState(0);
	
	const { signup } = useAuth();
	const toast = useToast();
	const navigate = useNavigate();

	const bgColor = "gray.900";
	const cardBg = "gray.800";
	const borderColor = "gray.600";
	const textColor = "gray.300";
	const headingColor = "white";
	const inputBg = "gray.700";

	// Calculate password strength
	const calculatePasswordStrength = (password) => {
		let strength = 0;
		if (password.length >= 6) strength += 25;
		if (password.length >= 8) strength += 10;
		if (/[a-z]/.test(password)) strength += 20;
		if (/[A-Z]/.test(password)) strength += 20;
		if (/[0-9]/.test(password)) strength += 15;
		if (/[^a-zA-Z0-9]/.test(password)) strength += 10;
		return Math.min(strength, 100);
	};

	// Check password requirements
	const getPasswordRequirements = (password) => {
		return {
			minLength: password.length >= 6,
			hasUppercase: /[A-Z]/.test(password),
			hasLowercase: /[a-z]/.test(password),
			hasNumber: /[0-9]/.test(password),
		};
	};

	const handleInputChange = (e) => {
		const { name, value } = e.target;
		setFormData(prev => ({
			...prev,
			[name]: value,
		}));

		// Update password strength when password changes
		if (name === "password") {
			setPasswordStrength(calculatePasswordStrength(value));
		}

		// Clear error for this field when user starts typing
		if (errors[name]) {
			setErrors(prev => ({
				...prev,
				[name]: "",
			}));
		}

		if (name === "role") {
			setShowAdminCode(value === "admin");
			if (value !== "admin") {
				setFormData(prev => ({ ...prev, adminCode: "" }));
			}
		}
	};

	const validateForm = () => {
		const newErrors = {};

		// Name validation
		if (!formData.name.trim()) {
			newErrors.name = "Name is required";
		} else if (formData.name.trim().length < 2) {
			newErrors.name = "Name must be at least 2 characters";
		}

		// Email validation
		if (!formData.email) {
			newErrors.email = "Email is required";
		} else if (!/\S+@\S+\.\S+/.test(formData.email)) {
			newErrors.email = "Please enter a valid email";
		}

		// Password validation
		if (!formData.password) {
			newErrors.password = "Password is required";
		} else {
			const requirements = getPasswordRequirements(formData.password);
			if (!requirements.minLength) {
				newErrors.password = "Password must be at least 6 characters";
			} else if (!requirements.hasUppercase) {
				newErrors.password = "Password must contain at least one uppercase letter";
			} else if (!requirements.hasLowercase) {
				newErrors.password = "Password must contain at least one lowercase letter";
			} else if (!requirements.hasNumber) {
				newErrors.password = "Password must contain at least one number";
			}
		}

		// Confirm password validation
		if (!formData.confirmPassword) {
			newErrors.confirmPassword = "Please confirm your password";
		} else if (formData.password !== formData.confirmPassword) {
			newErrors.confirmPassword = "Passwords do not match";
		}

		// Admin code validation
		if (formData.role === "admin" && !formData.adminCode) {
			newErrors.adminCode = "Admin code is required";
		}

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	const handleSubmit = async (e) => {
		e.preventDefault();

		if (!validateForm()) {
			toast({
				title: "Validation Error",
				description: "Please fix the errors in the form",
				status: "error",
				duration: 4000,
				isClosable: true,
			});
			return;
		}

		setIsLoading(true);

		const userData = {
			name: formData.name.trim(),
			email: formData.email.trim(),
			password: formData.password,
			role: formData.role,
		};

		if (formData.role === "admin") {
			userData.adminCode = formData.adminCode;
		}

		const { success, message } = await signup(userData);

		if (success) {
			toast({
				title: "Account Created! 🎉",
				description: message || "Welcome to our store!",
				status: "success",
				duration: 3000,
				isClosable: true,
			});
			navigate("/");
		} else {
			toast({
				title: "Signup Failed",
				description: message || "Unable to create account",
				status: "error",
				duration: 5000,
				isClosable: true,
			});
		}

		setIsLoading(false);
	};

	return (
		<Box minH="100vh" bg={bgColor} py={{ base: 8, md: 16 }}>
			<Container maxW="lg">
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
								bgGradient="linear(135deg, green.400, blue.500)"
								color="white"
							>
								<Icon as={FiUserPlus} boxSize={10} />
							</Box>
							
							<Heading
								fontSize={{ base: "3xl", md: "4xl" }}
								fontWeight="900"
								color={headingColor}
								lineHeight="1.1"
							>
								Create Account
							</Heading>
							
							<Text
								fontSize="lg"
								color={textColor}
								maxW="md"
								lineHeight="1.6"
							>
								Join our community and start shopping today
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
							bgGradient="linear(135deg, green.400, blue.500)"
						/>

						<form onSubmit={handleSubmit}>
							<VStack spacing={6}>
								<Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={6} w="full">
									<FormControl isRequired isInvalid={!!errors.name}>
										<FormLabel color={headingColor} fontSize="lg" fontWeight="600">
											Full Name
										</FormLabel>
										<InputGroup size="lg">
											<InputLeftElement>
												<Icon as={FiUser} color={textColor} />
											</InputLeftElement>
											<Input
												type="text"
												name="name"
												value={formData.name}
												onChange={handleInputChange}
												placeholder="Enter your full name"
												borderRadius="xl"
												border="2px"
												borderColor={errors.name ? "red.500" : borderColor}
												focusBorderColor={errors.name ? "red.500" : "blue.400"}
												_hover={{ borderColor: errors.name ? "red.500" : "blue.300" }}
												pl={12}
												fontSize="lg"
												bg={inputBg}
											/>
										</InputGroup>
										{errors.name && (
											<Text color="red.500" fontSize="sm" mt={2}>
												{errors.name}
											</Text>
										)}
									</FormControl>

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
												focusBorderColor={errors.email ? "red.500" : "blue.400"}
												_hover={{ borderColor: errors.email ? "red.500" : "blue.300" }}
												pl={12}
												fontSize="lg"
												bg={inputBg}
											/>
										</InputGroup>
										{errors.email && (
											<Text color="red.500" fontSize="sm" mt={2}>
												{errors.email}
											</Text>
										)}
									</FormControl>
								</Grid>

								<Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={6} w="full">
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
												placeholder="Enter password"
												borderRadius="xl"
												border="2px"
												borderColor={errors.password ? "red.500" : borderColor}
												focusBorderColor={errors.password ? "red.500" : "blue.400"}
												_hover={{ borderColor: errors.password ? "red.500" : "blue.300" }}
												pl={12}
												pr={12}
												fontSize="lg"
												bg={inputBg}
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
										{formData.password && (
											<Box mt={2}>
												<Progress
													value={passwordStrength}
													size="xs"
													borderRadius="full"
													colorScheme={
														passwordStrength < 40
															? "red"
															: passwordStrength < 70
															? "yellow"
															: "green"
													}
												/>
												<Text fontSize="xs" color={textColor} mt={1}>
													Password strength: {passwordStrength < 40 ? "Weak" : passwordStrength < 70 ? "Medium" : "Strong"}
												</Text>
											</Box>
										)}
										{formData.password && (
											<List spacing={1} mt={2}>
												{Object.entries(getPasswordRequirements(formData.password)).map(([key, met]) => (
													<ListItem key={key} fontSize="xs" color={met ? "green.500" : textColor}>
														<ListIcon as={met ? FiCheck : FiX} color={met ? "green.500" : "gray.400"} />
														{key === "minLength" && "At least 6 characters"}
														{key === "hasUppercase" && "One uppercase letter"}
														{key === "hasLowercase" && "One lowercase letter"}
														{key === "hasNumber" && "One number"}
													</ListItem>
												))}
											</List>
										)}
										{errors.password && (
											<Text color="red.500" fontSize="sm" mt={2}>
												{errors.password}
											</Text>
										)}
									</FormControl>

									<FormControl isRequired isInvalid={!!errors.confirmPassword}>
										<FormLabel color={headingColor} fontSize="lg" fontWeight="600">
											Confirm Password
										</FormLabel>
										<InputGroup size="lg">
											<InputLeftElement>
												<Icon as={FiLock} color={textColor} />
											</InputLeftElement>
											<Input
												type={showConfirmPassword ? "text" : "password"}
												name="confirmPassword"
												value={formData.confirmPassword}
												onChange={handleInputChange}
												placeholder="Confirm password"
												borderRadius="xl"
												border="2px"
												borderColor={errors.confirmPassword ? "red.500" : borderColor}
												focusBorderColor={errors.confirmPassword ? "red.500" : "blue.400"}
												_hover={{ borderColor: errors.confirmPassword ? "red.500" : "blue.300" }}
												pl={12}
												pr={12}
												fontSize="lg"
												bg={inputBg}
											/>
											<InputRightElement>
												<IconButton
													icon={<Icon as={showConfirmPassword ? FiEyeOff : FiEye} />}
													onClick={() => setShowConfirmPassword(!showConfirmPassword)}
													variant="ghost"
													size="sm"
													aria-label={showConfirmPassword ? "Hide password" : "Show password"}
													color={textColor}
												/>
											</InputRightElement>
										</InputGroup>
										{errors.confirmPassword && (
											<Text color="red.500" fontSize="sm" mt={2}>
												{errors.confirmPassword}
											</Text>
										)}
									</FormControl>
								</Grid>

								<FormControl>
									<FormLabel color={headingColor} fontSize="lg" fontWeight="600">
										Account Type
									</FormLabel>
									<Select
										name="role"
										value={formData.role}
										onChange={handleInputChange}
										borderRadius="xl"
										border="2px"
										borderColor={borderColor}
										focusBorderColor="blue.400"
										_hover={{ borderColor: "blue.300" }}
										fontSize="lg"
										bg={inputBg}
										size="lg"
									>
										<option value="user">Regular User</option>
										<option value="admin">Administrator</option>
									</Select>
								</FormControl>

								{showAdminCode && (
									<FormControl isRequired isInvalid={!!errors.adminCode}>
										<FormLabel color={headingColor} fontSize="lg" fontWeight="600">
											Admin Secret Code
										</FormLabel>
										<InputGroup size="lg">
											<InputLeftElement>
												<Icon as={FiShield} color={textColor} />
											</InputLeftElement>
											<Input
												type="password"
												name="adminCode"
												value={formData.adminCode}
												onChange={handleInputChange}
												placeholder="Enter admin secret code"
												borderRadius="xl"
												border="2px"
												borderColor={errors.adminCode ? "red.500" : borderColor}
												focusBorderColor={errors.adminCode ? "red.500" : "blue.400"}
												_hover={{ borderColor: errors.adminCode ? "red.500" : "blue.300" }}
												pl={12}
												fontSize="lg"
												bg={inputBg}
											/>
										</InputGroup>
										<Text fontSize="sm" color={textColor} mt={2}>
											💡 Tip: Contact administrator to get the admin code
										</Text>
										{errors.adminCode && (
											<Text color="red.500" fontSize="sm" mt={2}>
												{errors.adminCode}
											</Text>
										)}
									</FormControl>
								)}

								<Button
									type="submit"
									isLoading={isLoading}
									loadingText="Creating account..."
									bgGradient="linear(135deg, green.400, blue.500)"
									color="white"
									size="lg"
									borderRadius="xl"
									px={12}
									py={8}
									fontSize="lg"
									fontWeight="700"
									w="full"
									_hover={{
										bgGradient: "linear(135deg, green.500, blue.600)",
										transform: "translateY(-2px)",
										shadow: "2xl"
									}}
									_active={{ transform: "translateY(0)" }}
									transition="all 0.2s"
									leftIcon={<FiUserPlus />}
								>
									Create Account
								</Button>

								<Flex align="center" w="full" my={4}>
									<Divider />
									<Text px={4} color={textColor} fontSize="sm">
										OR
									</Text>
									<Divider />
								</Flex>

								<Text color={textColor} fontSize="lg">
									Already have an account?{" "}
									<ChakraLink 
										as={Link} 
										to="/login" 
										color="blue.500" 
										fontWeight="600"
										_hover={{ color: "blue.600" }}
									>
										Sign in here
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

export default SignupPage;
