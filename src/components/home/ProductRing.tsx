"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { Price } from "@/components/ui/Price";
import { discountPercent, formatMoney, type DisplayCurrency } from "@/lib/money";
import { cutOutFigure, ringPhotoSrc, whenIdle } from "@/lib/ring/cutout";
import type { RingProduct } from "@/lib/ring/queries";
import { cn } from "@/lib/utils";

/**
 * Homepage "3D product ring" (Admin → Homepage ring). The products stand around a circle on a light floor, seen
 * from slightly above; every photo faces the shopper. The front one is biggest and sharpest; the ones round the
 * back are smaller, blurrier, fainter and a little higher.
 *
 * It never turns by itself. Desktop: resting the mouse on the left or right edge turns it calmly that way;
 * anywhere else it settles with one product square to the front. Drag or swipe turns it by hand and it carries
 * on, then snaps. Clicking a product brings it to the front and opens its details beside it (below on phones).
 *
 * Plain DOM + CSS transforms in one requestAnimationFrame loop that writes straight to the elements (no React
 * render per frame). The loop sleeps when nothing moves or the section is off screen.
 */

type Props = { eyebrow: string; heading: string; items: RingProduct[]; currency: DisplayCurrency; className?: string };

/** The section's id (the sale poster opens when shoppers reach it). */
export const RING_ELEMENT_ID = "product-ring";

const TAU = Math.PI * 2;
/** Angle wrapped to [−π, π). */
const wrap = (t: number) => {
  const r = (t + Math.PI) % TAU;
  return (r < 0 ? r + TAU : r) - Math.PI;
};
/** Share of the remaining distance to cover this frame, for an exponential ease at `rate` per second. */
const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const pad = (n: number) => String(n).padStart(2, "0");

/** Below this stage width the ring uses its phone layout. */
const PHONE_BELOW = 700;
/** Phones show only the first products (in the admin's order), so each one has clear space either side. */
const PHONE_MAX = 10;
/** The left and right 15% of the stage turn the ring (desktop). */
const EDGE = 0.15;
/** A press that moves less than this is a click, not a drag. */
const CLICK_SLOP = 6;
/** Under this speed (rad/s) a turn snaps to the nearest product. */
const SNAP_SPEED = 0.35;

/**
 * Ring radius in px. Desktop: wide enough for clear gaps between the (tall) models, scaled with the stage
 * height because the models are, and never wider than the stage allows. Phones: wide enough that the front
 * product's neighbours stand clear of it, with the next ones just peeking in at the edges.
 */
const ringRadius = (w: number, h: number, phone: boolean) => (phone ? w * 0.64 : Math.min(w * 0.49, h * 1.45));

type Mode = "rest" | "edge" | "settle" | "drag" | "fling" | "snap";

export function ProductRing({ eyebrow, heading, items: allItems, currency, className }: Props) {
  const [isPhone, setIsPhone] = useState(false);
  const items = useMemo(() => (isPhone ? allItems.slice(0, PHONE_MAX) : allItems), [allItems, isPhone]);
  const n = items.length;
  const step = TAU / n;

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const labelRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const [front, setFront] = useState(0);
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [edge, setEdge] = useState<-1 | 0 | 1>(0);
  const [cut, setCut] = useState<Record<number, string>>({});
  const [ready, setReady] = useState(false);

  // Everything the loop reads and writes, outside React state
  const m = useRef({
    a: 0,
    v: 0,
    mode: "rest" as Mode,
    target: 0,
    snapRate: 8,
    edgeDir: 0,
    edgeT: 0,
    open: -1,
    blend: 0,
    blendTarget: 0,
    w: 1200,
    h: 560,
    phone: false,
    calm: 1, // 3 with prefers-reduced-motion: every move about 3× quicker
    visible: false,
    running: false,
    raf: 0,
    last: 0,
    front: 0,
    press: null as null | { id: number; x: number; y: number; a: number; item: number; drag: boolean; touch: boolean; samples: { x: number; t: number }[] },
  });

  // ---- layout: write every item's transform, opacity, blur and stacking straight to the DOM ----
  const render = useCallback(() => {
    const s = m.current;
    const { w, h, phone } = s;
    const radius = ringRadius(w, h, phone);
    const lift = phone ? 0.11 : 0.13;
    const shift = phone ? 0 : Math.min(w * 0.17, 250);
    const b = s.blend;
    for (let i = 0; i < n; i++) {
      const el = itemRefs.current[i];
      if (!el) continue;
      const th = wrap(i * step - s.a);
      const d = (Math.cos(th) + 1) / 2; // 1 at the front, 0 at the back
      const focus = Math.exp(-((th / (step * 0.5)) ** 2)); // only the front one gets bigger
      let x = Math.sin(th) * radius;
      let y = -(1 - d) * h * lift;
      let k = phone ? 1.08 * (0.52 + 0.25 * d ** 1.5 + 0.3 * focus) : 1.08 * (0.485 + 0.25 * d ** 1.5 + 0.3 * focus);
      let blur = Math.max(0, 0.78 - d) * (phone ? 5 : 7);
      let op = 0.22 + 0.78 * d ** 0.9;
      let z = Math.round(d * 1000);
      if (s.open >= 0 && b > 0.0005) {
        if (i === s.open) {
          // The picked one: to the left (desktop), a little bigger, sharp and fully opaque
          x = lerp(x, -shift, b);
          y = lerp(y, 0, b);
          k = lerp(k, phone ? k : 1.12, b);
          blur = lerp(blur, 0, b);
          op = lerp(op, 1, b);
          z = 2000;
        } else {
          // The others slide outwards, shrink by 18% and fade out
          x *= 1 + 0.35 * b;
          k *= 1 - 0.18 * b;
          op *= 1 - b;
        }
      }
      el.style.transform = `translate3d(calc(-50% + ${x.toFixed(2)}px), ${y.toFixed(2)}px, 0) scale(${k.toFixed(4)})`;
      el.style.opacity = op.toFixed(3);
      el.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "none";
      el.style.zIndex = String(z);
      el.style.pointerEvents = s.open >= 0 && i !== s.open ? "none" : "";
    }
    const f = (((Math.round(s.a / step) % n) + n) % n) as number;
    if (f !== s.front) {
      s.front = f;
      setFront(f);
    }
  }, [n, step]);

  // ---- the loop ----
  const tick = useCallback(
    (now: number) => {
      const s = m.current;
      const dt = Math.min(0.05, (now - s.last) / 1000);
      s.last = now;
      const r = s.calm;
      if (s.mode === "edge") {
        // Calm turn towards the edge the mouse rests on: 0.32 rad/s just inside, 0.62 at the very edge
        const want = s.edgeDir * (0.32 + 0.3 * s.edgeT);
        const into = Math.abs(want) >= Math.abs(s.v) && Math.sign(want) === Math.sign(s.v || want);
        s.v += (want - s.v) * ease((into ? 2.2 : 4) * r, dt);
        s.a += s.v * dt;
      } else if (s.mode === "settle") {
        // Mouse left the edge: ease out of the turn, then settle on the nearest product
        s.v += (0 - s.v) * ease(4 * r, dt);
        s.a += s.v * dt;
        if (Math.abs(s.v) < SNAP_SPEED) {
          s.mode = "snap";
          s.target = Math.round(s.a / step) * step;
          s.snapRate = 5;
        }
      } else if (s.mode === "fling") {
        s.v *= Math.exp(-(s.phone ? 5 : 3.2) * r * dt);
        s.a += s.v * dt;
        if (Math.abs(s.v) < SNAP_SPEED) {
          s.mode = "snap";
          s.target = Math.round(s.a / step) * step;
          s.snapRate = s.phone ? 3.6 : 8;
        }
      }
      if (s.mode === "snap") {
        s.a += (s.target - s.a) * ease(s.snapRate * r, dt);
        if (Math.abs(s.target - s.a) < 0.0004) {
          s.a = s.target;
          s.v = 0;
          s.mode = "rest";
        }
      }
      s.blend += (s.blendTarget - s.blend) * ease(6 * r, dt);
      if (Math.abs(s.blendTarget - s.blend) < 0.001) {
        s.blend = s.blendTarget;
        if (s.blend === 0) s.open = -1;
      }
      render();
      const moving = s.mode !== "rest" || s.blend !== s.blendTarget;
      if (moving && s.visible) s.raf = requestAnimationFrame(tick);
      else s.running = false;
    },
    [render, step],
  );

  const kick = useCallback(() => {
    const s = m.current;
    if (s.running || !s.visible) return;
    s.running = true;
    s.last = performance.now();
    s.raf = requestAnimationFrame(tick);
  }, [tick]);

  /** Turn so that product `i` is square to the front, by the shortest way round. */
  const turnTo = useCallback(
    (i: number) => {
      const s = m.current;
      s.target = s.a + wrap(i * step - s.a);
      s.mode = "snap";
      s.v = 0;
      s.snapRate = s.phone ? 3.6 : 8;
      kick();
    },
    [kick, step],
  );

  const close = useCallback(() => {
    const s = m.current;
    if (s.open < 0) return;
    const was = s.open;
    s.blendTarget = 0;
    setOpenIdx(null);
    kick();
    return was;
  }, [kick]);

  const pick = useCallback(
    (i: number) => {
      const s = m.current;
      if (s.open === i && s.blendTarget === 1) {
        close();
        return;
      }
      s.open = i;
      s.blendTarget = 1;
      setOpenIdx(i);
      turnTo(i);
    },
    [close, turnTo],
  );

  /** One product left (−1) or right (1). */
  const stepBy = useCallback(
    (dir: -1 | 1) => {
      const s = m.current;
      if (s.open >= 0) close();
      const base = s.mode === "snap" ? s.target : Math.round(s.a / step) * step;
      s.target = base + dir * step;
      s.mode = "snap";
      s.v = 0;
      s.snapRate = s.phone ? 3.6 : 8;
      kick();
      return (((Math.round(s.target / step) % n) + n) % n) as number;
    },
    [close, kick, n, step],
  );

  // ---- a different number of products (phone <-> desktop): start again from the first, closed ----
  useEffect(() => {
    const s = m.current;
    s.a = s.target = s.v = 0;
    s.mode = "rest";
    s.open = -1;
    s.blend = s.blendTarget = 0;
    s.front = 0;
    setFront(0);
    setOpenIdx(null);
    itemRefs.current.length = n;
    render();
  }, [n, render]);

  // ---- size, motion preference, visibility ----
  useEffect(() => {
    const s = m.current;
    s.calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 3 : 1;
    const stage = stageRef.current!;
    const measure = () => {
      s.w = stage.clientWidth;
      s.h = stage.clientHeight;
      s.phone = s.w < PHONE_BELOW;
      setIsPhone(s.phone);
      render();
    };
    measure();
    setReady(true);
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    const io = new IntersectionObserver(
      ([e]) => {
        s.visible = e.isIntersecting;
        if (s.visible) kick();
        else {
          cancelAnimationFrame(s.raf);
          s.running = false;
        }
      },
      { threshold: 0 },
    );
    io.observe(stage);
    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(s.raf);
      s.running = false;
    };
  }, [kick, render]);

  // ---- cut-outs: one photo at a time, at idle time, once the section is near the screen ----
  useEffect(() => {
    const section = sectionRef.current!;
    const made: string[] = [];
    let cancelIdle: (() => void) | null = null;
    let stopped = false;
    let started = false;
    const next = (i: number) => {
      if (stopped || i >= n) return;
      cancelIdle = whenIdle(async () => {
        const img = itemRefs.current[i]?.querySelector("img");
        const src = img?.currentSrc || ringPhotoSrc(items[i].image, 750);
        try {
          const res = await cutOutFigure(src);
          if (stopped) {
            URL.revokeObjectURL(res.url);
            return;
          }
          made.push(res.url);
          setCut((c) => ({ ...c, [i]: res.url }));
        } catch {
          // Not on white, or unreadable: the original photo stays, its white melting into the floor
        }
        next(i + 1);
      });
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started) {
          started = true;
          io.disconnect();
          next(0);
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(section);
    return () => {
      stopped = true;
      io.disconnect();
      cancelIdle?.();
      made.forEach((u) => URL.revokeObjectURL(u));
      setCut({});
    };
  }, [items, n]);

  // Phones: bring the details into view below the ring
  useEffect(() => {
    if (openIdx == null || !m.current.phone) return;
    const t = window.setTimeout(() => cardRef.current?.scrollIntoView({ behavior: m.current.calm > 1 ? "auto" : "smooth", block: "nearest" }), 120);
    return () => window.clearTimeout(t);
  }, [openIdx]);

  // ---- pointer: edges, hover label, drag / swipe, click ----
  const setLabel = (text: string, x = 0, y = 0) => {
    const el = labelRef.current;
    if (!el) return;
    el.textContent = text;
    el.style.opacity = text ? "1" : "0";
    // Beside the cursor; to its left near the right edge, so it isn't cut off
    if (text) el.style.transform = `translate3d(${x > m.current.w - 120 ? x - el.offsetWidth - 12 : x + 16}px, ${y + 18}px, 0)`;
  };

  const itemAt = (target: EventTarget | null) => {
    const el = (target as HTMLElement | null)?.closest?.("[data-ring-index]") as HTMLElement | null;
    return el ? Number(el.dataset.ringIndex) : -1;
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest("[data-ring-control]")) return;
    const s = m.current;
    s.press = { id: e.pointerId, x: e.clientX, y: e.clientY, a: s.a, item: itemAt(e.target), drag: false, touch: e.pointerType !== "mouse", samples: [{ x: e.clientX, t: e.timeStamp }] };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = m.current;
    const stage = stageRef.current!;
    const rect = stage.getBoundingClientRect();
    const p = s.press;
    if (p && p.id === e.pointerId) {
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      if (!p.drag && s.open < 0 && Math.abs(dx) > CLICK_SLOP && (!p.touch || Math.abs(dx) > Math.abs(dy))) {
        p.drag = true;
        s.mode = "drag";
        s.v = 0;
        stage.setPointerCapture(e.pointerId);
        setLabel("");
        kick();
      }
      if (p.drag) {
        const radius = ringRadius(s.w, s.h, s.phone);
        s.a = p.a - dx / radius;
        p.samples.push({ x: e.clientX, t: e.timeStamp });
        while (p.samples.length > 2 && e.timeStamp - p.samples[0].t > 100) p.samples.shift();
        if (!s.running) render();
        return;
      }
    }
    if (e.pointerType !== "mouse" || s.phone) return;
    // Mouse resting: the outer 15% on each side turn the ring; elsewhere it settles
    const rx = (e.clientX - rect.left) / rect.width;
    const dir = s.open >= 0 ? 0 : rx < EDGE ? -1 : rx > 1 - EDGE ? 1 : 0;
    if (dir !== 0) {
      s.edgeDir = dir;
      s.edgeT = dir < 0 ? (EDGE - rx) / EDGE : (rx - (1 - EDGE)) / EDGE;
      if (s.mode !== "edge" && s.mode !== "drag") {
        s.mode = "edge";
        kick();
      }
    } else if (s.mode === "edge") {
      s.edgeDir = 0;
      s.mode = "settle";
      kick();
    }
    setEdge(dir as -1 | 0 | 1);
    const over = itemAt(e.target);
    setLabel(dir < 0 ? "← Turn" : dir > 0 ? "Turn →" : over >= 0 && s.open < 0 ? "View" : "", e.clientX - rect.left, e.clientY - rect.top);
  };

  const endPress = (e: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const s = m.current;
    const p = s.press;
    if (!p || p.id !== e.pointerId) return;
    s.press = null;
    if (p.drag) {
      const radius = ringRadius(s.w, s.h, s.phone);
      const first = p.samples[0], last = p.samples[p.samples.length - 1];
      const span = Math.max(1, last.t - first.t);
      const cap = s.phone ? 1.5 : 6;
      const v = cancelled ? 0 : Math.max(-cap, Math.min(cap, (-(last.x - first.x) / span) * 1000 / radius));
      s.v = v;
      if (Math.abs(v) < SNAP_SPEED) {
        s.mode = "snap";
        s.target = Math.round(s.a / step) * step;
        s.snapRate = s.phone ? 3.6 : 8;
      } else s.mode = "fling";
      if (stageRef.current?.hasPointerCapture(e.pointerId)) stageRef.current.releasePointerCapture(e.pointerId);
      kick();
      return; // a drag that ends over a product doesn't open it
    }
    if (!cancelled && p.item >= 0 && Math.hypot(e.clientX - p.x, e.clientY - p.y) < CLICK_SLOP) pick(p.item);
  };

  const onPointerLeave = () => {
    const s = m.current;
    setLabel("");
    setEdge(0);
    if (s.mode === "edge") {
      s.edgeDir = 0;
      s.mode = "settle";
      kick();
    }
  };

  // ---- keyboard ----
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      const onItem = itemAt(document.activeElement) >= 0;
      const f = stepBy(e.key === "ArrowLeft" ? -1 : 1);
      if (onItem) itemRefs.current[f]?.focus({ preventScroll: true });
    } else if (e.key === "Escape" && m.current.open >= 0) {
      e.preventDefault();
      const was = close();
      if (was != null) itemRefs.current[was]?.focus({ preventScroll: true });
    }
  };

  const open = openIdx != null ? items[openIdx] : null;
  const pct = open ? discountPercent(open.priceCents, open.compareAtCents) : null;

  return (
    <section ref={sectionRef} id={RING_ELEMENT_ID} aria-labelledby="ring-heading" className={cn("bg-[#edf1f5] py-14", className)} onKeyDown={onKeyDown}>
      <div className="container-site text-center">
        {eyebrow && <p className="text-xs font-medium uppercase tracking-[0.25em] text-ink-muted md:text-sm">{eyebrow}</p>}
        <h2 id="ring-heading" className="mt-2 text-2xl font-medium md:text-3xl">
          {heading}
        </h2>
      </div>

      <div className="relative mx-auto mt-6 max-w-site">
        <div
          ref={stageRef}
          className={cn(
            "relative isolate h-[400px] touch-pan-y select-none overflow-hidden transition-opacity duration-500 min-[700px]:h-[clamp(480px,68vh,720px)]",
            ready ? "opacity-100" : "opacity-0",
          )}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={(e) => endPress(e, false)}
          onPointerCancel={(e) => endPress(e, true)}
          onPointerLeave={onPointerLeave}
        >
          {/* Faint floor shadow under the whole ring */}
          <div
            aria-hidden
            className="pointer-events-none absolute bottom-[1%] left-1/2 h-[36%] w-[92%] -translate-x-1/2"
            style={{ background: "radial-gradient(closest-side at 50% 55%, rgba(30,41,59,0.13), rgba(30,41,59,0.05) 55%, rgba(30,41,59,0) 100%)" }}
          />

          {items.map((p, i) => (
            <button
              key={p.id}
              ref={(el) => {
                itemRefs.current[i] = el;
              }}
              type="button"
              data-ring-index={i}
              aria-label={`See ${p.name}`}
              aria-expanded={openIdx === i}
              aria-hidden={openIdx != null && openIdx !== i ? true : undefined}
              tabIndex={openIdx != null && openIdx !== i ? -1 : 0}
              className="absolute bottom-[3%] left-1/2 aspect-[4/5] h-[70%] origin-bottom cursor-pointer rounded-sm outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink min-[700px]:h-[86%]"
              style={{ willChange: "transform, opacity, filter" }}
              onFocus={(e) => {
                // Tabbing to a product turns it to the front (keyboard focus only)
                if (m.current.blendTarget === 0 && e.currentTarget.matches(":focus-visible")) turnTo(i);
              }}
              onClick={(e) => {
                // Mouse and touch clicks are handled on the stage (so a drag never opens a product); this is Enter / Space
                if (e.detail === 0) pick(i);
              }}
            >
              {/* Soft shadow under the figure */}
              <span
                aria-hidden
                className="pointer-events-none absolute bottom-[1.5%] left-1/2 h-[7%] w-[58%] -translate-x-1/2"
                style={{ background: "radial-gradient(ellipse at center, rgba(15,23,42,0.28), rgba(15,23,42,0.08) 50%, transparent 72%)" }}
              />
              {cut[i] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cut[i]} alt="" draggable={false} className="relative h-full w-full object-contain" />
              ) : (
                // Until its cut-out is ready: the original photo, its white melting into the floor
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={ringPhotoSrc(p.image, 750)}
                  srcSet={`${ringPhotoSrc(p.image, 640)} 640w, ${ringPhotoSrc(p.image, 750)} 750w`}
                  sizes={`(max-width: ${PHONE_BELOW - 1}px) 320px, 375px`}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="relative h-full w-full object-contain object-bottom mix-blend-multiply"
                />
              )}
            </button>
          ))}

          {/* Turning edges (desktop) */}
          {([-1, 1] as const).map((dir) => (
            <div
              key={dir}
              aria-hidden
              className={cn(
                "pointer-events-none absolute inset-y-0 z-[3000] hidden w-[15%] items-center transition-opacity duration-300 min-[700px]:flex",
                dir < 0 ? "left-0 justify-start bg-gradient-to-r pl-[2%]" : "right-0 justify-end bg-gradient-to-l pr-[2%]",
                "from-[#edf1f5]/80 to-transparent",
                openIdx != null ? "opacity-0" : "opacity-100",
              )}
            >
              <button
                type="button"
                tabIndex={-1}
                data-ring-control
                onClick={() => stepBy(dir)}
                className={cn(
                  "pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border text-lg shadow-sm transition-colors duration-200",
                  edge === dir ? "border-ink bg-ink text-white" : "border-line bg-white/85 text-ink",
                )}
              >
                {dir < 0 ? "‹" : "›"}
              </button>
            </div>
          ))}

          {/* Label that follows the mouse: "← Turn", "Turn →" or "View" */}
          <div
            ref={labelRef}
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 z-[3001] whitespace-nowrap rounded-full bg-ink px-3 py-1 text-xs font-medium text-white opacity-0 transition-opacity duration-150"
          />

          {/* Details of the picked product, beside it (desktop) */}
          {open && !isPhone && (
            <div className="pointer-events-none absolute inset-y-0 right-[5%] z-[2500] flex w-[min(430px,38%)] items-center">
              <div className="pointer-events-auto w-full">
                <Details product={open} pct={pct} currency={currency} onClose={() => {
                  const was = close();
                  if (was != null) itemRefs.current[was]?.focus({ preventScroll: true });
                }} />
              </div>
            </div>
          )}
        </div>

        {/* Details below the ring (phones) */}
        {open && isPhone && (
          <div ref={cardRef} className="container-site mt-4 scroll-mb-28 scroll-mt-28">
            <Details product={open} pct={pct} currency={currency} onClose={() => {
              const was = close();
              if (was != null) itemRefs.current[was]?.focus({ preventScroll: true });
            }} />
          </div>
        )}

        {/* Step one product at a time, with the front product's name */}
        <div className="container-site mt-5 flex items-center justify-center gap-4">
          <button type="button" data-ring-control onClick={() => stepBy(-1)} aria-label="Previous product" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-white text-lg transition-colors hover:border-ink">
            ‹
          </button>
          <p className="flex min-w-0 max-w-[min(520px,70vw)] items-baseline gap-3 text-sm">
            <span className="shrink-0 tabular-nums text-ink-muted">
              {pad(front + 1)} / {pad(n)}
            </span>
            <span className="truncate font-medium">{items[front]?.name}</span>
          </p>
          <button type="button" data-ring-control onClick={() => stepBy(1)} aria-label="Next product" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-white text-lg transition-colors hover:border-ink">
            ›
          </button>
        </div>
      </div>
    </section>
  );
}

/** The details card: everything live from the product. */
function Details({ product: p, pct, currency, onClose }: { product: RingProduct; pct: number | null; currency: DisplayCurrency; onClose: () => void }) {
  const onSale = pct != null;
  return (
    <div role="region" aria-live="polite" aria-label={`${p.name} details`} className="relative animate-fade-in rounded-lg bg-white p-6 text-left shadow-[0_18px_50px_-20px_rgba(15,23,42,0.35)]">
      <button type="button" data-ring-control onClick={onClose} aria-label="Close details" className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-xl text-ink-muted transition-colors hover:bg-line-soft hover:text-ink">
        ×
      </button>
      {p.category && <p className="pr-10 text-xs uppercase tracking-[0.2em] text-ink-muted">{p.category}</p>}
      <h3 className="mt-1 pr-10 text-xl font-medium leading-snug md:text-2xl">{p.name}</h3>
      {p.tagline && <p className="mt-2 text-sm leading-relaxed text-ink-soft">{p.tagline}</p>}

      <div className="mt-4">
        {onSale ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-lg font-medium text-sale">{formatMoney(p.priceCents, currency)}</span>
            <span className="text-sm text-ink-muted line-through">{formatMoney(p.compareAtCents!, currency)}</span>
            <span className="rounded-full bg-sale px-2 py-0.5 text-xs font-medium text-white">−{pct}%</span>
          </div>
        ) : (
          <Price cents={p.priceCents} uk={p.uk} currency={currency} size="lg" />
        )}
      </div>

      {p.features.length > 0 && (
        <ul className="mt-4 space-y-1.5 text-sm text-ink-soft">
          {p.features.map((f) => (
            <li key={f} className="flex gap-2">
              <span aria-hidden className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-ink-muted" />
              <span>{f}</span>
            </li>
          ))}
        </ul>
      )}

      {p.colours.length > 0 && (
        <div className="mt-4">
          <p className="text-xs uppercase tracking-wide text-ink-muted">Colour{p.colours.length > 1 ? "s" : ""}</p>
          <ul className="mt-2 flex flex-wrap items-center gap-2">
            {p.colours.map((c) =>
              c.hex ? (
                <li key={c.name} title={c.name} className="h-6 w-6 rounded-full border border-line" style={{ background: c.hex }}>
                  <span className="sr-only">{c.name}</span>
                </li>
              ) : (
                <li key={c.name} className="rounded-full border border-line px-2.5 py-0.5 text-xs">
                  {c.name}
                </li>
              ),
            )}
          </ul>
        </div>
      )}

      {p.sizes.length > 0 && (
        <div className="mt-4">
          <p className="text-xs uppercase tracking-wide text-ink-muted">Sizes</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {p.sizes.map((s) => (
              <li key={s.label} className={cn("min-w-9 rounded border px-2 py-1 text-center text-xs", s.inStock ? "border-line text-ink" : "border-line-soft text-ink-muted line-through")}>
                {s.label}
                {!s.inStock && <span className="sr-only"> (sold out)</span>}
              </li>
            ))}
          </ul>
        </div>
      )}

      <Link href={p.href} className="btn-primary mt-6 inline-flex w-full justify-center">
        View product
      </Link>
    </div>
  );
}
