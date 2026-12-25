// Projects shown in the ~/projects window. Edit here.
//
// Images: drop files in public/projects/<slug>/ and list them below, e.g.
//   cover: "/projects/scholarvy/cover.png",
//   images: [{ src: "/projects/scholarvy/home.png", caption: "Home feed" }],
// Anything without images shows a "no image" test card instead.

export type ProjectImage = {
    src: string;
    caption?: string;
};

export type Project = {
    slug: string;
    title: string;
    role: string;
    summary: string; // one or two lines, shown in the list
    details?: string[]; // extra paragraphs, shown when opened
    year?: string;
    stack?: string[];
    link?: { label: string; href: string };
    cover?: string;
    images?: ProjectImage[];
};

export const projects: Project[] = [
    {
        slug: "scholarvy",
        title: "Scholarvy",
        role: "Co-Founder & CTO",
        summary:
            "The ultimate academic hub empowering researchers, authors, and scholars globally to discover, share, and collaborate on cutting-edge publications and research.",
        link: { label: "scholarvy.com", href: "https://www.scholarvy.com" },
    },
    {
        slug: "off-the-record",
        title: "Off the Record",
        role: "Co-Founder",
        summary:
            "A beautifully encrypted, completely anonymous platform for authentic social storytelling, honest confessions, and unrestricted, candid conversations.",
    },
];
