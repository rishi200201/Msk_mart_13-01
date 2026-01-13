import {
  Box,
  VStack,
  HStack,
  Text,
  Button,
  Badge,
  Radio,
  RadioGroup,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Divider,
  Icon,
  useToast,
  Spinner,
  Collapse,
  useDisclosure,
} from "@chakra-ui/react";
import { useState, useEffect } from "react";
import { FiGift, FiChevronDown, FiChevronUp } from "react-icons/fi";
import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";

const PrizeSelector = ({ subtotal, onPrizeSelect, currentPrizeId }) => {
  const { user } = useAuth();
  const [prizes, setPrizes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPrizeId, setSelectedPrizeId] = useState(currentPrizeId || "");
  const { isOpen, onToggle } = useDisclosure({ defaultIsOpen: true });
  const toast = useToast();

  useEffect(() => {
    const fetchPrizes = async () => {
      if (!user) return;
      
      try {
        setLoading(true);
        const response = await api.loyalty.getUnredeemedPrizes();
        
        if (response.data.success) {
          setPrizes(response.data.data.prizes || []);
        }
      } catch (error) {
        console.error("Error fetching prizes:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPrizes();
  }, [user]);

  const calculateDiscount = (prize) => {
    if (!prize) return 0;
    
    if (prize.prizeWon.discountType === "percentage") {
      return (subtotal * prize.prizeWon.discount) / 100;
    } else {
      // Flat discount
      return Math.min(prize.prizeWon.discount, subtotal);
    }
  };

  const handlePrizeSelect = (prizeId) => {
    setSelectedPrizeId(prizeId);
    const selectedPrize = prizes.find(p => p._id === prizeId);
    
    if (selectedPrize) {
      const discount = calculateDiscount(selectedPrize);
      onPrizeSelect(selectedPrize, discount);
      
      toast({
        title: "Prize Applied! 🎁",
        description: `You saved ₹${discount.toFixed(2)}`,
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    } else {
      onPrizeSelect(null, 0);
    }
  };

  const handleRemovePrize = () => {
    setSelectedPrizeId("");
    onPrizeSelect(null, 0);
    toast({
      title: "Prize Removed",
      description: "Prize discount has been removed",
      status: "info",
      duration: 2000,
      isClosable: true,
    });
  };

  if (!user) return null;

  if (loading) {
    return (
      <Box
        bg="gray.800"
        borderRadius="xl"
        border="1px"
        borderColor="purple.600"
        p={4}
      >
        <HStack spacing={3} justify="center">
          <Spinner size="sm" color="purple.500" />
          <Text color="gray.300">Loading prizes...</Text>
        </HStack>
      </Box>
    );
  }

  if (prizes.length === 0) {
    return (
      <Box
        bg="gray.800"
        borderRadius="xl"
        border="1px"
        borderColor="gray.700"
        p={4}
      >
        <Alert status="info" bg="transparent" p={0}>
          <AlertIcon color="blue.400" />
          <Box>
            <AlertTitle fontSize="sm" color="white">No prizes available</AlertTitle>
            <AlertDescription fontSize="xs" color="gray.400">
              Spin the lucky draw wheel to win discount vouchers!
            </AlertDescription>
          </Box>
        </Alert>
      </Box>
    );
  }

  return (
    <Box
      bg="gray.800"
      borderRadius="xl"
      border="2px"
      borderColor="purple.500"
      p={5}
      boxShadow="0 0 20px rgba(168, 85, 247, 0.3)"
    >
      <VStack spacing={4} align="stretch">
        {/* Header */}
        <HStack justify="space-between" cursor="pointer" onClick={onToggle}>
          <HStack spacing={3}>
            <Box
              p={2}
              borderRadius="lg"
              bgGradient="linear(to-r, purple.500, pink.500)"
            >
              <Icon as={FiGift} color="white" boxSize={5} />
            </Box>
            <VStack align="start" spacing={0}>
              <Text fontWeight="700" fontSize="lg" color="white">
                Apply Prize Discount
              </Text>
              <Text fontSize="xs" color="gray.400">
                {prizes.length} prize{prizes.length !== 1 ? "s" : ""} available
              </Text>
            </VStack>
          </HStack>
          <Icon as={isOpen ? FiChevronUp : FiChevronDown} color="purple.400" boxSize={5} />
        </HStack>

        <Collapse in={isOpen}>
          <VStack spacing={3} align="stretch">
            <Divider borderColor="gray.700" />

            {/* Prize List */}
            <RadioGroup value={selectedPrizeId} onChange={handlePrizeSelect}>
              <VStack spacing={2} align="stretch">
                {prizes.map((prize) => {
                  const discount = calculateDiscount(prize);
                  const isSelected = selectedPrizeId === prize._id;

                  return (
                    <Box
                      key={prize._id}
                      p={3}
                      borderRadius="lg"
                      bg={isSelected ? "purple.900" : "gray.700"}
                      border="2px"
                      borderColor={isSelected ? "purple.500" : "transparent"}
                      cursor="pointer"
                      transition="all 0.2s"
                      _hover={{
                        borderColor: "purple.500",
                        transform: "translateX(4px)",
                      }}
                      onClick={() => handlePrizeSelect(prize._id)}
                    >
                      <HStack justify="space-between" align="start">
                        <HStack spacing={3} flex={1}>
                          <Radio value={prize._id} colorScheme="purple" />
                          <VStack align="start" spacing={1}>
                            <HStack spacing={2}>
                              <Text fontSize="lg">{prize.prizeWon.icon}</Text>
                              <Text fontWeight="600" fontSize="sm" color="white">
                                {prize.prizeWon.name}
                              </Text>
                            </HStack>
                            <Text fontSize="xs" color="gray.400">
                              Save ₹{discount.toFixed(2)} on this order
                            </Text>
                          </VStack>
                        </HStack>
                        <Badge
                          colorScheme={isSelected ? "purple" : "gray"}
                          fontSize="md"
                          px={3}
                          py={1}
                          borderRadius="full"
                        >
                          {prize.prizeWon.discountType === "percentage"
                            ? `${prize.prizeWon.discount}%`
                            : `₹${prize.prizeWon.discount}`}
                        </Badge>
                      </HStack>
                    </Box>
                  );
                })}
              </VStack>
            </RadioGroup>

            {selectedPrizeId && (
              <>
                <Divider borderColor="gray.700" />
                <HStack justify="space-between">
                  <Button
                    size="sm"
                    variant="ghost"
                    colorScheme="red"
                    onClick={handleRemovePrize}
                  >
                    Remove Prize
                  </Button>
                  <HStack spacing={2}>
                    <Text fontSize="sm" color="gray.400">
                      You save:
                    </Text>
                    <Text fontSize="lg" fontWeight="700" color="green.400">
                      ₹
                      {calculateDiscount(
                        prizes.find((p) => p._id === selectedPrizeId)
                      ).toFixed(2)}
                    </Text>
                  </HStack>
                </HStack>
              </>
            )}

            {!selectedPrizeId && (
              <Alert status="warning" bg="orange.900" borderRadius="lg" p={3}>
                <AlertIcon color="orange.400" />
                <AlertDescription fontSize="xs" color="orange.200">
                  Select a prize to apply discount to your order
                </AlertDescription>
              </Alert>
            )}
          </VStack>
        </Collapse>
      </VStack>
    </Box>
  );
};

export default PrizeSelector;
