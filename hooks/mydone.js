"use client";
import { useCallback, useEffect, useRef, useState } from "react";

// Service se data lane ke liye. `key` badle to dobara load hota hai.
export function useService(request, key = "") {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const current = ++latest.current;
    try {
      const result = await request();
      if (current !== latest.current) return; // purana response ignore
      setData(result);
      setError("");
    } catch (e) {
      if (current === latest.current) setError(e.message);
    }
  }, [key]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, error, reload };
}