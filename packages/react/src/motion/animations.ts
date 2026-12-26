/** Names and timings from WinJS 3.0.1 `Animations.js` and the Windows Phone Toolkit. */
const STANDARD = 'cubic-bezier(0.1, 0.9, 0.2, 1)';
/** How one animation moves, and how a group of them is staggered. */
interface Spec {
    frames: Keyframe[];
    duration: number;
    easing: string;
    fade?: { duration: number; delay?: number };
    stagger?: number;
    maxDelay?: number;
    origin?: string;
}

const turn = (from: number, to: number): Keyframe[] =>
    [from, to].map((deg) => ({ transform: `perspective(600px) rotateY(${deg}deg)` }));
const move = (from: string, to: string): Keyframe[] =>
    [from, to].map((v) => ({ transform: `translate(${v})` }));
const opacity = (from: number, to: number): Keyframe[] => [{ opacity: from }, { opacity: to }];

/** Every built-in animation, by name. */
export const animations = {
    fadeIn: { frames: opacity(0, 1), duration: 250, easing: 'linear' },
    fadeOut: { frames: opacity(1, 0), duration: 167, easing: 'linear' },
    showPopup: {
        frames: move('0,50px', '0,0'),
        duration: 367,
        easing: STANDARD,
        fade: { duration: 83, delay: 83 },
    },
    hidePopup: { frames: opacity(1, 0), duration: 83, easing: 'linear' },
    enterContent: {
        frames: move('40px,0', '0,0'),
        duration: 550,
        easing: STANDARD,
        fade: { duration: 170 },
        stagger: 83,
        maxDelay: 333,
    },
    exitContent: { frames: opacity(1, 0), duration: 117, easing: 'linear' },
    enterPage: {
        frames: move('100px,0', '0,0'),
        duration: 1000,
        easing: STANDARD,
        fade: { duration: 170 },
        stagger: 83,
        maxDelay: 333,
    },
    exitPage: { frames: opacity(1, 0), duration: 117, easing: 'linear' },
    panelInEnd: { frames: move('100%,0', '0,0'), duration: 550, easing: STANDARD },
    panelOutEnd: { frames: move('0,0', '100%,0'), duration: 550, easing: STANDARD },
    panelInStart: { frames: move('-100%,0', '0,0'), duration: 550, easing: STANDARD },
    panelOutStart: { frames: move('0,0', '-100%,0'), duration: 550, easing: STANDARD },
    edgeInTop: { frames: move('0,-100%', '0,0'), duration: 367, easing: STANDARD },
    edgeOutTop: { frames: move('0,0', '0,-100%'), duration: 367, easing: STANDARD },
    edgeInBottom: { frames: move('0,100%', '0,0'), duration: 367, easing: STANDARD },
    edgeOutBottom: { frames: move('0,0', '0,100%'), duration: 367, easing: STANDARD },
    turnstileForwardIn: {
        frames: turn(80, 0),
        duration: 300,
        easing: 'cubic-bezier(0.01,0.975,0.4775,0.9775)',
        fade: { duration: 10 },
        stagger: 50,
        maxDelay: 1000,
        origin: '0% 50%',
    },
    turnstileForwardOut: {
        frames: turn(0, -50),
        duration: 128,
        easing: 'cubic-bezier(0.4925,0.01,0.7675,-0.01)',
        stagger: 50,
        maxDelay: 1000,
        origin: '0% 50%',
    },
    turnstileBackwardIn: {
        frames: turn(-50, 0),
        duration: 300,
        easing: 'cubic-bezier(0.01,0.975,0.4775,0.9775)',
        fade: { duration: 10 },
        stagger: 50,
        maxDelay: 1000,
        origin: '0% 50%',
    },
    turnstileBackwardOut: {
        frames: turn(0, 80),
        duration: 128,
        easing: 'cubic-bezier(0.4925,0.01,0.7675,-0.01)',
        stagger: 50,
        maxDelay: 1000,
        origin: '0% 50%',
    },
    slideUp: {
        frames: move('0,200px', '0,0'),
        duration: 350,
        easing: 'cubic-bezier(0.17,0.79,0.215,1.0025)',
        fade: { duration: 10 },
        stagger: 34,
        maxDelay: 1000,
    },
    slideDown: {
        frames: move('0,0', '0,200px'),
        duration: 250,
        easing: 'cubic-bezier(0.3825,0.0025,0.8775,-0.1075)',
        fade: { duration: 250 },
    },
    continuumForwardIn: {
        frames: [{ transform: 'translate(0,70px) scale(0.5,0.3)' }, { transform: 'none' }],
        duration: 350,
        easing: 'cubic-bezier(0.33, 0.18, 0.11, 1)',
        fade: { duration: 10 },
    },
    continuumBackwardOut: {
        frames: [{ transform: 'none' }, { transform: 'translate(0,70px) scale(0.5,0.3)' }],
        duration: 167,
        easing: 'cubic-bezier(0.3825,0.0025,0.8775,-0.1075)',
    },
    swivelIn: {
        frames: [
            { transform: 'perspective(600px) rotateX(-45deg)' },
            { transform: 'perspective(600px) rotateX(0deg)' },
        ],
        duration: 350,
        easing: 'cubic-bezier(0.17,0.79,0.215,1.0025)',
        fade: { duration: 10 },
    },
    swivelOut: {
        frames: [
            { transform: 'perspective(600px) rotateX(0deg)' },
            { transform: 'perspective(600px) rotateX(60deg)' },
        ],
        duration: 250,
        easing: 'cubic-bezier(0.3825,0.0025,0.8775,-0.1075)',
        fade: { duration: 250 },
    },
    turnOver: {
        frames: [
            { transform: 'perspective(600px) rotateX(-90deg)' },
            { transform: 'perspective(600px) rotateX(0deg)' },
        ],
        duration: 700,
        easing: STANDARD,
    },
} satisfies Record<string, Spec>;

/** Name of a built-in animation. */
export type AnimationName = keyof typeof animations;
const LEAVING = /Out|^hide|^exit|Down$/;

/**
 * Whether the person has asked their device for less motion.
 *
 * @returns True when animations should not run.
 */
export const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Options for {@link animate}. */
export interface AnimateOptions {
    /** Position in a staggered group. */ index?: number;
}

/**
 * Starts a named animation, mirrored in right-to-left layouts.
 *
 * @param el - Element to animate.
 * @param name - Which animation to run.
 * @param options - Position in a staggered group.
 * @returns The running animations, or null when motion is off or unsupported.
 */
export function play(
    el: Element,
    name: AnimationName,
    { index = 0 }: AnimateOptions = {},
): Animation[] | null {
    if (typeof el.animate !== 'function' || prefersReducedMotion()) return null;
    const css = getComputedStyle(el);
    const scale = Number(css.getPropertyValue('--hv-motion') || 1);
    if (!(scale > 0)) return null;
    const spec: Spec = animations[name];
    const leaving = LEAVING.test(name);
    const rtl = css.direction === 'rtl';
    const frames = !rtl
        ? spec.frames
        : (spec.frames.map((f) => ({
              ...f,
              transform:
                  typeof f.transform === 'string'
                      ? f.transform
                            .replace(
                                /translate\((-?)([^0,][^,]*),/,
                                (_, sign: string, x: string) => `translate(${sign ? '' : '-'}${x},`,
                            )
                            .replace(
                                /rotateY\((-?)([^)]+)\)/,
                                (_, sign: string, a: string) =>
                                    `rotateY(${sign || a === '0deg' ? '' : '-'}${a})`,
                            )
                      : f.transform,
          })) as Keyframe[]);
    const base = Math.min(index * (spec.stagger ?? 0), spec.maxDelay ?? 0);
    const fill: FillMode = leaving ? 'both' : 'backwards';
    const origin = spec.origin && (rtl ? spec.origin.replace('0%', '100%') : spec.origin);
    const out = [
        el.animate(origin ? frames.map((f) => ({ ...f, transformOrigin: origin })) : frames, {
            duration: spec.duration * scale,
            delay: base * scale,
            easing: spec.easing,
            fill,
        }),
    ];
    if (spec.fade)
        out.push(
            el.animate(leaving ? opacity(1, 0) : opacity(0, 1), {
                duration: spec.fade.duration * scale,
                delay: (base + (spec.fade.delay ?? 0)) * scale,
                easing: 'linear',
                fill,
            }),
        );
    return out;
}

/**
 * Runs a named Metro animation on an element.
 *
 * @param el - Element to animate.
 * @param name - Which animation to run.
 * @param options - Position in a staggered group.
 * @returns A promise that resolves when it ends, or at once under reduced motion.
 * @example
 * await animate(element, 'turnstileForwardOut');
 */
export async function animate(
    el: Element,
    name: AnimationName,
    options?: AnimateOptions,
): Promise<void> {
    await Promise.allSettled((play(el, name, options) ?? []).map((a) => a.finished));
}
