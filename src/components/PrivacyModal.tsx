import { Shield, Lock, Eye, AlertTriangle, ChevronDown } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useState } from "react";

interface PrivacyModalProps {
  open: boolean;
  onAccept: () => void;
}

const PrivacyModal = ({ open, onAccept }: PrivacyModalProps) => {
  const [limitationsOpen, setLimitationsOpen] = useState(false);

  return (
    <Dialog open={open}>
      <DialogContent 
        className="sanctuary-glass border-primary/20 max-w-sm [&>button]:hidden max-h-[90vh] overflow-y-auto"
        onPointerDownOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
        aria-describedby={undefined}
      >
        <DialogTitle className="sr-only">Welcome to Write and Burn</DialogTitle>
        <div className="text-center py-2">
          <p className="sanctuary-subtitle mb-2">Welcome to</p>
          <h2 className="sanctuary-title text-2xl mb-3">Write and Burn</h2>
          
          {/* App description */}
          <p className="text-sm text-foreground/70 mb-6 max-w-xs mx-auto text-balance">
            A safe space to write what you cannot say. Your words dissolve into nothing—no storage, no tracking, no trace.
          </p>

          {/* Privacy points */}
          <div className="space-y-3 mb-6 text-left">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                <Shield className="w-4 h-4 text-primary" />
              </div>
              <p className="text-sm text-foreground/80">
                Only your last 14 words exist in browser memory, and only for a few seconds
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                <Lock className="w-4 h-4 text-primary" />
              </div>
              <p className="text-sm text-foreground/80">
                Memory is wiped every few seconds—and completely when you close this tab
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                <Eye className="w-4 h-4 text-primary" />
              </div>
              <p className="text-sm text-foreground/80">
                Use <span className="text-primary font-medium">Private/Incognito Mode</span> for maximum protection
              </p>
            </div>
          </div>

          {/* How to open incognito - small text */}
          <div className="bg-muted/30 rounded-lg p-3 mb-4 text-left">
            <p className="text-xs text-foreground/60 mb-2 font-medium">Open Private/Incognito Mode:</p>
            <div className="text-xs text-foreground/50 space-y-1">
              <p><span className="text-foreground/70">Chrome:</span> Ctrl+Shift+N (⌘+Shift+N on Mac)</p>
              <p><span className="text-foreground/70">Firefox:</span> Ctrl+Shift+P (⌘+Shift+P on Mac)</p>
              <p><span className="text-foreground/70">Safari:</span> ⌘+Shift+N</p>
              <p><span className="text-foreground/70">Edge:</span> Ctrl+Shift+N (⌘+Shift+N on Mac)</p>
            </div>
          </div>


          {/* Security limitations collapsible */}
          <Collapsible open={limitationsOpen} onOpenChange={setLimitationsOpen} className="mb-6">
            <CollapsibleTrigger className="flex items-center justify-center gap-2 w-full text-xs text-foreground/50 hover:text-foreground/70 transition-colors outline-none focus:outline-none focus-visible:outline-none border-none bg-transparent">
              <AlertTriangle className="w-3 h-3" />
              <span>What we cannot protect against</span>
              <ChevronDown className={`w-3 h-3 transition-transform ${limitationsOpen ? 'rotate-180' : ''}`} />
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-3">
              <div className="bg-destructive/5 border border-destructive/20 rounded-lg p-3 text-left">
                <ul className="text-xs text-foreground/60 space-y-2">
                  <li><span className="text-foreground/80 font-medium">Keyloggers or malware</span> — Keystrokes may be captured before reaching the browser</li>
                  <li><span className="text-foreground/80 font-medium">Screen recording</span> — Active capture can record anything visible</li>
                  <li><span className="text-foreground/80 font-medium">Browser extensions</span> — Common ones (Grammarly, spellcheck) are blocked, but others with page access may still capture content</li>
                  <li><span className="text-foreground/80 font-medium">Memory forensics</span> — Specialized forensic software (used by law enforcement or IT security) could theoretically recover text fragments from RAM if the device is seized while still powered on. Extremely unlikely for casual users—requires physical access, technical expertise, and specialized tools. We limit exposure by keeping only your last few words in memory and never writing anything to disk.</li>
                  <li><span className="text-foreground/80 font-medium">Network monitoring</span> — Others can see you visited this site (URL only, not your content)</li>
                  <li><span className="text-foreground/80 font-medium">Shoulder surfing</span> — Someone watching your screen</li>
                  <li><span className="text-foreground/80 font-medium">Browser history sync</span> — Cloud sync may upload that you visited this URL (not your content)</li>
                </ul>
                <p className="text-xs text-foreground/50 mt-3 pt-2 border-t border-foreground/10">
                  For maximum protection: use a trusted personal device, in Private Mode, on a private network.
                </p>
              </div>
            </CollapsibleContent>
          </Collapsible>

          {/* Enter button */}
          <button
            onClick={onAccept}
            className="w-full py-3 px-6 rounded-full bg-primary/20 border border-primary/40 text-primary font-medium hover:bg-primary/30 transition-colors"
          >
            I'm in Private Mode — Enter
          </button>

          <p className="text-xs text-foreground/40 mt-4">
            We cannot technically enforce that you use incognito/private—you need to do this on your own.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PrivacyModal;
