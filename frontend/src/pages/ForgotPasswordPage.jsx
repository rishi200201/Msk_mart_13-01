import { useState } from "react";
import {
	Container,
	Box,
	VStack,
	Heading,
	Text,
	Input,
	Button,
	FormControl,
	FormLabel,
	useToast,
	PinInput,
	PinInputField,
	HStack,
	Progress,
	Alert,
	AlertIcon,
	AlertDescription,
	Icon,
	InputGroup,
	InputRightElement,
	IconButton,
} from "@chakra-ui/react";
import { motion } from "framer-motion";
import { FiMail, FiLock, FiArrowLeft, FiEye, FiEyeOff } from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../services/api";

const MotionBox = motion(Box);

const ForgotPasswordPage = () => {
	const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Password
	const [email, setEmail] = useState("");
	const [otp, setOtp] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [loading, setLoading] = useState(false);
	const [timeLeft, setTimeLeft] = useState(180); // 3 minutes in seconds
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);
	const toast = useToast();
	const navigate = useNavigate();

	// Start countdown when OTP is sent
	const startCountdown = () => {
		setTimeLeft(180);
		const timer = setInterval(() => {
			setTimeLeft((prev) => {
				if (prev <= 1) {
					clearInterval(timer);
					return 0;
				}
				return prev - 1;
			});
		}, 1000);
	};

	// Format time as MM:SS
	const formatTime = (seconds) => {
		const mins = Math.floor(seconds / 60);
		const secs = seconds % 60;
		return `${mins}:${secs.toString().padStart(2, "0")}`;
	};

	// Step 1: Request OTP
	const handleRequestOTP = async (e) => {
		e.preventDefault();
		
		if (!email) {
			toast({
				title: "Error",
				description: "Please enter your email address",
				status: "error",
				duration: 3000,
			});
			return;
		}

		setLoading(true);
		try {
			const response = await api.auth.forgotPassword({ email });
			
			if (response.data.success) {
				toast({
					title: "OTP Sent!",
					description: response.data.message,
					status: "success",
					duration: 5000,
				});
				setStep(2);
				startCountdown();
			}
		} catch (error) {
			const message = error.response?.data?.message || "Failed to send OTP. Please try again.";
			toast({
				title: "Error",
				description: message,
				status: "error",
				duration: 5000,
			});
		} finally {
			setLoading(false);
		}
	};

	// Step 2: Verify OTP
	const handleVerifyOTP = async (e) => {
		e.preventDefault();
		
		if (otp.length !== 6) {
			toast({
				title: "Error",
				description: "Please enter the complete 6-digit OTP",
				status: "error",
				duration: 3000,
			});
			return;
		}

		if (timeLeft === 0) {
			toast({
				title: "OTP Expired",
				description: "Your OTP has expired. Please request a new one.",
				status: "error",
				duration: 3000,
			});
			return;
		}

		setLoading(true);
		try {
			const response = await api.auth.verifyOTP({ email, otp });
			
			if (response.data.success) {
				toast({
					title: "OTP Verified!",
					description: response.data.message,
					status: "success",
					duration: 3000,
				});
				setStep(3);
			}
		} catch (error) {
			const message = error.response?.data?.message || "Invalid OTP. Please try again.";
			toast({
				title: "Verification Failed",
				description: message,
				status: "error",
				duration: 5000,
			});
		} finally {
			setLoading(false);
		}
	};

	// Step 3: Reset Password
	const handleResetPassword = async (e) => {
		e.preventDefault();
		
		if (!newPassword || !confirmPassword) {
			toast({
				title: "Error",
				description: "Please fill in all fields",
				status: "error",
				duration: 3000,
			});
			return;
		}

		if (newPassword.length < 6) {
			toast({
				title: "Error",
				description: "Password must be at least 6 characters long",
				status: "error",
				duration: 3000,
			});
			return;
		}

		if (newPassword !== confirmPassword) {
			toast({
				title: "Error",
				description: "Passwords do not match",
				status: "error",
				duration: 3000,
			});
			return;
		}

		setLoading(true);
		try {
			const response = await api.auth.resetPassword({ 
				email, 
				otp, 
				newPassword 
			});
			
			if (response.data.success) {
				toast({
					title: "Success!",
					description: "Your password has been reset. Redirecting to login...",
					status: "success",
					duration: 3000,
				});
				
				setTimeout(() => {
					navigate("/login");
				}, 2000);
			}
		} catch (error) {
			const message = error.response?.data?.message || "Failed to reset password. Please try again.";
			toast({
				title: "Error",
				description: message,
				status: "error",
				duration: 5000,
			});
		} finally {
			setLoading(false);
		}
	};

	// Resend OTP
	const handleResendOTP = async () => {
		await handleRequestOTP({ preventDefault: () => {} });
	};

	return (
		<Container maxW="container.sm" py={20}>
			<MotionBox
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.5 }}
			>
				<Box
					bg="gray.800"
					p={8}
					borderRadius="2xl"
					border="1px"
					borderColor="gray.600"
					boxShadow="xl"
				>
					<VStack spacing={6} align="stretch">
						{/* Header */}
						<VStack spacing={2}>
							<Heading
								fontSize="3xl"
								fontWeight="900"
								bgGradient="linear(135deg, blue.400, purple.500)"
								bgClip="text"
							>
								Reset Password
							</Heading>
							<Text color="gray.400" textAlign="center">
								{step === 1 && "Enter your email to receive a reset code"}
								{step === 2 && "Enter the 6-digit OTP sent to your email"}
								{step === 3 && "Create your new password"}
							</Text>
						</VStack>

						{/* Progress Bar */}
						<Box>
							<Progress
								value={(step / 3) * 100}
								size="sm"
								borderRadius="full"
								colorScheme="purple"
								bg="gray.700"
							/>
							<Text fontSize="xs" color="gray.500" mt={2} textAlign="center">
								Step {step} of 3
							</Text>
						</Box>

						{/* Step 1: Email Input */}
						{step === 1 && (
							<form onSubmit={handleRequestOTP}>
								<VStack spacing={4}>
									<FormControl isRequired>
										<FormLabel color="gray.300">Email Address</FormLabel>
										<InputGroup>
											<Input
												type="email"
												placeholder="Enter your email"
												value={email}
												onChange={(e) => setEmail(e.target.value)}
												bg="gray.700"
												border="1px"
												borderColor="gray.600"
												_hover={{ borderColor: "gray.500" }}
												_focus={{ borderColor: "purple.500", boxShadow: "0 0 0 1px #9F7AEA" }}
											/>
										</InputGroup>
									</FormControl>

									<Button
										type="submit"
										w="full"
										size="lg"
										bgGradient="linear(135deg, blue.400, purple.500)"
										color="white"
										_hover={{
											bgGradient: "linear(135deg, blue.500, purple.600)",
											transform: "translateY(-2px)",
											shadow: "lg",
										}}
										isLoading={loading}
										leftIcon={<Icon as={FiMail} />}
									>
										Send OTP
									</Button>
								</VStack>
							</form>
						)}

						{/* Step 2: OTP Input */}
						{step === 2 && (
							<form onSubmit={handleVerifyOTP}>
								<VStack spacing={4}>
									<Alert status="info" borderRadius="md" bg="blue.900" color="blue.100">
										<AlertIcon />
										<AlertDescription fontSize="sm">
											OTP sent to {email}
										</AlertDescription>
									</Alert>

									<FormControl isRequired>
										<FormLabel color="gray.300" textAlign="center">
											Enter 6-Digit OTP
										</FormLabel>
										<HStack justify="center">
											<PinInput
												size="lg"
												value={otp}
												onChange={setOtp}
												otp
												placeholder=""
											>
												<PinInputField bg="gray.700" borderColor="gray.600" />
												<PinInputField bg="gray.700" borderColor="gray.600" />
												<PinInputField bg="gray.700" borderColor="gray.600" />
												<PinInputField bg="gray.700" borderColor="gray.600" />
												<PinInputField bg="gray.700" borderColor="gray.600" />
												<PinInputField bg="gray.700" borderColor="gray.600" />
											</PinInput>
										</HStack>
									</FormControl>

									{/* Timer */}
									<Box
										w="full"
										p={3}
										bg={timeLeft <= 30 ? "red.900" : "gray.700"}
										borderRadius="md"
										textAlign="center"
									>
										<Text
											fontSize="2xl"
											fontWeight="bold"
											color={timeLeft <= 30 ? "red.300" : "purple.300"}
										>
											⏰ {formatTime(timeLeft)}
										</Text>
										<Text fontSize="xs" color="gray.400">
											{timeLeft === 0 ? "OTP Expired" : "Time remaining"}
										</Text>
									</Box>

									<Button
										type="submit"
										w="full"
										size="lg"
										bgGradient="linear(135deg, blue.400, purple.500)"
										color="white"
										_hover={{
											bgGradient: "linear(135deg, blue.500, purple.600)",
											transform: "translateY(-2px)",
											shadow: "lg",
										}}
										isLoading={loading}
										isDisabled={timeLeft === 0}
									>
										Verify OTP
									</Button>

									<Button
										variant="ghost"
										size="sm"
										onClick={handleResendOTP}
										isDisabled={timeLeft > 0}
										colorScheme="purple"
									>
										Resend OTP
									</Button>

									<Button
										variant="link"
										size="sm"
										onClick={() => setStep(1)}
										leftIcon={<Icon as={FiArrowLeft} />}
										colorScheme="gray"
									>
										Back to email
									</Button>
								</VStack>
							</form>
						)}

						{/* Step 3: New Password */}
						{step === 3 && (
							<form onSubmit={handleResetPassword}>
								<VStack spacing={4}>
									<FormControl isRequired>
										<FormLabel color="gray.300">New Password</FormLabel>
										<InputGroup>
											<Input
												type={showPassword ? "text" : "password"}
												placeholder="Enter new password"
												value={newPassword}
												onChange={(e) => setNewPassword(e.target.value)}
												bg="gray.700"
												border="1px"
												borderColor="gray.600"
												_hover={{ borderColor: "gray.500" }}
												_focus={{ borderColor: "purple.500", boxShadow: "0 0 0 1px #9F7AEA" }}
											/>
											<InputRightElement>
												<IconButton
													icon={<Icon as={showPassword ? FiEyeOff : FiEye} />}
													size="sm"
													variant="ghost"
													onClick={() => setShowPassword(!showPassword)}
													aria-label={showPassword ? "Hide password" : "Show password"}
												/>
											</InputRightElement>
										</InputGroup>
									</FormControl>

									<FormControl isRequired>
										<FormLabel color="gray.300">Confirm Password</FormLabel>
										<InputGroup>
											<Input
												type={showConfirmPassword ? "text" : "password"}
												placeholder="Confirm new password"
												value={confirmPassword}
												onChange={(e) => setConfirmPassword(e.target.value)}
												bg="gray.700"
												border="1px"
												borderColor="gray.600"
												_hover={{ borderColor: "gray.500" }}
												_focus={{ borderColor: "purple.500", boxShadow: "0 0 0 1px #9F7AEA" }}
											/>
											<InputRightElement>
												<IconButton
													icon={<Icon as={showConfirmPassword ? FiEyeOff : FiEye} />}
													size="sm"
													variant="ghost"
													onClick={() => setShowConfirmPassword(!showConfirmPassword)}
													aria-label={showConfirmPassword ? "Hide password" : "Show password"}
												/>
											</InputRightElement>
										</InputGroup>
									</FormControl>

									<Alert status="info" borderRadius="md" bg="purple.900" color="purple.100" fontSize="sm">
										<AlertIcon />
										<AlertDescription>
											Password must be at least 6 characters long
										</AlertDescription>
									</Alert>

									<Button
										type="submit"
										w="full"
										size="lg"
										bgGradient="linear(135deg, blue.400, purple.500)"
										color="white"
										_hover={{
											bgGradient: "linear(135deg, blue.500, purple.600)",
											transform: "translateY(-2px)",
											shadow: "lg",
										}}
										isLoading={loading}
										leftIcon={<Icon as={FiLock} />}
									>
										Reset Password
									</Button>
								</VStack>
							</form>
						)}

						{/* Back to Login */}
						<Box textAlign="center" pt={4} borderTop="1px" borderColor="gray.700">
							<Link to="/login">
								<Button
									variant="link"
									colorScheme="purple"
									leftIcon={<Icon as={FiArrowLeft} />}
								>
									Back to Login
								</Button>
							</Link>
						</Box>
					</VStack>
				</Box>
			</MotionBox>
		</Container>
	);
};

export default ForgotPasswordPage;
