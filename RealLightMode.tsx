import { useEffect, useId, useRef } from "react";

type Options = {
  size?: number;
  opacity?: number;
  enabled?: boolean;
  contained?: boolean;
};

export default function RealLightOverlay({
  size = 200,
  opacity = 0.38,
  enabled = true,
  contained = false,
}: Options) {
  const maskId = "lenses-" + useId().replace(/:/g, "");
  const lens = useRef<SVGGElement>(null);
  useEffect(() => {
    const group = lens.current;
    const svg = group?.ownerSVGElement;
    const host = svg?.parentElement;
    if (!enabled || !group || !svg || !host) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = matchMedia("(pointer: none)");
    let x = 0,
      y = 0,
      frame = 0;
    let bounds = svg.getBoundingClientRect();
    function paint() {
      frame = 0;
      x = Math.max(0, Math.min(bounds.width, x));
      y = Math.max(0, Math.min(bounds.height, y));
      const scale = Math.min(
        Math.max(1, size) / 200,
        bounds.width / 460,
        bounds.height / 160,
      );
      group!.setAttribute("transform", `translate(${x} ${y}) scale(${scale})`);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function center() {
      bounds = svg!.getBoundingClientRect();
      x = bounds.width / 2;
      y = bounds.height / 2;
      schedule();
    }
    function point(event: PointerEvent) {
      if (event.type === "pointermove" && (reduced.matches || coarse.matches))
        return;
      if (!event.isPrimary) return;
      x = event.clientX - bounds.left;
      y = event.clientY - bounds.top;
      schedule();
    }
    function key(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      )
        return;
      if (event.target !== host && event.target !== document.body) return;
      const step = event.shiftKey ? 48 : 16;
      switch (event.key) {
        case "ArrowLeft":
          x -= step;
          break;
        case "ArrowRight":
          x += step;
          break;
        case "ArrowDown":
          y += step;
          break;
        case "ArrowUp":
          y -= step;
          break;
        case "Home":
          center();
          break;
        default:
          return;
      }
      event.preventDefault();
      schedule();
    }
    const surface: EventTarget = contained ? host : window;
    const resize = new ResizeObserver(center);
    resize.observe(svg);
    center();
    function scroll() {
      bounds = svg!.getBoundingClientRect();
    }
    if (contained) window.addEventListener("scroll", scroll, true);
    surface.addEventListener("pointermove", point as EventListener);
    surface.addEventListener("pointerdown", point as EventListener);
    surface.addEventListener("keydown", key as EventListener);
    reduced.addEventListener("change", center);
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll, true);
      surface.removeEventListener("pointermove", point as EventListener);
      surface.removeEventListener("pointerdown", point as EventListener);
      surface.removeEventListener("keydown", key as EventListener);
      reduced.removeEventListener("change", center);
    };
  }, [enabled, size, contained]);
  if (!enabled) return null;
  const shape =
    "M10 -52 Q10 -70 30 -70 H190 Q210 -70 208 -50 L196 18 Q186 70 120 70 H85 Q24 70 16 16 Z";
  return (
    <svg
      aria-hidden="true"
      width="100%"
      height="100%"
      style={{
        position: contained ? "absolute" : "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 9999,
      }}
    >
      <defs>
        <mask id={maskId}>
          <rect width="100%" height="100%" fill="white" />
          <g ref={lens} fill="black">
            <path d={shape} />
            <path transform="scale(-1 1)" d={shape} />
            <rect x="-14" y="-53" width="28" height="10" />
          </g>
        </mask>
      </defs>
      <rect
        width="100%"
        height="100%"
        fill="white"
        opacity={Math.max(0, Math.min(1, opacity))}
        mask={`url(#${maskId})`}
      />
    </svg>
  );
}
