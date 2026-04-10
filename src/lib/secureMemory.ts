/**
 * Secure memory utilities using TypedArrays for explicit memory wiping.
 * Regular JavaScript strings are immutable and can't be overwritten in place.
 * TypedArrays allow us to explicitly zero out memory before releasing it.
 */

// Number of overwrite passes for aggressive wiping
const WIPE_PASSES = 10;

// Max bytes crypto.getRandomValues can handle per call
const CRYPTO_QUOTA = 65536;

// Fill array with random values, respecting the 64KB quota limit
const fillRandomValues = (arr: Uint8Array): void => {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    // Fill in chunks to avoid QuotaExceededError
    for (let offset = 0; offset < arr.length; offset += CRYPTO_QUOTA) {
      const chunk = arr.subarray(offset, Math.min(offset + CRYPTO_QUOTA, arr.length));
      crypto.getRandomValues(chunk as Uint8Array<ArrayBuffer>);
    }
  } else {
    for (let i = 0; i < arr.length; i++) {
      arr[i] = Math.floor(Math.random() * 256);
    }
  }
};

// Aggressive wipe function - multiple passes
const aggressiveWipe = (arr: Uint8Array): void => {
  for (let pass = 0; pass < WIPE_PASSES; pass++) {
    // Alternate between random data and patterns
    if (pass % 3 === 0) {
      fillRandomValues(arr);
    } else if (pass % 3 === 1) {
      // All 1s
      arr.fill(255);
    } else {
      // All 0s
      arr.fill(0);
    }
  }
  // Final zero pass
  arr.fill(0);
};

// Secure buffer that can be explicitly wiped
export class SecureBuffer {
  private buffer: Uint8Array;
  private length: number;
  private encoder: TextEncoder;
  private decoder: TextDecoder;

  constructor(initialSize: number = 1024) {
    this.buffer = new Uint8Array(initialSize);
    this.length = 0;
    this.encoder = new TextEncoder();
    this.decoder = new TextDecoder();
  }

  // Set content from string
  set(text: string): void {
    // First, wipe existing content
    this.wipe();
    
    const encoded = this.encoder.encode(text);
    
    // Resize if needed
    if (encoded.length > this.buffer.length) {
      const oldBuffer = this.buffer;
      this.buffer = new Uint8Array(encoded.length * 2);
      // Wipe old buffer
      aggressiveWipe(oldBuffer);
    }
    
    this.buffer.set(encoded);
    this.length = encoded.length;
  }

  // Get content as string (creates a copy - unavoidable)
  get(): string {
    return this.decoder.decode(this.buffer.subarray(0, this.length));
  }

  // Securely wipe the buffer with multiple passes
  wipe(): void {
    aggressiveWipe(this.buffer);
    this.length = 0;
  }

  // Get current length
  getLength(): number {
    return this.length;
  }

  // Destroy the buffer completely
  destroy(): void {
    this.wipe();
    this.buffer = new Uint8Array(0);
  }
}

// Global scratchpad for periodic wiping - creates memory pressure
// which can encourage garbage collection
let scratchPad: Uint8Array | null = null;

// Periodic aggressive wipe of unused memory
export const periodicMemoryScrub = (): void => {
  // Create a large temporary buffer to create memory pressure
  // This can encourage the GC to run sooner
  const size = 1024 * 1024; // 1MB
  scratchPad = new Uint8Array(size);
  aggressiveWipe(scratchPad);
  scratchPad = null;
  
  // Force a microtask to potentially trigger GC opportunity
  Promise.resolve().then(() => {
    // Empty - just creating GC opportunity
  });
};

// Securely wipe a string by creating a buffer, which we can then wipe
// Note: The original string still exists until garbage collected,
// but this at least ensures our working copy is wiped
export const secureWipeString = (str: string): void => {
  const buffer = new SecureBuffer();
  buffer.set(str);
  buffer.wipe();
  buffer.destroy();
};

// Create an array of secure buffers for storing words
export class SecureWordStore {
  private words: SecureBuffer[];
  private maxWords: number;

  constructor(maxWords: number = 5) {
    this.words = [];
    this.maxWords = maxWords;
  }

  // Add words, wiping excess
  setWords(wordStrings: string[]): string[] {
    // Wipe all existing words first
    this.wipeAll();
    
    // Store only the last maxWords
    const visibleWords = wordStrings.slice(-this.maxWords);
    const fadedWords = wordStrings.slice(0, Math.max(0, wordStrings.length - this.maxWords));
    
    // Securely wipe faded words
    fadedWords.forEach(word => secureWipeString(word));
    
    // Store visible words in secure buffers
    this.words = visibleWords.map(word => {
      const buffer = new SecureBuffer(word.length * 2);
      buffer.set(word);
      return buffer;
    });

    return visibleWords;
  }

  // Get all words as strings
  getWords(): string[] {
    return this.words.map(buffer => buffer.get());
  }

  // Wipe all stored words
  wipeAll(): void {
    this.words.forEach(buffer => {
      buffer.wipe();
      buffer.destroy();
    });
    this.words = [];
  }

  // Get word count
  count(): number {
    return this.words.length;
  }
}
