"use client";

import { useEffect, useRef } from "react";
import { initPortal, setupPortalGlobal, PORTAL_CSS } from "@/lib/portal-app";

// This is a thin React shell. The entire portal is built with vanilla
// HTML, CSS, and JavaScript — React is only the bootstrapper that mounts
// the vanilla app into the DOM.
export default function Home() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!rootRef.current) return;
    setupPortalGlobal();
    initPortal(rootRef.current);
  }, []);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: PORTAL_CSS }} />
      <div ref={rootRef} id="app-root" />
    </>
  );
}
