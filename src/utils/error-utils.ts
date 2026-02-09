/**
 * Safely extracts error message from unknown error object
 * and sanitizes it to avoid leaking sensitive information like API keys
 */
export function getSafeErrorMessage(error: unknown): string {
  if (!error) return 'Unknown error';

  let message = '';
  if (typeof error === 'string') {
    message = error;
  } else if (error instanceof Error) {
    message = error.message;
  } else if (typeof error === 'object' && 'message' in error) {
    message = String((error as { message: unknown }).message);
  } else {
    message = String(error);
  }

  // Redact API keys (basic pattern matching for typical API key formats)
  // Gemini API keys often start with AIza
  message = message.replace(/AIza[0-9A-Za-z-_]{35}/g, '[REDACTED_API_KEY]');

  return message;
}
