export const MAX_PDF_BYTES = 10 * 1024 * 1024;

/** Returns a message for the person, or null when the file is fine to send. The server checks again. */
export function validateFile(file: Pick<File, 'name' | 'type' | 'size'>): string | null {
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  if (!isPdf) return 'Only PDF files are supported. You can paste the text instead.';
  if (file.size > MAX_PDF_BYTES) return 'That file is too large. The limit is 10 MB.';
  if (file.size === 0) return 'That file is empty.';
  return null;
}

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
