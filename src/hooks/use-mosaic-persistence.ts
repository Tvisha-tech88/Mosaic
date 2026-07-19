"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { StoredMosaic } from "@/services/mosaic-storage";
import { mosaicStorage } from "@/services/mosaic-storage";

/** Debounced persistence that deliberately keeps editing state in memory on a storage failure. */
export function useMosaicPersistence(board?: StoredMosaic) {
  const latest = useRef<StoredMosaic | undefined>(undefined);
  const timer = useRef<number | undefined>(undefined);
  const [saveError, setSaveError] = useState(false);
  const persist = useCallback((next: StoredMosaic) => {
    latest.current = next;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      try { mosaicStorage.save(latest.current!); setSaveError(false); } catch { setSaveError(true); }
    }, 700);
  }, []);
  const retry = useCallback(() => {
    if (!latest.current) return;
    try { mosaicStorage.save(latest.current); setSaveError(false); } catch { setSaveError(true); }
  }, []);
  useEffect(() => {
    const flush = () => {
      if (!latest.current) return;
      try { mosaicStorage.save(latest.current); setSaveError(false); } catch { setSaveError(true); }
    };
    window.addEventListener("pagehide", flush);
    return () => { window.clearTimeout(timer.current); window.removeEventListener("pagehide", flush); };
  }, []);
  useEffect(() => { if (board) latest.current = board; }, [board]);
  return { persist, saveError, retry };
}
