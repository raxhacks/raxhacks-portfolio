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
            "The ultimate academic hub empowering researchers, authors, and scholars globally to discover, share, and collaborate on cutting-edge publications and research.",
        year: "2023 to 2025",
        details: [
            "Selected as a featured startup on Shark Tank Mexico, pitching the product to investors on national television.",
            "Led the move from a monolith to 10+ microservices, which carried 5x user growth (2K+ users across Mexico and Chile) with 50% faster API responses.",
            "Built the algorithms that monitor the internal AI tools and analyze user behavior to detect plagiarism and uncited information.",
        ],
        stack: ["Docker Compose", "AWS EC2"],
        link: { label: "scholarvy.com", href: "https://www.scholarvy.com" },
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
            "A beautifully encrypted, completely anonymous platform for authentic social storytelling, honest confessions, and unrestricted, candid conversations.",
    },
];
