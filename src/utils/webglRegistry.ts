type EvictCallback = () => void;

interface SlotEntry {
  id: string;
  onEvict: EvictCallback;
  timestamp: number;
}

class WebGLSlotManager {
  private activeSlots = new Map<string, SlotEntry>();
  private listeners = new Set<() => void>();

  public getMaxContexts(): number {
    if (typeof window === 'undefined') return 3;
    const isMobileOrCoarse =
      window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;
    return isMobileOrCoarse ? 1 : 3;
  }

  public requestSlot(id: string, onEvict: EvictCallback): boolean {
    const max = this.getMaxContexts();
    if (this.activeSlots.has(id)) {
      const existing = this.activeSlots.get(id)!;
      existing.timestamp = Date.now();
      existing.onEvict = onEvict;
      return true;
    }

    if (this.activeSlots.size >= max) {
      // Evict oldest active context to guarantee <= max WebGL contexts alive
      let oldest: SlotEntry | null = null;
      for (const entry of this.activeSlots.values()) {
        if (!oldest || entry.timestamp < oldest.timestamp) {
          oldest = entry;
        }
      }
      if (oldest) {
        this.activeSlots.delete(oldest.id);
        oldest.onEvict();
      }
    }

    this.activeSlots.set(id, { id, onEvict, timestamp: Date.now() });
    this.notify();
    return true;
  }

  public releaseSlot(id: string): void {
    if (this.activeSlots.delete(id)) {
      this.notify();
    }
  }

  public getActiveCount(): number {
    return this.activeSlots.size;
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }
}

export const webglSlotManager = new WebGLSlotManager();
