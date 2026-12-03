/**
 * Redacts 12-digit ID numbers (including spaced or hyphenated Aadhaar-style numbers)
 * and common 16-digit VID patterns from any extracted or user-entered text.
 */
export function redactSensitiveIds(input: string): string {
  if (!input) return '';

  // Match 12 consecutive digits or 4-4-4 grouped digits (space/hyphen separated)
  const grouped12 = /\b\d{4}[\s\-]?\d{4}[\s\-]?\d{4}\b/g;
  // Match 16-digit VID patterns (4-4-4-4 or continuous)
  const grouped16 = /\b\d{4}[\s\-]?\d{4}[\s\-]?\d{4}[\s\-]?\d{4}\b/g;

  return input
    .replace(grouped16, '[REDACTED-ID]')
    .replace(grouped12, '[REDACTED-ID]');
}

export function sanitizeStringField(value: unknown, maxLen = 200): string {
  if (typeof value !== 'string') return '';
  return redactSensitiveIds(value).trim().slice(0, maxLen);
}
