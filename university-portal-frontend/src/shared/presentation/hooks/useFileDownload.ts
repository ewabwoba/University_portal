import { useState } from 'react';
import { describeAppError, type ErrorView } from '../content/describeAppError';

export interface DownloadableFile {
  readonly blob: Blob;
  readonly filename: string;
}

/** Saves a Blob through the browser's download flow. */
export function triggerBrowserDownload({ blob, filename }: DownloadableFile): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Revoke on the next tick so the browser has started reading the object URL.
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

/**
 * Runs a fetcher that produces a file (usually an authenticated PDF request) and hands it to the browser.
 * Tracks progress and a displayable error so any page can offer a download button.
 */
export function useFileDownload() {
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState<ErrorView | null>(null);

  const download = async (fetcher: () => Promise<DownloadableFile>): Promise<void> => {
    setIsDownloading(true);
    setError(null);
    try {
      triggerBrowserDownload(await fetcher());
    } catch (failure) {
      setError(describeAppError(failure));
    } finally {
      setIsDownloading(false);
    }
  };

  return { download, isDownloading, error };
}
