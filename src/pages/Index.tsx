import { useState } from "react";
import { motion } from "framer-motion";
import SanctuaryInput from "@/components/SanctuaryInput";
import PrivacyBadge from "@/components/PrivacyBadge";
import PrivacyModal from "@/components/PrivacyModal";
import PrivacyShield from "@/components/PrivacyShield";
import sanctuaryBg from "@/assets/sanctuary-bg.jpg";

const Index = () => {
  const [showModal, setShowModal] = useState(true);

  return (
    <div className="relative w-full overflow-hidden" style={{ height: '100dvh' }}>
      {/* Background image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${sanctuaryBg})` }}
      />
      
      {/* Overlay */}
      <div className="sanctuary-container absolute inset-0" />

      {/* Privacy Modal - shows on every reload */}
      <PrivacyModal open={showModal} onAccept={() => setShowModal(false)} />

      {/* Privacy Shield - always visible */}
      <PrivacyShield />

      {/* Content */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: showModal ? 0.3 : 1 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 flex flex-col px-4 py-8 overflow-hidden"
        style={{ height: '100dvh' }}
      >
        {/* Main content - centered */}
        <div className="flex-1 flex items-center justify-center">
          <div className="w-full max-w-2xl">
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="mb-8 text-center"
            >
              <p className="sanctuary-subtitle mb-3">A safe space to release</p>
              <h1 className="sanctuary-title mb-6">Write and Burn</h1>
              <p className="sanctuary-description mx-auto max-w-lg text-balance">
                Write what you cannot say. Watch your words dissolve into nothing. 
                Only the last fourteen remain visible—then they too will fade after a moment of stillness.
              </p>
            </motion.div>

            {/* Main input */}
            <SanctuaryInput />
          </div>
        </div>

        {/* Privacy indicators + footer note - pinned to bottom */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.8 }}
          className="flex flex-col items-center gap-3 pt-6"
        >
          <PrivacyBadge />
          <p className="text-center text-xs text-foreground/40 max-w-sm">
            Your browser's memory is wiped automatically—every few seconds, and completely when you close this window.
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Index;
