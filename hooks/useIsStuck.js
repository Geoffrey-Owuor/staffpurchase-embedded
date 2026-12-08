import { useEffect, useRef, useState } from "react";

// Nearest scrolling ancestor - the dashboard scrolls inside <main>, not the
// window, so that's what a sticky element sticks to.
export function getScrollParent(el) {
  for (let node = el?.parentElement; node; node = node.parentElement) {
    if (/(auto|scroll)/.test(getComputedStyle(node).overflowY)) return node;
  }
  return null;
}

// For a sticky element preceded by the returned `sentinelRef` (a marker in the
// same slot): `isStuck` once the marker has scrolled out of the scroll
// container. Nothing is measured - a stuck bar reaches the scroller's edges
// with the `.sticky-bleed` class (styles/globals.css), which can't overflow.
export function useIsStuck() {
  const sentinelRef = useRef(null);
  const [isStuck, setIsStuck] = useState(false);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    const root = getScrollParent(sentinel);
    if (!sentinel || !root) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsStuck(!entry.isIntersecting),
      { root, threshold: 0 },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  return { sentinelRef, isStuck };
}
