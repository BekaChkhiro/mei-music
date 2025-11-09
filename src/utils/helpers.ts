export const debounce = <T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

export const throttle = <T extends (...args: unknown[]) => unknown>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean;

  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};

export const parseSearchQuery = (query: string): { query: string; filters: Record<string, string> } => {
  const filters: Record<string, string> = {};
  let cleanQuery = query;

  // Parse artist:"name" and title:"song" patterns
  const artistMatch = query.match(/artist:"([^"]+)"/i);
  if (artistMatch) {
    filters.artist = artistMatch[1];
    cleanQuery = cleanQuery.replace(artistMatch[0], '').trim();
  }

  const titleMatch = query.match(/title:"([^"]+)"/i);
  if (titleMatch) {
    filters.title = titleMatch[1];
    cleanQuery = cleanQuery.replace(titleMatch[0], '').trim();
  }

  return { query: cleanQuery, filters };
};

export const generateCacheKey = (prefix: string, ...args: (string | number | object)[]): string => {
  const argsString = args
    .map(arg => (typeof arg === 'object' ? JSON.stringify(arg) : String(arg)))
    .join('_');
  return `${prefix}_${argsString}`;
};

export const isQuotaError = (error: unknown): boolean => {
  if (error instanceof Error) {
    return error.message.includes('quota') || error.message.includes('403');
  }
  return false;
};

export const retryWithBackoff = async <T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> => {
  let lastError: Error | unknown;

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (i < maxRetries - 1) {
        const delay = baseDelay * Math.pow(2, i);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError;
};

export const batchArray = <T>(array: T[], batchSize: number): T[][] => {
  const batches: T[][] = [];
  for (let i = 0; i < array.length; i += batchSize) {
    batches.push(array.slice(i, i + batchSize));
  }
  return batches;
};

export const getNetworkQuality = (): 'high' | 'medium' | 'low' => {
  if ('connection' in navigator) {
    const connection = (navigator as any).connection;
    const effectiveType = connection?.effectiveType;

    if (effectiveType === '4g') return 'high';
    if (effectiveType === '3g') return 'medium';
    return 'low';
  }
  return 'high';
};

export const getThumbnailUrl = (thumbnails: { default?: string; medium?: string; high?: string; maxres?: string } | undefined, quality?: 'low' | 'medium' | 'high'): string => {
  if (!thumbnails) return '';

  const networkQuality = quality || getNetworkQuality();

  if (networkQuality === 'low' && thumbnails.default) return thumbnails.default;
  if (networkQuality === 'medium' && thumbnails.medium) return thumbnails.medium;
  if (thumbnails.high) return thumbnails.high;
  if (thumbnails.medium) return thumbnails.medium;

  return thumbnails.default || '';
};
