/**
 * Simulated contact-sharing check. Front-end only: it helps demonstrate the policy,
 * it is not secure enforcement and can be bypassed.
 */
const WORDS = "zero|one|two|three|four|five|six|seven|eight|nine|double|triple|oh";

export function findContactDetails(text: string): string | null {
  if (/[\w.+-]+\s*(@|\(at\)|\[at\]|\sat\s)\s*[\w-]+\s*(\.|\(dot\)|\[dot\]|\sdot\s)\s*[a-z]{2,}/i.test(text)) return "an email address";
  if (/(https?:\/\/|www\.|wa\.me|t\.me|bit\.ly)\S*/i.test(text) || /\b[a-z0-9-]{2,}\.(com|in|co|net|org|io|me|app|link)\b/i.test(text)) return "an external link";
  // Commas are excluded on purpose, so prices such as 1,85,00,000 pass.
  if (/(?:\+?\s*91[\s.-]*|\b0)?(?<!\d)[6-9](?:[\s.()-]*\d){9}(?![\d,])/.test(text)) return "a phone number";
  if (/\+\d[\d\s.()-]{8,}\d/.test(text)) return "a phone number";
  if (new RegExp(`(?:\\b(?:${WORDS})\\b[\\s,.-]*){7,}`, "i").test(text)) return "a phone number";
  if (/(^|\s)@[a-z0-9_.]{4,}/i.test(text)) return "a social handle";
  return null;
}
