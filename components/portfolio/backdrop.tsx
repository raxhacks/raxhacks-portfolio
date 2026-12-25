"use client";

import { useEffect, useRef, useState } from "react";

import { scenes } from "./scenes";
import { FRAG, VERT } from "./shader";
import s from "@/app/drift.module.css";

const TRAVEL_MS = 1500;
const MAX_DPR = 1.5; // the grain hides the softness, and the streak is fill-rate heavy

type GL = WebGLRenderingContext | WebGL2RenderingContext;

function compile(gl: GL, type: number, source: string) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.warn(gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
    }
    return shader;
}

function link(gl: GL) {
    const vert = compile(gl, gl.VERTEX_SHADER, VERT);
    const frag = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    const program = gl.createProgram();
    if (!vert || !frag || !program) return null;
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.warn(gl.getProgramInfoLog(program));
        return null;
    }
    return program;
}

/**
 * The photo behind everything. `scene` is the photo to be at; changing it flies
 * there. `reading` darkens the photo for text.
 *
 * Without WebGL, or with reduced motion on, the plain <img> stills underneath
 * cross-fade instead.
 */
export default function Backdrop({ scene, reading }: { scene: number; reading: boolean }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const want = useRef({ scene, reading });
    const [live, setLive] = useState(false);

    useEffect(() => {
        want.current = { scene, reading };
    }, [scene, reading]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const options: WebGLContextAttributes = { antialias: false, alpha: false };
        const gl2: GL | null = canvas.getContext("webgl2", options);
        const gl = gl2 ?? canvas.getContext("webgl", options);
        const program = gl && link(gl);
        if (!gl || !program) return;

        gl.useProgram(program);
        const uniform = (name: string) => gl.getUniformLocation(program, name);
        const u = {
            a: uniform("uA"),
            b: uniform("uB"),
            res: uniform("uRes"),
            px: uniform("uPx"),
            time: uniform("uTime"),
            k: uniform("uK"),
            dir: uniform("uDir"),
            focusA: uniform("uFocusA"),
            focusB: uniform("uFocusB"),
            phase: uniform("uPhase"),
            pointer: uniform("uPointer"),
            dim: uniform("uDim"),
        };
        gl.uniform1i(u.a, 0);
        gl.uniform1i(u.b, 1);

        // One triangle that covers the screen.
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const aPos = gl.getAttribLocation(program, "aPos");
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

        let disposed = false;
        const mipmaps = typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext;
        const textures: (WebGLTexture | null)[] = scenes.map(() => null);

        scenes.forEach((sc, i) => {
            const img = new Image();
            img.decoding = "async";
            img.onload = () => {
                if (disposed) return;
                const tex = gl.createTexture();
                gl.bindTexture(gl.TEXTURE_2D, tex);
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
                if (mipmaps) {
                    gl.generateMipmap(gl.TEXTURE_2D);
                    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
                } else {
                    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
                }
                textures[i] = tex;
            };
            img.src = sc.src;
        });

        // `p` runs 0 -> 1 over a flight. Starting half-way through a flight from
        // the first photo to itself makes it arrive out of the blur on load.
        const first = want.current.scene;
        const flight = { from: first, to: first, p: 0.5, dir: 1 };

        const flyTo = (next: number) => {
            if (flight.p < 1 && next === flight.from) {
                // Turn around mid-air.
                flight.from = flight.to;
                flight.p = 1 - flight.p;
                flight.dir = -flight.dir;
            } else {
                // Already past the crossover? Then the old destination is what's on
                // screen, so leave from there, keeping the blur where it is.
                if (flight.p >= 0.5) flight.from = flight.to;
                flight.p = Math.min(flight.p, 1 - flight.p);
                flight.dir = next > flight.from ? 1 : -1;
            }
            flight.to = next;
        };

        const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
        const onPointerMove = (e: PointerEvent) => {
            if (e.pointerType !== "mouse") return;
            pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
            pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
        };
        window.addEventListener("pointermove", onPointerMove);

        let raf = 0;
        let last = 0;
        let start = 0;
        let dim = 0;

        const frame = (now: number) => {
            raf = requestAnimationFrame(frame);
            const dt = Math.min((now - last) / 1000, 0.05);
            last = now;

            const { scene: target, reading: dark } = want.current;
            if (target !== flight.to && textures[target]) flyTo(target);

            const texA = textures[flight.from];
            const texB = textures[flight.to];
            if (!texA || !texB) return;

            if (!start) {
                start = now;
                setLive(true);
            }

            const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
            const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
            const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
            if (canvas.width !== w || canvas.height !== h) {
                canvas.width = w;
                canvas.height = h;
                gl.viewport(0, 0, w, h);
            }

            flight.p = Math.min(1, flight.p + (dt * 1000) / TRAVEL_MS);
            const ease = 1 - Math.exp(-dt * 4);
            dim += ((dark ? 1 : 0) - dim) * ease;
            pointer.x += (pointer.tx - pointer.x) * ease;
            pointer.y += (pointer.ty - pointer.y) * ease;

            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, texA);
            gl.activeTexture(gl.TEXTURE1);
            gl.bindTexture(gl.TEXTURE_2D, texB);

            const p = flight.p;
            gl.uniform2f(u.res, w, h);
            gl.uniform1f(u.px, dpr);
            gl.uniform1f(u.time, (now - start) / 1000);
            gl.uniform1f(u.k, p * p * (3 - 2 * p));
            gl.uniform1f(u.dir, flight.dir);
            gl.uniform2f(u.focusA, ...scenes[flight.from].focus);
            gl.uniform2f(u.focusB, ...scenes[flight.to].focus);
            gl.uniform2f(u.phase, flight.from * 1.9, flight.to * 1.9);
            gl.uniform2f(u.pointer, pointer.x, pointer.y);
            gl.uniform1f(u.dim, dim);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        };
        raf = requestAnimationFrame(frame);

        const onLost = (e: Event) => {
            e.preventDefault();
            cancelAnimationFrame(raf);
            setLive(false);
        };
        canvas.addEventListener("webglcontextlost", onLost);

        return () => {
            disposed = true;
            cancelAnimationFrame(raf);
            window.removeEventListener("pointermove", onPointerMove);
            canvas.removeEventListener("webglcontextlost", onLost);
            textures.forEach((tex) => gl.deleteTexture(tex));
            gl.deleteBuffer(buffer);
            gl.deleteProgram(program);
        };
    }, []);

    return (
        <div className={s.backdrop} aria-hidden>
            {scenes.map((sc, i) => (
                // Plain <img>: the canvas loads these same files as textures, so the
                // browser fetches each one once.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    key={sc.id}
                    className={s.still}
                    src={sc.src}
                    alt=""
                    data-on={i === scene}
                    fetchPriority={i === 0 ? "high" : "low"}
                    style={{ objectPosition: `${sc.focus[0] * 100}% ${sc.focus[1] * 100}%` }}
                />
            ))}
            <div className={s.stillGrain} />
            <canvas ref={canvasRef} className={s.canvas} data-live={live} />
        </div>
    );
}
