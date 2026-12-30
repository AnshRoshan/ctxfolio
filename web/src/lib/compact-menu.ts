// Keep the native disclosure and fragment link behavior. Only enhance the compact menu.
export function startCompactMenu(): () => void {
  const menu = document.querySelector<HTMLDetailsElement>("details.mobile-menu");
  const summary = menu?.querySelector("summary");
  if (!menu || !summary) return () => {};

  let restoreDestination: (() => void) | undefined;
  const activate = (event: MouseEvent) => {
    if (!menu.open || event.defaultPrevented || event.button !== 0 ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const link = event.target instanceof Element
      ? event.target.closest<HTMLAnchorElement>("nav a[href]")
      : null;
    if (!link || !menu.contains(link) || link.hasAttribute("download") ||
        (link.target && link.target !== "_self")) return;
    const fragment = link.getAttribute("href");
    if (!fragment?.startsWith("#") || fragment.length < 2) return;
    const destination = document.getElementById(fragment.slice(1));
    if (!destination) return;

    // Transfer focus out of the panel without overriding the anchor's native
    // URL, history, scroll, or reduced-motion behavior (also for the same hash).
    restoreDestination?.();
    if (!destination.hasAttribute("tabindex")) {
      destination.setAttribute("tabindex", "-1");
      const restore = () => {
        destination.removeEventListener("blur", restore);
        if (destination.getAttribute("tabindex") === "-1") destination.removeAttribute("tabindex");
        restoreDestination = undefined;
      };
      restoreDestination = restore;
      destination.addEventListener("blur", restore, { once: true });
    }
    menu.open = false;
    destination.focus({ preventScroll: true });
  };
  const dismiss = (event: KeyboardEvent) => {
    if (!menu.open || event.defaultPrevented || event.key !== "Escape") return;
    event.preventDefault();
    menu.open = false;
    summary.focus({ preventScroll: true });
  };

  menu.addEventListener("click", activate);
  menu.addEventListener("keydown", dismiss);
  return () => {
    menu.removeEventListener("click", activate);
    menu.removeEventListener("keydown", dismiss);
    restoreDestination?.();
  };
}
