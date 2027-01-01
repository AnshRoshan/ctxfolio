import { useCallback, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import CompiledPage from "./islands/CompiledPage";
import StopHook from "./islands/StopHook";
import Terminal from "./islands/Terminal";
import Ledger from "./islands/Ledger";
import CostChart from "./islands/CostChart";
import ThemeToggle from "./islands/ThemeToggle";
import { startRevealObserver, startScrollSpy } from "./lib/motion";
import { startDepthScenes } from "./lib/depth";
import { startStudios } from "./lib/studio";
import { watchSystem } from "./lib/theme";
import { startCompactMenu } from "./lib/compact-menu";

/* --------------------------------------------------------------------------
   This page is a static document. Every word of copy lives in index.html and
   is readable with JavaScript disabled. React mounts islands into it and
   replaces only the interactive placeholders.
-------------------------------------------------------------------------- */

export type IslandName = "page" | "hook" | "cli" | "ledger" | "cost" | "copybtn" | "theme";

/* ------------------------------------------------------------ copy command */

function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);

  const copy = useCallback(async () => {
    setFailed(false);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const copied = document.execCommand("copy");
        document.body.removeChild(ta);
        if (!copied) throw new Error("Clipboard copy failed");
      }
      setDone(true);
    } catch {
      setDone(false);
      setFailed(true);
    }
  }, [text]);

  useEffect(() => {
    if (!done) return;
    const t = window.setTimeout(() => setDone(false), 1400);
    return () => window.clearTimeout(t);
  }, [done]);

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={done ? "Copied to clipboard" : failed ? "Copy failed. Try again, or select the command manually." : `Copy command: ${text}`}
      className="rounded-[3px] border px-2 py-1 font-mono text-[10.5px] transition-colors duration-150"
      style={{
        borderColor: done ? "var(--c-con-accent)" : "var(--c-con-line)",
        color: done ? "var(--c-con-accent)" : "var(--c-con-fg-2)",
      }}
    >
      {done ? "copied" : failed ? "retry" : "copy"}
    </button>
  );
}

/* ---------------------------------------------------------------- registry */

export default function App({
  island,
  attrs,
}: {
  island: IslandName;
  attrs: Record<string, string>;
}) {
  switch (island) {
    case "page":
      return <CompiledPage />;
    case "hook":
      return <StopHook />;
    case "cli":
      return <Terminal />;
    case "ledger":
      return <Ledger />;
    case "cost":
      return <CostChart />;
    case "theme":
      return <ThemeToggle />;
    case "copybtn":
      return <CopyButton text={attrs.copy ?? ""} />;
    default:
      return null;
  }
}

/* ------------------------------------------------------------------ mount */

export function mountApp(): void {
  document.documentElement.classList.add("js");

  const stopReveal = startRevealObserver();
  const stopSpy = startScrollSpy();
  const stopSystem = watchSystem();
  const stopDepth = startDepthScenes();
  const stopStudios = startStudios();
  const stopCompactMenu = startCompactMenu();
  // A fragment within a collapsed chapter opens that chapter; no article is lost.
  const openChapter = () => {
    const id = location.hash.slice(1);
    const target = document.getElementById(id);
    const chapter = target?.closest<HTMLDetailsElement>("details.reference-chapter");
    if (chapter) { chapter.open = true; target?.scrollIntoView({ block: "start" }); }
  };
  window.addEventListener("hashchange", openChapter);
  openChapter();

  const hosts = Array.from(document.querySelectorAll<HTMLElement>("[data-island]"));
  const roots: { unmount: () => void }[] = [];

  for (const host of hosts) {
    const island = host.dataset.island as IslandName;
    if (!island) continue;
    const attrs: Record<string, string> = {};
    for (const a of Array.from(host.attributes)) {
      if (a.name.startsWith("data-") && a.name !== "data-island") {
        attrs[a.name.slice(5)] = a.value;
      }
    }
    try {
      const root = createRoot(host);
      root.render(<App island={island} attrs={attrs} />);
      roots.push(root);
    } catch {
      /* the static fallback already in the host stays in place */
    }
  }

  window.addEventListener("pagehide", (event) => {
    if (event.persisted) return;
    stopReveal();
    stopSpy();
    stopSystem();
    stopDepth();
    stopStudios();
    stopCompactMenu();
    window.removeEventListener("hashchange", openChapter);
    for (const r of roots) {
      try {
        r.unmount();
      } catch {
        /* noop */
      }
    }
  });
}
