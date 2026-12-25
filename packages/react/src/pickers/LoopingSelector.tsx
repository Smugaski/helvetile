'use client';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useSwipe } from '../internal/swipe.js';
import { clamp } from '../internal/util.js';
import { prefersReducedMotion } from '../motion/animations.js';

/** Height of one tile, shared with the stylesheet. */
const TILE = 96;
/** Tiles drawn above and below the chosen one. */
const REACH = 3;

/** Props for {@link LoopingSelector}. */
export interface LoopingSelectorProps {
    /** Accessible name, such as "Month". */
    label: string;
    /** Text for each item. */
    items: string[];
    /** Smaller text under each item. */
    captions?: string[];
    /** Chosen index. */
    index: number;
    /** Called with the new index. */
    onChange: (index: number) => void;
    /** Takes focus when the picker opens. */
    autoFocus?: boolean;
}

/** Windows Phone's endless wheel of tiles. Screen readers get a spin button. */
export function LoopingSelector(props: LoopingSelectorProps) {
    const { label, items, captions, index, onChange, autoFocus } = props;
    const count = items.length;
    const loops = count > REACH;
    const [offset, setOffset] = useState(0);
    const [moving, setMoving] = useState(false);
    const position = useRef({ index, offset: 0, from: 0 });
    const frame = useRef(0);
    const root = useRef<HTMLDivElement>(null);
    if (!moving) position.current.index = index;
    const wrap = (i: number) => (loops ? ((i % count) + count) % count : clamp(i, 0, count - 1));

    /** Puts the wheel at an offset, and moves the choice whenever a tile passes the middle. */
    const place = (pixels: number) => {
        const p = position.current;
        const steps = Math.round(-pixels / TILE);
        if (steps !== 0) {
            const next = wrap(p.index + steps);
            const moved = loops ? steps : next - p.index;
            p.from += moved * TILE;
            p.index = next;
            pixels += moved * TILE;
            if (moved) onChange(next);
        }
        p.offset = loops ? pixels : clamp(pixels, -TILE / 2, TILE / 2);
        setOffset(p.offset);
    };
    const settle = () => {
        setMoving(false);
        setOffset(0);
        position.current.offset = 0;
    };
    const stop = () => cancelAnimationFrame(frame.current);
    useEffect(() => stop, []);

    /** Lets the wheel run on after a flick, slowing down until it settles. */
    const spin = (velocity: number) => {
        let last = performance.now();
        const tick = (now: number) => {
            const elapsed = now - last;
            last = now;
            velocity *= 0.995 ** elapsed;
            if (Math.abs(velocity) < 0.15) return settle();
            place(position.current.offset + velocity * elapsed);
            frame.current = requestAnimationFrame(tick);
        };
        frame.current = requestAnimationFrame(tick);
    };

    const swipe = useSwipe({
        axis: 'y',
        onMove: (by) => {
            if (!moving) {
                stop();
                setMoving(true);
                position.current.from = 0;
            }
            place(by + position.current.from);
        },
        onEnd: (by, speed) => {
            if (speed > 0.4 && !prefersReducedMotion()) spin(Math.sign(by) * Math.min(speed, 4));
            else settle();
        },
        onCancel: settle,
    });

    const step = (by: number) => {
        stop();
        settle();
        const next = wrap(index + by);
        if (next !== index) onChange(next);
    };
    const stepRef = useRef(step);
    stepRef.current = step;
    useEffect(() => {
        const el = root.current!;
        let total = 0;
        // React's wheel listener is passive, and the page behind must not scroll.
        const onWheel = (e: WheelEvent) => {
            e.preventDefault();
            total += e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY;
            if (Math.abs(total) < 60) return;
            stepRef.current(Math.sign(total));
            total = 0;
        };
        el.addEventListener('wheel', onWheel, { passive: false });
        return () => el.removeEventListener('wheel', onWheel);
    }, []);

    const onKeyDown = (e: KeyboardEvent) => {
        const steps: Record<string, number> = {
            ArrowDown: 1,
            ArrowUp: -1,
            PageDown: 5,
            PageUp: -5,
        };
        if (e.key in steps) step(steps[e.key]!);
        else if (e.key === 'Home') onChange(0);
        else if (e.key === 'End') onChange(count - 1);
        else return;
        e.preventDefault();
    };

    const tiles = [];
    for (let i = -REACH; i <= REACH; i++) {
        const at = index + i;
        if (!loops && (at < 0 || at >= count)) continue;
        tiles.push({ i, at, item: wrap(at) });
    }
    const caption = captions?.[index];
    return (
        <div
            {...swipe}
            ref={root}
            role="spinbutton"
            tabIndex={0}
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={count - 1}
            aria-valuenow={index}
            aria-valuetext={caption ? `${items[index]} ${caption}` : items[index]}
            data-autofocus={autoFocus ? '' : undefined}
            className="hv-wheel"
            data-moving={moving ? '' : undefined}
            onKeyDown={onKeyDown}
        >
            <div className="hv-wheel-strip" style={{ transform: `translateY(${offset}px)` }}>
                {tiles.map(({ i, at, item }) => (
                    <div
                        key={at}
                        aria-hidden="true"
                        className="hv-wheel-tile"
                        data-selected={i === 0 ? '' : undefined}
                        style={{ insetBlockStart: `calc(50% + ${(i - 0.5) * TILE}px)` }}
                        onClick={() => step(i)}
                    >
                        <span>{items[item]}</span>
                        {captions && <small>{captions[item]}</small>}
                    </div>
                ))}
            </div>
        </div>
    );
}
