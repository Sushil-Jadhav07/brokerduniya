import { ArrowRight, CalendarCheck, ClipboardPen, FileSearch, Handshake } from "lucide-react";
import { useRef } from "react";
import { Link } from "react-router";
import { gsap, MOTION_OK, useGSAP } from "@/components/motion";
import { Photo } from "@/components/shared/photo";
import { Button } from "@/components/ui/button";

const STEPS = [
  { icon: ClipboardPen, title: "Send one enquiry", body: "Open a home you like and fill a short form. You get a reference number straight away.", image: "living-02.webp" },
  { icon: FileSearch, title: "Our team reads it", body: "We check your budget, area and timing, and call you if something is unclear.", image: "office-08.webp" },
  { icon: Handshake, title: "We choose the right broker", body: "Someone who knows that area takes it up. Your number stays with us.", image: "villa-06.webp" },
  { icon: CalendarCheck, title: "Your meeting is set", body: "You get the date, time and place. Confirm it, or ask for another time.", image: "dining-04.webp" },
];
/** Pinned on large screens: scrolling walks through the four steps while the picture changes. */
export function HowItWorks() {
  const ref = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(`(min-width: 1024px) and (min-height: 640px) and ${MOTION_OK}`, () => {
      const steps = gsap.utils.toArray<HTMLElement>("[data-step]"), icons = steps.map((s) => s.querySelector("[data-dot]")), texts = steps.map((s) => s.querySelector("[data-text]")), off = { backgroundColor: "#35305c", color: "#b9b4d8" }, shots = gsap.utils.toArray<HTMLElement>("[data-shot]");
      gsap.set(texts.slice(1), { opacity: 0.45 }); gsap.set(icons.slice(1), off); gsap.set(shots.slice(1), { clipPath: "inset(100% 0% 0% 0% round 28px)" });
      const t = gsap.timeline({ defaults: { ease: "none", duration: 1 }, scrollTrigger: { trigger: ref.current, start: "center center+=30", end: "+=1900", pin: true, scrub: 0.6, anticipatePin: 1 } });
      t.fromTo("[data-line]", { scaleY: 0 }, { scaleY: 1, duration: 3 }, 0);
      steps.slice(1).forEach((_, i) => { t.to(texts[i], { opacity: 0.45, duration: 0.4 }, i + 0.6).to(texts[i + 1], { opacity: 1, duration: 0.4 }, i + 0.6).to(icons[i + 1], { backgroundColor: "#ffb547", color: "#17123c", duration: 0.4 }, i + 0.6).to(shots[i + 1], { clipPath: "inset(0% 0% 0% 0% round 28px)" }, i + 0.3).to(shots[i].querySelector("img"), { scale: 1.14 }, i + 0.3); });
      t.to({}, { duration: 0.4 });
    });
  }, { scope: ref });
  return (
    <section ref={ref} className="wrap-page pt-20 md:pt-28 lg:pt-0 lg:mt-28" aria-labelledby="how-title">
      <div className="overflow-hidden rounded-[32px] bg-night p-6 text-white md:p-10 lg:grid lg:h-[620px] lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:p-12">
        <div className="flex flex-col"><h2 id="how-title" className="max-w-[14ch] text-[32px] font-extrabold tracking-[-0.03em] md:text-[42px]">One form. We do the rest.</h2>
          <ol className="relative mt-8 flex flex-1 flex-col gap-6 lg:mt-9 lg:justify-between lg:gap-0">
            <li aria-hidden className="absolute bottom-6 left-[21px] top-3 w-0.5 rounded bg-white/15"><span data-line className="block size-full origin-top rounded bg-sun" /></li>
            {STEPS.map((s) => <li key={s.title} data-step className="relative flex gap-5"><span data-dot className="z-[1] flex size-11 shrink-0 items-center justify-center rounded-full bg-sun text-night"><s.icon className="size-5" /></span><div data-text><h3 className="text-lg font-bold md:text-xl">{s.title}</h3><p className="mt-1 max-w-[46ch] text-[15px] text-white/75">{s.body}</p></div></li>)}
          </ol>
          <div className="mt-8 flex flex-wrap gap-2.5"><Button asChild variant="sun" size="lg"><Link to="/enquire">Send an enquiry<ArrowRight /></Link></Button><Button asChild size="lg" className="bg-white/12 hover:bg-white/20"><Link to="/track">Track an enquiry</Link></Button></div>
        </div>
        <div className="relative mt-8 hidden overflow-hidden rounded-[28px] lg:mt-0 lg:block" aria-hidden>{STEPS.map((s) => <div key={s.title} data-shot className="absolute inset-0 overflow-hidden rounded-[28px]"><Photo src={s.image} alt="" className="size-full" sizes="600px" /></div>)}</div>
      </div>
    </section>
  );
}
