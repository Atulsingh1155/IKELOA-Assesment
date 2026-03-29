export function debounce(callback: () => void, delayMs: number): () => void {
  let handle: NodeJS.Timeout | undefined;

  return () => {
    if (handle) {
      clearTimeout(handle);
    }

    handle = setTimeout(() => {
      handle = undefined;
      callback();
    }, delayMs);
  };
}
