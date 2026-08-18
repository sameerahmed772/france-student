import { useEffect } from "react";

/** A low-cost desktop light field that gives the product a shared spatial signature. */
export function AmbientExperience() {
  useEffect(() => {
    const media = window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!media.matches) return;

    let frame = 0;
    let position = { x: window.innerWidth * 0.7, y: window.innerHeight * 0.25 };
    const paint = () => {
      frame = 0;
      document.documentElement.style.setProperty("--pointer-x", `${position.x}px`);
      document.documentElement.style.setProperty("--pointer-y", `${position.y}px`);
    };
    const onMove = (event: PointerEvent) => {
      position = { x: event.clientX, y: event.clientY };
      if (!frame) frame = window.requestAnimationFrame(paint);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    paint();
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return <div aria-hidden="true" className="ambient-light-field" />;
}
