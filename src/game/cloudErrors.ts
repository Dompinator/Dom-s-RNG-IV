/** Turns a Firestore failure into a message that says what to do about it. */
export function describeCloudError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  const text = raw.toLowerCase();
  if (text.includes('resource-exhausted') || text.includes('quota')) {
    return 'The Firebase daily quota is used up. It resets at midnight US Pacific time.';
  }
  if (text.includes('permission') || text.includes('insufficient')) {
    return 'Firebase refused the write. Check that you are signed in with a verified admin account and that firestore.rules are deployed.';
  }
  if (text.includes('maximum allowed size') || text.includes('exceeds the maximum') || text.includes('too large')) {
    return 'The aura is too large for the cloud (1 MB). Use a smaller song or cutscene sound.';
  }
  if (text.includes('offline') || text.includes('unavailable') || text.includes('network')) {
    return 'No connection to Firebase.';
  }
  // handleFirestoreError wraps the original message in JSON.
  try {
    const parsed = JSON.parse(raw) as { error?: string };
    if (parsed.error) return parsed.error.slice(0, 160);
  } catch {
    // not JSON
  }
  return raw.slice(0, 160);
}

/**
 * Firestore keeps retrying some failed writes without ever settling, which
 * looks like nothing happened. Calls `onSlow` if the write takes too long.
 */
export function warnIfSlow<T>(write: Promise<T>, onSlow: () => void, ms = 20_000): Promise<T> {
  const timer = setTimeout(onSlow, ms);
  return write.finally(() => clearTimeout(timer));
}
