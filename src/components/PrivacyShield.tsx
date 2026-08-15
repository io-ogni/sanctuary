import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, X, Database, Wifi, Brain, Keyboard, Puzzle, Clipboard, Printer, Camera, Terminal, Zap, Eye } from "lucide-react";

interface ProtectionCategory {
  icon: React.ReactNode;
  title: string;
  items: string[];
}

const protections: ProtectionCategory[] = [
  {
    icon: <Database className="w-4 h-4" />,
    title: "Storage & Persistence",
    items: [
      "Zero cookies set",
      "No localStorage/sessionStorage",
      "No IndexedDB",
      "RAM-only operation"
    ]
  },
  {
    icon: <Wifi className="w-4 h-4" />,
    title: "Network & Transmission",
    items: [
      "CSP blocks external requests",
      "No referrer headers",
      "Self-hosted fonts/assets",
      "No analytics or trackers"
    ]
  },
  {
    icon: <Brain className="w-4 h-4" />,
    title: "Memory Security",
    items: [
      "Only the last 14 words kept in RAM",
      "Working copies cleared within seconds",
      "Wipe on page unload",
      "Wipe on tab/window blur"
    ]
  },
  {
    icon: <Keyboard className="w-4 h-4" />,
    title: "Input Hardening",
    items: [
      "Spellcheck disabled",
      "Autocomplete suppressed",
      "Autocorrect disabled",
      "Randomized field identifiers"
    ]
  },
  {
    icon: <Puzzle className="w-4 h-4" />,
    title: "Extension Blocking",
    items: [
      "Grammarly blocked",
      "Password managers blocked",
      "LanguageTool blocked",
      "12+ extensions suppressed"
    ]
  },
  {
    icon: <Clipboard className="w-4 h-4" />,
    title: "Clipboard Protection",
    items: [
      "Copy blocked",
      "Cut blocked",
      "Paste blocked",
      "Drag blocked"
    ]
  },
  {
    icon: <Printer className="w-4 h-4" />,
    title: "Print Protection",
    items: [
      "Ctrl+P / Cmd+P blocked",
      "Print stylesheet hides content",
      "Memory wiped on print attempt"
    ]
  },
  {
    icon: <Camera className="w-4 h-4" />,
    title: "Screenshot Deterrent",
    items: [
      "Cmd+Shift detection (macOS)",
      "PrintScreen detection (Windows)",
      "Instant content blanking"
    ]
  },
  {
    icon: <Terminal className="w-4 h-4" />,
    title: "DevTools Deterrent",
    items: [
      "DevTools-open detection (desktop)",
      "Screen blanks + memory wipe when detected",
      "Best-effort — the device is yours"
    ]
  },
  {
    icon: <Zap className="w-4 h-4" />,
    title: "Panic & Emergency",
    items: [
      "Escape key instant wipe",
      "Window blur protection",
      "Visibility change wipe"
    ]
  },
  {
    icon: <Eye className="w-4 h-4" />,
    title: "Visibility Control",
    items: [
      "14-word memory limit",
      "2-second inactivity fade",
      "30-char word limit",
      "100-char total limit"
    ]
  }
];

const PrivacyShield = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Shield Button */}
      <motion.button
        onClick={() => setIsOpen(true)}
        className="fixed top-4 right-4 z-30 p-2.5 rounded-full bg-background/60 backdrop-blur-md border border-border/30 hover:bg-background/80 transition-colors group"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        aria-label="View privacy protections"
      >
        <Shield className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
      </motion.button>

      {/* Modal */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
              onClick={() => setIsOpen(false)}
            />

            {/* Modal Content - iOS 16 compatible */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
            >
              <div 
                className="relative w-full max-w-2xl bg-background/95 backdrop-blur-xl rounded-2xl border border-border/30 shadow-2xl flex flex-col overflow-hidden"
                style={{ 
                  maxHeight: 'min(calc(100dvh - 24px), 700px)',
                  height: 'auto'
                }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Header */}
                <div className="flex-shrink-0 flex items-center justify-between p-4 sm:p-5 border-b border-border/20">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Shield className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h2 className="text-base sm:text-lg font-semibold text-foreground">Privacy Shield</h2>
                      <p className="text-xs text-muted-foreground">45+ active protections</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-2 rounded-lg hover:bg-muted/50 transition-colors"
                    aria-label="Close"
                  >
                    <X className="w-5 h-5 text-muted-foreground" />
                  </button>
                </div>

                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    {protections.map((category, index) => (
                      <motion.div
                        key={category.title}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.03 }}
                        className="p-3 sm:p-4 rounded-xl bg-muted/30 border border-border/20"
                      >
                        <div className="flex items-center gap-2 mb-2 sm:mb-3">
                          <span className="text-primary">{category.icon}</span>
                          <h3 className="text-xs sm:text-sm font-medium text-foreground">{category.title}</h3>
                        </div>
                        <ul className="space-y-1 sm:space-y-1.5">
                          {category.items.map((item) => (
                            <li key={item} className="flex items-start gap-2 text-[10px] sm:text-xs text-muted-foreground">
                              <span className="w-1 h-1 rounded-full bg-primary/60 mt-1.5 flex-shrink-0" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Footer */}
                <div className="flex-shrink-0 p-3 sm:p-4 border-t border-border/20 bg-muted/20">
                  <p className="text-[10px] sm:text-xs text-center text-muted-foreground">
                    All protections run locally. Nothing leaves your browser.
                  </p>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default PrivacyShield;
