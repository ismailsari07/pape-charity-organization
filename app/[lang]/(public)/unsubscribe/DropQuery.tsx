"use client";

import { useEffect } from "react";

/** Old links carry ?email=…: take the address out of the address bar and the history entry. */
export default function DropQuery() {
  useEffect(() => {
    if (window.location.search) window.history.replaceState(null, "", window.location.pathname);
  }, []);
  return null;
}
