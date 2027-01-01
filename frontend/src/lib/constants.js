/**
 * Shared application constants for Campus Knowledge AI.
 * Keeping static config in one file makes updates easy across components.
 */

export const APP_CONFIG = {
  name: "Campus Knowledge AI",
  shortName: "Campus AI",
  tagline: "Your Campus Knowledge, One Intelligent Assistant.",
  description:
    "Get instant, source-verified answers to college policies, attendance rules, exam guidelines, placements, and internships.",
  apiBaseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
  maxQuestionLength: 1000,
  themeStorageKey: "campus-ai-theme",
  copyrightYear: 2027,
};

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Features", href: "/#features" },
  { label: "About", href: "/#how-it-works" },
];

export const FOOTER_SECTIONS = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "/#features" },
      { label: "How It Works", href: "/#how-it-works" },
      { label: "AI Assistant", href: "/dashboard" },
      { label: "Student Dashboard", href: "/dashboard" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Attendance Policy", href: "/dashboard" },
      { label: "Examination Rules", href: "/dashboard" },
      { label: "Placement Guidelines", href: "/dashboard" },
      { label: "Internship & Leave", href: "/dashboard" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign In", href: "/login" },
      { label: "Create Account", href: "/signup" },
      { label: "Privacy Policy", href: "/#privacy" },
      { label: "Terms of Use", href: "/#terms" },
    ],
  },
];

export const SUGGESTED_QUESTIONS = [
  "What is the minimum attendance requirement?",
  "Explain the examination rules.",
  "What are the placement eligibility criteria?",
  "What is the internship application process?",
  "Explain the leave policy.",
];
