"use client";

import { useEffect, useRef, useState } from "react";

import Backdrop from "./backdrop";
import Panel from "./panel";
import { scenes } from "./scenes";
import { profile } from "@/constants/content";
import s from "@/app/drift.module.css";

const count = scenes.length;
const wrap = (i: number) => (i + count) % count;

/**
 * A title screen. The cursor moves over the four sections and the photo flies
 * to wherever the cursor is; opening a section sends the other three away and
 * puts its text under the word you picked.
 */
export default function World() {
    const [cursor, setCursor] = useState(0);
    const [open, setOpen] = useState(false);
    const tabs = useRef<(HTMLButtonElement | null)[]>([]);
    const followFocus = useRef(false);

    useEffect(() => {
        if (!followFocus.current) return;
        followFocus.current = false;
        tabs.current[cursor]?.focus({ preventScroll: true });
    }, [cursor]);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.metaKey || e.ctrlKey || e.altKey) return;
            const onControl = e.target instanceof Element && e.target.closest("a, button");

            // Move the cursor; keyboard focus follows once the new tab is live.
            const go = (i: number) => {
                followFocus.current = true;
                setCursor(i);
            };

            if (/^[1-4]$/.test(e.key)) go(Number(e.key) - 1);
            else if (open && e.key === "Escape") setOpen(false);
            else if (open && e.key === "ArrowRight") go(wrap(cursor + 1));
            else if (open && e.key === "ArrowLeft") go(wrap(cursor - 1));
            else if (!open && (e.key === "ArrowDown" || e.key === "s")) go(wrap(cursor + 1));
            else if (!open && (e.key === "ArrowUp" || e.key === "w")) go(wrap(cursor - 1));
            else if (!open && e.key === "Enter" && !onControl) setOpen(true);
            else return;

            e.preventDefault();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [cursor, open]);

    // Pointer position as -1..1, written straight to CSS so nothing re-renders.
    const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (e.pointerType !== "mouse") return;
        const el = e.currentTarget;
        el.style.setProperty("--px", String((e.clientX / el.clientWidth) * 2 - 1));
        el.style.setProperty("--py", String((e.clientY / el.clientHeight) * 2 - 1));
    };

    const pick = (i: number) => {
        if (open && i === cursor) {
            setOpen(false);
        } else {
            setCursor(i);
            setOpen(true);
        }
    };

    const current = scenes[cursor];
    const prev = wrap(cursor - 1);
    const next = wrap(cursor + 1);

    return (
        <div className={s.world} data-open={open} onPointerMove={onPointerMove}>
            <Backdrop scene={cursor} reading={open} />
            <div className={s.shade} aria-hidden />

            <p key={current.id} className={s.place}>
                {current.place}
            </p>

            <main className={s.float}>
                <div className={s.plane}>
                    <header className={s.title}>
                        <h1>{profile.name}</h1>
                        <p>{profile.tagline}</p>
                    </header>

                    <nav aria-label="Sections">
                        <ul className={s.list}>
                            {scenes.map((scene, i) => {
                                const focused = i === cursor;
                                return (
                                    <li
                                        key={scene.id}
                                        className={s.item}
                                        data-focus={focused}
                                        inert={open && !focused}
                                        style={
                                            {
                                                "--i": i,
                                                "--slot": open && focused ? 0 : i,
                                            } as React.CSSProperties
                                        }
                                    >
                                        <button
                                            ref={(el) => {
                                                tabs.current[i] = el;
                                            }}
                                            type="button"
                                            className={s.tab}
                                            aria-expanded={open && focused}
                                            onPointerEnter={(e) => {
                                                if (!open && e.pointerType === "mouse") setCursor(i);
                                            }}
                                            onFocus={() => {
                                                if (!open) setCursor(i);
                                            }}
                                            onClick={() => pick(i)}
                                        >
                                            {scene.label}
                                        </button>
                                    </li>
                                );
                            })}
                            <li
                                className={s.cursor}
                                aria-hidden
                                style={{ "--slot": open ? 0 : cursor } as React.CSSProperties}
                            >
                                <i />
                            </li>
                        </ul>
                    </nav>

                    {open && (
                        <section key={current.id} className={s.panel} aria-label={current.label}>
                            <Panel section={current.id} />
                        </section>
                    )}

                    {open ? (
                        <div key="travel" className={s.keys}>
                            <button type="button" onClick={() => setOpen(false)}>
                                <kbd>Esc</kbd> Menu
                            </button>
                            <button type="button" onClick={() => setCursor(prev)}>
                                <kbd>←</kbd> {scenes[prev].label}
                            </button>
                            <button type="button" onClick={() => setCursor(next)}>
                                {scenes[next].label} <kbd>→</kbd>
                            </button>
                        </div>
                    ) : (
                        <p key="menu" className={`${s.keys} ${s.hint}`}>
                            <span>
                                <kbd>↑</kbd>
                                <kbd>↓</kbd> Look around
                            </span>
                            <span>
                                <kbd>Enter</kbd> Open
                            </span>
                        </p>
                    )}
                </div>
            </main>
        </div>
    );
}
