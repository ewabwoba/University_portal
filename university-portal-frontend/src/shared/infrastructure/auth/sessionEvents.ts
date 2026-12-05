type Listener = () => void;

/** Lets the HTTP layer tell the UI that the session can no longer be refreshed. */
const listeners = new Set<Listener>();

export const sessionEvents = {
  onExpired(listener: Listener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  emitExpired(): void {
    listeners.forEach((listener) => listener());
  },
};
