import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SecureBuffer, SecureWordStore, secureWipeString, periodicMemoryScrub } from "@/lib/secureMemory";
import { useDevToolsDetection } from "@/hooks/useDevToolsDetection";
import { AlertTriangle } from "lucide-react";

interface FadingWord {
  id: number;
  text: string;
}

const SanctuaryInput = () => {
  const [visibleWords, setVisibleWords] = useState<string[]>([]);
  const [fadingWords, setFadingWords] = useState<FadingWord[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [releaseWords, setReleaseWords] = useState<string[]>([]);
  const [isReleasing, setIsReleasing] = useState(false);
  const isReleasingRef = useRef(false);
  const [devToolsWarningShown, setDevToolsWarningShown] = useState(false);
  const [isWindowFocused, setIsWindowFocused] = useState(true);
  
  const [hasEverTyped, setHasEverTyped] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const inputValueRef = useRef("");
  const isTrimmingRef = useRef(false); // Guard against re-entry during trim
  
  // DevTools detection
  const isDevToolsOpen = useDevToolsDetection();
  const wordIdCounter = useRef(0);
  const inactivityTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const releaseClearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingInactivityFadeRef = useRef(false);
  
  // Secure memory storage
  const secureInputBuffer = useRef(new SecureBuffer(2048));
  const secureWordStore = useRef(new SecureWordStore(5));

  // Keep visible words to max 14
  const MAX_VISIBLE_WORDS = 14;
  const INACTIVITY_TIMEOUT = 2000; // 2 seconds
  const WORD_FADE_DELAY = 650; // delay between each word fading (ms)
  const WORD_FADE_DURATION = 0.9; // seconds

  // Securely clear all data
  const secureClearInputOnly = useCallback(() => {
    // Wipe secure buffers
    secureInputBuffer.current.wipe();
    secureWordStore.current.wipeAll();

    // Wipe string states by overwriting before clearing
    if (inputValue) {
      secureWipeString(inputValue);
    }
    visibleWords.forEach((word) => secureWipeString(word));

    // Clear React state and ref (do NOT touch releaseWords; those are used for the fade animation)
    inputValueRef.current = "";
    setInputValue("");
    setVisibleWords([]);
  }, [inputValue, visibleWords]);

  const secureClearAll = useCallback(() => {
    // Wipe secure buffers
    secureInputBuffer.current.wipe();
    secureWordStore.current.wipeAll();

    // Wipe string states by overwriting before clearing
    if (inputValue) {
      secureWipeString(inputValue);
    }
    releaseWords.forEach((word) => secureWipeString(word));
    visibleWords.forEach((word) => secureWipeString(word));

    // Clear React state and ref
    inputValueRef.current = "";
    setInputValue("");
    setVisibleWords([]);
    setReleaseWords([]);
    setFadingWords([]);
    isReleasingRef.current = false;
    setIsReleasing(false);
  }, [inputValue, releaseWords, visibleWords]);

  // Clear remaining words one by one with staggered fade animation.
  // IMPORTANT: We do NOT disable the textarea during this animation (mobile keyboard/focus issues).
  // Instead: snapshot current words -> clear input immediately -> let user keep typing while the snapshot fades.
  const fadeAwayAllWords = useCallback(
    (value?: string) => {
      // Use ref to check releasing state to avoid stale closure
      if (isReleasingRef.current) return;

      // Any explicit fade action supersedes queued inactivity fades
      pendingInactivityFadeRef.current = false;

      const source = (value ?? inputValueRef.current).trim();
      const words = source.split(/\s+/).filter((w) => w.length > 0);
      if (words.length === 0) return;

      // Cancel any pending clear from a previous release
      if (releaseClearTimerRef.current) {
        clearTimeout(releaseClearTimerRef.current);
        releaseClearTimerRef.current = null;
      }

      // Snapshot words for the overlay - update both state and ref
      isReleasingRef.current = true;
      setIsReleasing(true);
      setReleaseWords(words);

      // Immediately clear the actual input so the user can continue typing
      secureClearInputOnly();

      // After the final word finishes its fade: wipe the snapshot strings and reset release state.
      const totalMs = (words.length - 1) * WORD_FADE_DELAY + WORD_FADE_DURATION * 1000 + 60;
      releaseClearTimerRef.current = setTimeout(() => {
        words.forEach((w) => secureWipeString(w));
        setReleaseWords([]);
        isReleasingRef.current = false;
        setIsReleasing(false);

        // If the inactivity timer fired during the release (and got blocked), run it now.
        if (pendingInactivityFadeRef.current && inputValueRef.current.trim().length > 0) {
          pendingInactivityFadeRef.current = false;
          setTimeout(() => {
            fadeAwayAllWordsRef.current(inputValueRef.current);
          }, 0);
        } else {
          pendingInactivityFadeRef.current = false;
        }

        releaseClearTimerRef.current = null;
      }, totalMs);
    },
    [secureClearInputOnly],
  );

  // Check if any word reaches 30 chars (trigger at exactly 30)
  const hasWordReaching30Chars = useCallback((value: string) => {
    const words = value.trim().split(/\s+/).filter(w => w.length > 0);
    return words.some(word => word.length >= 30);
  }, []);

  // Keep fadeAwayAllWords in a ref so the timer always calls the latest version
  const fadeAwayAllWordsRef = useRef(fadeAwayAllWords);
  fadeAwayAllWordsRef.current = fadeAwayAllWords;

  // Reset inactivity timer - uses refs to avoid stale closures
  const resetInactivityTimer = useCallback(() => {
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current);
    }
    inactivityTimerRef.current = setTimeout(() => {
      // If a release is currently running, queue the inactivity fade to run
      // right after the release ends (otherwise it can be lost).
      if (isReleasingRef.current) {
        pendingInactivityFadeRef.current = true;
        return;
      }
      pendingInactivityFadeRef.current = false;
      fadeAwayAllWordsRef.current(inputValueRef.current);
    }, INACTIVITY_TIMEOUT);
  }, []);

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    // Guard: if we're in the middle of trimming, ignore this event (prevents iOS infinite loop)
    if (isTrimmingRef.current) {
      return;
    }

    const newValue = e.target.value;
    
    // Mark that user has typed at least once
    if (!hasEverTyped && newValue.length > 0) {
      setHasEverTyped(true);
    }
    
    // Reset inactivity timer on each keystroke
    resetInactivityTimer();

    // Check for any word reaching 30 chars or total text over 50 chars - trigger immediate fade
    if (hasWordReaching30Chars(newValue) || newValue.length > 100) {
      fadeAwayAllWords(newValue);
      return;
    }

    // Split into words
    const words = newValue.trim().split(/\s+/).filter(w => w.length > 0);
    
    if (words.length > MAX_VISIBLE_WORDS) {
      // Set trimming guard to prevent re-entry
      isTrimmingRef.current = true;
      
      // Words that need to fade away
      const wordsToFade = words.slice(0, words.length - MAX_VISIBLE_WORDS);
      const visiblePart = words.slice(-MAX_VISIBLE_WORDS);
      
      // SECURE: Wipe faded words from memory
      wordsToFade.forEach(word => secureWipeString(word));
      
      // Store visible words securely
      secureWordStore.current.setWords(visiblePart);
      
      // Add fading animation for excess words
      const newFadingWords = wordsToFade.map(text => ({
        id: wordIdCounter.current++,
        text
      }));
      
      setFadingWords(prev => [...prev, ...newFadingWords]);
      setVisibleWords(visiblePart);
      
      // Update input to only show visible words - set ONLY ONCE
      const newInputValue = visiblePart.join(" ") + (newValue.endsWith(" ") ? " " : "");
      
      // Wipe old input value before setting new one
      secureWipeString(inputValue);
      secureInputBuffer.current.set(newInputValue);
      inputValueRef.current = newInputValue;
      setInputValue(newInputValue);
      
      // Restore cursor to end after value change, then release the guard
      // Use setTimeout instead of rAF to give iOS time to settle
      setTimeout(() => {
        if (textareaRef.current) {
          const len = newInputValue.length;
          textareaRef.current.setSelectionRange(len, len);
        }
        // Release the guard after cursor is set
        isTrimmingRef.current = false;
      }, 50);
      
      // Clean up fading words after animation and wipe them
      setTimeout(() => {
        newFadingWords.forEach(fw => secureWipeString(fw.text));
        setFadingWords(prev => 
          prev.filter(w => !newFadingWords.some(nw => nw.id === w.id))
        );
      }, 500);
    } else {
      // Normal case: just update state
      secureInputBuffer.current.set(newValue);
      inputValueRef.current = newValue;
      setInputValue(newValue);
      secureWordStore.current.setWords(words);
      setVisibleWords(words);
    }
  };

  // Focus textarea on mount and cleanup on unmount
  useEffect(() => {
    textareaRef.current?.focus();
    
    return () => {
      // SECURE: Wipe all memory on unmount
      secureInputBuffer.current.destroy();
      secureWordStore.current.wipeAll();
      
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
      }
      if (releaseClearTimerRef.current) {
        clearTimeout(releaseClearTimerRef.current);
      }
    };
  }, []);

  // SECURE: Wipe memory when page is hidden or before unload
  // Blur protection only on desktop - mobile has too many false positives
  const isMobileDevice = useCallback(() => {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  }, []);
  
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        secureClearAll();
        setIsWindowFocused(false);
      } else {
        setIsWindowFocused(true);
      }
    };

    // Only add blur/focus handlers on desktop
    const handleWindowFocus = () => setIsWindowFocused(true);
    const handleWindowBlur = () => {
      if (!isMobileDevice()) {
        setIsWindowFocused(false);
      }
    };

    const handleBeforeUnload = () => {
      secureInputBuffer.current.destroy();
      secureWordStore.current.wipeAll();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleWindowFocus);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('beforeunload', handleBeforeUnload);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleWindowFocus);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [secureClearAll, isMobileDevice]);

  // Screenshot deterrent state
  const [screenshotDeterrent, setScreenshotDeterrent] = useState(false);
  const screenshotTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // SECURE: Panic hotkey (Escape) + Block printing (Ctrl+P) + Screenshot deterrent
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Panic hotkey - Escape to instantly wipe everything
      if (e.key === 'Escape') {
        e.preventDefault();
        secureClearAll();
        // Also blur the textarea to hide keyboard on mobile
        textareaRef.current?.blur();
      }
      
      // Block print shortcut
      if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
        e.preventDefault();
        // Optionally wipe content if someone tries to print
        secureClearAll();
      }

      // Screenshot deterrent - detect Cmd+Shift (macOS) or PrintScreen (Windows)
      // Hide content before screenshot can be captured
      if ((e.metaKey && e.shiftKey) || e.key === 'PrintScreen') {
        setScreenshotDeterrent(true);
        
        // Clear any existing timeout
        if (screenshotTimeoutRef.current) {
          clearTimeout(screenshotTimeoutRef.current);
        }
        
        // Fallback: auto-restore after 500ms in case keyup doesn't fire
        // (screenshot tool can steal focus and prevent keyup events)
        screenshotTimeoutRef.current = setTimeout(() => {
          setScreenshotDeterrent(false);
        }, 500);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      // Restore content when screenshot keys are released
      if (e.key === 'Meta' || e.key === 'Shift' || e.key === 'PrintScreen') {
        if (screenshotTimeoutRef.current) {
          clearTimeout(screenshotTimeoutRef.current);
        }
        // Small delay to ensure screenshot is missed
        setTimeout(() => setScreenshotDeterrent(false), 150);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (screenshotTimeoutRef.current) {
        clearTimeout(screenshotTimeoutRef.current);
      }
    };
  }, [secureClearAll]);

  // SECURE: Wipe content when DevTools is detected
  useEffect(() => {
    if (isDevToolsOpen && inputValue.length > 0) {
      secureClearAll();
      setDevToolsWarningShown(true);
    }
  }, [isDevToolsOpen, inputValue.length, secureClearAll]);

  // SECURE: Periodic memory scrubbing every 5 seconds (silent)
  useEffect(() => {
    // Initial scrub after a brief delay
    const initialTimeout = setTimeout(() => {
      periodicMemoryScrub();
    }, 2000);

    const scrubInterval = setInterval(() => {
      periodicMemoryScrub();
    }, 5000); // Every 5 seconds

    return () => {
      clearTimeout(initialTimeout);
      clearInterval(scrubInterval);
    };
  }, []);

  return (
    <div className="relative w-full max-w-2xl">
      {/* Screenshot Deterrent Overlay */}
      <AnimatePresence>
        {screenshotDeterrent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.05 }}
            className="absolute inset-0 z-50 rounded-2xl bg-background"
          />
        )}
      </AnimatePresence>

      {/* Window Blur Protection Overlay */}
      <AnimatePresence>
        {!isWindowFocused && !isDevToolsOpen && !screenshotDeterrent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 z-40 flex items-center justify-center rounded-2xl bg-background/80 backdrop-blur-xl"
          >
            <div className="text-center p-6">
              <p className="text-sm text-muted-foreground">
                Content hidden while window is inactive
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DevTools Warning Overlay */}
      <AnimatePresence>
        {isDevToolsOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="absolute inset-0 z-50 flex items-center justify-center rounded-2xl bg-destructive/90 backdrop-blur-sm"
          >
            <div className="text-center p-6">
              <AlertTriangle className="w-12 h-12 text-destructive-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-destructive-foreground mb-2">
                DevTools Detected
              </h3>
              <p className="text-sm text-destructive-foreground/80 max-w-xs">
                Your content has been securely wiped for protection. Close DevTools to continue.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fading words overlay */}
      <div className="absolute -top-12 left-6 right-6 h-12 overflow-hidden pointer-events-none">
        <AnimatePresence>
          {fadingWords.map((word) => (
            <motion.span
              key={word.id}
              initial={{ opacity: 0.8, y: 0, scale: 1 }}
              animate={{ opacity: 0, y: -30, scale: 0.9 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="inline-block mr-2 text-xl sanctuary-description opacity-50"
              style={{ fontFamily: "'Crimson Pro', Georgia, serif" }}
            >
              {word.text}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>

      {/* Main input container */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="sanctuary-glass relative rounded-2xl overflow-hidden"
      >
        {/* Release overlay (animated words) */}
        <AnimatePresence>
          {isReleasing && releaseWords.length > 0 && (
            <motion.div
              key="release-overlay"
              initial={{ opacity: 1 }}
              animate={{ opacity: 0, y: -40 }}
              exit={{ opacity: 0 }}
              transition={{ duration: WORD_FADE_DURATION * 1.2, ease: "easeOut" }}
              className="absolute top-0 left-0 right-0 z-20 p-6 pointer-events-none"
              style={{ fontFamily: "'Crimson Pro', Georgia, serif" }}
            >
              <div
                className="text-xl leading-relaxed"
                style={{ color: "hsl(var(--sanctuary-text-soft))" }}
              >
                {releaseWords.map((word, index) => (
                  <motion.span
                    key={`${index}-${word}`}
                    initial={{ opacity: 1, filter: "blur(0px)" }}
                    animate={{ opacity: 0, filter: "blur(2px)" }}
                    transition={{
                      duration: WORD_FADE_DURATION,
                      delay: (index * WORD_FADE_DELAY) / 1000,
                      ease: "easeOut",
                    }}
                    className="inline-block mr-[0.3em]"
                  >
                    {word}
                  </motion.span>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <textarea
          ref={textareaRef}
          value={inputValue}
          onChange={handleInput}
          onTouchEnd={() => {
            // On mobile, ensure keyboard opens on tap after content cleared
            if (!isDevToolsOpen) {
              textareaRef.current?.focus();
            }
          }}
          onCopy={(e) => e.preventDefault()}
          onCut={(e) => e.preventDefault()}
          onPaste={(e) => e.preventDefault()}
          onDragStart={(e) => e.preventDefault()}
          // Block ALL iOS QuickType autofill insertions aggressively
          onBeforeInput={(e: React.FormEvent<HTMLTextAreaElement>) => {
            const nativeEvent = e.nativeEvent as InputEvent;
            const inputType = nativeEvent.inputType || '';
            // Block all forms of automatic insertion (Wallet, Contacts, Passwords)
            if (
              inputType === 'insertFromPaste' ||
              inputType === 'insertReplacementText' ||
              inputType === 'insertFromDrop' ||
              inputType === 'insertFromYank' ||
              inputType.startsWith('insertFrom') ||
              inputType === 'insertLink'
            ) {
              e.preventDefault();
              e.stopPropagation();
              return false;
            }
          }}
          placeholder={hasEverTyped ? "" : "Start typing... your words will fade away, leaving only the last fourteen visible. Nothing is stored. Nothing is remembered."}
          className={"sanctuary-textarea relative z-10 min-h-[120px] md:min-h-[160px] select-none"}
          spellCheck={false}
          // CRITICAL: "search" tricks Safari into treating this as a search field
          // which disables credit card/address autofill in QuickType bar
          name="search"
          // Random ID prevents iOS field recognition across sessions
          id={`q${Math.random().toString(36).slice(2)}`}
          // Multiple off strategies for different iOS versions
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          inputMode="text"
          enterKeyHint="done"
          // Critical iOS/Safari attributes
          data-form-type="other"
          // Suppress password managers
          data-lpignore="true"
          data-1p-ignore="true"
          data-bwignore="true"
          data-dashlaneignore="true"
          data-rfignore="true"
          data-keeper-ignore="true"
          data-np-ignore="true"
          data-protonpass-ignore="true"
          // Grammarly
          data-gramm="false"
          data-gramm_editor="false"
          data-enable-grammarly="false"
          // LanguageTool
          data-lt-active="false"
          // Generic blockers
          data-form-autofill="off"
          data-private="true"
          aria-autocomplete="none"
          role="searchbox"
          // @ts-ignore - iOS/WebKit specific
          autoFill="off"
          // @ts-ignore
          x-autocompletetype="off"
          // @ts-ignore
          x-apple-data-detectors="false"
          readOnly={isDevToolsOpen}
          disabled={isDevToolsOpen}
        />
      </motion.div>

    </div>
  );
};

export default SanctuaryInput;
