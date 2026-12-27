export function startDepthScenes(): () => void {
  if (typeof window.matchMedia !== "function") return () => {};
  const media = window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
  let detach: Array<() => void> = [];

  function reset() {
    detach.forEach((cleanup) => cleanup());
    detach = [];
  }
  function reconcile() {
    reset();
    if (!media.matches) return;
    detach = Array.from(document.querySelectorAll<HTMLElement>("[data-depth]"), (element) => {
      const intensity = Number(element.dataset.depth || 2);
      const move = (event: PointerEvent) => {
        const rect = element.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        element.style.setProperty("--depth-rx", `${(-y * intensity).toFixed(2)}deg`);
        element.style.setProperty("--depth-ry", `${(x * intensity).toFixed(2)}deg`);
        element.classList.add("is-depth-active");
      };
      const leave = () => {
        element.style.setProperty("--depth-rx", "0deg");
        element.style.setProperty("--depth-ry", "0deg");
        element.classList.remove("is-depth-active");
      };
      element.addEventListener("pointermove", move);
      element.addEventListener("pointerleave", leave);
      return () => {
        element.removeEventListener("pointermove", move);
        element.removeEventListener("pointerleave", leave);
        leave();
      };
    });
  }

  media.addEventListener("change", reconcile);
  reconcile();
  return () => {
    media.removeEventListener("change", reconcile);
    reset();
  };
}
