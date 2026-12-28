import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ReactLenis, useLenis } from "lenis/react";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { useLocation } from "react-router";
import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);
export { gsap, ScrollTrigger, useGSAP };
/** Every scroll effect sits behind this, so people who ask for less motion get a still page. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

function Sync() {
  const lenis = useLenis(ScrollTrigger.update), { pathname } = useLocation();
  useEffect(() => { lenis?.resize(); const t = setTimeout(() => ScrollTrigger.refresh(), 350); return () => clearTimeout(t); }, [pathname, lenis]);
  useEffect(() => { void document.fonts?.ready.then(() => ScrollTrigger.refresh()); }, []);
  return null;
}
/** Lenis smooth scrolling for the public pages, kept in step with GSAP ScrollTrigger. */
export function SmoothScroll() {
  if (useReducedMotion()) return null;
  return <><ReactLenis root options={{ autoRaf: true, lerp: 0.11, allowNestedScroll: true, stopInertiaOnNavigate: true }} /><Sync /></>;
}

/** Children rise in one after another the first time they scroll into view. */
export function Reveal({ children, className, each = true, y = 44, id }: { children: React.ReactNode; className?: string; /** Stagger the direct children; off moves the block as one */ each?: boolean; y?: number; id?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      const el = ref.current!, items = each ? Array.from(el.children) : [el];
      if (el.getBoundingClientRect().top < window.innerHeight * 0.6 && window.scrollY === 0) return;
      gsap.from(items, { y, autoAlpha: 0, duration: 0.85, ease: "power3.out", stagger: 0.09, clearProps: "transform,opacity,visibility", scrollTrigger: { trigger: el, start: "top 86%", once: true } });
    });
  }, { scope: ref });
  return <div ref={ref} id={id} className={className}>{children}</div>;
}
/** Headline whose lines slide up from behind an edge. */
export function SplitHeading({ children, className, as: Tag = "h2", delay = 0 }: { children: string; className?: string; as?: "h1" | "h2"; delay?: number }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      const split = SplitText.create(ref.current, { type: "lines", mask: "lines", autoSplit: true, onSplit: (s) => gsap.from(s.lines, { yPercent: 105, duration: 1, delay, ease: "power4.out", stagger: 0.1, scrollTrigger: Tag === "h1" ? undefined : { trigger: ref.current, start: "top 88%", once: true } }) });
      return () => split.revert();
    });
  }, { dependencies: [children], revertOnUpdate: true });
  return <Tag ref={ref} className={cn("[&_div]:pb-[0.12em] [&_div]:-mb-[0.12em]", className)}>{children}</Tag>;
}
/** Picture drifts slower than the page. The child is drawn a little taller to leave room. */
export function Parallax({ children, className, amount = 10 }: { children: React.ReactNode; className?: string; amount?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => { gsap.fromTo(ref.current!.firstElementChild, { yPercent: -amount / 2 }, { yPercent: amount / 2, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true } }); });
  }, { scope: ref });
  return <div ref={ref} className={cn("overflow-hidden", className)}><div className="absolute inset-x-0" style={{ top: `-${amount}%`, bottom: `-${amount}%` }}>{children}</div></div>;
}
/** Endless row that speeds up with the scroll. Pauses on hover or focus. */
export function Marquee({ children, className, reverse }: { children: React.ReactNode; className?: string; reverse?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP((_, contextSafe) => {
    gsap.matchMedia().add(MOTION_OK, () => {
      const row = ref.current!.firstElementChild!, t = gsap.fromTo(row, { xPercent: reverse ? -50 : 0 }, { xPercent: reverse ? 0 : -50, duration: 38, ease: "none", repeat: -1 });
      ScrollTrigger.create({ trigger: ref.current, start: "top bottom", end: "bottom top", onUpdate: (s) => { gsap.to(t, { timeScale: 1 + Math.min(4, Math.abs(s.getVelocity()) / 500), duration: 0.2, overwrite: true }); gsap.to(t, { timeScale: 1, duration: 1.2, delay: 0.25 }); }, onToggle: (s) => (s.isActive ? t.play() : t.pause()) });
      const stop = contextSafe!(() => { t.pause(); }), go = contextSafe!(() => { t.play(); }), el = ref.current!;
      el.addEventListener("pointerenter", stop); el.addEventListener("pointerleave", go); el.addEventListener("focusin", stop); el.addEventListener("focusout", go);
      return () => { el.removeEventListener("pointerenter", stop); el.removeEventListener("pointerleave", go); el.removeEventListener("focusin", stop); el.removeEventListener("focusout", go); };
    });
  }, { scope: ref });
  return <div ref={ref} className={cn("overflow-hidden motion-reduce:overflow-x-auto", className)}><div className="flex w-max gap-3 pr-3">{children}<div className="flex gap-3 motion-reduce:hidden" aria-hidden inert>{children}</div></div></div>;
}
