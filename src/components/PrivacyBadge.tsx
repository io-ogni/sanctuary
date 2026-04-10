import { motion } from "framer-motion";
import { Shield, Lock, Timer } from "lucide-react";

const PrivacyBadge = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.8 }}
      className="flex flex-wrap items-center justify-center gap-3"
    >
      <div className="privacy-badge">
        <Shield className="w-3.5 h-3.5" />
        <span>No Storage</span>
      </div>
      <div className="privacy-badge">
        <Lock className="w-3.5 h-3.5" />
        <span>No Tracking</span>
      </div>
      <div className="privacy-badge">
        <Timer className="w-3.5 h-3.5" />
        <span>5 sec memory wipe</span>
      </div>
    </motion.div>
  );
};

export default PrivacyBadge;
