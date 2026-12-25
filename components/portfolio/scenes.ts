// One place per section. Edit here.
//
// Photos live in public/nyc/ as 3:4 portraits (the shader assumes that ratio).
// `focus` is the point of the photo the camera hovers around, as 0..1 from the
// top-left, since a wide screen only ever sees a slice of a tall photo.

export type SceneId = "about" | "experience" | "projects" | "contact";

export type Scene = {
    id: SceneId;
    label: string; // the menu word
    place: string; // where the photo was taken, shown on arrival
    src: string;
    focus: [number, number];
};

export const scenes: Scene[] = [
    {
        id: "about",
        label: "About",
        place: "Flatiron, 23rd & Fifth",
        src: "/nyc/flatiron.webp",
        focus: [0.5, 0.47],
    },
    {
        id: "experience",
        label: "Experience",
        place: "Midtown, first light",
        src: "/nyc/midtown.webp",
        focus: [0.5, 0.4],
    },
    {
        id: "projects",
        label: "Projects",
        place: "City Hall Park",
        src: "/nyc/city-hall.webp",
        focus: [0.52, 0.5],
    },
    {
        id: "contact",
        label: "Contact",
        place: "Brooklyn Heights",
        src: "/nyc/brooklyn-heights.webp",
        focus: [0.5, 0.42],
    },
];
