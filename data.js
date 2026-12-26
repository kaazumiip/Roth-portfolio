/**
 * ============================================================================
 * HOUT CHANMONYROTH PORTFOLIO — DATA CONFIGURATION
 * ============================================================================
 */

window.PORTFOLIO_DATA = {
  brand: {
    startHeadline: "Hout Chanmonyroth Portfolio",
    creatorName: "Hout Chanmonyroth",
    roleLine: "Creative App Developer · Web Motion Engineer · Builder",
    location: "Phnom Penh, Cambodia · Available Worldwide",
    email: "hello@roth.dev",
    socials: [
      { label: "GitHub ↗", url: "https://github.com/" },
      { label: "LinkedIn ↗", url: "https://linkedin.com/" },
      { label: "X / Twitter ↗", url: "https://x.com/" }
    ]
  },

  // 5 Editorial 35mm Film Strip Frames
  filmFrames: [
    {
      id: "about",
      frameNo: "01A",
      title: "ABOUT ME",
      photo: "./assets/about-me-photo.jpg"
    },
    {
      id: "experience",
      frameNo: "02A",
      title: "WORK EXPERIENCE",
      photo: "./assets/experience-poster.jpg?v=20261226b"
    },
    {
      id: "education",
      frameNo: "03A",
      title: "EDUCATION",
      photo: "./assets/limkokwing-education.jpg?v=20261130a"
    },
    {
      id: "projects",
      frameNo: "04A",
      title: "PROJECTS",
      photo: "./assets/projects-poster.jpg?v=20261202ac"
    },
    {
      id: "contact",
      frameNo: "05A",
      title: "CONTACT",
      photo: "./assets/contact-poster.jpg?v=20261202ab"
    }
  ],

  about: {
    headline: "Hout Chanmonyroth",
    subheadline: "Full-Stack App & Interactive Web Engineer",
    portrait: "./assets/about-me-photo.jpg",
    bio: "I design and engineer expressive mobile applications and interactive web experiences that blend clean systems architecture with memorable motion storytelling.",
    highlights: [
      "15+ Shipped Mobile & Web Products",
      "Specialized in Flutter, React Native, Next.js & Three.js",
      "Focused on 60–120fps tactile UI & offline-first reliability"
    ],
    skills: ["Flutter / Dart", "React Native", "TypeScript", "Next.js", "Three.js / WebGL", "Node.js & PostgreSQL"]
  },

  education: [
    {
      period: "2023 — 2027",
      degree: "Bachelor of Science in Computer Science & Software Engineering",
      school: "Leading University · Phnom Penh",
      focus: "Mobile Computing, Distributed Systems, Human-Computer Interaction & AI",
      honors: "Dean’s List · Lead Student Developer Mentor"
    },
    {
      period: "2024 — 2026",
      degree: "Advanced Full-Stack, Cloud & Motion Engineering",
      school: "Specialized Fellowships & Hackathon Labs",
      focus: "Cross-Platform Architecture, WebAssembly, Real-Time WebSockets & Shader Design",
      honors: "40+ Student Builders Coached"
    }
  ],

  projects: [
    {
      type: "MOBILE APP · FLUTTER",
      year: "2026",
      title: "KramaPay Wallet",
      summary: "Offline-first QR micro-ledger & instant split-second merchant settlements (380ms cold boot).",
      stack: ["Flutter", "Dart", "SQLite Sync", "Biometrics"],
      metric: "4.9 ★ · 120 FPS",
      url: "https://github.com/"
    },
    {
      type: "WEB PLATFORM · NEXT.JS",
      year: "2026",
      title: "Meridian Ops Deck",
      summary: "Sub-second canvas observability console rendering 250,000+ live telemetry events.",
      stack: ["Next.js", "TypeScript", "HTML5 Canvas", "PostgreSQL"],
      metric: "52% Faster Triage",
      url: "https://example.com"
    },
    {
      type: "AI MOBILE · REACT NATIVE",
      year: "2025",
      title: "PulseNote Studio",
      summary: "On-device Whisper voice-to-visual knowledge graph & pinch-zoomable canvas.",
      stack: ["React Native", "TypeScript", "On-Device AI", "Skia"],
      metric: "<50ms Latency",
      url: "https://github.com/"
    },
    {
      type: "DEV TOOL · RUST WASM",
      year: "2025",
      title: "SchemaForge Studio",
      summary: "In-browser Rust-WASM AST visualizer & instant TypeScript/Dart SDK compiler.",
      stack: ["React", "WebAssembly", "Monaco", "Tailwind"],
      metric: "3,800+ Builders",
      url: "https://example.com"
    }
  ],

  achievements: [
    {
      stamp: "1ST PLACE",
      year: "2026",
      title: "Grand Champion — National FinTech Hackathon",
      org: "Digital Economy & Innovation Summit",
      metric: "#1 of 84 Teams",
      detail: "Built & pitched an offline QR micro-merchant wallet in 36 hours."
    },
    {
      stamp: "10K+ USERS",
      year: "2026",
      title: "10,000+ Organic Downloads Milestone",
      org: "App Store & Google Play",
      metric: "99.4% Crash-Free",
      detail: "Reached five-figure organic mobile users with a 4.9-star rating."
    },
    {
      stamp: "HONORS",
      year: "2025",
      title: "Best Interactive Motion & Editorial Craft",
      org: "Indie Web & Creative Dev Showcase",
      metric: "99/100 Perf",
      detail: "Recognized for merging vintage print & film aesthetics with 60fps WebGL."
    }
  ]
};
