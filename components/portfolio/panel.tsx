import type { SceneId } from "./scenes";
import { profile, now, cv, contact } from "@/constants/content";
import { experience } from "@/constants/experience";
import { projects } from "@/constants/projects";
import s from "@/app/drift.module.css";

// What each section says once you open it.
export default function Panel({ section }: { section: SceneId }) {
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

        case "experience":
            return (
                <ol className={s.jobs}>
                    {experience.map((job) => (
                        <li key={job.company + job.year}>
                            <span className={s.year}>{job.year}</span>
                            <span>
                                <strong>{job.company}</strong>
                                <span className={s.aside}>{job.role}</span>
                            </span>
                        </li>
                    ))}
                </ol>
            );

        case "projects":
            return (
                <ul className={s.works}>
                    {projects.map((p) => (
                        <li key={p.slug}>
                            <h2>
                                {p.link ? (
                                    <a href={p.link.href} target="_blank" rel="noreferrer">
                                        {p.title}
                                    </a>
                                ) : (
                                    p.title
                                )}
                            </h2>
                            <p className={s.aside}>{p.role}</p>
                            <p>{p.summary}</p>
                        </li>
                    ))}
                </ul>
            );

        case "contact":
            return (
                <ul className={s.links}>
                    {contact.map((c) => (
                        <li key={c.label}>
                            <a
                                href={c.href}
                                target={c.href.startsWith("http") ? "_blank" : undefined}
                                rel="noreferrer"
                            >
                                {c.label}
                            </a>
                        </li>
                    ))}
                    <li>
                        <a href={cv} download>
                            Download CV
                        </a>
                    </li>
                </ul>
            );
    }
}
