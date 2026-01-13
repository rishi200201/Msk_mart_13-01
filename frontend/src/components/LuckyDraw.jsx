import { 
  Container, VStack, Box, Heading, Text, Button, SimpleGrid, Icon,
  HStack, Badge, useToast, Stat, StatLabel, StatNumber, StatHelpText, Divider,
  Table, Thead, Tbody, Tr, Th, Td, Spinner, Alert, AlertIcon, AlertTitle, AlertDescription,
} from "@chakra-ui/react";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FaGift, FaTrophy, FaDice, FaSpinner, FaCoins, FaHistory, FaTicketAlt, FaLock } from "react-icons/fa";
import { useAuth } from "../hooks/useAuth";
import { api } from "../services/api";

const MotionBox = motion(Box);

export const LuckyDraw = () => {
  const { user } = useAuth();
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState(null);
  const [loyaltyData, setLoyaltyData] = useState(null);
  const [prizes, setPrizes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rotation, setRotation] = useState(0);
  const toast = useToast();

  const bgColor = "gray.900", cardBg = "gray.800", borderColor = "gray.700";
  const textColor = "gray.300", headingColor = "white", prizeItemBg = "gray.700";
  const termsBg = "gray.700", winnerPrizeBg = "purple.900";

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const prizesRes = await api.loyalty.getPrizes();
        if (prizesRes.data.success) setPrizes(prizesRes.data.data.prizes);
        
        if (user) {
          const loyaltyRes = await api.loyalty.getDetails();
          if (loyaltyRes.data.success) {
            setLoyaltyData(loyaltyRes.data.data);
          }
        }
      } catch (error) {
        console.error("Error:", error);
        toast({
          title: "Error",
          description: "Failed to load loyalty data",
          status: "error",
          duration: 3000,
          isClosable: true
        });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user, toast]);

  // Listen for loyalty points updates from other components
  useEffect(() => {
    const handleLoyaltyUpdate = async (event) => {
      const newPoints = event.detail?.points;
      if (user && newPoints !== undefined) {
        // Recalculate available spins
        const availableSpins = Math.floor(newPoints / 100);
        const pointsForNextSpin = 100 - (newPoints % 100);
        
        // Update loyalty data
        setLoyaltyData(prev => ({
          ...prev,
          loyaltyPoints: newPoints,
          availableSpins,
          pointsForNextSpin
        }));
      }
    };

    window.addEventListener('loyaltyPointsUpdated', handleLoyaltyUpdate);
    return () => window.removeEventListener('loyaltyPointsUpdated', handleLoyaltyUpdate);
  }, [user]);

  const handleSpin = async () => {
    if (!user) {
      toast({ title: "Login Required", description: "Please log in to spin the wheel", status: "warning", duration: 3000, isClosable: true });
      return;
    }
    if (!loyaltyData || loyaltyData.availableSpins < 1) {
      toast({ 
        title: "Insufficient Points", 
        description: `You need ${loyaltyData?.pointsForNextSpin || 100} more points to spin`, 
        status: "warning", 
        duration: 3000,
        isClosable: true 
      });
      return;
    }
    try {
      setIsSpinning(true);
      setWinner(null);
      
      const response = await api.loyalty.spin();
      
      if (response.data.success) {
        const wonPrize = response.data.data.prize;
        
        // Calculate rotation to land on the winning prize
        const prizeIndex = prizes.findIndex(p => p.id === wonPrize.id);
        if (prizeIndex === -1) {
          console.error("Prize not found in prizes array");
          toast({
            title: "Error",
            description: "Failed to determine prize. Please contact support.",
            status: "error",
            duration: 3000
          });
          setIsSpinning(false);
          return;
        }
        
        const segmentAngle = 360 / prizes.length;
        // Calculate the angle to the center of the winning segment
        const targetAngle = (segmentAngle * prizeIndex) + (segmentAngle / 2);
        // Add multiple full rotations (5 spins) plus the target angle
        // Subtract from 360 to account for pointer being at top
        const spins = 5;
        const finalRotation = rotation + (360 * spins) + (360 - targetAngle);
        
        // Start spinning
        setRotation(finalRotation);
        
        // Wait for animation to complete (4 seconds)
        setTimeout(() => {
          setWinner(wonPrize);
          setIsSpinning(false);
          
          // Update loyalty data with remaining points and available spins
          const remainingPoints = response.data.data.remainingPoints;
          const availableSpins = Math.floor(remainingPoints / 100);
          const pointsForNextSpin = 100 - (remainingPoints % 100);
          
          setLoyaltyData(prev => {
            // Get the new spin entry to add to history
            const newSpin = {
              _id: Date.now().toString(), // Temporary ID
              spinDate: new Date(),
              prizeWon: wonPrize,
              pointsUsed: 100,
              redeemed: false
            };
            
            return { 
              ...prev, 
              loyaltyPoints: remainingPoints, 
              availableSpins,
              pointsForNextSpin,
              spinHistory: [newSpin, ...(prev.spinHistory || [])].slice(0, 10), // Keep last 10
              unredeemedPrizes: [...(prev.unredeemedPrizes || []), newSpin]
            };
          });
          
          // Dispatch event to update navbar and other components
          window.dispatchEvent(new CustomEvent('loyaltyPointsUpdated', { 
            detail: { points: remainingPoints } 
          }));
          
          toast({ 
            title: "🎉 Congratulations!", 
            description: `You won: ${wonPrize.name}!`,
            status: "success", 
            duration: 6000,
            isClosable: true,
            position: "top"
          });
        }, 4000);
      }
    } catch (error) {
      setIsSpinning(false);
      console.error("Spin error:", error);
      const errorMessage = error.response?.data?.message || "Failed to spin. Please try again.";
      toast({ 
        title: "Error", 
        description: errorMessage, 
        status: "error", 
        duration: 4000,
        isClosable: true
      });
    }
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

  if (loading) return (
    <Box bg={bgColor} py={24} minH="100vh" display="flex" alignItems="center" justifyContent="center">
      <VStack spacing={4}><Spinner size="xl" color="purple.500" /><Text color={textColor}>Loading...</Text></VStack>
    </Box>
  );

  return (
    <Box id="LuckyDraw" bg={bgColor} py={{ base: 16, md: 24 }}>
      <Container maxW="container.xl">
        <VStack spacing={12}>
          <MotionBox initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} textAlign="center">
            <VStack spacing={4}>
              <Box p={4} borderRadius="full" bgGradient="linear(135deg, yellow.400, orange.500)" color="white">
                <Icon as={FaGift} boxSize={10} />
              </Box>
              <Heading fontSize={{ base: "3xl", md: "5xl" }} fontWeight="900">
                <Text as="span" bgGradient="linear(135deg, yellow.400, pink.500, purple.600)" bgClip="text">Lucky Draw</Text>{" "}
                <Text as="span" color={headingColor}>Loyalty Rewards</Text>
              </Heading>
              <Text fontSize={{ base: "lg", md: "xl" }} color={textColor} maxW="3xl">
                Earn 10 points for every ₹500 spent! Collect 100 points to spin!
              </Text>
            </VStack>
          </MotionBox>

          {!user && (
            <Alert status="info" borderRadius="xl" bg={cardBg} border="1px" borderColor="blue.500">
              <AlertIcon color="blue.500" />
              <Box>
                <AlertTitle color={headingColor}>Login to Participate!</AlertTitle>
                <AlertDescription color={textColor}>Sign in to earn loyalty points.</AlertDescription>
              </Box>
            </Alert>
          )}

          {user && loyaltyData && (
            <SimpleGrid columns={{ base: 1, md: 4 }} spacing={6} w="full">
              <MotionBox
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1, duration: 0.5 }}
                bg={cardBg} 
                borderRadius="xl" 
                border="1px" 
                borderColor={borderColor} 
                p={6} 
                textAlign="center"
                _hover={{
                  transform: "translateY(-5px)",
                  boxShadow: "0 10px 30px rgba(250, 204, 21, 0.3)",
                  borderColor: "yellow.500",
                }}
                sx={{ transition: "all 0.3s ease" }}
              >
                <Stat>
                  <StatLabel color={textColor}><HStack justify="center" spacing={2}><Icon as={FaCoins} color="yellow.500" /><Text>Your Points</Text></HStack></StatLabel>
                  <StatNumber color="yellow.400" fontSize="3xl">{loyaltyData.loyaltyPoints}</StatNumber>
                  <StatHelpText color={textColor}>{loyaltyData.pointsForNextSpin} more for next spin</StatHelpText>
                </Stat>
              </MotionBox>
              <MotionBox
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                bg={cardBg} 
                borderRadius="xl" 
                border="1px" 
                borderColor={borderColor} 
                p={6} 
                textAlign="center"
                _hover={{
                  transform: "translateY(-5px)",
                  boxShadow: "0 10px 30px rgba(168, 85, 247, 0.3)",
                  borderColor: "purple.500",
                }}
                sx={{ transition: "all 0.3s ease" }}
              >
                <Stat>
                  <StatLabel color={textColor}><HStack justify="center" spacing={2}><Icon as={FaDice} color="purple.500" /><Text>Available Spins</Text></HStack></StatLabel>
                  <StatNumber color="purple.400" fontSize="3xl">{loyaltyData.availableSpins}</StatNumber>
                  <StatHelpText color={textColor}>Ready to use</StatHelpText>
                </Stat>
              </MotionBox>
              <MotionBox
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.5 }}
                bg={cardBg} 
                borderRadius="xl" 
                border="1px" 
                borderColor={borderColor} 
                p={6} 
                textAlign="center"
                _hover={{
                  transform: "translateY(-5px)",
                  boxShadow: "0 10px 30px rgba(34, 197, 94, 0.3)",
                  borderColor: "green.500",
                }}
                sx={{ transition: "all 0.3s ease" }}
              >
                <Stat>
                  <StatLabel color={textColor}><HStack justify="center" spacing={2}><Icon as={FaTrophy} color="green.500" /><Text>Total Spent</Text></HStack></StatLabel>
                  <StatNumber color="green.400" fontSize="3xl">₹{loyaltyData.totalSpent}</StatNumber>
                  <StatHelpText color={textColor}>Lifetime</StatHelpText>
                </Stat>
              </MotionBox>
              <MotionBox
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                bg={cardBg} 
                borderRadius="xl" 
                border="1px" 
                borderColor={borderColor} 
                p={6} 
                textAlign="center"
                _hover={{
                  transform: "translateY(-5px)",
                  boxShadow: "0 10px 30px rgba(236, 72, 153, 0.3)",
                  borderColor: "pink.500",
                }}
                sx={{ transition: "all 0.3s ease" }}
              >
                <Stat>
                  <StatLabel color={textColor}><HStack justify="center" spacing={2}><Icon as={FaTicketAlt} color="pink.500" /><Text>Prizes</Text></HStack></StatLabel>
                  <StatNumber color="pink.400" fontSize="3xl">{loyaltyData.unredeemedPrizes?.length || 0}</StatNumber>
                  <StatHelpText color={textColor}>Unredeemed</StatHelpText>
                </Stat>
              </MotionBox>
            </SimpleGrid>
          )}

          <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={12} w="full">
            <Box bg={cardBg} borderRadius="2xl" border="1px" borderColor={borderColor} p={8}>
              <VStack spacing={6} align="stretch">
                <HStack spacing={3}><Icon as={FaDice} color="purple.500" boxSize={6} /><Heading size="lg" color={headingColor}>Spin the Wheel</Heading></HStack>
                {user ? (
                  <>
                    {/* Spinning Wheel Visual */}
                    <Box position="relative" display="flex" justifyContent="center" alignItems="center" py={10}>
                      {/* Outer Glow Effect */}
                      <Box
                        position="absolute"
                        width={{ base: "320px", md: "380px" }}
                        height={{ base: "320px", md: "380px" }}
                        borderRadius="full"
                        bgGradient="radial(circle, purple.500 0%, transparent 70%)"
                        opacity={isSpinning ? 0.6 : 0.3}
                        animation={isSpinning ? "pulse 0.5s infinite" : "none"}
                        filter="blur(30px)"
                        style={{
                          transition: "opacity 0.3s ease",
                        }}
                      />
                      
                      {/* Pointer/Arrow at top - Enhanced */}
                      <MotionBox
                        position="absolute"
                        top="-10px"
                        left="50%"
                        transform="translateX(-50%)"
                        zIndex={10}
                        animate={isSpinning ? { 
                          scale: [1, 1.2, 1],
                          rotate: [0, 10, -10, 0] 
                        } : { scale: 1 }}
                        transition={{ duration: 0.3, repeat: isSpinning ? Infinity : 0 }}
                      >
                        <Box
                          width="0"
                          height="0"
                          borderLeft="25px solid transparent"
                          borderRight="25px solid transparent"
                          borderTop="45px solid"
                          borderTopColor="yellow.400"
                          filter="drop-shadow(0 4px 15px rgba(250, 204, 21, 0.9)) drop-shadow(0 0 25px rgba(168, 85, 247, 0.6))"
                          position="relative"
                        >
                          {/* Inner triangle for depth */}
                          <Box
                            position="absolute"
                            top="-40px"
                            left="-15px"
                            width="0"
                            height="0"
                            borderLeft="15px solid transparent"
                            borderRight="15px solid transparent"
                            borderTop="35px solid"
                            borderTopColor="yellow.300"
                          />
                        </Box>
                      </MotionBox>
                      
                      {/* Wheel Container with Frame */}
                      <Box
                        position="relative"
                        width={{ base: "300px", md: "360px" }}
                        height={{ base: "300px", md: "360px" }}
                      >
                        {/* Decorative outer ring */}
                        <Box
                          position="absolute"
                          width="100%"
                          height="100%"
                          borderRadius="full"
                          border="6px solid"
                          borderColor="yellow.400"
                          boxShadow="0 0 30px rgba(250, 204, 21, 0.5), inset 0 0 30px rgba(250, 204, 21, 0.2)"
                          _before={{
                            content: '""',
                            position: 'absolute',
                            top: '-10px',
                            left: '-10px',
                            right: '-10px',
                            bottom: '-10px',
                            borderRadius: 'full',
                            border: '3px solid',
                            borderColor: 'purple.500',
                            opacity: 0.5,
                          }}
                        />
                        
                        {/* Wheel */}
                        <Box
                          position="absolute"
                          width="calc(100% - 20px)"
                          height="calc(100% - 20px)"
                          top="10px"
                          left="10px"
                          borderRadius="full"
                          overflow="hidden"
                          bg="gray.800"
                          boxShadow="inset 0 0 50px rgba(0, 0, 0, 0.8), 0 10px 50px rgba(0, 0, 0, 0.5)"
                          style={{
                            transform: `rotate(${rotation}deg)`,
                            transition: isSpinning ? 'transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)' : 'none',
                          }}
                        >
                          {/* Prize Segments with gradients */}
                          {prizes.map((prize, index) => {
                            const totalPrizes = prizes.length;
                            const segmentAngle = 360 / totalPrizes;
                            const rotation = segmentAngle * index;
                            const gradients = [
                              'linear-gradient(135deg, #9333ea 0%, #7c3aed 100%)',
                              'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
                              'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                              'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                              'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
                              'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                            ];
                            
                            return (
                              <Box
                                key={prize.id}
                                position="absolute"
                                top="50%"
                                left="50%"
                                width="50%"
                                height="50%"
                                transformOrigin="0 0"
                                style={{
                                  transform: `rotate(${rotation}deg) skewY(-${90 - segmentAngle}deg)`,
                                  background: gradients[index % gradients.length],
                                  clipPath: 'polygon(0 0, 100% 0, 100% 100%)',
                                  borderTop: index % 2 === 0 ? '1px solid rgba(255, 255, 255, 0.2)' : 'none',
                                  borderRight: '1px solid rgba(0, 0, 0, 0.2)',
                                }}
                              >
                                {/* Prize Icon with better positioning */}
                                <Text
                                  position="absolute"
                                  top="35%"
                                  left="65%"
                                  fontSize="3xl"
                                  style={{
                                    transform: `skewY(${90 - segmentAngle}deg) rotate(${segmentAngle/2}deg)`,
                                    filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.5))',
                                  }}
                                >
                                  {prize.icon}
                                </Text>
                                
                                {/* Prize name text */}
                                <Text
                                  position="absolute"
                                  top="55%"
                                  left="50%"
                                  fontSize="xs"
                                  fontWeight="bold"
                                  color="white"
                                  textShadow="0 2px 4px rgba(0, 0, 0, 0.8)"
                                  whiteSpace="nowrap"
                                  style={{
                                    transform: `skewY(${90 - segmentAngle}deg) rotate(${segmentAngle/2}deg) translateX(-50%)`,
                                  }}
                                >
                                  {prize.discount}{prize.type === 'percentage' ? '%' : '₹'}
                                </Text>
                              </Box>
                            );
                          })}
                          
                          {/* Decorative dots around the wheel */}
                          {Array.from({ length: prizes.length * 2 }).map((_, i) => (
                            <Box
                              key={`dot-${i}`}
                              position="absolute"
                              top="50%"
                              left="50%"
                              width="8px"
                              height="8px"
                              borderRadius="full"
                              bg="yellow.300"
                              boxShadow="0 0 10px rgba(250, 204, 21, 0.8)"
                              style={{
                                transform: `rotate(${(360 / (prizes.length * 2)) * i}deg) translateY(-135px)`,
                                transformOrigin: '0 0',
                              }}
                            />
                          ))}
                          
                          {/* Center Circle - Enhanced */}
                          <Box
                            position="absolute"
                            top="50%"
                            left="50%"
                            transform="translate(-50%, -50%)"
                            width="90px"
                            height="90px"
                            borderRadius="full"
                            bgGradient="linear(135deg, purple.600, pink.600)"
                            border="6px solid"
                            borderColor="yellow.400"
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                            fontSize="3xl"
                            zIndex={5}
                            boxShadow="0 0 30px rgba(250, 204, 21, 0.8), inset 0 0 20px rgba(0, 0, 0, 0.3)"
                            _before={{
                              content: '""',
                              position: 'absolute',
                              top: '-3px',
                              left: '-3px',
                              right: '-3px',
                              bottom: '-3px',
                              borderRadius: 'full',
                              border: '2px solid',
                              borderColor: 'white',
                              opacity: 0.5,
                            }}
                          >
                            <Text
                              filter="drop-shadow(0 0 10px rgba(255, 255, 255, 0.8))"
                              animation={isSpinning ? "spin 1s linear infinite" : "none"}
                            >
                              🎯
                            </Text>
                          </Box>
                        </Box>
                        
                        {/* Spinning particles effect */}
                        {isSpinning && (
                          <>
                            {Array.from({ length: 8 }).map((_, i) => (
                              <MotionBox
                                key={`particle-${i}`}
                                position="absolute"
                                top="50%"
                                left="50%"
                                width="6px"
                                height="6px"
                                borderRadius="full"
                                bgGradient="linear(to-r, yellow.400, pink.500)"
                                initial={{ scale: 0, x: 0, y: 0 }}
                                animate={{
                                  scale: [0, 1, 0],
                                  x: [0, Math.cos((i / 8) * Math.PI * 2) * 100],
                                  y: [0, Math.sin((i / 8) * Math.PI * 2) * 100],
                                  opacity: [1, 0],
                                }}
                                transition={{
                                  duration: 1,
                                  repeat: Infinity,
                                  delay: i * 0.125,
                                }}
                              />
                            ))}
                          </>
                        )}
                      </Box>
                    </Box>

                    {/* Result Display */}
                    {winner && !isSpinning && (
                      <MotionBox
                        initial={{ scale: 0, opacity: 0, rotateY: 180 }}
                        animate={{ scale: 1, opacity: 1, rotateY: 0 }}
                        transition={{ duration: 0.6, type: "spring", bounce: 0.5 }}
                        bg={winnerPrizeBg}
                        borderRadius="2xl"
                        border="3px"
                        borderColor="purple.400"
                        p={8}
                        textAlign="center"
                        position="relative"
                        overflow="hidden"
                        boxShadow="0 0 40px rgba(168, 85, 247, 0.6), 0 10px 50px rgba(0, 0, 0, 0.3)"
                      >
                        {/* Confetti elements */}
                        {Array.from({ length: 20 }).map((_, i) => (
                          <Box
                            key={`confetti-${i}`}
                            position="absolute"
                            top="-10px"
                            left={`${Math.random() * 100}%`}
                            width="8px"
                            height="8px"
                            borderRadius={Math.random() > 0.5 ? "full" : "0"}
                            bg={['yellow.400', 'pink.400', 'purple.400', 'blue.400', 'green.400'][Math.floor(Math.random() * 5)]}
                            animation={`confetti ${2 + Math.random() * 2}s ease-out ${Math.random() * 0.5}s`}
                            style={{
                              animationFillMode: 'forwards',
                            }}
                          />
                        ))}
                        
                        <VStack spacing={4} position="relative" zIndex={1}>
                          <MotionBox
                            animate={{ 
                              rotate: [0, 10, -10, 10, 0],
                              scale: [1, 1.1, 1, 1.1, 1]
                            }}
                            transition={{ duration: 0.5, delay: 0.3 }}
                          >
                            <Text fontSize="6xl" filter="drop-shadow(0 0 20px rgba(255, 255, 255, 0.5))">
                              {winner.icon}
                            </Text>
                          </MotionBox>
                          
                          <MotionBox
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.4 }}
                          >
                            <Heading 
                              size="lg" 
                              color={headingColor}
                              bgGradient="linear(to-r, yellow.400, pink.400)"
                              bgClip="text"
                              fontWeight="extrabold"
                            >
                              🎉 Congratulations! 🎉
                            </Heading>
                          </MotionBox>
                          
                          <MotionBox
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.5 }}
                          >
                            <Text fontWeight="bold" color="white" fontSize="2xl">
                              You Won!
                            </Text>
                            <Text fontWeight="semibold" color="purple.200" fontSize="lg" mt={2}>
                              {winner.name}
                            </Text>
                          </MotionBox>
                          
                          <MotionBox
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.6, type: "spring" }}
                          >
                            <Badge 
                              colorScheme="purple" 
                              fontSize="2xl" 
                              p={4} 
                              borderRadius="xl"
                              boxShadow="0 4px 20px rgba(168, 85, 247, 0.5)"
                              bgGradient="linear(to-r, purple.500, pink.500)"
                            >
                              {winner.type === 'percentage' ? `${winner.discount}% OFF` : `₹${winner.discount} OFF`}
                            </Badge>
                          </MotionBox>
                          
                          <Text fontSize="sm" color="purple.300" fontStyle="italic" mt={2}>
                            Use this code on your next purchase!
                          </Text>
                        </VStack>
                      </MotionBox>
                    )}

                    <Button
                      leftIcon={isSpinning ? <Icon as={FaSpinner} className="animate-spin" /> : <Icon as={FaDice} />}
                      bgGradient="linear(135deg, purple.500, pink.500)"
                      color="white"
                      size="lg"
                      borderRadius="xl"
                      py={8}
                      fontSize="xl"
                      fontWeight="extrabold"
                      isDisabled={isSpinning || !loyaltyData || loyaltyData.availableSpins < 1}
                      onClick={handleSpin}
                      position="relative"
                      overflow="hidden"
                      _hover={{ 
                        bgGradient: "linear(135deg, purple.600, pink.600)",
                        transform: "translateY(-4px) scale(1.02)",
                        boxShadow: "0 15px 35px rgba(168, 85, 247, 0.5), 0 0 50px rgba(236, 72, 153, 0.3)"
                      }}
                      _active={{
                        transform: "translateY(-2px) scale(0.98)",
                      }}
                      _before={{
                        content: '""',
                        position: 'absolute',
                        top: '0',
                        left: '-100%',
                        width: '100%',
                        height: '100%',
                        background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent)',
                        transition: 'left 0.5s',
                      }}
                      _after={{
                        content: '""',
                        position: 'absolute',
                        inset: '0',
                        borderRadius: 'xl',
                        padding: '2px',
                        background: 'linear-gradient(135deg, yellow.400, pink.400, purple.600)',
                        WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                        WebkitMaskComposite: 'xor',
                        maskComposite: 'exclude',
                        opacity: 0.7,
                        animation: isSpinning ? 'none' : 'rainbow-glow 3s ease-in-out infinite',
                      }}
                      boxShadow="0 8px 25px rgba(168, 85, 247, 0.4), 0 0 30px rgba(236, 72, 153, 0.2)"
                      transition="all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
                      sx={{
                        '&:hover::before': {
                          left: '100%',
                        }
                      }}
                    >
                      <Text position="relative" zIndex={1} textShadow="0 2px 10px rgba(0, 0, 0, 0.3)">
                        {isSpinning ? "🎲 Spinning..." : loyaltyData?.availableSpins > 0 ? `🎰 SPIN NOW! (${loyaltyData.availableSpins} Left)` : "🔒 Need More Points"}
                      </Text>
                    </Button>
                    
                    <Box p={4} bg={termsBg} borderRadius="xl">
                      <VStack spacing={2} align="start">
                        <Text fontSize="sm" fontWeight="bold" color={headingColor}>How to Earn:</Text>
                        <Text fontSize="xs" color={textColor}>• Earn 10 points for every ₹500 spent</Text>
                        <Text fontSize="xs" color={textColor}>• Collect 100 points to spin once</Text>
                        <Text fontSize="xs" color={textColor}>• Win discount vouchers</Text>
                      </VStack>
                    </Box>
                  </>
                ) : (
                  <VStack spacing={4} py={8}>
                    <Icon as={FaLock} boxSize={12} color="gray.500" />
                    <Text color={textColor} textAlign="center">Please log in to participate</Text>
                    <Button colorScheme="purple" size="lg" onClick={() => window.location.href = '/login'}>Login Now</Button>
                  </VStack>
                )}
              </VStack>
            </Box>

            <VStack spacing={6} align="stretch">
              <Box bg={cardBg} borderRadius="2xl" border="1px" borderColor={borderColor} p={8} position="relative" overflow="hidden">
                {/* Background animation effect */}
                <Box
                  position="absolute"
                  top="0"
                  left="0"
                  right="0"
                  bottom="0"
                  bgGradient="radial(circle at 30% 20%, purple.900 0%, transparent 50%)"
                  opacity={isSpinning ? 0.4 : 0.2}
                  pointerEvents="none"
                  transition="opacity 0.5s ease"
                />
                <VStack spacing={6} align="stretch" position="relative" zIndex={1}>
                  <HStack spacing={3}><Icon as={FaTrophy} color="yellow.500" boxSize={6} /><Heading size="md" color={headingColor}>Prizes</Heading></HStack>
                  <VStack spacing={3}>
                    {prizes.map((prize) => (
                      <HStack key={prize.id} spacing={4} p={3} bg={prizeItemBg} borderRadius="lg" w="full">
                        <Text fontSize="2xl">{prize.icon}</Text>
                        <VStack align="start" spacing={0} flex={1}>
                          <Text fontWeight="600" fontSize="sm" color={headingColor}>{prize.name}</Text>
                          <Text fontSize="xs" color={textColor}>
                            {prize.type === 'percentage' ? `${prize.discount}%` : `₹${prize.discount}`}
                          </Text>
                        </VStack>
                        <Badge colorScheme={prize.color} borderRadius="full" px={2} fontSize="xs">{Math.round(prize.probability * 100)}%</Badge>
                      </HStack>
                    ))}
                  </VStack>
                </VStack>
              </Box>

              {user && loyaltyData && loyaltyData.spinHistory?.length > 0 && (
                <Box bg={cardBg} borderRadius="2xl" border="1px" borderColor={borderColor} p={6}>
                  <VStack spacing={4} align="stretch">
                    <HStack spacing={3}><Icon as={FaHistory} color="blue.500" boxSize={5} /><Heading size="sm" color={headingColor}>Recent Spins</Heading></HStack>
                    <Box maxH="300px" overflowY="auto">
                      <Table size="sm">
                        <Thead><Tr><Th color={textColor}>Date</Th><Th color={textColor}>Prize</Th><Th color={textColor}>Status</Th></Tr></Thead>
                        <Tbody>
                          {loyaltyData.spinHistory.map((spin, i) => (
                            <Tr key={i}>
                              <Td fontSize="xs" color={textColor}>{formatDate(spin.spinDate)}</Td>
                              <Td fontSize="xs" color={textColor}>{spin.prizeWon.icon} {spin.prizeWon.name}</Td>
                              <Td><Badge colorScheme={spin.redeemed ? "green" : "yellow"} fontSize="xs">{spin.redeemed ? "Used" : "Available"}</Badge></Td>
                            </Tr>
                          ))}
                        </Tbody>
                      </Table>
                    </Box>
                  </VStack>
                </Box>
              )}
            </VStack>
          </SimpleGrid>

          <Box bg={cardBg} borderRadius="2xl" border="1px" borderColor={borderColor} p={8} w="full">
            <VStack spacing={4} align="start">
              <Heading size="md" color={headingColor}>Terms & Conditions</Heading>
              <Divider borderColor={borderColor} />
              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} w="full">
                <VStack align="start" spacing={2}>
                  <Text fontSize="sm" color={textColor}>• Earn 10 points for every ₹500 spent</Text>
                  <Text fontSize="sm" color={textColor}>• 100 points = 1 spin</Text>
                  <Text fontSize="sm" color={textColor}>• Points awarded after payment verification</Text>
                </VStack>
                <VStack align="start" spacing={2}>
                  <Text fontSize="sm" color={textColor}>• Prizes valid for 30 days</Text>
                  <Text fontSize="sm" color={textColor}>• One discount per order</Text>
                  <Text fontSize="sm" color={textColor}>• Points cannot be exchanged for cash</Text>
                </VStack>
              </SimpleGrid>
            </VStack>
          </Box>
        </VStack>
      </Container>
    </Box>
  );
};

export default LuckyDraw;
