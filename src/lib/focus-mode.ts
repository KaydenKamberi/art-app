"use client";

import { useEffect } from "react";

// Hides the app's nav bar while a practice session is running, so the timer and
// controls get the whole screen. Restores it when the session ends or the page closes.
export function useFocusMode(active: boolean) {
  useEffect(() => {
    if (!active) return;
    document.body.dataset.focus = "1";
    return () => {
      delete document.body.dataset.focus;
    };
  }, [active]);
}
