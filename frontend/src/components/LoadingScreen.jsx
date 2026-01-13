import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FaUtensils, FaLeaf, FaCookieBite, FaShoppingBasket } from "react-icons/fa";

const MotionDiv = motion.div;

export const LoadingScreen = ({ onComplete }) => {
  const [activeStep, setActiveStep] = useState(0);
  const [showWelcome, setShowWelcome] = useState(false);
  const [shutterOpen, setShutterOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener("resize", checkMobile);
    
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const steps = [
    {
      icon: (
        <MotionDiv
          className="p-3 md:p-4 rounded-full bg-white/10 backdrop-blur-sm border border-black/10 flex items-center justify-center text-3xl md:text-5xl"
          animate={{
            scale: [1, 1.1, 1],
            rotate: [0, 5, -5, 0]
          }}
          transition={{
            repeat: Infinity,
            duration: 3,
            ease: "easeInOut"
          }}
        >
          <span role="img" aria-label="folded hands">🙏</span>
        </MotionDiv>
      ),
      message: (
        <motion.p 
          className="text-base md:text-xl font-medium text-amber-100 text-center px-2"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          வணக்கம்! அன்புடன் வரவேற்கிறோம்...
        </motion.p>
      ),
      color: "from-amber-300 to-yellow-400",
      bg: "bg-gradient-to-br from-amber-900/30 to-yellow-900/20",
      emoji: "🙏"
    },
    {
      icon: (
        <MotionDiv
          className="p-3 md:p-4 rounded-full bg-white/10 backdrop-blur-sm border border-black/10"
          animate={{
            scale: [1, 1.05, 1],
            rotate: [0, 3, -3, 0]
          }}
          transition={{
            repeat: Infinity,
            duration: 4,
            ease: "easeInOut"
          }}
        >
          <FaUtensils className="text-orange-400 w-8 h-8 md:w-12 md:h-12 drop-shadow-[0_0_8px_rgba(251,146,60,0.5)] stroke-black stroke-[15px]" />
        </MotionDiv>
      ),
      message: (
        <motion.p 
          className="text-base md:text-xl font-medium text-orange-100 text-center px-2"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          இன்று புது சுவையான காய்கறிகள்!{" "}
          <span className="inline-block animate-bounce">🍅</span>{" "}
          <span className="inline-block animate-bounce delay-100">🧅</span>{" "}
          <span className="inline-block animate-bounce delay-200">🥕</span>
        </motion.p>
      ),
      color: "from-orange-400 to-red-400",
      bg: "bg-gradient-to-br from-orange-900/30 to-red-900/20",
      emoji: "🥬"
    },
    {
      icon: (
        <MotionDiv
          className="p-3 md:p-4 rounded-full bg-white/10 backdrop-blur-sm border border-black/10"
          animate={{
            scale: [1, 1.08, 1],
            rotate: [0, -5, 5, 0]
          }}
          transition={{
            repeat: Infinity,
            duration: 3.5,
            ease: "easeInOut"
          }}
        >
          <FaLeaf className="text-emerald-400 w-8 h-8 md:w-12 md:h-12 drop-shadow-[0_0_8px_rgba(52,211,153,0.5)] stroke-black stroke-[18px]" />
        </MotionDiv>
      ),
      message: (
        <motion.p 
          className="text-base md:text-xl font-medium text-emerald-100 text-center px-2"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          கருவேப்பிலை இலவசம்!{" "}
          <span className="inline-block animate-pulse">✨</span>
        </motion.p>
      ),
      color: "from-emerald-400 to-green-500",
      bg: "bg-gradient-to-br from-emerald-900/30 to-green-900/20",
      emoji: "🌿"
    },
    {
      icon: (
        <MotionDiv
          className="p-3 md:p-4 rounded-full bg-white/10 backdrop-blur-sm border border-black/10"
          animate={{
            scale: [1, 1.12, 1],
            rotate: [0, 8, -8, 0]
          }}
          transition={{
            repeat: Infinity,
            duration: 3.2,
            ease: "easeInOut"
          }}
        >
          <FaCookieBite className="text-rose-400 w-8 h-8 md:w-12 md:h-12 drop-shadow-[0_0_8px_rgba(251,113,133,0.5)] stroke-black stroke-[15px]" />
        </MotionDiv>
      ),
      message: (
        <motion.p 
          className="text-base md:text-xl font-medium text-rose-100 text-center px-2"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          சிறந்த தரமான அரிசி வந்துவிட்டது!{" "}
          <span className="inline-block animate-wiggle">🍚</span>
        </motion.p>
      ),
      color: "from-rose-400 to-pink-500",
      bg: "bg-gradient-to-br from-rose-900/30 to-pink-900/20",
      emoji: "🍚"
    },
    {
      icon: (
        <MotionDiv
          className="p-3 md:p-4 rounded-full bg-white/10 backdrop-blur-sm border border-black/10"
          animate={{
            scale: [1, 1.15, 1],
            rotate: [0, 10, -10, 0]
          }}
          transition={{
            repeat: Infinity,
            duration: 2.8,
            ease: "easeInOut"
          }}
        >
          <FaShoppingBasket className="text-violet-400 w-8 h-8 md:w-12 md:h-12 drop-shadow-[0_0_8px_rgba(167,139,250,0.5)] stroke-black stroke-[20px]" />
        </MotionDiv>
      ),
      message: (
        <motion.p 
          className="text-base md:text-xl font-medium text-violet-100 text-center px-2"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          மகிழ்ச்சியான ஷாப்பிங்! நன்றி{" "}
          <span className="inline-block animate-heartbeat">❤️</span>
        </motion.p>
      ),
      color: "from-violet-400 to-purple-500",
      bg: "bg-gradient-to-br from-violet-900/30 to-purple-900/20",
      emoji: "🛒"
    }
  ];

  useEffect(() => {
    const timer = setTimeout(() => {
      if (activeStep < steps.length - 1) {
        setActiveStep(activeStep + 1);
      } else {
        setShowWelcome(true);
        setTimeout(() => {
          setShutterOpen(true);
          setTimeout(() => {
            if (onComplete) onComplete();
          }, isMobile ? 800 : 1000);
        }, 1500);
      }
    }, isMobile ? 800 : 1200);

    return () => clearTimeout(timer);
  }, [activeStep, steps.length, shutterOpen, onComplete, isMobile]);

  const { icon, message, color } = steps[activeStep] || steps[steps.length - 1];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1606787366850-de6330128bfc?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-20" />
        <div className="absolute inset-0 bg-black/40" />
      </div>

      {/* Floating Elements */}
      <div className="absolute top-20 left-10 text-6xl opacity-20 animate-float-slow">🍎</div>
      <div className="absolute top-40 right-20 text-5xl opacity-20 animate-float-medium">🥕</div>
      <div className="absolute bottom-40 left-20 text-7xl opacity-20 animate-float-slow">🥬</div>
      <div className="absolute bottom-20 right-10 text-6xl opacity-20 animate-float-medium">🍚</div>

      {/* Main Content */}
      <div className="relative z-10 h-full flex items-center justify-center p-4">
        <div className="text-center max-w-lg mx-auto">
          {!showWelcome ? (
            <MotionDiv
              key={activeStep}
              initial={{ opacity: 0, scale: 0.8, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.2 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="space-y-6 md:space-y-8"
            >
              {/* Icon */}
              <div className="flex justify-center">
                {icon}
              </div>

              {/* Message */}
              <div className="min-h-[60px] md:min-h-[80px] flex items-center justify-center">
                {message}
              </div>

              {/* Progress Bar */}
              <div className="w-full max-w-xs mx-auto">
                <div className="h-2 bg-white/20 rounded-full overflow-hidden backdrop-blur-sm">
                  <motion.div
                    className={`h-full bg-gradient-to-r ${color} rounded-full`}
                    initial={{ width: "0%" }}
                    animate={{ width: `${((activeStep + 1) / steps.length) * 100}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                </div>
                <p className="text-white/60 text-xs mt-2 font-medium">
                  {activeStep + 1} / {steps.length}
                </p>
              </div>
            </MotionDiv>
          ) : (
            <MotionDiv
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="space-y-6 md:space-y-8"
            >
              {/* Welcome Message */}
              <div className="space-y-4">
                <div className="text-6xl md:text-8xl">🏪</div>
                <h1 className="text-2xl md:text-4xl font-bold text-white">
                  Welcome to MSK MART!
                </h1>
                <p className="text-white/80 text-sm md:text-base">
                  Your trusted neighborhood grocery store
                </p>
              </div>

              {/* Loading Animation */}
              <div className="flex justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
              </div>
            </MotionDiv>
          )}
        </div>
      </div>

      {/* Shutter Animation */}
      <MotionDiv
        className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black z-20 origin-center"
        initial={{ clipPath: "circle(0% at 50% 50%)" }}
        animate={{
          clipPath: shutterOpen ? "circle(150% at 50% 50%)" : "circle(0% at 50% 50%)",
        }}
        transition={{ duration: isMobile ? 0.8 : 1.2, ease: "easeInOut" }}
      />
    </div>
  );
};

export default LoadingScreen;
