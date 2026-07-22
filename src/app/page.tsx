"use client";

import { useEffect, useRef } from "react";
import { initPortal, setupPortalGlobal, PORTAL_CSS } from "@/lib/portal-app";
import { setupAdminGlobal } from "@/lib/admin-app";

// Thin React shell. The entire portal + admin dashboard is built with
// vanilla HTML, CSS, and JavaScript. React only mounts the app.
export default function Home() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!rootRef.current) return;
    setupPortalGlobal();
    setupAdminGlobal();
    initPortal(rootRef.current);
  }, []);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: PORTAL_CSS }} />
      <div ref={rootRef} id="app-root" />
    </>
  );
}
