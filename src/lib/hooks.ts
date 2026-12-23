import { useEffect, useRef, useState } from "react";

export const prefersReduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Marca o elemento com .in na primeira vez que ele entra na tela. */
export function useReveal<T extends HTMLElement>(threshold = 0.2) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [seen, threshold]);
  return [ref, seen] as const;
}

/** Seções mais altas que a tela só grudam quando o fim delas aparece. */
export function useStickyTop<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => el.style.setProperty("--stick", `${Math.min(0, window.innerHeight - el.offsetHeight)}px`);
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener("resize", fit);
    fit();
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, []);
  return ref;
}

/** true assim que a página sai do topo. */
export function useScrolled() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const read = () => setScrolled(window.scrollY > 8);
    read();
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, []);
  return scrolled;
}

/** Trecho da página inicial em que o card de compra rápida aparece, a partir das âncoras das seções. */
export function useQuickBuy() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let queued = 0;
    const read = () => {
      queued = 0;
      const top = (id: string) => document.getElementById(id)!.getBoundingClientRect().top;
      const vh = window.innerHeight;
      setShow(top("manifesto") < vh * 0.45 && top("duvidas") > vh * 0.55);
    };
    const on = () => (queued ||= requestAnimationFrame(read));
    read();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(queued);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);
  return show;
}
