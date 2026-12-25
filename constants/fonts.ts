import { Anybody, Newsreader, Fira_Code } from "next/font/google";

// The menu words. Its width axis is what moves when the cursor lands on one.
export const anybody = Anybody({
    variable: "--font-anybody",
    subsets: ["latin"],
    axes: ["wdth"],
});

// Reading text and the place names.
export const newsreader = Newsreader({
    variable: "--font-newsreader",
    subsets: ["latin"],
    style: ["normal", "italic"],
});

// Kept for the admin panel.
export const firaCode = Fira_Code({
    variable: "--font-fira-code",
    subsets: ["latin"],
});
