/**
 * Edit this file to customize your portfolio and publish daily journal entries.
 * No build step required — just save, commit, and push to GitHub Pages.
 */
window.SITE_DATA = {
  profile: {
    name: "Kaung Min Khant",
    handle: "@yourhandle",
    avatar: "https://github.com/ChrisMinKhant.png", // Or use a local file like "assets/avatar.jpg"
    headline: "Software Engineer & Daily Writer.",
    bio: "I build simple, reliable software and write short daily journal entries about engineering, design, and things I learn along the way.",
    email: "kaungminkhant13a@gmail.com",
    links: [
      { label: "GitHub", url: "https://github.com/ChrisMinKhant" },
      {
        label: "LinkedIn",
        url: "https://www.linkedin.com/in/kaung-min-khant-079729186",
      },
    ],
  },

  /**
   * Daily Journal Entries
   * Add new entries at the top of this array.
   * Only `title`, `date`, and `content` (path to a .md file or inline Markdown) are required.
   */
  posts: [
    {
      title: "Why I Started a Daily Engineering Journal",
      date: "2026-12-08",
      excerpt:
        "Notes on keeping writing lightweight, honest, and easy to publish every day.",
      content: "content/journals/why-i-started-a-daily-journal.md",
    },
    {
      title: "Designing With Just Three Colors",
      date: "2026-12-07",
      excerpt:
        "Using the 60-20-20 rule with white, near-black, and green to keep interfaces calm.",
      content: "content/journals/designing-with-three-colors.md",
    },
    {
      title: "Small Tools Tend to Last Longer",
      date: "2026-12-05",
      excerpt:
        "Zero-dependency static sites age gracefully and stay easy to maintain.",
      content: "content/journals/small-tools-last-longer.md",
    },
  ],

  /**
   * Projects Showcase
   */
  projects: [
    {
      title: "Minimalist Journal Template",
      description:
        "A zero-dependency static blog and portfolio template built for GitHub Pages with Markdown support.",
      stack: ["HTML", "CSS", "JavaScript"],
      repoUrl: "https://github.com/ChrisMinKhant/portfolio",
      liveUrl: "#",
    },
    {
      title: "CLI Task Runner",
      description:
        "Lightweight command-line utility for organizing daily engineering checklists and local scripts.",
      stack: ["Go", "CLI"],
      repoUrl: "https://github.com",
      liveUrl: "",
    },
    {
      title: "API Latency Monitor",
      description:
        "Simple background worker that tracks endpoint response times and writes daily Markdown summaries.",
      stack: ["TypeScript", "Node.js", "SQLite"],
      repoUrl: "https://github.com",
      liveUrl: "https://example.com",
    },
    {
      title: "Static Docs Generator",
      description:
        "Converts a folder of plain Markdown notes into a fast, searchable static knowledge base.",
      stack: ["Python", "Markdown"],
      repoUrl: "https://github.com",
      liveUrl: "",
    },
  ],

  /**
   * Skills
   */
  skills: [
    "TypeScript",
    "JavaScript",
    "Python",
    "Go",
    "SQL",
    "HTML & CSS",
    "Node.js",
    "React",
    "REST APIs",
    "PostgreSQL",
    "Git & GitHub",
    "GitHub Actions",
    "Docker",
    "Linux",
  ],

  /**
   * Open Source & Community Contributions
   */
  contributions: [
    {
      year: "2026",
      title: "example-org/docs-engine — Fixed Markdown anchor slug generation",
      description:
        "Resolved edge case for headings with punctuation and added unit tests.",
      url: "https://github.com",
      content: "content/contributions/docs-engine-slug-fix.md",
    },
    {
      year: "2025",
      title: "open-ui/minimal-grid — Improved keyboard focus states",
      description:
        "Added accessible focus-visible outlines and high-contrast color tokens.",
      url: "https://github.com",
      content: "content/contributions/minimal-grid-focus-states.md",
    },
    {
      year: "2024",
      title: "Local Dev Meetup — Talk: Writing Daily Engineering Notes",
      description:
        "Shared a 15-minute lightning talk on building a sustainable daily writing habit.",
      url: "",
      content: "content/contributions/meetup-daily-notes-talk.md",
    },
  ],
};
