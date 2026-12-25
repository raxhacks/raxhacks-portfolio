import { preload } from "react-dom";

import Cutout from "./cutout";
import type { SceneId } from "./scenes";
import { profile, now, cv, contact } from "@/constants/content";
import { experience } from "@/constants/experience";
import { projects } from "@/constants/projects";
import s from "@/app/drift.module.css";

// How many things the cursor can stop on inside each section.
export function itemCount(section: SceneId) {
    switch (section) {
        case "about":
            return 0;
        case "experience":
            return experience.length;
        case "projects":
            return projects.length;
        case "contact":
            return contact.length + 1; // plus the CV
    }
}

type Props = {
    section: SceneId;
    item: number; // which item the cursor is on
    detail: boolean; // whether that item is opened up (projects only)
    onItem: (i: number) => void;
    onDetail: (i: number) => void;
    // Called as the mouse moves over an item; the parent decides if that counts.
    onHover: (e: React.PointerEvent, i: number) => void;
    // Hands each item's element up, so the keyboard cursor can focus and reveal it.
    register: (i: number, el: HTMLElement | null) => void;
    detailRef: (el: HTMLElement | null) => void;
};

// What each section says once you open it.
export default function Panel({
    section,
    item,
    detail,
    onItem,
    onDetail,
    onHover,
    register,
    detailRef,
}: Props) {
    switch (section) {
        case "about":
            return (
                <>
                    <p className={s.lead}>{profile.bio}</p>
                    <p className={s.aside}>
                        Now: {now.role} at {now.company}.
                    </p>
                </>
            );

        // An accordion: the job under the cursor opens, the rest stay folded.
        case "experience":
            return (
                <ol className={s.jobs}>
                    {experience.map((job, i) => (
                        <li key={job.company + job.year} data-focus={i === item}>
                            <button
                                ref={(el) => register(i, el)}
                                type="button"
                                className={s.job}
                                aria-expanded={i === item}
                                onClick={() => onItem(i)}
                                onFocus={() => onItem(i)}
                            >
                                <span className={s.year}>{job.year}</span>
                                <span>
                                    <strong className={s.word}>{job.company}</strong>
                                    <span className={s.aside}>{job.role}</span>
                                </span>
                            </button>
                            <div className={s.more} inert={i !== item}>
                                <div>
                                    <p className={s.aside}>
                                        {[job.period, job.location].filter(Boolean).join(", ")}
                                    </p>
                                    {job.highlights && (
                                        <ul className={s.points}>
                                            {job.highlights.map((line) => (
                                                <li key={line}>{line}</li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            </div>
                        </li>
                    ))}
                </ol>
            );

        case "projects": {
            const project = projects[item];

            // Fetch the cutouts while the list is up, so opening a project is instant.
            for (const p of projects) if (p.cutout) preload(p.cutout.src, { as: "image" });

            if (detail && project) {
                return (
                    <article
                        ref={detailRef}
                        className={s.detail}
                        tabIndex={-1}
                        aria-label={project.title}
                    >
                        <h2 className={s.word}>{project.title}</h2>
                        <p className={s.aside}>
                            {[project.role, project.year].filter(Boolean).join(", ")}
                        </p>
                        {/* Narrow screens only; wide ones stand it beside the text. */}
                        {project.cutout && <Cutout {...project.cutout} className={s.inset} />}
                        <p className={s.summary}>{project.summary}</p>
                        {project.details?.map((line) => <p key={line}>{line}</p>)}
                        {project.parts && (
                            <dl className={s.parts}>
                                {project.parts.map((part) => (
                                    <div key={part.name}>
                                        <dt>{part.name}</dt>
                                        <dd>{part.text}</dd>
                                    </div>
                                ))}
                            </dl>
                        )}
                        {project.stack && (
                            <p className={s.aside}>Built with {project.stack.join(", ")}</p>
                        )}
                        {project.link && (
                            <p>
                                <a href={project.link.href} target="_blank" rel="noreferrer">
                                    Visit {project.link.label}
                                </a>
                            </p>
                        )}
                    </article>
                );
            }

            return (
                <ul className={s.works}>
                    {projects.map((p, i) => (
                        <li key={p.slug} data-focus={i === item}>
                            <button
                                ref={(el) => register(i, el)}
                                type="button"
                                className={s.work}
                                onClick={() => onDetail(i)}
                                onFocus={() => onItem(i)}
                                onPointerMove={(e) => onHover(e, i)}
                            >
                                <strong className={s.word}>{p.title}</strong>
                                <span className={s.aside}>{p.role}</span>
                            </button>
                        </li>
                    ))}
                </ul>
            );
        }

        case "contact": {
            const links = [
                ...contact.map((c) => ({ ...c, download: false })),
                { label: "Download CV", href: cv, download: true },
            ];

            return (
                <ul className={s.links}>
                    {links.map((link, i) => (
                        <li key={link.label} data-focus={i === item}>
                            <a
                                ref={(el) => register(i, el)}
                                className={s.word}
                                href={link.href}
                                download={link.download || undefined}
                                target={link.href.startsWith("http") ? "_blank" : undefined}
                                rel="noreferrer"
                                onFocus={() => onItem(i)}
                                onPointerMove={(e) => onHover(e, i)}
                            >
                                {link.label}
                            </a>
                        </li>
                    ))}
                </ul>
            );
        }
    }
}
