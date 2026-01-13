import {
	Box,
	VStack,
	HStack,
	Radio,
	RadioGroup,
	FormControl,
	FormLabel,
	Select,
	Input,
	Text,
	Icon,
	Card,
	CardBody,
	Flex,
	Badge,
} from "@chakra-ui/react";
import { useState, useEffect } from "react";
import { FiClock, FiTruck, FiMapPin } from "react-icons/fi";
import PropTypes from "prop-types";

const DeliveryTypeSelector = ({ onChange, initialData = null }) => {
	const [deliveryType, setDeliveryType] = useState(initialData?.deliveryType || "self");
	const [pickupTimeSlot, setPickupTimeSlot] = useState(initialData?.pickupTimeSlot || "");
	const [deliveryDistance, setDeliveryDistance] = useState(initialData?.deliveryDistance || "");
	
	const cardBg = "gray.800";
	const borderColor = "gray.600";
	const textColor = "gray.300";
	const headingColor = "white";
	const selectedBg = "purple.900";
	const selectedBorder = "purple.400";

	// Generate time slots from 9 AM to 9 PM
	const generateTimeSlots = () => {
		const slots = [];
		for (let hour = 9; hour <= 21; hour++) {
			const time = hour > 12 ? `${hour - 12}:00 PM` : hour === 12 ? "12:00 PM" : `${hour}:00 AM`;
			const time30 = hour > 12 ? `${hour - 12}:30 PM` : hour === 12 ? "12:30 PM" : `${hour}:30 AM`;
			slots.push(time);
			if (hour < 21) slots.push(time30);
		}
		return slots;
	};

	const timeSlots = generateTimeSlots();

	// Calculate delivery charge (3km free, ₹15 per km after that)
	const calculateDeliveryCharge = (distance) => {
		const dist = parseFloat(distance) || 0;
		if (dist <= 3) return 0;
		return (dist - 3) * 15;
	};

	const deliveryCharge = deliveryType === "home" ? calculateDeliveryCharge(deliveryDistance) : 0;

	// Notify parent component whenever values change
	useEffect(() => {
		if (onChange) {
			onChange({
				deliveryType,
				pickupTimeSlot: deliveryType === "self" ? pickupTimeSlot : null,
				deliveryDistance: deliveryType === "home" ? parseFloat(deliveryDistance) || 0 : 0,
				deliveryCharge,
			});
		}
	}, [deliveryType, pickupTimeSlot, deliveryDistance, deliveryCharge, onChange]);

	return (
		<Card bg={cardBg} borderRadius="xl" border="1px" borderColor={borderColor}>
			<CardBody p={6}>
				<VStack spacing={6} align="stretch">
					<FormControl>
						<FormLabel color={headingColor} fontWeight="600" mb={4}>
							<HStack>
								<Icon as={FiTruck} />
								<Text>Delivery Type</Text>
							</HStack>
						</FormLabel>
						<RadioGroup onChange={setDeliveryType} value={deliveryType}>
							<VStack spacing={3} align="stretch">
								{/* Self Pickup Option */}
								<Box
									p={4}
									borderRadius="lg"
									border="2px"
									borderColor={deliveryType === "self" ? selectedBorder : borderColor}
									bg={deliveryType === "self" ? selectedBg : "transparent"}
									cursor="pointer"
									onClick={() => setDeliveryType("self")}
									transition="all 0.2s"
									_hover={{ borderColor: selectedBorder }}
								>
									<Flex justify="space-between" align="center">
										<HStack spacing={3}>
											<Radio value="self" colorScheme="purple">
												<VStack align="start" spacing={0}>
													<HStack>
														<Icon as={FiMapPin} color="purple.400" />
														<Text fontWeight="600" color={headingColor}>
															Self Pickup
														</Text>
														<Badge colorScheme="green" fontSize="xs">
															FREE
														</Badge>
													</HStack>
													<Text fontSize="sm" color={textColor}>
														Pick up from store
													</Text>
												</VStack>
											</Radio>
										</HStack>
									</Flex>
								</Box>

								{/* Home Delivery Option */}
								<Box
									p={4}
									borderRadius="lg"
									border="2px"
									borderColor={deliveryType === "home" ? selectedBorder : borderColor}
									bg={deliveryType === "home" ? selectedBg : "transparent"}
									cursor="pointer"
									onClick={() => setDeliveryType("home")}
									transition="all 0.2s"
									_hover={{ borderColor: selectedBorder }}
								>
									<Flex justify="space-between" align="center">
										<HStack spacing={3}>
											<Radio value="home" colorScheme="purple">
												<VStack align="start" spacing={0}>
													<HStack>
														<Icon as={FiTruck} color="purple.400" />
														<Text fontWeight="600" color={headingColor}>
															Home Delivery
														</Text>
													</HStack>
													<Text fontSize="sm" color={textColor}>
														Free up to 3km, ₹15/km after
													</Text>
												</VStack>
											</Radio>
										</HStack>
									</Flex>
								</Box>
							</VStack>
						</RadioGroup>
					</FormControl>

					{/* Self Pickup - Time Slot Selection */}
					{deliveryType === "self" && (
						<FormControl isRequired>
							<FormLabel color={headingColor} fontSize="sm">
								<HStack>
									<Icon as={FiClock} />
									<Text>Select Pickup Time Slot</Text>
								</HStack>
							</FormLabel>
							<Select
								placeholder="Choose a time slot"
								value={pickupTimeSlot}
								onChange={(e) => setPickupTimeSlot(e.target.value)}
								borderRadius="lg"
								focusBorderColor="purple.400"
								bg="gray.700"
							>
								{timeSlots.map((slot) => (
									<option key={slot} value={slot}>
										{slot}
									</option>
								))}
							</Select>
							<Text fontSize="xs" color={textColor} mt={2}>
								Store hours: 9:00 AM - 9:00 PM
							</Text>
						</FormControl>
					)}

					{/* Home Delivery - Distance Input */}
					{deliveryType === "home" && (
						<VStack spacing={3} align="stretch">
							<FormControl isRequired>
								<FormLabel color={headingColor} fontSize="sm">
									<HStack>
										<Icon as={FiMapPin} />
										<Text>Delivery Distance (in km)</Text>
									</HStack>
								</FormLabel>
								<Input
									type="number"
									step="0.1"
									min="0"
									placeholder="Enter distance in km"
									value={deliveryDistance}
									onChange={(e) => setDeliveryDistance(e.target.value)}
									borderRadius="lg"
									focusBorderColor="purple.400"
									bg="gray.700"
								/>
								<Text fontSize="xs" color={textColor} mt={2}>
									First 3 km is free, ₹15 per km after that
								</Text>
							</FormControl>

							{/* Delivery Charge Display */}
							{deliveryDistance && (
								<Box
									p={3}
									borderRadius="lg"
									bg="purple.900"
									border="1px"
									borderColor="purple.400"
								>
									<HStack justify="space-between">
										<Text fontSize="sm" color={textColor}>
											Delivery Charge:
										</Text>
										<Text fontSize="lg" fontWeight="bold" color="green.400">
											{deliveryCharge === 0 ? (
												<Badge colorScheme="green">FREE</Badge>
											) : (
												`₹${deliveryCharge.toFixed(2)}`
											)}
										</Text>
									</HStack>
									{parseFloat(deliveryDistance) > 3 && (
										<Text fontSize="xs" color="purple.300" mt={1}>
											Extra {(parseFloat(deliveryDistance) - 3).toFixed(1)} km × ₹15 = ₹
											{deliveryCharge.toFixed(2)}
										</Text>
									)}
								</Box>
							)}
						</VStack>
					)}
				</VStack>
			</CardBody>
		</Card>
	);
};

DeliveryTypeSelector.propTypes = {
	onChange: PropTypes.func.isRequired,
	initialData: PropTypes.shape({
		deliveryType: PropTypes.string,
		pickupTimeSlot: PropTypes.string,
		deliveryDistance: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
	}),
};

export default DeliveryTypeSelector;
