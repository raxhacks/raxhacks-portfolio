// Projects, in the order they are listed. Edit here.
//
// The list shows the title and role; opening a project shows the rest.

export type ProjectImage = {
    src: string;
    caption?: string;
};

export type Project = {
    slug: string;
    title: string;
    role: string;
    summary: string; // one or two lines
    details?: string[]; // extra paragraphs, shown when opened
    parts?: { name: string; text: string }[]; // named pieces of the project, listed after the paragraphs
    year?: string;
    stack?: string[];
    link?: { label: string; href: string };
    cover?: string;
    images?: ProjectImage[];
    // A photo with its background removed (transparent WebP or PNG), shown standing
    // beside the project when it is opened.
    cutout?: { src: string; alt: string };
};

export const projects: Project[] = [
    {
        slug: "scholarvy",
        title: "Scholarvy",
        role: "Co-Founder & CTO",
        summary:
            "An educational technology platform providing secure, institutional AI environments for universities.",
        year: "2023 to 2025",
        details: [
            "Built workflows for professors and students around automated assignment analysis, grading intelligence, course management, and seamless bidirectional Canvas LMS sync.",
            "Co-founded and scaled across higher-ed institutions in Mexico (including Tec de Monterrey) and Chile, and pitched on Shark Tank Mexico.",
            "Led the move from a monolith to 10+ microservices, which carried 5x user growth (2K+ users across Mexico and Chile) with 50% faster API responses.",
            "Built the algorithms that monitor the internal AI tools and analyze user behavior to detect plagiarism and uncited information.",
        ],
        stack: ["Docker Compose", "AWS EC2"],
        link: { label: "scholarvy.raxhacks.com", href: "https://scholarvy.raxhacks.com" },
        cutout: {
            src: "/projects/scholarvy/founders.webp",
            alt: "Scholarvy's two co-founders standing with their arms crossed, in black T-shirts with the fox logo, under the Shark Tank México logo",
        },
    },
    {
        slug: "off-the-record",
        title: "Off the Record",
        role: "Co-Founder",
        summary:
            "An audio-tech studio building at the intersection of machine learning, real-time audio engineering, and social listening.",
        details: [
            "Engineered and scaled three specialized products that earned Tier-2 Google Cloud for Startups credits and acceptance into LatAm accelerators (mc², PeakNL):",
        ],
        parts: [
            {
                name: "InsiderFM",
                text: "A community-driven music learning and history platform where users explore music culture and learn to play any song alongside fellow musicians and enthusiasts. Leveraged Vertex AI and GPU compute pipelines to power conversational discovery and interactive learning tools.",
            },
            {
                name: "Immerse.fm",
                text: "An interactive multi-track music player with real-time stem separation and dynamic layer effects. Integrated Meta's Demucs model with custom GPU optimizations (including Apple Silicon MPS acceleration) across a hybrid Python inference backend and a cross-platform Rust runtime, letting listeners isolate, remix, and add custom audio effects to individual stems on the fly.",
            },
            {
                name: "Sonder",
                text: "The flagship production network for real-time voice and synchronized music broadcasts, built on a custom low-latency engine (TRAIL) streaming voice frames over QUIC datagrams with live station handovers and distributed telemetry.",
            },
        ],
    },
];
