import {
	Box,
	Flex,
	Icon,
	IconButton,
	Input,
	Text,
	VStack,
	HStack,
	Avatar,
	useToast,
	Collapse,
	Spinner,
	Tooltip,
} from "@chakra-ui/react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { FiMessageCircle, FiX, FiSend, FiTrash2, FiStar } from "react-icons/fi";
import { api } from "../services/api";

const MotionBox = motion(Box);
const MotionFlex = motion(Flex);

const Chatbot = () => {
	const [isOpen, setIsOpen] = useState(false);
	const [messages, setMessages] = useState([]);
	const [inputMessage, setInputMessage] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const [sessionId, setSessionId] = useState("");
	const [showRating, setShowRating] = useState(false);
	const messagesEndRef = useRef(null);
	const toast = useToast();

	// Generate or retrieve session ID
	useEffect(() => {
		let storedSessionId = localStorage.getItem("chatSessionId");
		if (!storedSessionId) {
			storedSessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
			localStorage.setItem("chatSessionId", storedSessionId);
		}
		setSessionId(storedSessionId);
		loadChatHistory(storedSessionId);
	}, []);

	// Auto-scroll to bottom when new messages arrive
	useEffect(() => {
		scrollToBottom();
	}, [messages]);

	const scrollToBottom = () => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	};

	const loadChatHistory = async (sessionId) => {
		try {
			const response = await api.chatbot.getHistory(sessionId);
			if (response.data.success && response.data.data.messages) {
				setMessages(response.data.data.messages);
			}
		} catch (error) {
			console.error("Failed to load chat history:", error);
		}
	};

	const handleSendMessage = async () => {
		if (!inputMessage.trim()) return;

		const userMessage = inputMessage.trim();
		setInputMessage("");

		// Add user message to UI immediately
		const newUserMessage = {
			role: "user",
			content: userMessage,
			timestamp: new Date(),
		};
		setMessages(prev => [...prev, newUserMessage]);
		setIsLoading(true);

		try {
			const response = await api.chatbot.sendMessage({
				sessionId,
				message: userMessage,
				context: {}, // Can be populated with current cart, viewed products, etc.
			});

			if (response.data.success) {
				const botMessage = {
					role: "assistant",
					content: response.data.data.message,
					timestamp: new Date(response.data.data.timestamp),
				};
				setMessages(prev => [...prev, botMessage]);
			}
		} catch (error) {
			console.error("Failed to send message:", error);
			toast({
				title: "Error",
				description: "Failed to send message. Please try again.",
				status: "error",
				duration: 3000,
				isClosable: true,
			});
			// Remove the user message if failed
			setMessages(prev => prev.slice(0, -1));
		} finally {
			setIsLoading(false);
		}
	};

	const handleClearChat = async () => {
		try {
			await api.chatbot.clearHistory(sessionId);
			setMessages([]);
			toast({
				title: "Chat Cleared",
				description: "Conversation history has been cleared.",
				status: "info",
				duration: 2000,
				isClosable: true,
			});
		} catch (error) {
			console.error("Failed to clear chat:", error);
		}
	};

	const handleCloseChat = async () => {
		setIsOpen(false);
		// Clear chat history when closing
		if (messages.length > 0) {
			try {
				await api.chatbot.clearHistory(sessionId);
				setMessages([]);
				// Generate new session ID for next chat
				const newSessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
				localStorage.setItem("chatSessionId", newSessionId);
				setSessionId(newSessionId);
			} catch (error) {
				console.error("Failed to clear chat on close:", error);
			}
		}
	};

	const handleRateChat = async (rating) => {
		try {
			await api.chatbot.rateChat(sessionId, { rating });
			setShowRating(false);
			toast({
				title: "Thank You!",
				description: "Your feedback helps us improve.",
				status: "success",
				duration: 2000,
				isClosable: true,
			});
		} catch (error) {
			console.error("Failed to rate chat:", error);
		}
	};

	const handleKeyPress = (e) => {
		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault();
			handleSendMessage();
		}
	};

	return (
		<>
			{/* Floating Chat Button */}
			<MotionBox
				position="fixed"
				bottom="20px"
				right="20px"
				zIndex={1000}
				initial={{ scale: 0 }}
				animate={{ scale: 1 }}
				transition={{ duration: 0.3, delay: 0.5 }}
			>
				<Tooltip label="Need help? Chat with us!" placement="left" hasArrow>
					<IconButton
						icon={isOpen ? <FiX /> : <FiMessageCircle />}
						onClick={isOpen ? handleCloseChat : () => setIsOpen(true)}
						colorScheme="purple"
						size="lg"
						isRound
						boxShadow="2xl"
						bgGradient="linear(135deg, purple.500, pink.500)"
						_hover={{
							bgGradient: "linear(135deg, purple.600, pink.600)",
							transform: "scale(1.1)",
						}}
						transition="all 0.3s"
						aria-label="Toggle chat"
					/>
				</Tooltip>
			</MotionBox>

			{/* Chat Window */}
			<AnimatePresence>
				{isOpen && (
					<MotionBox
						position="fixed"
						bottom="90px"
						right="20px"
						width={{ base: "85vw", md: "360px" }}
						height="500px"
						maxH="70vh"
						bg="gray.800"
						borderRadius="2xl"
						boxShadow="2xl"
						border="1px"
						borderColor="gray.600"
						overflow="hidden"
						zIndex={999}
						initial={{ opacity: 0, y: 20, scale: 0.9 }}
						animate={{ opacity: 1, y: 0, scale: 1 }}
						exit={{ opacity: 0, y: 20, scale: 0.9 }}
						transition={{ duration: 0.3 }}
					>
						{/* Chat Header */}
						<Flex
							bgGradient="linear(135deg, purple.500, pink.500)"
							p={3}
							align="center"
							justify="space-between"
							color="white"
						>
							<HStack spacing={2}>
								<Avatar
									size="sm"
									name="Kaipula Customer Service"
									bg="white"
									color="purple.500"
								/>
								<Box>
									<Text fontWeight="bold" fontSize="md">
										Kaipula
									</Text>
									<Text fontSize="xs" opacity={0.9}>
										Customer Service
									</Text>
								</Box>
							</HStack>
							<HStack spacing={1}>
								{messages.length > 0 && (
									<Tooltip label="Clear chat" placement="left">
										<IconButton
											icon={<FiTrash2 />}
											size="sm"
											variant="ghost"
											color="white"
											onClick={handleClearChat}
											aria-label="Clear chat"
											_hover={{ bg: "whiteAlpha.200" }}
										/>
									</Tooltip>
								)}
								<Tooltip label="Rate chat" placement="left">
									<IconButton
										icon={<FiStar />}
										size="sm"
										variant="ghost"
										color="white"
										onClick={() => setShowRating(!showRating)}
										aria-label="Rate chat"
										_hover={{ bg: "whiteAlpha.200" }}
									/>
								</Tooltip>
							</HStack>
						</Flex>

						{/* Rating Section */}
						<Collapse in={showRating}>
							<Box bg="gray.700" p={2.5}>
								<Text fontSize="xs" mb={2} color="gray.300">
									How was your experience?
								</Text>
								<HStack spacing={1}>
									{[1, 2, 3, 4, 5].map(rating => (
										<IconButton
											key={rating}
											icon={<FiStar />}
											size="sm"
											variant="ghost"
											color="yellow.400"
											onClick={() => handleRateChat(rating)}
											_hover={{ bg: "gray.600", transform: "scale(1.2)" }}
											aria-label={`Rate ${rating} stars`}
										/>
									))}
								</HStack>
							</Box>
						</Collapse>

						{/* Messages Area */}
						<VStack
							flex={1}
							overflowY="auto"
							p={4}
							spacing={4}
							align="stretch"
							bg="gray.900"
							h="calc(100% - 140px)"
							css={{
								"&::-webkit-scrollbar": {
									width: "4px",
								},
								"&::-webkit-scrollbar-track": {
									background: "transparent",
								},
								"&::-webkit-scrollbar-thumb": {
									background: "#4A5568",
									borderRadius: "2px",
								},
							}}
						>
							{messages.length === 0 && (
								<VStack spacing={4} justify="center" h="full" color="gray.500">
									<Icon as={FiMessageCircle} boxSize={12} />
									<Text textAlign="center" fontSize="sm">
										👋 Hey! I&apos;m Kaipula
										<br />
										Ask me about products, orders, or anything else!
									</Text>
								</VStack>
							)}

							{messages.map((msg, index) => {
								// Format message content - handle markdown-style bold
								const formatMessage = (text) => {
									// Split by **text** pattern for bold
									const parts = text.split(/(\*\*[^*]+\*\*)/g);
									return parts.map((part, i) => {
										if (part.startsWith('**') && part.endsWith('**')) {
											return (
												<Text key={i} as="span" fontWeight="bold">
													{part.slice(2, -2)}
												</Text>
											);
										}
										return <Text key={i} as="span">{part}</Text>;
									});
								};

								return (
									<MotionFlex
										key={index}
										justify={msg.role === "user" ? "flex-end" : "flex-start"}
										initial={{ opacity: 0, x: msg.role === "user" ? 20 : -20 }}
										animate={{ opacity: 1, x: 0 }}
										transition={{ duration: 0.3 }}
									>
										<Box
											maxW="85%"
											bg={msg.role === "user" ? "purple.600" : "gray.700"}
											color="white"
											px={3}
											py={2.5}
											borderRadius="xl"
											borderBottomRightRadius={msg.role === "user" ? "sm" : "xl"}
											borderBottomLeftRadius={msg.role === "user" ? "xl" : "sm"}
											boxShadow="md"
										>
											<Text fontSize="sm" whiteSpace="pre-wrap" lineHeight="1.5">
												{formatMessage(msg.content)}
											</Text>
											<Text fontSize="xs" opacity={0.6} mt={1}>
												{new Date(msg.timestamp).toLocaleTimeString([], {
													hour: "2-digit",
													minute: "2-digit",
												})}
											</Text>
										</Box>
									</MotionFlex>
								);
							})}

							{isLoading && (
								<Flex justify="flex-start">
									<HStack
										bg="gray.700"
										px={4}
										py={3}
										borderRadius="xl"
										borderBottomLeftRadius="sm"
									>
										<Spinner size="sm" color="purple.400" />
										<Text fontSize="sm" color="gray.400">
											Typing...
										</Text>
									</HStack>
								</Flex>
							)}

							<div ref={messagesEndRef} />
						</VStack>

						{/* Input Area */}
						<Box
							p={3}
							bg="gray.800"
							borderTop="1px"
							borderColor="gray.600"
						>
							<Flex gap={2}>
								<Input
									value={inputMessage}
									onChange={e => setInputMessage(e.target.value)}
									onKeyPress={handleKeyPress}
									placeholder="Type your message..."
									size="sm"
									bg="gray.700"
									border="1px"
									borderColor="gray.600"
									color="white"
									_placeholder={{ color: "gray.400" }}
									_focus={{
										borderColor: "purple.500",
										boxShadow: "0 0 0 1px var(--chakra-colors-purple-500)",
									}}
									disabled={isLoading}
								/>
								<IconButton
									icon={<FiSend />}
									onClick={handleSendMessage}
									colorScheme="purple"
									size="sm"
									isLoading={isLoading}
									isDisabled={!inputMessage.trim()}
									aria-label="Send message"
									_hover={{
										transform: "scale(1.05)",
									}}
								/>
							</Flex>
							<Text fontSize="xs" color="gray.500" mt={2} textAlign="center">
								Available 24/7 • Quick responses
							</Text>
						</Box>
					</MotionBox>
				)}
			</AnimatePresence>
		</>
	);
};

export default Chatbot;
