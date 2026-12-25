// The whole backdrop is one fragment shader: it floats a camera over a photo,
// softens and grains it, and flies between two photos when `uK` moves 0 -> 1.

export const VERT = /* glsl */ `
attribute vec2 aPos;
void main() {
    gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

export const FRAG = /* glsl */ `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform sampler2D uA;   // photo we are leaving
uniform sampler2D uB;   // photo we are heading to (and resting on)
uniform vec2 uRes;      // drawing buffer size, px
uniform float uPx;      // buffer px per CSS px
uniform float uTime;    // seconds
uniform float uK;       // flight progress, 0..1; 1 = at rest on uB
uniform float uDir;     // +1 flying forward, -1 pulling back
uniform vec2 uFocusA;
uniform vec2 uFocusB;
uniform vec2 uPhase;    // so each photo drifts on its own clock
uniform vec2 uPointer;  // -1..1
uniform float uDim;     // 0..1, darkens the photo behind reading text

const float ASPECT = 0.75;  // photos are 3:4
const float PI = 3.14159265;
const int TAPS = 18;        // samples along the motion streak
const int RING = 10;        // samples for the soft-focus bloom
const float ZOOM = 0.4;     // how far a flight zooms through a photo

float hash(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
}

// Reflect out-of-range uv back into the photo, so zooming out never shows an edge.
vec2 mirror(vec2 uv) {
    vec2 m = mod(uv, 2.0);
    return mix(m, 2.0 - m, step(1.0, m));
}

// The floating camera: xy = centre on the photo, zw = size of the window it sees.
vec4 camera(vec2 focus, float ph) {
    float va = uRes.x / uRes.y;
    vec2 cover = va > ASPECT ? vec2(1.0, ASPECT / va) : vec2(va / ASPECT, 1.0);
    vec2 ext = cover * (0.86 + 0.02 * sin(uTime * 0.13 + ph));

    vec2 slack = max(vec2(0.0), 0.5 - 0.5 * ext - 0.02);
    vec2 c = focus;
    c += slack * vec2(0.45 * sin(uTime * 0.08 + ph * 1.7), 0.36 * sin(uTime * 0.05 + ph));
    c += vec2(0.004 * sin(uTime * 0.43 + ph), 0.005 * cos(uTime * 0.37 + ph));
    c += uPointer * vec2(0.010, 0.008);

    return vec4(clamp(c, 0.5 * ext + 0.02, 1.0 - 0.5 * ext - 0.02), ext);
}

vec3 bloom(sampler2D tex, vec2 uv, vec2 radius, float spin) {
    vec3 sum = vec3(0.0);
    for (int i = 0; i < RING; i++) {
        float f = (float(i) + 0.5) / float(RING);
        float a = float(i) * 2.39996 + spin;
        sum += texture2D(tex, mirror(uv + vec2(cos(a), sin(a)) * sqrt(f) * radius)).rgb;
    }
    return sum / float(RING);
}

void main() {
    vec2 s = gl_FragCoord.xy / uRes - 0.5;  // screen, y up
    float va = uRes.x / uRes.y;
    vec2 sa = s * vec2(va, 1.0);

    float travel = sin(PI * uK);            // 0 at rest, 1 mid-flight

    // A slow roll, plus a lean into the turn while flying.
    float ang = 0.009 * sin(uTime * 0.09) + uDir * 0.05 * travel;
    float cs = cos(ang);
    float sn = sin(ang);
    vec2 r = vec2(cs * sa.x - sn * sa.y, sn * sa.x + cs * sa.y) / vec2(va, 1.0);
    r.y = -r.y;                             // photo v runs downward

    // Heat-haze wobble; stronger in flight.
    vec2 wob = (0.0022 + 0.004 * travel)
        * vec2(sin(s.y * 11.0 + uTime * 0.6), cos(s.x * 9.0 + uTime * 0.5));

    vec4 camA = camera(uFocusA, uPhase.x);
    vec4 camB = camera(uFocusB, uPhase.y);
    vec2 dA = r * camA.zw * pow(ZOOM, uDir * uK);
    vec2 dB = r * camB.zw * pow(ZOOM, -uDir * (1.0 - uK));

    float jit = hash(gl_FragCoord.xy + fract(uTime) * 91.0);
    vec3 col;

    if (uK >= 0.999) {
        col = texture2D(uB, mirror(camB.xy + dB + wob)).rgb;
    } else {
        // Streak both photos toward the vanishing point and cross over mid-flight.
        // Near samples lean red and far ones blue, which fringes the streaks.
        float strength = 0.6 * pow(travel, 1.4);
        float cross = smoothstep(0.32, 0.68, uK);
        vec3 acc = vec3(0.0);
        vec3 wsum = vec3(0.0);
        for (int i = 0; i < TAPS; i++) {
            float f = (float(i) + jit) / float(TAPS);
            float g = 1.0 - strength * f;
            vec3 w = vec3(1.0 - f, 1.0 - abs(2.0 * f - 1.0), f) + 0.2;
            vec3 a = texture2D(uA, mirror(camA.xy + dA * g + wob)).rgb;
            vec3 b = texture2D(uB, mirror(camB.xy + dB * g + wob)).rgb;
            acc += mix(a, b, cross) * w;
            wsum += w;
        }
        col = acc / wsum;
    }

    // Soft focus: blur the photo a little and screen that back over itself.
    float soft = 1.0 - smoothstep(0.0, 0.5, travel);
    if (soft > 0.0) {
        vec2 radius = vec2(0.016 / va, 0.016);
        vec3 halo;
        if (uK < 0.5) {
            halo = bloom(uA, camA.xy + dA + wob, radius * camA.zw, jit * 6.2832);
        } else {
            halo = bloom(uB, camB.xy + dB + wob, radius * camB.zw, jit * 6.2832);
        }
        col = mix(col, halo, 0.3 * soft);
        col = mix(col, 1.0 - (1.0 - col) * (1.0 - halo * 0.5), 0.6 * soft);
    }

    // Grade: ease the saturation, lift blacks to indigo, warm the whites.
    float l = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(l), col, 0.9);
    col = mix(vec3(0.055, 0.06, 0.15), vec3(1.0, 0.975, 0.94), col);

    // A light leak wandering across the top of the frame.
    vec2 leak = vec2(0.55 * va * sin(uTime * 0.05), 0.35 + 0.1 * cos(uTime * 0.07));
    col += vec3(1.0, 0.74, 0.58) * 0.09 * smoothstep(0.9, 0.0, length(sa - leak));

    // The flash at the middle of a flight.
    col += vec3(1.0, 0.9, 0.8) * 0.28 * pow(travel, 3.0);

    // Behind reading text: darker, cooler, heaviest on the left where the text sits.
    float shade = mix(0.42, 0.74, smoothstep(-0.25, 0.45, s.x));
    col = mix(col, col * shade * vec3(0.9, 0.93, 1.08), uDim);

    col *= 1.0 - 0.38 * smoothstep(0.35, 0.95, length(s) * 1.25);

    // Film grain, redrawn 16 times a second.
    vec2 gp = floor(gl_FragCoord.xy / max(1.0, uPx * 0.8));
    float fr = mod(floor(uTime * 16.0), 256.0);
    float n = hash(gp + fr * vec2(17.0, 59.0)) + hash(gp * 1.31 + fr * vec2(43.0, 11.0)) - 1.0;
    col += n * 0.085 * (1.0 - 0.45 * l);

    gl_FragColor = vec4(col, 1.0);
}
`;
