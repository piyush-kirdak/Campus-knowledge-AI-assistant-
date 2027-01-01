/**
 * Small chat display utilities.
 * Keeps casual-message detection separate from API and UI components so it is
 * easy to read, test, and tweak.
 */

const EXACT_CASUAL_PHRASES = new Set([
  "hi",
  "hii",
  "hiii",
  "hiiii",
  "hello",
  "helo",
  "hey",
  "heyy",
  "heyyy",
  "yo",
  "sup",
  "hola",
  "namaste",
  "good morning",
  "good afternoon",
  "good evening",
  "good night",
  "gm",
  "gn",
  "how are you",
  "how are u",
  "how r u",
  "how r you",
  "how do you do",
  "whats up",
  "what's up",
  "wassup",
  "who are you",
  "who are u",
  "what are you",
  "what is your name",
  "whats your name",
  "what's your name",
  "introduce yourself",
  "tell me about yourself",
  "what can you do",
  "help",
  "bye",
  "goodbye",
  "good bye",
  "see you",
  "see ya",
  "take care",
  "thanks",
  "thank you",
  "thank u",
  "thankyou",
  "thx",
  "ty",
  "tysm",
  "ok",
  "okay",
  "k",
  "kk",
  "cool",
  "nice",
  "great",
  "awesome",
  "perfect",
  "got it",
  "understood",
  "sure",
  "alright",
  "no problem",
  "np",
  "youre welcome",
  "you're welcome",
  "yes",
  "no",
  "yeah",
  "yep",
  "nope",
]);

const CASUAL_PREFIXES = [
  "hi ",
  "hey ",
  "hello ",
  "thanks ",
  "thank you ",
  "bye ",
  "good morning",
  "good afternoon",
  "good evening",
  "who are you",
  "what are you",
  "how are you",
];

// If any campus/policy term appears, always keep sources visible.
const POLICY_KEYWORDS = [
  "attendance",
  "exam",
  "examination",
  "placement",
  "internship",
  "leave",
  "policy",
  "policies",
  "rule",
  "rules",
  "guideline",
  "guidelines",
  "criteria",
  "eligibility",
  "eligible",
  "requirement",
  "requirements",
  "minimum",
  "grade",
  "grading",
  "marks",
  "gpa",
  "cgpa",
  "credit",
  "credits",
  "semester",
  "schedule",
  "deadline",
  "medical",
  "condonation",
  "absent",
  "absence",
  "fee",
  "fees",
  "scholarship",
  "backlog",
  "reappear",
  "revaluation",
  "document",
  "pdf",
  "form",
  "apply",
  "application",
  "process",
  "college",
  "campus",
  "university",
  "student",
  "faculty",
  "hostel",
  "library",
  "dress",
  "id card",
  "noc",
  "stipend",
  "offer",
  "company",
  "interview",
];

function normalizeMessage(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s']/g, "")
    .replace(/\s+/g, " ");
}

/**
 * Returns true when a student message is purely casual (e.g., "hi", "who are you",
 * "thanks") so the UI does not show unrelated PDF source cards underneath the reply.
 */
export function isCasualMessage(text) {
  if (typeof text !== "string") return false;

  const normalized = normalizeMessage(text);
  if (!normalized) return false;

  // Never hide sources if the message mentions any policy/academic keyword
  const containsPolicyTerm = POLICY_KEYWORDS.some((keyword) =>
    normalized.includes(keyword)
  );
  if (containsPolicyTerm) return false;

  if (EXACT_CASUAL_PHRASES.has(normalized)) {
    return true;
  }

  // Catch short greeting variations like "hi there", "thanks a lot", "hey assistant"
  const wordCount = normalized.split(" ").length;
  if (wordCount <= 5) {
    return CASUAL_PREFIXES.some((prefix) => normalized.startsWith(prefix));
  }

  return false;
}
