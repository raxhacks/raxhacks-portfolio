"use client";

import { useEffect, useReducer, useRef, useState } from "react";

import Backdrop from "./backdrop";
import Cutout from "./cutout";
import Panel, { itemCount } from "./panel";
import { scenes } from "./scenes";
import { profile } from "@/constants/content";
import { projects } from "@/constants/projects";
import s from "@/app/drift.module.css";

const wrap = (i: number) => (i + scenes.length) % scenes.length;
const counts = scenes.map((scene) => itemCount(scene.id));

// Three levels deep: the menu, an open section, and (for projects) one opened item.
type State = {
    cursor: number; // which section
    open: boolean; // whether that section is open
    item: number; // which item inside it
    detail: boolean; // whether that item is opened up
};

type Action =
    | { type: "step"; dir: 1 | -1 } // arrow down/up, a scroll, or a swipe
    | { type: "look"; scene: number }
    | { type: "open"; scene: number }
    | { type: "item"; item: number }
    | { type: "detail"; item: number }
    | { type: "back" } // up one level
    | { type: "menu" };

function reduce(state: State, action: Action): State {
    switch (action.type) {
        case "step": {
            if (!state.open) return { ...state, cursor: wrap(state.cursor + action.dir) };

            // An opened project is a page to read: only going back leaves it.
            if (state.detail) return state;

            // Walk the items; past either end, carry on into the neighbouring section.
            const item = state.item + action.dir;
            if (item >= 0 && item < counts[state.cursor]) return { ...state, item, detail: false };

            const cursor = wrap(state.cursor + action.dir);
            const last = Math.max(0, counts[cursor] - 1);
            return { ...state, cursor, item: action.dir > 0 ? 0 : last, detail: false };
        }
        case "look":
            if (action.scene === state.cursor) return state;
            return { ...state, cursor: action.scene, item: 0, detail: false };
        case "open":
            return { cursor: action.scene, open: true, item: 0, detail: false };
        case "item":
            if (action.item === state.item) return state;
            return { ...state, item: action.item, detail: false };
        case "detail":
            return { ...state, item: action.item, detail: true };
        case "back":
            if (state.detail) return { ...state, detail: false };
            return state.open ? { ...state, open: false } : state;
        case "menu":
            return state.open ? { ...state, open: false, detail: false } : state;
    }
}

// Whether a scroll or swipe should scroll the panel's own text instead of moving the
// cursor: only when what the cursor is on runs off the panel's edge in that direction.
function panelCanScroll(target: EventTarget | null, dir: 1 | -1) {
    const panel = target instanceof Element ? target.closest<HTMLElement>("[data-panel]") : null;
    if (!panel) return false;
    const room = panel.scrollHeight - panel.clientHeight;
    if (room <= 1) return false;
    if (dir > 0 ? panel.scrollTop >= room - 1 : panel.scrollTop <= 1) return false;

    const focus = panel.querySelector('[data-focus="true"], article');
    if (!focus) return true;
    const box = panel.getBoundingClientRect();
    const row = focus.getBoundingClientRect();
    return dir > 0 ? row.bottom > box.bottom - 6 : row.top < box.top + 6;
}

// Scroll an item's row into view inside its panel, if the panel overflows.
function reveal(el: HTMLElement) {
    const panel = el.closest<HTMLElement>("[data-panel]");
    if (!panel || panel.scrollHeight <= panel.clientHeight + 1) return;
    const box = panel.getBoundingClientRect();
    const row = (el.closest("li") ?? el).getBoundingClientRect();
    if (row.top < box.top) panel.scrollTop -= box.top - row.top + 8;
    else if (row.bottom > box.bottom)
        panel.scrollTop += Math.min(row.bottom - box.bottom + 8, row.top - box.top);
}

/**
 * A title screen. The cursor moves over the four sections and the photo flies
 * to wherever the cursor is; opening a section sends the other three away and
 * puts its text under the word you picked. Arrow keys, the scroll wheel and
 * swipes all drive the same cursor.
 */
export default function World() {
    const [state, dispatch] = useReducer(reduce, {
        cursor: 0,
        open: false,
        item: 0,
        detail: false,
    });
    const { cursor, open, item, detail } = state;

    const root = useRef<HTMLDivElement>(null);
    const tabs = useRef<(HTMLButtonElement | null)[]>([]);
    const items = useRef<(HTMLElement | null)[]>([]);
    const detailEl = useRef<HTMLElement | null>(null);
    const followFocus = useRef(false);
    const [painted, setPainted] = useState(false); // whether the backdrop draws cutouts
    const mouse = useRef({ x: -1, y: -1 });

    const focusInside = () => {
        const active = document.activeElement;
        return !!active && active !== document.body && !!root.current?.contains(active);
    };

    // Apply an action. Keyboard focus goes after the cursor when `grab` is set (keys
    // and buttons), or when focus is already in the menu, so the two never disagree.
    const act = (action: Action, grab = true) => {
        if (reduce(state, action) === state) return;
        if (grab || focusInside()) followFocus.current = true;
        dispatch(action);
    };

    useEffect(() => {
        if (!followFocus.current) return;
        followFocus.current = false;
        const target = !open
            ? tabs.current[cursor]
            : detail
              ? detailEl.current
              : (items.current[item] ?? tabs.current[cursor]);
        target?.focus({ preventScroll: true });
    }, [cursor, open, item, detail]);

    // Keep the item under the cursor on screen; again once it has finished unfolding.
    useEffect(() => {
        const el = open && !detail ? items.current[item] : null;
        if (!el) return;
        reveal(el);
        const later = setTimeout(() => reveal(el), 480);
        return () => clearTimeout(later);
    }, [cursor, open, item, detail]);

    // Re-subscribed every render so the handler always sees the current state.
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.metaKey || e.ctrlKey || e.altKey) return;
            const onControl = e.target instanceof Element && e.target.closest("a, button");

            const down = e.key === "ArrowDown" || e.key === "s";
            const up = e.key === "ArrowUp" || e.key === "w";

            if (/^[1-4]$/.test(e.key)) {
                act({ type: "look", scene: Number(e.key) - 1 });
            } else if (detail && (down || up)) {
                // Inside an opened project the arrows read down the page instead.
                root.current
                    ?.querySelector("[data-panel]")
                    ?.scrollBy({ top: down ? 96 : -96, behavior: "smooth" });
            } else if (down) {
                act({ type: "step", dir: 1 });
            } else if (up) {
                act({ type: "step", dir: -1 });
            } else if (open && (e.key === "ArrowLeft" || e.key === "Escape")) {
                act({ type: "back" });
            } else if (e.key === "ArrowRight" || (e.key === "Enter" && !onControl)) {
                // Go one level deeper, where there is one.
                if (!open) act({ type: "open", scene: cursor });
                else if (detail) return;
                else if (scenes[cursor].id === "projects") act({ type: "detail", item });
                else if (e.key === "Enter") items.current[item]?.click();
                else return;
            } else {
                return;
            }

            e.preventDefault();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    });

    // Scrolling and swiping step the cursor, one step per gesture.
    useEffect(() => {
        const el = root.current;
        if (!el) return;

        const step = (dir: 1 | -1) => {
            const active = document.activeElement;
            if (active && active !== document.body && el.contains(active)) followFocus.current = true;
            dispatch({ type: "step", dir });
        };

        let lastWheel = 0;
        let travelled = 0;
        let steppedAt = 0; // when this gesture stepped; 0 if it hasn't yet

        const onWheel = (e: WheelEvent) => {
            if (e.ctrlKey) return; // pinch-zoom
            const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
            if (Math.abs(dy) <= Math.abs(e.deltaX)) return;
            const dir = dy > 0 ? 1 : -1;
            if (panelCanScroll(e.target, dir)) return;

            // A pause means a new gesture. A trackpad keeps sending events while it
            // glides, so one flick stays one gesture.
            if (e.timeStamp - lastWheel > 160) {
                travelled = 0;
                steppedAt = 0;
            }
            lastWheel = e.timeStamp;

            if (steppedAt) {
                // Still scrolling hard a while later: keep going.
                if (e.timeStamp - steppedAt > 900 && Math.abs(dy) > 50) {
                    steppedAt = e.timeStamp;
                    step(dir);
                }
                return;
            }

            travelled += dy;
            if (Math.abs(travelled) >= 30) {
                steppedAt = e.timeStamp;
                step(dir);
            }
        };

        let touch: { x: number; y: number; scrollsDown: boolean; scrollsUp: boolean } | null = null;

        const onTouchStart = (e: TouchEvent) => {
            if (e.touches.length !== 1) {
                touch = null;
                return;
            }
            const t = e.touches[0];
            touch = {
                x: t.clientX,
                y: t.clientY,
                scrollsDown: panelCanScroll(e.target, 1),
                scrollsUp: panelCanScroll(e.target, -1),
            };
        };

        const onTouchEnd = (e: TouchEvent) => {
            if (!touch) return;
            const t = e.changedTouches[0];
            const dx = t.clientX - touch.x;
            const dy = t.clientY - touch.y;
            const { scrollsDown, scrollsUp } = touch;
            touch = null;

            if (Math.abs(dy) < 48 || Math.abs(dy) < Math.abs(dx) * 1.5) return;
            const dir = dy < 0 ? 1 : -1; // swiping up moves on, like scrolling down
            if (dir > 0 ? scrollsDown : scrollsUp) return;
            step(dir);
        };

        el.addEventListener("wheel", onWheel, { passive: true });
        el.addEventListener("touchstart", onTouchStart, { passive: true });
        el.addEventListener("touchend", onTouchEnd, { passive: true });
        return () => {
            el.removeEventListener("wheel", onWheel);
            el.removeEventListener("touchstart", onTouchStart);
            el.removeEventListener("touchend", onTouchEnd);
        };
    }, []);

    // Pointer position as -1..1, written straight to CSS so nothing re-renders.
    const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (e.pointerType !== "mouse") return;
        mouse.current = { x: e.clientX, y: e.clientY };
        const el = e.currentTarget;
        el.style.setProperty("--px", String((e.clientX / el.clientWidth) * 2 - 1));
        el.style.setProperty("--py", String((e.clientY / el.clientHeight) * 2 - 1));
    };

    // Hovering only counts when the mouse itself moved. Otherwise a word sliding
    // under a resting pointer would steal the cursor back from the keys or wheel.
    const mouseMoved = (e: React.PointerEvent) =>
        e.pointerType === "mouse" &&
        (e.clientX !== mouse.current.x || e.clientY !== mouse.current.y);

    const current = scenes[cursor];

    // The opened project's cutout, if it has one, stands on the empty side of the screen.
    const stand = detail && current.id === "projects" ? projects[item]?.cutout : undefined;

    return (
        <div
            ref={root}
            className={s.world}
            data-open={open}
            data-stand={!!stand}
            data-painted={painted}
            onPointerMove={onPointerMove}
        >
            <Backdrop scene={cursor} reading={open} cutout={stand?.src} onLive={setPainted} />
            <div className={s.shade} aria-hidden />

            <p key={current.id} className={s.place}>
                {current.place}
            </p>

            {stand && <Cutout key={stand.src} {...stand} className={s.stand} />}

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
                                            onPointerMove={(e) => {
                                                if (!open && mouseMoved(e))
                                                    act({ type: "look", scene: i }, false);
                                            }}
                                            onFocus={() => {
                                                if (!open) dispatch({ type: "look", scene: i });
                                            }}
                                            onClick={() =>
                                                act(
                                                    open && focused
                                                        ? { type: "menu" }
                                                        : { type: "open", scene: i },
                                                )
                                            }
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
                        <section
                            key={`${current.id}${detail ? "-detail" : ""}`}
                            className={s.panel}
                            aria-label={current.label}
                            data-panel
                        >
                            <Panel
                                section={current.id}
                                item={item}
                                detail={detail}
                                onItem={(i) => dispatch({ type: "item", item: i })}
                                onDetail={(i) => act({ type: "detail", item: i })}
                                onHover={(e, i) => {
                                    if (mouseMoved(e)) act({ type: "item", item: i }, false);
                                }}
                                register={(i, el) => {
                                    items.current[i] = el;
                                }}
                                detailRef={(el) => {
                                    detailEl.current = el;
                                }}
                            />
                        </section>
                    )}

                    {open ? (
                        <div key={detail ? "detail" : "section"} className={s.keys}>
                            <button type="button" onClick={() => act({ type: "back" })}>
                                <kbd>←</kbd> {detail ? current.label : "Menu"}
                            </button>
                            {!detail && (
                                <span className={s.forKeys}>
                                    <kbd>↑</kbd>
                                    <kbd>↓</kbd> Move
                                </span>
                            )}
                            {!detail && current.id === "projects" && (
                                <span className={s.forKeys}>
                                    <kbd>Enter</kbd> Details
                                </span>
                            )}
                            {!detail && <span className={s.forTouch}>Swipe to move</span>}
                        </div>
                    ) : (
                        <p key="menu" className={`${s.keys} ${s.hint}`}>
                            <span className={s.forKeys}>
                                <kbd>↑</kbd>
                                <kbd>↓</kbd> Look around
                            </span>
                            <span className={s.forKeys}>
                                <kbd>Enter</kbd> Open
                            </span>
                            <span className={s.forTouch}>Swipe to look around, tap to open</span>
                        </p>
                    )}
                </div>
            </main>
        </div>
    );
}
