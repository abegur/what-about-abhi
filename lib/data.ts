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

// ═════════════════════════════════════════════════════════════════════════════
// ── Checkout (the redesigned site) ──────────────────────────────────────────
// Everything the checkout shows about Abhi, word for word from the approved prototype
// (prototypes/checkout/index.html), typographic quotes included. Change the words there first.
// Ids are the analytics ids in prototypes/checkout/TRACKING.md: renaming one splits the history.
// The exports above stay only for the old pages until Phase 6 of PORT-PLAN.md removes them.
// The promo code's fun facts are `funFacts` above.
// ═════════════════════════════════════════════════════════════════════════════

/** Card and tile colours, matching the .card--* classes in app/(site)/checkout.css. */
export type CardFinish = "ember" | "smoke" | "oxblood" | "umber" | "sand";

/** A Hairline figure: its function in @lucasmarkes/hairline and the sentence screen readers hear. */
export type Figure = { name: string; label: string };

/** One row of a role's Activity list. `word: true` styles the amount as a word (Lead, Python). */
export type ActivityRow = { what: string; amount: string; word?: boolean; detail: string };

export type ProjectId = "what-about-abhi" | "brewme" | "nba-forecast" | "otree-visual-markets";
export type CardId = "early-warning" | "aws" | "veeva" | "leeps" | "ucsc";
export type AddonId = "working-out" | "bay-area-sports" | "friends-family" | "traveling";
/** The checkout's sections, in order; `step` is the name section_view events record. */
export type StepId = "order" | "addons" | "pay" | "summary" | "track";

export const intro = {
  heading: "Hello, I’m Abhi Begur.",
  lead: "Software engineer in test & creative thinker. I break checkout so you don’t have to. Here’s mine.",
};

export const checkoutSteps: { step: StepId; label: string }[] = [
  { step: "order", label: "Your order" },
  { step: "addons", label: "Add-ons" },
  { step: "pay", label: "Pay with" },
  { step: "summary", label: "Get in touch" },
  { step: "track", label: "Track order" },
];

export const order = {
  name: "Abhi Begur",
  role: "Software Engineer II - Test",
  status: "Open to work",
  aboutTitle: "Engineer by trade, product-minded by nature.",
  about:
    "I’m currently a Software Engineer II - Test at Paze, focused on building quality into consumer-facing products. I’m a creative thinker who loves the intersection of technology and people, and I’m increasingly drawn to how AI can help us ship better, more intuitive solutions. Outside of work you’ll find me outdoors, at the gym, or sharing good experiences with friends and family.",
  shipTo: "San Francisco, CA",
};

export type ShelfProject = {
  id: ProjectId;
  name: string;
  year: string;
  finish: CardFinish;
  /** The tile's picture: the ab. mark, or one of the line icons drawn in the tile component. */
  art: "mark" | "cup" | "ball" | "chart";
  meta: string;
  lede: string;
  chips: string[];
  github?: string;
  /** Shows "The story behind it", which opens the What is this? sheet. */
  story?: boolean;
  figure: Figure;
};

export const shelf: ShelfProject[] = [
  {
    id: "what-about-abhi",
    name: "what-about-abhi",
    year: "2025",
    finish: "ember",
    art: "mark",
    meta: "2025, Live",
    lede: "A personal portfolio built with AI: part learning experiment, part product showcase.",
    chips: ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion", "Claude AI", "Vercel"],
    github: "https://github.com/abegur/what-about-abhi",
    story: true,
    figure: { name: "phone", label: "A phone in layers: glass, board, battery, shell; move across it to open the gaps" },
  },
  {
    id: "brewme",
    name: "BrewMe",
    year: "2023",
    finish: "umber",
    art: "cup",
    meta: "2023, Open Source",
    lede: "A Yelp-style discovery platform for craft beer enthusiasts to explore and rate nearby breweries.",
    chips: ["JavaScript", "HTML", "CSS", "Node.js"],
    github: "https://github.com/abegur/BrewMe",
    figure: { name: "riffle", label: "A tray of cards; hover or use the arrow keys to pull one" },
  },
  {
    id: "nba-forecast",
    name: "NBA Forecast Model",
    year: "2021",
    finish: "oxblood",
    art: "ball",
    meta: "2021, Open Source",
    lede: "A data-mining pipeline and logistic regression model for predicting NBA game outcomes.",
    chips: ["Python", "NBA API", "Logistic Regression", "Data Mining", "Machine Learning", "SQL"],
    figure: { name: "plot", label: "A bar chart of flat tabs; each lifts as your pointer brushes it" },
  },
  {
    id: "otree-visual-markets",
    name: "OTree Visual Markets",
    year: "2021",
    finish: "sand",
    art: "chart",
    meta: "2021, Open Source",
    lede: "An open-source research tool simulating continuous double auction markets with real-time visualizations.",
    chips: ["JavaScript", "Python", "oTree", "Data Visualization"],
    github: "https://github.com/Leeps-Lab/otree_visual_markets",
    figure: { name: "phosphor", label: "A dot matrix that plays a loop; paint it with your pointer" },
  },
];

export const addons: { id: AddonId; name: string; detail: string }[] = [
  {
    id: "working-out",
    name: "Working Out & Being Outdoors",
    detail:
      "Whether it’s a gym session, a trail run, or just getting some fresh air, moving is a non-negotiable part of my day. Nothing clears the head quite like tired legs.",
  },
  {
    id: "bay-area-sports",
    name: "Bay Area Sports",
    detail:
      "A loyal (and occasionally heartbroken) fan of the San Francisco 49ers and Golden State Warriors. Go Niners. Go Warriors. We don’t talk about recent seasons.",
  },
  {
    id: "friends-family",
    name: "Friends & Family",
    detail:
      "I’m big on creating meaningful experiences with the people I care about. Good food, good conversation, good company. That’s the whole thing right there.",
  },
  {
    id: "traveling",
    name: "Traveling",
    detail:
      "Exploring new places and immersing myself in different cultures is something I genuinely love, and want to do a whole lot more of. Every trip teaches me something I didn’t expect.",
  },
];

export type WalletCard = {
  id: CardId;
  /** On the card face and in the read-out under the wallet. */
  name: string;
  /** What screen readers hear for the card. */
  label: string;
  finish: CardFinish;
  /** Pill on the card face. */
  tag?: string;
  /** Shown as •••• and these four digits. */
  digits: string;
  /** The contactless mark. */
  wave?: boolean;
  readout: string;
  title: string;
  meta: string;
  lede?: string;
  activity: ActivityRow[];
  figure: Figure;
};

export const wallet: WalletCard[] = [
  {
    id: "early-warning",
    name: "Early Warning",
    label: "Early Warning Services, current role",
    finish: "ember",
    tag: "Current",
    digits: "2025",
    wave: true,
    readout: "Software Engineer II - Test, 2025 to now",
    title: "Early Warning Services",
    meta: "Software Engineer II - Test, June 2025 to present, San Francisco",
    lede: "Working on Paze Checkout, Early Warning’s digital checkout product.",
    activity: [
      { what: "Nightly regression", amount: "−50%", detail: "Cut nightly regression runtime ~50% (3+ hours to 1.5) by making the Java/Selenium UI suite thread-safe and parallel on BrowserStack." },
      { what: "Nightly failure rate", amount: "~50% to ~10%", word: true, detail: "Dropped the nightly failure rate from ~50% to ~10% with retry logic for card provisioning and tokenization timeouts." },
      { what: "Engineers using my AI agents", amount: "~30", detail: "Built a Claude Code subagent that sorts nightly runs into real regressions vs. flaky tests with log and screenshot evidence, and co-built a QE loop agent that fixes and automates tests. The full ~30-person team now uses both." },
      { what: "Playwright vs. Selenium", amount: "~3×", detail: "Led a Playwright for Java proof of concept that was approved for new feature automation after a 44-run comparison showed checkout running ~3x faster than our Selenium suite on desktop." },
      { what: "Checkout tests automated", amount: "90%+", detail: "Automate 90%+ of authored Paze Checkout test cases across desktop and mobile web UI and REST APIs, running as GitLab CI/CD quality gates on every feature branch." },
      { what: "Manual release checks", amount: "−80%", detail: "Partner with the PM on roughly 15 Optimizely A/B tests for checkout conversion, and built a tiered QA process and evidence harness that cut manual release validation ~80%." },
      { what: "Partner integration", amount: "Lead", word: true, detail: "Lead the external partner integration for Paze Checkout and own its quality, building JavaScript mocks of the merchant and Paze SDK callbacks and sharing sample code that Product used to write the feature docs." },
      { what: "Product mentorship", amount: "Side role", word: true, detail: "Meet biweekly with Paze’s Head of Product on strategy and how roadmap features move from idea to build. Spotted a widening UX gap between Paze Checkout and Paze Wallet and pitched a unified experience to product and design. It was approved and is now in development." },
    ],
    figure: { name: "terminal", label: "A terminal holding a history of nightly test runs; the line under your pointer lifts" },
  },
  {
    id: "aws",
    name: "AWS",
    label: "AWS Certified Cloud Practitioner",
    finish: "smoke",
    digits: "2026",
    readout: "Certified Cloud Practitioner, June 2026",
    title: "AWS Certified Cloud Practitioner",
    meta: "Certification, June 2026",
    activity: [],
    figure: { name: "hub", label: "A hub with tiles around it on dashed links; the tile under your pointer rises" },
  },
  {
    id: "veeva",
    name: "Veeva Systems",
    label: "Veeva Systems, 2021 to 2025",
    finish: "oxblood",
    digits: "2021",
    readout: "Software Engineer in Test, 2021 to 2025",
    title: "Veeva Systems",
    meta: "Software Engineer in Test, 2021 to 2025, remote",
    lede: "Tested Veeva Vault in the clinical domain.",
    activity: [
      { what: "Test cases maintained", amount: "600+", detail: "Maintained Java/Selenium frameworks covering 600+ functional, regression, and integration test cases in TestRail." },
      { what: "API testing", amount: "−70%", detail: "Automated Vault public and internal API validation in Java and Postman, cutting manual API testing effort 70%." },
      { what: "Vault releases scoped", amount: "10+", detail: "Managed test scope and prioritization for 10+ Vault releases, balancing coverage against delivery dates with PMs and eng leads." },
      { what: "Department tooling", amount: "Python", word: true, detail: "Wrote Python scripts for test data setup and environment configuration used by the whole department, and automated the internal audit process through the TestRail and Jira APIs." },
      { what: "Incident triage", amount: "Kibana", word: true, detail: "Triaged production integration incidents with Kibana log analysis and built dashboards tracking defect trends." },
    ],
    figure: { name: "format", label: "A file of crooked lines; run your pointer down it and every line above snaps square" },
  },
  {
    id: "leeps",
    name: "LEEPS Lab",
    label: "LEEPS Lab, 2020 to 2021",
    finish: "umber",
    digits: "2020",
    readout: "Programmer, 2020 to 2021",
    title: "LEEPS Lab",
    meta: "Programmer, 2020 to 2021, Santa Cruz",
    lede: "Built software for multiplayer economics research experiments.",
    activity: [
      { what: "Live market visuals", amount: "JavaScript", word: true, detail: "Built real-time market visualizations in JavaScript on the oTree platform, with live price feeds and heatmaps." },
      { what: "Double auction modules", amount: "Python", word: true, detail: "Implemented Python/oTree double auction modules that let researchers configure market parameters without code changes." },
      { what: "Setup guides", amount: "Docs", word: true, detail: "Wrote setup guides so non-technical research staff could run and monitor experiments on their own." },
    ],
    figure: { name: "keyboard", label: "A keyboard; the key under your pointer sinks and its neighbours follow" },
  },
  {
    id: "ucsc",
    name: "UC Santa Cruz",
    label: "UC Santa Cruz, 2017 to 2021",
    finish: "sand",
    digits: "2017",
    readout: "Business Management Economics, 2017 to 2021",
    title: "University of California, Santa Cruz",
    meta: "2017 to 2021",
    lede: "Bachelors in Business Management Economics, Minor in Computer Science.",
    activity: [
      { what: "Dean’s Honor Award", amount: "Award", word: true, detail: "Recipient of the Dean’s Honor Award (2017 to 2021)." },
      { what: "TA Grader", amount: "2021", word: true, detail: "Graded assignments and exams for The Economics of Electronic Commerce alongside the professor and two PhD TAs." },
    ],
    figure: { name: "loupe", label: "A loupe on a ruled sheet; drag it and the lines enlarge under the glass" },
  },
];

export const summary = {
  promoCode: "BREAKCHECKOUT",
  promoApplied: "Already applied.",
  promoInvalid: "Invalid code. Fun fact instead: ",
  rows: [
    { label: "Nightly regression time", value: "−50%" },
    { label: "Shipping", value: "Free" },
    { label: "Tax", value: "$0" },
  ],
  promoRow: { label: "Promo", value: "Applied" },
  total: "Let’s talk",
  cta: "Get in touch",
  fine: "No card needed.",
  lock: { name: "padlock", label: "A padlock; reach for Get in touch and it swings open" } satisfies Figure,
};

export const trackOrder = {
  title: "Track your order",
  sub: "Live site stats",
  stats: {
    visitors: "Visitors this month",
    experience: "Most opened experience",
    project: "Most opened project",
    eggs: "Easter eggs found",
  },
  // Approved by Abhi on 2026-12-15. {name} and {percent} fill in from the live numbers.
  insights: {
    title: "Insights",
    driver: "Before getting in touch, people most often open {name}.",
    reach: "{percent}% of visits make it down to Get in touch.",
    counting: "Still counting. Check back soon.",
  },
  figure: { name: "dish", label: "A dish on a gimbal; it turns to follow your pointer" } satisfies Figure,
};

export const help = {
  title: "What is this?",
  meta: "Okay, good question",
  lede: "I want to work closer to the product. So I built one.",
  whyTitle: "The honest why",
  why: "After years building alongside product teams, something became clear: I think like a product person, even when my title said otherwise. I obsess over details and care about the user experience more than my job description ever required. So instead of just writing that on a resume, I built something to show it. This whole site is the project. Every design decision, every interaction, every line of code, and yes, the custom analytics tracking whether any of this actually works.",
  builtWith: ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion", "Supabase", "Claude AI", "Vercel"],
  figure: { name: "query", label: "A question mark on a plinth; it turns toward your pointer" } satisfies Figure,
};

export const receipt = {
  title: "You’re all set.",
  lede: "Based in San Francisco, CA. Open to opportunities.",
  email: "abhibegur2@gmail.com",
  linkedin: { label: "Abhi Begur", href: "https://www.linkedin.com/in/abhinav-begur-1a9197156/" },
  city: "San Francisco, CA",
};
