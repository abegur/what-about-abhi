// ─────────────────────────────────────────────────────────────────────────────
// lib/data.ts
// Centralised content for every section of the site.
// ─────────────────────────────────────────────────────────────────────────────

// ── Experience ───────────────────────────────────────────────────────────────
// Newest first. `current: true` shows the "Current role" indicator.
// `highlights` render as bullets; `sideRole` renders as a nested block.
// Source of truth for wording: resume-builder/bullet-bank.md
export type Experience = {
  id: number;
  title: string;
  company: string;
  period: string;
  location: string;
  description: string;
  highlights?: string[];
  sideRole?: { title: string; period: string; highlights: string[] };
  type: string;
  current?: boolean;
};

export const experiences: Experience[] = [
  {
    id: 1,
    title: "Software Engineer II - Test",
    company: "Early Warning Services",
    period: "June 2025 – Present",
    location: "San Francisco, CA",
    description:
      "Working on Paze Checkout, Early Warning's digital checkout product. I own quality for checkout, lead an external partner integration, and build AI agents into how our QA team works.",
    highlights: [
      "Lead the external partner integration for Paze Checkout and own its quality, building JavaScript mocks of the merchant and Paze SDK callbacks and sharing sample code that Product used to write the feature docs.",
      "Cut nightly regression runtime ~50% (3+ hours to 1.5) by making the Java/Selenium UI suite thread-safe and parallel on BrowserStack, and dropped the nightly failure rate from ~50% to ~10% with retry logic for card provisioning and tokenization timeouts.",
      "Built a Claude Code subagent that sorts nightly runs into real regressions vs. flaky tests with log and screenshot evidence, and co-built a QE loop agent that fixes and automates tests. The full ~30-person team now uses both.",
      "Led a Playwright for Java proof of concept that was approved for new feature automation after a 44-run comparison showed checkout running ~3x faster than our Selenium suite on desktop.",
      "Automate 90%+ of authored Paze Checkout test cases across desktop and mobile web UI and REST APIs, running as GitLab CI/CD quality gates on every feature branch.",
      "Partner with the PM on roughly 15 Optimizely A/B tests for checkout conversion, and built a tiered QA process and evidence harness that cut manual release validation ~80%.",
    ],
    sideRole: {
      title: "Internal Product Mentorship Program",
      period: "May 2026 – Present",
      highlights: [
        "Meet biweekly with Paze's Head of Product on strategy and how roadmap features move from idea to build.",
        "Spotted a widening UX gap between Paze Checkout and Paze Wallet and pitched a unified experience to product and design. It was approved and is now in development.",
      ],
    },
    type: "Full-time",
    current: true,
  },
  {
    id: 2,
    title: "Software Engineer in Test",
    company: "Veeva Systems",
    period: "July 2021 – June 2025",
    location: "Remote / HQ in SF Bay Area",
    description:
      "Tested Veeva Vault in the clinical domain and was the go-to person for Clinical Transfers and its API integrations across internal applications.",
    highlights: [
      "Maintained Java/Selenium frameworks covering 600+ functional, regression, and integration test cases in TestRail.",
      "Automated Vault public and internal API validation in Java and Postman, cutting manual API testing effort 70%.",
      "Wrote Python scripts for test data setup and environment configuration used by the whole department, and automated the internal audit process through the TestRail and Jira APIs.",
      "Managed test scope and prioritization for 10+ Vault releases, balancing coverage against delivery dates with PMs and eng leads.",
      "Triaged production integration incidents with Kibana log analysis and built dashboards tracking defect trends.",
    ],
    type: "Full-time",
  },
  {
    id: 3,
    title: "Programmer",
    company: "LEEPS Lab",
    period: "November 2020 – June 2021",
    location: "Santa Cruz, CA",
    description:
      "Built software for multiplayer economics research experiments at UC Santa Cruz's LEEPS Lab, working with graduate researchers and faculty.",
    highlights: [
      "Built real-time market visualizations in JavaScript on the oTree platform, with live price feeds and heatmaps.",
      "Implemented Python/oTree double auction modules that let researchers configure market parameters without code changes.",
      "Wrote setup guides so non-technical research staff could run and monitor experiments on their own.",
    ],
    type: "Research",
  },
  {
    id: 4,
    title: "TA Grader",
    company: "UC Santa Cruz",
    period: "January 2021 – April 2021",
    location: "Santa Cruz, CA",
    description:
      "Graded assignments and exams for The Economics of Electronic Commerce alongside the professor and two PhD TAs.",
    type: "Academic",
  },
  {
    id: 5,
    title: "Bachelors in Business Management Economics\nMinor in Computer Science",
    company: "University of California, Santa Cruz",
    period: "September 2017 – June 2021",
    location: "Santa Cruz, CA",
    description: "Recipient of the Dean's Honor Award (2017–2021).",
    type: "Education",
  },
];

// ── Certifications ───────────────────────────────────────────────────────────
export const certifications = [
  { name: "AWS Certified Cloud Practitioner", date: "June 2026" },
];

// ── Skills ────────────────────────────────────────────────────────────────────
export const skills = {
  languages: ["Python", "Java", "SQL"],
  tools: [
    "Jira", "TestRail", "Jenkins", "IntelliJ", "Git", "VirtualBox",
    "Postman", "Selenium", "Cypress", "Figma", "Lucid Chart", "AWS", "Splunk",
  ],
  industryKnowledge: [
    "Agile Method", "Database Design", "Software Development Lifecycle",
    "User Experience (UX)", "API Testing",
  ],
};

// ── Projects ─────────────────────────────────────────────────────────────────
export const projects = [
  {
    id: 1,
    title: "what-about-abhi",
    year: "2025",
    description: "A personal portfolio built with AI: part learning experiment, part product showcase.",
    longDescription:
      "Built using Claude as an AI collaborator from the ground up, this portfolio is both the product and the proof of concept. It explores how AI can be leveraged to ship real, polished software, from design decisions to deployment. Want the full story behind it? Head over to the What Is This page.",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion", "Claude AI", "Vercel"],
    status: "Live",
    link: "https://github.com/abegur/what-about-abhi",
    secondLink: { label: "The story behind it →", href: "/what-is-this" },
  },
  {
    id: 2,
    title: "BrewMe",
    year: "2023",
    description: "A Yelp-style discovery platform for craft beer enthusiasts to explore and rate nearby breweries.",
    longDescription:
      "Designed and developed a full-stack web application that gives beer lovers a dedicated space to discover, review, and rate nearby breweries. Think Yelp, but built specifically for the craft beer community, with a cleaner experience and zero restaurant noise.",
    tags: ["JavaScript", "HTML", "CSS", "Node.js"],
    status: "Open Source",
    link: "https://github.com/abegur/BrewMe",
  },
  {
    id: 3,
    title: "NBA Forecast Model",
    year: "2021",
    description: "A data-mining pipeline and logistic regression model for predicting NBA game outcomes.",
    longDescription:
      "Designed and built from scratch a data-mining pipeline that pulls live data from the NBA API to train a logistic regression model for game predictions. Covers everything from raw data ingestion and feature engineering to model training and evaluation. A deep personal dive into sports analytics and machine learning.",
    tags: ["Python", "NBA API", "Logistic Regression", "Data Mining", "Machine Learning", "SQL"],
    status: "Open Source",
    link: "#",
  },
  {
    id: 4,
    title: "OTree Visual Markets",
    year: "2021",
    description: "An open-source research tool simulating continuous double auction markets with real-time visualizations.",
    longDescription:
      "Contributed to an open-source oTree application for the LEEPS Lab at UC Santa Cruz that simulates continuous double auction markets. Uses heatmaps, utility grids, and dynamic visualizations to display real-time market activity, built to support behavioral economics research.",
    tags: ["JavaScript", "Python", "oTree", "Data Visualization"],
    status: "Open Source",
    link: "https://github.com/Leeps-Lab/otree_visual_markets",
  },
];

// ── Hobbies ──────────────────────────────────────────────────────────────────
export const hobbies = [
  {
    id: 1,
    title: "Working Out & Being Outdoors",
    icon: "🏃",
    description:
      "Whether it's a gym session, a trail run, or just getting some fresh air, moving is a non-negotiable part of my day. Nothing clears the head quite like tired legs.",
  },
  {
    id: 2,
    title: "Bay Area Sports",
    icon: "🏈",
    description:
      "A loyal (and occasionally heartbroken) fan of the San Francisco 49ers and Golden State Warriors. Go Niners. Go Warriors. We don't talk about recent seasons.",
  },
  {
    id: 3,
    title: "Friends & Family",
    icon: "🤝",
    description:
      "I'm big on creating meaningful experiences with the people I care about. Good food, good conversation, good company. That's the whole thing right there.",
  },
  {
    id: 4,
    title: "Traveling",
    icon: "✈️",
    description:
      "Exploring new places and immersing myself in different cultures is something I genuinely love, and want to do a whole lot more of. Every trip teaches me something I didn't expect.",
  },
];

// ── Currently (home-page widget) ─────────────────────────────────────────────
export const currentlyItems = [
  { label: "Reading",   value: "Red Rising by Pierce Brown",  icon: "📖" },
  { label: "Building",  value: "This portfolio",             icon: "🛠️" },
  { label: "Watching",  value: "Slow Horses",                icon: "📺" },
  { label: "Learning",  value: "Something new everyday",     icon: "🌱" },
  { label: "Location",  value: "San Francisco, CA",          icon: "📍" },
];

// ── Fun fact (for the hidden easter egg button) ───────────────────────────────
export const funFacts = [
  "The first computer bug was an actual bug: a moth trapped in a relay at Harvard in 1947. 🐛",
  "Honey never spoils. Archaeologists have found 3,000-year-old honey in Egyptian tombs. 🍯",
  "A group of flamingos is called a flamboyance. 🦩",
  "Octopuses have three hearts and blue blood. 🐙",
  "Cleopatra lived closer in time to the Moon landing than to the construction of the Great Pyramid. 🏛️",
  "The longest word you can type using only the top row of a keyboard is 'typewriter'. ⌨️",
];
