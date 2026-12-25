// Single source of truth for the one-page portfolio. Edit here.

export const profile = {
    name: "Raxhacks",
    tagline: "Software engineer & founder",
    bio: "I'm a software engineer. Before this I was a founder, building in ed-tech and audio. Off the clock, I'm training or eating lots of food.",
};

// Current work — the one status that matters.
export const now = {
    company: "Bloomberg",
    role: "Software Engineer",
};

export const cv = "/cv.pdf";

export type Contact = {
    label: string;
    href: string;
};

export const contact: Contact[] = [
    { label: "GitHub", href: "https://github.com/raxhacks" },
    { label: "LinkedIn", href: "https://linkedin.com/in/rgzmn" },
    { label: "Email", href: "mailto:raxhacksofficial@gmail.com" },
];
