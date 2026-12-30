"use client";

import { useEffect, useState } from "react";

/** Current time, refreshed every 15 seconds; null until mounted (avoids hydration mismatch). */
export const useClock = () => {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(id);
  }, []);
  return now;
};
